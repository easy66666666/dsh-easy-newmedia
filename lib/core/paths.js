// dsh-easy-newmedia — 对象级数据底座路径与常量（v1.5）。
// 完全对齐业界对象级版本模型：固定资产 library/ + 决策稿 plan/ + 逐镜多 Take shots/ + 成片多版本 output/。
// 目录即数据、无数据库、无 run 全量版本层。
import path from 'node:path'

export const PLUGIN_ID = 'dsh-easy-newmedia'
export const PROJECT_FILE = 'project.json'
export const LIBRARY_FILE = 'library.json'
export const ENTITIES_FILE = 'entities.json'
export const MANIFEST_FILE = 'manifest.json'
export const STALE_FILE = 'stale.json'
export const SELECTED_FILE = 'selected.json'

export const LIBRARY_DIRS = ['materials', 'source', 'story', 'original', 'text', 'overlay', 'setting', 'voice', 'history']
export const PLAN_DIRS = ['history']
export const ASSET_LAYERS = new Set(['L0', 'L1', 'L2', 'L3'])
export const DECISION_LAYERS = new Set(['L1.5', 'L4'])
export const PRODUCT_LAYERS = new Set(['L5', 'L6'])
export const PROJECT_LAYERS = ASSET_LAYERS // 兼容旧引用：固定资产层

export const LAYER_DIR = {
  L0: 'source', L1: 'story', 'L1.5': 'plan', L2: 'entities',
  L3: 'voice', L4: 'plan', L5: 'shots', L6: 'output',
}
export const LAYER_LABEL = {
  L0: '原始材料', L1: '故事剧本', 'L1.5': '导演规划', L2: '资产设定',
  L3: '音色', L4: '分镜', L5: '画面', L6: '成片',
}
export const LAYER_FILE = {
  L0: 'units.json', L1: 'story_script.json', 'L1.5': 'director_plan.json',
  L2: 'entities.json', L3: 'voice_bindings.json', L4: 'storyboard.json',
  L5: 'shot.json', L6: 'compose.json',
}
export const LAYER_CATEGORY = {
  L0: 'asset', L1: 'asset', L2: 'asset', L3: 'asset',
  'L1.5': 'decision', L4: 'decision', L5: 'product', L6: 'product',
}
export const STAGES = ['L0', 'L1', 'L2', 'L3', 'L1.5', 'L4', 'L5', 'L6']

export function defaultRootDir(cwd) {
  if (!cwd || !String(cwd).trim()) return ''
  return path.join(path.resolve(String(cwd)), PLUGIN_ID)
}
// 从路径约定 ~/.dsh/workspaces/<owner>/... 反推 owner；不在约定路径下返回空串。
export function ownerFromPath(p) {
  const m = path.resolve(String(p || '')).match(/[/\\]\.dsh[/\\]workspaces[/\\]([^/\\]+)/)
  return m ? m[1] : ''
}
export function isSafeId(id) {
  return typeof id === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{1,80}$/.test(id)
}
export function makeId(prefix = 'id') {
  const d = new Date()
  const p = (n, l = 2) => String(n).padStart(l, '0')
  const stamp = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`
  return `${prefix}_${stamp}_${Math.random().toString(36).slice(2, 6)}`
}
export function libraryDir(root) { return path.join(path.resolve(root), 'library') }
export function libSubDir(root, sub) {
  const out = path.join(libraryDir(root), sub)
  if (!LIBRARY_DIRS.includes(sub)) throw new Error(`非法的 library 子目录：${sub}`)
  return out
}
export function planDir(root) { return path.join(path.resolve(root), 'plan') }
export function planHistoryDir(root) { return path.join(planDir(root), 'history') }
export function assetsHistoryDir(root) { return libSubDir(root, 'history') }
export function shotsDir(root) { return path.join(path.resolve(root), 'shots') }
export function shotDir(root, shotNo) {
  return path.join(shotsDir(root), 'shot_' + String(shotNo).padStart(3, '0'))
}
export function outputDir(root) { return path.join(path.resolve(root), 'output') }
export function projectJsonPath(root) { return path.join(path.resolve(root), PROJECT_FILE) }
export function stalePath(root) { return path.join(path.resolve(root), STALE_FILE) }
export function manifestPath(root) { return path.join(path.resolve(root), MANIFEST_FILE) }
