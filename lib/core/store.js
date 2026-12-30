// dsh-easy-newmedia — 对象级数据底座（v1.5）。
// library/ 固定资产 + plan/ 决策稿当前生效版 + shots/ 逐镜多 Take + output/ 成片多版本。
// 只依赖 node 内置模块，方便单测。目录即数据、无数据库、无 run 全量版本。
import fs from 'node:fs/promises'
import fsSync from 'node:fs'
import crypto from 'node:crypto'
import path from 'node:path'
import {
  PLUGIN_ID, PROJECT_FILE, LIBRARY_FILE, MANIFEST_FILE, SELECTED_FILE,
  LIBRARY_DIRS, ASSET_LAYERS, DECISION_LAYERS, LAYER_DIR, LAYER_FILE,
  defaultRootDir, isSafeId, makeId, libraryDir, libSubDir, planDir, planHistoryDir,
  shotsDir, outputDir, projectJsonPath, manifestPath,
} from './paths.js'
export * from './paths.js'

export async function atomicWriteJson(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true })
  const tmp = `${file}.tmp-${process.pid}-${Math.random().toString(36).slice(2, 7)}`
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8')
  await fs.rename(tmp, file)
}

export async function readJson(file, fallback = null) {
  try { return JSON.parse(await fs.readFile(file, 'utf8')) } catch { return fallback }
}

export async function sha256File(file) {
  try {
    const buf = await fs.readFile(file)
    return crypto.createHash('sha256').update(buf).digest('hex')
  } catch { return '' }
}

export function sha256Text(text) {
  return crypto.createHash('sha256').update(String(text || '')).digest('hex')
}

const locks = new Map()
export function withDirLock(dir, fn) {
  const key = path.resolve(dir)
  const prev = locks.get(key) || Promise.resolve()
  const next = prev.catch(() => {}).then(fn)
  locks.set(key, next.finally(() => { if (locks.get(key) === next) locks.delete(key) }))
  return next
}

export async function ensureProject(root, meta = {}) {
  const abs = path.resolve(root)
  await fs.mkdir(abs, { recursive: true })
  for (const sub of LIBRARY_DIRS) await fs.mkdir(libSubDir(abs, sub), { recursive: true })
  await fs.mkdir(planDir(abs), { recursive: true })
  await fs.mkdir(planHistoryDir(abs), { recursive: true })
  await fs.mkdir(shotsDir(abs), { recursive: true })
  await fs.mkdir(outputDir(abs), { recursive: true })
  // 旧 runs/ 数据一次迁移到对象级结构，避免升级后丢数据。
  try {
    if ((await fs.stat(path.join(abs, 'runs'))).isDirectory()) {
      const objects = await import('./objects.js')
      await migrateLegacyRuns(abs, objects)
    }
  } catch { /* 无旧数据 */ }
  const cur = await readJson(projectJsonPath(abs), null)
  if (!cur) {
    const fresh = {
      version: 2, plugin: PLUGIN_ID, id: meta.id || makeId('proj'),
      title: meta.title || '', cwd: meta.cwd || '', owner: meta.owner || 'default',
      createdAt: Date.now(), updatedAt: Date.now(), targetSeconds: Number(meta.targetSeconds || 0),
      confirmations: {},
    }
    await atomicWriteJson(projectJsonPath(abs), fresh)
    return fresh
  }
  return cur
}

export async function readProject(root) { return readJson(projectJsonPath(root), null) }

export async function writeProject(root, project) {
  const next = { ...project, updatedAt: Date.now() }
  await atomicWriteJson(projectJsonPath(root), next)
  return next
}

// 旧 run 数据迁移（v1.5）：取 active run 的 L1.5/L4 → plan/，逐镜 → shots/ 首 Take，成片 → output/ 首版本；再移除 runs/。
export async function migrateLegacyRuns(root, objects) {
  const runsPath = path.join(path.resolve(root), 'runs')
  let ids = []
  try { ids = (await fs.readdir(runsPath)).filter((d) => isSafeId(d)) } catch { return false }
  if (!ids.length) { try { await fs.rm(runsPath, { recursive: true, force: true }) } catch {} return false }
  const proj = await readProject(root)
  const active = (proj?.activeRunId && ids.includes(proj.activeRunId)) ? proj.activeRunId : ids[ids.length - 1]
  const old = (sub, file) => path.join(runsPath, active, sub, file)
  const cp = async (src, dst) => { try { await fs.copyFile(src, dst) } catch {} }
  await cp(old('director', 'director_plan.json'), path.join(planDir(root), LAYER_FILE['L1.5']))
  await cp(old('storyboard', 'storyboard.json'), path.join(planDir(root), LAYER_FILE.L4))
  try {
    const shotFiles = (await fs.readdir(old('shots', ''))).filter((f) => /^shot_\d{3}\.json$/.test(f))
    for (const f of shotFiles) {
      const no = Number(f.match(/\d{3}/)[0])
      const rec = await readJson(old('shots', f), null)
      await objects.appendTake(root, no, rec || {}, rec?.mp4 || '')
    }
  } catch {}
  try {
    const out = await readJson(old('output', 'compose.json'), null)
    if (out?.path) await objects.appendVersion(root, out, out.path)
  } catch {}
  await fs.rm(runsPath, { recursive: true, force: true })
  return true
}

export async function readLibrary(root) { return readJson(path.join(libraryDir(root), LIBRARY_FILE), { version: 1, assets: [] }) }
export async function writeLibrary(root, lib) {
  const next = { ...lib, version: 1, plugin: PLUGIN_ID, updatedAt: Date.now() }
  await atomicWriteJson(path.join(libraryDir(root), LIBRARY_FILE), next)
  return next
}

