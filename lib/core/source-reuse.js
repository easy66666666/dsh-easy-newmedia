// L0 材料判重：同一文件重跑按绝对路径 + sha256 复用已入库 units，不重复解析、不重复编号。
import fs from 'node:fs/promises'
import path from 'node:path'
import { sha256File } from './store.js'

export function buildReuseIndex(existingJob, lib) {
  const byFile = new Map()
  const bySha = new Map()
  const pathToSha = new Map()
  for (const a of (lib.assets || [])) {
    if (a.path && a.sha256) pathToSha.set(path.resolve(a.path), a.sha256)
  }
  const shaOfUnit = (u) => {
    const candidates = [u?.image_ref, u?.text_ref, ...(Array.isArray(u?.images) ? u.images : [])]
    for (const c of candidates) {
      const p = typeof c === 'string' ? c : String(c?.path || '')
      if (p && pathToSha.has(path.resolve(p))) return pathToSha.get(path.resolve(p))
    }
    return ''
  }
  for (const it of (Array.isArray(existingJob?.items) ? existingJob.items : [])) {
    if (!it || it.ok !== true || !Array.isArray(it.units) || !it.units.length) continue
    const file = it.file ? path.resolve(it.file) : ''
    const sha = it.sha256 || (file ? pathToSha.get(file) : '')
      || it.units.map(shaOfUnit).find(Boolean) || ''
    const rec = { ...it, sha256: sha }
    if (file) byFile.set(file, rec)
    if (sha) bySha.set(sha, rec)
  }
  return { byFile, bySha }
}

export async function classifyIncomingItems(numbered, reuse) {
  const prepared = await Promise.all(numbered.map(async (item) => {
    try {
      await fs.access(item.file)
    } catch (err) {
      return { item, missing: true, error: String(err?.message || err), stack: String(err?.stack || '') }
    }
    return { item, sha: await sha256File(item.file), missing: false }
  }))
  const seenFiles = new Set()
  const seenSha = new Set()
  const reused = []
  const pending = []
  for (const p of prepared) {
    const abs = p.item.file
    if (p.missing) {
      reused.push({ index: p.item.index, file: abs, ok: false, error: p.error, stack: p.stack, units: [] })
      continue
    }
    const hit = reuse.byFile.get(abs) || (p.sha ? reuse.bySha.get(p.sha) : null)
    const duplicateInBatch = seenFiles.has(abs) || (p.sha && seenSha.has(p.sha))
    if (hit && !duplicateInBatch) {
      seenFiles.add(abs)
      if (p.sha) seenSha.add(p.sha)
      reused.push({ ...hit, index: p.item.index, file: abs, sha256: p.sha, ok: true, reused: true, units: hit.units })
      continue
    }
    seenFiles.add(abs)
    if (p.sha) seenSha.add(p.sha)
    pending.push({ ...p.item, sha256: p.sha })
  }
  return { reused, pending }
}
