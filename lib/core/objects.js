// dsh-easy-newmedia — 对象级版本原语（v1.5）：决策稿/固定资产快照回退、逐镜多 Take、成片多版本、改上游标下游。
import fs from 'node:fs/promises'
import path from 'node:path'
import {
  DECISION_LAYERS, PRODUCT_LAYERS, SELECTED_FILE, shotDir, outputDir, planDir, planHistoryDir,
  libSubDir, atomicWriteJson, readJson, recordManifest, layerPath, writeLayer,
  LAYER_FILE, libraryDir,
} from './store.js'
import { parseJsonLoose } from './storyboard-schema.js'

// 工具 schema 的 type:'json' 实际常传 JSON 字符串（模型与网关口径），统一在此解析。
function parseJsonArg(value, label) {
  if (typeof value !== 'string') return value
  try { return parseJsonLoose(value) } catch (err) {
    throw new Error(`${label} JSON 格式错误：${String(err?.message || err)}`)
  }
}

export async function snapshotLayer(root, layer, data) {
  const dir = DECISION_LAYERS.has(layer) ? planHistoryDir(root) : libSubDir(root, 'history')
  const stamp = `${layer.replace('.', '')}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`
  const file = path.join(dir, `${stamp}.json`)
  await atomicWriteJson(file, data)
  return file
}

export async function listSnapshots(root, layer = '') {
  const dirs = layer
    ? [DECISION_LAYERS.has(layer) ? planHistoryDir(root) : libSubDir(root, 'history')]
    : [planHistoryDir(root), libSubDir(root, 'history')]
  const out = []
  for (const dir of dirs) {
    let files = []
    try { files = (await fs.readdir(dir)).filter((f) => f.endsWith('.json')) } catch {}
    if (layer) {
      const prefix = layer.replace('.', '') + '-'
      files = files.filter((f) => f.startsWith(prefix) || f.startsWith(layer + '-'))
    }
    for (const f of files) {
      const full = path.join(dir, f)
      const stat = await fs.stat(full).catch(() => null)
      out.push({ layer: layer || f.split('-')[0], file: full, name: f, at: stat?.mtimeMs || 0 })
    }
  }
  return out.sort((a, b) => b.at - a.at)
}

export async function revertSnapshot(root, layer, name) {
  const dir = DECISION_LAYERS.has(layer) ? planHistoryDir(root) : libSubDir(root, 'history')
  const data = await readJson(path.join(dir, path.basename(name)), null)
  if (!data) throw new Error(`未找到历史快照：${name}`)
  await writeLayer(root, layer, data, { history: false })
  await markStale(root, layer)
  return data
}

export async function appendTake(root, shotNo, record = {}, mp4 = '') {
  const dir = shotDir(root, shotNo)
  await fs.mkdir(dir, { recursive: true })
  let existing = []
  try { existing = (await fs.readdir(dir)).filter((f) => /^take_\d{3}\.meta\.json$/.test(f)) } catch {}
  const take = `take_${String(existing.length + 1).padStart(3, '0')}`
  const src = mp4 || record.mp4 || ''
  let savedMp4 = src
  // 每个 Take 一份独立 mp4，后续重拍绝不覆盖旧 Take。
  if (src && path.isAbsolute(src)) {
    const target = path.join(dir, `${take}.mp4`)
    try {
      if (path.resolve(src) !== target && (await fs.stat(src)).isFile()) {
        await fs.copyFile(src, target)
        savedMp4 = target
      }
    } catch {}
  }
  const meta = { ...record, shot_no: Number(shotNo), take, mp4: savedMp4, createdAt: Date.now() }
  const metaFile = path.join(dir, `${take}.meta.json`)
  await atomicWriteJson(metaFile, meta)
  await atomicWriteJson(path.join(dir, SELECTED_FILE), { take, at: Date.now() })
  await recordManifest(root, { layer: 'L5', shot_no: Number(shotNo), take, file: metaFile, ok: true, at: Date.now() })
  return meta
}

export async function listTakes(root, shotNo) {
  const dir = shotDir(root, shotNo)
  const sel = await readJson(path.join(dir, SELECTED_FILE), null)
  let files = []
  try { files = (await fs.readdir(dir)).filter((f) => /^take_\d{3}\.meta\.json$/.test(f)).sort() } catch {}
  const out = []
  for (const f of files) {
    const take = f.replace('.meta.json', '')
    out.push({ take, selected: take === sel?.take, ...(await readJson(path.join(dir, f), {})) })
  }
  return out
}