export async function registerAsset(root, input = {}) {
  const filePath = String(input.path || '').trim()
  if (!filePath || !path.isAbsolute(filePath)) throw new Error(`资产必须是绝对路径：${filePath}`)
  const sha256 = input.sha256 || await sha256File(filePath)
  const lib = await readLibrary(root)
  const assets = Array.isArray(lib.assets) ? lib.assets : []
  const usages = normalizeUsages(input.usage)
  let found = assets.find((a) => a.path === filePath) || (sha256 ? assets.find((a) => a.sha256 === sha256) : null)
  if (found) {
    if (usages.length) found.usage = normalizeUsages([...(found.usage || []), ...usages])
    if (input.title && !found.title) found.title = String(input.title)
    if (input.setting_group && !found.setting_group) found.setting_group = String(input.setting_group)
    if (input.kind && !found.kind) found.kind = String(input.kind)
    if (input.caption && !found.caption) found.caption = String(input.caption)
    if (input.description) found.description = String(input.description)
    if (input.context_text) found.context_text = String(input.context_text)
    if (input.image_kind) found.image_kind = String(input.image_kind)
    if (input.unit_id) found.unit_id = String(input.unit_id)
    found.updatedAt = Date.now()
  } else {
    found = {
      asset_id: input.asset_id || makeId('asset'), path: filePath, sha256,
      kind: input.kind || 'image', usage: usages,
      title: input.title || '', caption: input.caption || '',
      description: input.description || '', context_text: input.context_text || '',
      image_kind: input.image_kind || '', unit_id: input.unit_id || '',
      setting_group: input.setting_group || '', createdAt: Date.now(),
    }
    assets.push(found)
  }
  lib.assets = assets
  await writeLibrary(root, lib)
  return found
}

export function normalizeUsages(list) {
  const allowed = new Set(['setting', 'overlay', 'reference', 'original', 'voice'])
  return [...new Set((Array.isArray(list) ? list : [list]).filter((x) => allowed.has(x)))]
}

export async function layerPath(root, layer, _runId = '', base = '') {
  const file = base || LAYER_FILE[layer] || `${layer.toLowerCase()}.json`
  if (ASSET_LAYERS.has(layer)) {
    const dir = layer === 'L2' ? libraryDir(root) : libSubDir(root, LAYER_DIR[layer])
    return path.join(dir, file)
  }
  if (DECISION_LAYERS.has(layer)) return path.join(planDir(root), file)
  if (layer === 'L5') {
    const m = String(base || file).match(/^shot_(\d{3})(?:\.json)?$/)
    const no = String(m ? Number(m[1]) : 1).padStart(3, '0')
    const sel = await readJson(path.join(shotsDir(root), `shot_${no}`, SELECTED_FILE), null)
    return path.join(shotsDir(root), `shot_${no}`, `${sel?.take || 'take_001'}.meta.json`)
  }
  const sel = await readJson(path.join(outputDir(root), SELECTED_FILE), null)
  // 成片多版本：base 可指向指定 version_NNN.meta.json，未传则用当前选中版本。
  return path.join(outputDir(root), base || `${sel?.version || 'version_001'}.meta.json`)
}

export async function readLayer(root, layer, _runId = '', base = '') {
  return readJson(await layerPath(root, layer, _runId, base), null)
}

export async function writeLayer(root, layer, data, opts = {}) {
  const file = await layerPath(root, layer, '', opts.base)
  const prev = await readJson(file, null)
  if (prev && opts.history !== false) {
    const dir = DECISION_LAYERS.has(layer) ? planHistoryDir(root) : libSubDir(root, 'history')
    const stamp = `${layer.replace('.', '')}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`
    await atomicWriteJson(path.join(dir, `${stamp}.json`), prev)
  }
  await atomicWriteJson(file, data)
  await recordManifest(root, { layer, file, ok: data?.ok !== false, at: Date.now() })
  return file
}

export async function recordManifest(root, entry) {
  const cur = await readJson(manifestPath(root), { version: 1, plugin: PLUGIN_ID, entries: [] })
  const entries = Array.isArray(cur.entries) ? cur.entries : []
  entries.push(entry)
  cur.entries = entries.slice(-1000)
  cur.updatedAt = Date.now()
  await atomicWriteJson(manifestPath(root), cur)
  return cur
}

export async function setConfirmation(root, layer) {
  const at = Date.now()
  const proj = await readProject(root)
  if (!proj) return null
  proj.confirmations = { ...(proj.confirmations || {}), [layer]: at }
  return writeProject(root, proj)
}

export function assertInsideRoot(root, target) {
  const abs = path.resolve(root)
  const file = path.resolve(target)
  const rel = path.relative(abs, file)
  if (rel.startsWith('..') || path.isAbsolute(rel)) throw new Error('路径越界')
  return file
}

export function findRootFromPath(targetPath) {
  if (!targetPath || !String(targetPath).trim()) return ''
  let cur = path.resolve(String(targetPath))
  try { if (!fsSync.statSync(cur).isDirectory()) cur = path.dirname(cur) } catch {
    if (path.extname(cur)) cur = path.dirname(cur)
  }
  for (let i = 0; i < 8; i++) {
    const p = path.join(cur, PROJECT_FILE)
    try {
      const j = JSON.parse(fsSync.readFileSync(p, 'utf8'))
      if (j && j.plugin === PLUGIN_ID) return cur
    } catch { /* 继续向上 */ }
    const parent = path.dirname(cur)
    if (parent === cur) break
    cur = parent
  }
  return ''
}
