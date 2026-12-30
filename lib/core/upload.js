// dsh-easy-newmedia — 素材上传（前端界面入口，与 easy_source_parse 共用同一条 L0 解析链路）。
import fs from 'node:fs/promises'
import path from 'node:path'
import { ensureProject, libSubDir, registerAsset } from './store.js'
import { parseSource } from './source.js'

const MAX_BYTES = 100 * 1024 * 1024
const ALLOWED_EXT = new Set([
  '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.heic',
  '.txt', '.md', '.markdown', '.json',
])

function safeName(name) {
  return path.basename(String(name || 'file'))
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(-100) || 'file'
}

function decodeBase64(raw) {
  let b64 = String(raw || '')
  const comma = b64.indexOf(',')
  if (b64.startsWith('data:') && comma > 0) b64 = b64.slice(comma + 1)
  return Buffer.from(b64, 'base64')
}

export async function uploadMaterials(ctx, root, args = {}, exec) {
  const files = Array.isArray(args.files) ? args.files : []
  if (!files.length) return { ok: false, error: '缺少 files：请选择要上传的 PDF / 图片 / 文本文件' }
  await ensureProject(root, { cwd: args.cwd })
  const dir = libSubDir(root, 'materials')
  await fs.mkdir(dir, { recursive: true })
  const saved = []
  for (const f of files) {
    const name = safeName(f.name || f.filename)
    const ext = path.extname(name).toLowerCase()
    if (!ALLOWED_EXT.has(ext)) {
      saved.push({ name, ok: false, error: `不支持的文件类型：${ext || '无扩展名'}` })
      continue
    }
    const buf = decodeBase64(f.base64 || f.data)
    if (!buf.length || buf.length > MAX_BYTES) {
      saved.push({ name, ok: false, error: buf.length ? '文件超过 100MB 上限' : '文件内容为空' })
      continue
    }
    const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14)
    const target = path.join(dir, `${stamp}_${Math.random().toString(36).slice(2, 5)}_${name}`)
    await fs.writeFile(target, buf)
    // 原件留存到 materials/，但不登记为可展示资产：由 parseSource 登记解析后的唯一原图/页面/嵌入图，
    // 避免上传一张图片在 library.json 里出现 materials 与 original 两条重复资产。
    if (args.parse === false) await registerAsset(root, { path: target, title: name, kind: 'original' })
    saved.push({ name, ok: true, path: target, size: buf.length })
  }
  const okPaths = saved.filter((s) => s.ok).map((s, i) => ({ index: i, file: s.path }))
  if (!okPaths.length) {
    return { ok: false, error: saved.map((s) => `${s.name}: ${s.error}`).join('；'), saved }
  }
  // 上传后走与 easy_source_parse 完全相同的 L0 解析链路
  const parsed = args.parse === false
    ? { ok: true, units: [], items: [] }
    : await parseSource(ctx, root, okPaths, { ...args }, exec)
  return {
    ok: parsed.ok !== false,
    degraded: Boolean(!parsed.ok || saved.some((s) => !s.ok)),
    root, saved, items: parsed.items || [], units: parsed.units || [],
    unit_count: parsed.unit_count || 0,
    ...(parsed.error ? { error: parsed.error } : {}),
  }
}