export async function selectTake(root, shotNo, take) {
  const meta = await readJson(path.join(shotDir(root, shotNo), `${take}.meta.json`), null)
  if (!meta) throw new Error(`未找到第 ${shotNo} 镜的 ${take}`)
  await atomicWriteJson(path.join(shotDir(root, shotNo), SELECTED_FILE), { take, at: Date.now() })
  return meta
}

export async function appendVersion(root, record = {}, finalPath = '') {
  const dir = outputDir(root)
  await fs.mkdir(dir, { recursive: true })
  let existing = []
  try { existing = (await fs.readdir(dir)).filter((f) => /^version_\d{3}\.meta\.json$/.test(f)) } catch {}
  const version = `version_${String(existing.length + 1).padStart(3, '0')}`
  const src = finalPath || record.path || ''
  let savedPath = src
  // 每个成片版本一份独立 mp4，后续合成绝不覆盖旧版本。
  if (src && path.isAbsolute(src)) {
    const target = path.join(dir, `${version}.mp4`)
    try {
      if (path.resolve(src) !== target && (await fs.stat(src)).isFile()) {
        await fs.copyFile(src, target)
        savedPath = target
      }
    } catch {}
  }
  const meta = { ...record, version, path: savedPath, createdAt: Date.now() }
  await atomicWriteJson(path.join(dir, `${version}.meta.json`), meta)
  await atomicWriteJson(path.join(dir, SELECTED_FILE), { version, at: Date.now() })
  await recordManifest(root, { layer: 'L6', version, file: meta.path, ok: meta.ok !== false, at: Date.now() })
  return meta
}

export async function listVersions(root) {
  const dir = outputDir(root)
  const sel = await readJson(path.join(dir, SELECTED_FILE), null)
  let files = []
  try { files = (await fs.readdir(dir)).filter((f) => /^version_\d{3}\.meta\.json$/.test(f)).sort() } catch {}
  const out = []
  for (const f of files) {
    const version = f.replace('.meta.json', '')
    out.push({ version, selected: version === sel?.version, ...(await readJson(path.join(dir, f), {})) })
  }
  return out
}

export async function selectVersion(root, version) {
  const meta = await readJson(path.join(outputDir(root), `${version}.meta.json`), null)
  if (!meta) throw new Error(`未找到成片版本 ${version}`)
  await atomicWriteJson(path.join(outputDir(root), SELECTED_FILE), { version, at: Date.now() })
  return meta
}

export async function markStale(root, layer) {
  const file = path.join(path.resolve(root), 'stale.json')
  const cur = await readJson(file, {})
  cur[layer] = Date.now()
  await atomicWriteJson(file, cur)
  return cur
}
export async function readStale(root) { return readJson(path.join(path.resolve(root), 'stale.json'), {}) }

// 在顶层或一层包裹对象（如 L1.5 的 director_plan.scenes）中定位对象数组。
function findObjectArray(full, objKey) {
  if (!full || typeof full !== 'object') return null
  // L0 的 units.json 顶层就是数组，object 传 'units' / 'array' / 'items' 时直接定位它。
  if (Array.isArray(full)) {
    return !objKey || ['units', 'array', 'items'].includes(String(objKey)) ? full : null
  }
  if (!objKey) return null
  const segs = String(objKey).split('.')
  const direct = segs.reduce((acc, k) => (acc && typeof acc === 'object' ? acc[k] : undefined), full)
  if (Array.isArray(direct)) return direct
  const leaf = segs[segs.length - 1]
  if (Array.isArray(full[leaf])) return full[leaf]
  for (const val of Object.values(full)) {
    if (val && typeof val === 'object' && !Array.isArray(val) && Array.isArray(val[leaf])) return val[leaf]
  }
  return null
}

// 各层允许 content 整层写入的层内文件白名单；未命中时禁止静默落到层默认文件。
const LAYER_CONTENT_FILES = {
  L0: ['units.json', 'parse_job.json'],
  L1: ['story_script.json'],
  L2: ['entities.json', 'reviews.json'],
  L3: ['voice_bindings.json'],
  'L1.5': ['director_plan.json'],
  L4: ['storyboard.json'],
}

// 把 object 名解析成层内文件名；解析不到就明确报错，绝不让 content 静默覆盖 entities.json。
async function resolveContentBase(root, layer, objKey, base) {
  if (base) return base
  const key = String(objKey || '').trim()
  if (!key) throw new Error(`content 整层编辑必须传 base 指定层内文件名（${(LAYER_CONTENT_FILES[layer] || [LAYER_FILE[layer]]).join(' / ')}）`)
  const file = key.endsWith('.json') ? key : `${key}.json`
  const allowed = LAYER_CONTENT_FILES[layer] || (LAYER_FILE[layer] ? [LAYER_FILE[layer]] : [])
  if (!allowed.includes(file)) {
    throw new Error(`content 整层编辑的 object="${key}" 不对应 ${layer} 的层内文件；请传 base（可选 ${allowed.join(' / ')}），禁止静默写入 ${LAYER_FILE[layer] || '默认文件'}`)
  }
  // reviews.json 首次可能尚未生成，其余文件要求已存在，避免拼错文件名造出孤儿文件。
  if (file !== 'reviews.json' && layer === 'L2') {
    await fs.access(path.join(libraryDir(root), file)).catch(() => {
      throw new Error(`层内文件不存在：${file}`)
    })
  }
  return file
}

// 结构化字段级编辑：按 object + id + patch 修改单个对象字段，留历史快照 + 标下游。
// 也支持直接替换整层 JSON（base + content），作高阶兜底。
export async function editObject(root, opts = {}) {
  const { layer, object: objKey, id, base = '' } = opts
  const patch = parseJsonArg(opts.patch, 'patch')
  const content = parseJsonArg(opts.content, 'content')
  if (content && typeof content === 'object') {
    const contentBase = await resolveContentBase(root, layer, objKey, base)
    if (PRODUCT_LAYERS.has(layer)) {
      // 逐镜 Take / 成片版本的 meta 文件：直接写回指定目标，不混进固定资产历史快照。
      await atomicWriteJson(await layerPath(root, layer, '', contentBase), content)
    } else {
      await writeLayer(root, layer, content, { base: contentBase })
      await markStale(root, layer)
    }
    return { ok: true, layer, mode: 'content', base: contentBase }
  }
  const full = await readJson(await layerPath(root, layer, '', base), null)
  if (!full || typeof full !== 'object') throw new Error(`层 ${layer} 尚未就绪，无法编辑`)
  if (objKey && patch && typeof patch === 'object') {
    const list = findObjectArray(full, objKey)
    if (list) {
      const idx = list.findIndex((x) => String(
        x?.id ?? x?.unit_id ?? x?.entity_id ?? x?.beat_id ?? x?.shot_no ?? x?.asset_id ?? x?.scene_no ?? x?.outfit_id,
      ) === String(id))
      if (idx < 0) throw new Error(`未在 ${layer}.${objKey} 找到 id=${id}`)
      list[idx] = { ...list[idx], ...patch }
    } else {
      const bag = String(objKey).split('.').reduce((acc, k) => (acc && typeof acc === 'object' ? acc[k] : undefined), full)
      if (!bag || typeof bag !== 'object' || Array.isArray(bag)) {
        throw new Error(`未在 ${layer} 找到对象 ${objKey}`)
      }
      if (id !== undefined && id !== '') {
        if (!bag[id] || typeof bag[id] !== 'object') bag[id] = {}
        bag[id] = { ...bag[id], ...patch }
      } else Object.assign(bag, patch)
    }
    await writeLayer(root, layer, full, { base })
    await markStale(root, layer)
    return { ok: true, layer, mode: 'patch', object: objKey, id }
  }
  throw new Error('请提供 content（整层 JSON）或 object + patch（字段级编辑）')
}

// agent 侧对象级版本管理入口：历史快照回退 / 逐镜 Take 选版 / 成片版本选版。
export async function versionAction(root, opts = {}) {
  const { action } = opts
  switch (action) {
    case 'history':
      return { ok: true, action, snapshots: await listSnapshots(root, opts.layer || '') }
    case 'revert':
      return { ok: true, action, layer: opts.layer, name: opts.name, data: await revertSnapshot(root, opts.layer, String(opts.name || '')) }
    case 'takes': {
      const no = Number(opts.shot_no) || 1
      return { ok: true, action, shot_no: no, takes: await listTakes(root, no) }
    }
    case 'select_take': {
      const no = Number(opts.shot_no) || 1
      return { ok: true, action, shot_no: no, take: opts.take, meta: await selectTake(root, no, String(opts.take || '')) }
    }
    case 'versions':
      return { ok: true, action, versions: await listVersions(root) }
    case 'select_version':
      return { ok: true, action, version: opts.version, meta: await selectVersion(root, String(opts.version || '')) }
    default:
      throw new Error(`未知 action：${action}（可选 history / revert / takes / select_take / versions / select_version）`)
  }
}
