// dsh-easy-newmedia — 工作区路径清单 + 文件夹单一真相。
// 唯一事实来源 = 文件系统：<workspace>/dsh-easy-newmedia/projects/* 下每个含 project.json 的文件夹即一个项目。
// ~/.dsh/dsh-easy-newmedia/projects.json 只记录「工作区路径」（供左侧跨工作区扫描），不存项目条目、不存产物。
// 权限绑在工作区：owner 来自宿主 /easy-workspace/api/list 的 workspaces[].ownerName 映射，管理员看全部。
import os from 'node:os'
import path from 'node:path'
import fs from 'node:fs/promises'
import {
  PLUGIN_ID, defaultRootDir, ensureProject, readProject, writeProject, readJson,
  atomicWriteJson, withDirLock, makeId, isSafeId, readLayer,
} from './store.js'
import { listTakes, listVersions } from './objects.js'

export const REGISTRY_DIR = process.env.NM_REGISTRY_DIR || path.join(os.homedir(), '.dsh', PLUGIN_ID)
export const INDEX_FILE = process.env.NM_INDEX_FILE || path.join(REGISTRY_DIR, 'projects.json')
export const DEFAULT_OWNER = 'default'

export function workspaceRoot(cwd) { return defaultRootDir(cwd) }
export function workspaceProjectsRoot(cwd) {
  const wr = workspaceRoot(cwd)
  return wr ? path.join(wr, 'projects') : ''
}
export function workspaceTrashRoot(cwd) {
  const wr = workspaceRoot(cwd)
  return wr ? path.join(wr, '.trash') : ''
}
export function projectRootInWorkspace(cwd, id) {
  const base = workspaceProjectsRoot(cwd)
  return base ? path.join(base, id) : ''
}

// 工作区路径清单（v2）：{ version:2, workspaces:[absPath...], activeProjectId }。
// 兼容 v1：从旧 projects[] 提取去重 workspace 路径，迁移后不再写项目条目。
export async function readIndex(file = INDEX_FILE) {
  const raw = await readJson(file, null)
  if (!raw || typeof raw !== 'object') return { version: 2, workspaces: [], activeProjectId: '' }
  if (raw.version === 2 && Array.isArray(raw.workspaces)) {
    return { version: 2, workspaces: dedupePaths(raw.workspaces), activeProjectId: raw.activeProjectId || '' }
  }
  const ws = new Set()
  for (const p of (Array.isArray(raw.projects) ? raw.projects : [])) {
    if (p && p.workspace) ws.add(path.resolve(p.workspace))
  }
  const idx = { version: 2, workspaces: [...ws], activeProjectId: raw.activeProjectId || '' }
  await writeIndex(idx, file)
  return idx
}

export async function writeIndex(idx, file = INDEX_FILE) {
  const next = {
    version: 2,
    activeProjectId: idx.activeProjectId || '',
    workspaces: dedupePaths(idx.workspaces || []),
    updatedAt: Date.now(),
  }
  await atomicWriteJson(file, next)
  return next
}

function dedupePaths(list) {
  const seen = new Set()
  const out = []
  for (const p of list || []) {
    if (typeof p !== 'string' || !p.trim()) continue
    const abs = path.resolve(p.trim())
    if (!seen.has(abs)) { seen.add(abs); out.push(abs) }
  }
  return out
}

// 工作区 owner 判定：宿主映射优先，其次路径约定 ~/.dsh/workspaces/<owner>/...，再降级 default。
export function workspaceOwnerOf(ws, opts = {}) {
  const abs = path.resolve(ws)
  const map = opts.workspaceOwners || {}
  if (map[abs]) return String(map[abs])
  const m = abs.match(/[/\\]\.dsh[/\\]workspaces[/\\]([^/\\]+)/)
  if (m) return m[1]
  return DEFAULT_OWNER
}

export function visibleWorkspaces(paths, opts = {}) {
  const isAdmin = opts.isAdmin === true
  const owner = String(opts.owner || '').trim()
  if (isAdmin || !owner) return [...paths]
  return [...paths].filter((p) => workspaceOwnerOf(p, opts) === owner)
}

// 兼容旧调用：按项目所在工作区的 owner 过滤。
export function visibleProjects(projects, opts = {}) {
  const isAdmin = opts.isAdmin === true
  const owner = String(opts.owner || '').trim()
  if (isAdmin || !owner) return projects
  return projects.filter((p) => workspaceOwnerOf(p.workspace || '', opts) === owner)
}

async function enrich(root, workspace, activeId = '') {
  const proj = await readProject(root)
  if (!proj) return null
  const id = proj.id || path.basename(root)
  const sum = {
    id, title: proj.title || path.basename(root),
    owner: proj.owner || workspaceOwnerOf(workspace),
    workspace, root,
    active: id === activeId, deletedAt: 0,
    createdAt: proj.createdAt || 0, updatedAt: proj.updatedAt || 0,
    counts: { units: 0, entities: 0, shots: 0, takes: 0, versions: 0 },
  }
  try {
    const units = await readLayer(root, 'L0', '', 'units.json')
    const entities = await readLayer(root, 'L2', '', 'entities.json')
    const sb = await readLayer(root, 'L4')
    const shots = Array.isArray(sb?.shots) ? sb.shots : []
    const takes = await Promise.all(shots.map((s) => listTakes(root, s.shot_no)))
    const versions = await listVersions(root)
    sum.counts = {
      units: Array.isArray(units) ? units.length : 0,
      entities: entities?.entities?.length || 0,
      shots: shots.length,
      takes: takes.reduce((n, list) => n + list.length, 0),
      versions: versions.length,
    }
  } catch { /* 统计读取失败时保留 0 */ }
  return sum
}

// 扫描单个工作区下的项目文件夹：文件夹在且有 project.json 才是项目。
export async function discoverProjects(cwd, opts = {}) {
  const ws = path.resolve(String(cwd || '').trim())
  const base = workspaceProjectsRoot(ws)
  if (!base) return []
  let dirs = []
  try { dirs = await fs.readdir(base, { withFileTypes: true }) } catch { return [] }
  const activeId = opts.activeProjectId || ''
  const found = await Promise.all(dirs
    .filter((d) => d.isDirectory() && isSafeId(d.name))
    .map((d) => enrich(path.join(base, d.name), ws, activeId)))
  return found.filter(Boolean).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
}

export async function projectsInWorkspace(cwd, opts = {}) {
  const ws = path.resolve(String(cwd || '').trim())
  if (!ws || !visibleWorkspaces([ws], opts).length) return []
  return discoverProjects(ws, opts)
}

export async function activeProjectForWorkspace(cwd, opts = {}) {
  const list = await projectsInWorkspace(cwd, opts)
  if (!list.length) return ''
  const active = list.find((p) => p.active)
  return (active || list[0]).root
}
export async function listProjects(opts = {}) {
  const idx = await readIndex()
  const extra = opts.workspaces && Array.isArray(opts.workspaces)
    ? opts.workspaces.map((w) => (typeof w === 'string' ? w : w && w.path)).filter(Boolean)
    : []
  const all = dedupePaths([...idx.workspaces, ...extra, opts.workspace || ''])
  const shown = visibleWorkspaces(all, opts)
  const nested = await Promise.all(shown.map((ws) => discoverProjects(ws, { activeProjectId: idx.activeProjectId })))
  const projects = nested.flat()
  return {
    ok: true, activeProjectId: idx.activeProjectId,
    projects, workspaces: shown, index: INDEX_FILE, total: projects.length,
  }
}

// 登记「工作区路径」到工作台（右侧按钮语义）：只加路径，不建项目、不搬产物。
export async function registerWorkspace(cwd, opts = {}) {
  const ws = path.resolve(String(cwd || '').trim())
  if (!ws) return { ok: false, error: '缺少工作区路径' }
  return withDirLock(REGISTRY_DIR, async () => {
    const idx = await readIndex()
    if (!idx.workspaces.includes(ws)) idx.workspaces.push(ws)
    await writeIndex(idx)
    return { ok: true, workspace: ws, workspaces: idx.workspaces, projects: await discoverProjects(ws, { activeProjectId: idx.activeProjectId }) }
  })
}

export async function createProject(opts = {}) {
  const rawTitle = String(opts.title || '').trim()
  const cwd = path.resolve(String(opts.cwd || '').trim())
  if (!cwd) return { ok: false, error: '缺少工作区 cwd，无法在工作区内创建项目' }
  const owner = String(opts.owner || DEFAULT_OWNER).trim() || DEFAULT_OWNER
  return withDirLock(REGISTRY_DIR, async () => {
    const idx = await readIndex()
    const existing = await discoverProjects(cwd)
    const id = makeId('proj')
    const root = projectRootInWorkspace(cwd, id)
    const title = rawTitle || `未命名项目 ${existing.length + 1}`
    await ensureProject(root, { id, title, cwd, owner })
    if (!idx.workspaces.includes(cwd)) idx.workspaces.push(cwd)
    idx.activeProjectId = id
    await writeIndex(idx)
    return { ok: true, project: await enrich(root, cwd, id) }
  })
}

// 在已登记工作区里定位某个项目文件夹（文件夹即真相）。
export async function findProjectRoot(projectId, opts = {}) {
  const id = String(projectId || '').trim()
  if (!id || !isSafeId(id)) return ''
  const idx = await readIndex()
  const extra = opts.workspaces && Array.isArray(opts.workspaces)
    ? opts.workspaces.map((w) => (typeof w === 'string' ? w : w && w.path)).filter(Boolean)
    : []
  for (const ws of dedupePaths([...idx.workspaces, ...extra, opts.workspace || ''])) {
    const root = projectRootInWorkspace(ws, id)
    try {
      const stat = await fs.stat(root)
      if (stat.isDirectory() && await readProject(root)) return root
    } catch { /* 换下一个工作区 */ }
  }
  return ''
}

export async function resolveProjectRoot(projectId, opts = {}) {
  return findProjectRoot(projectId, opts)
}

export async function switchProject(projectId, opts = {}) {
  const root = await findProjectRoot(projectId, opts)
  if (!root) return { ok: false, error: `项目不存在：${projectId}` }
  return withDirLock(REGISTRY_DIR, async () => {
    const idx = await readIndex()
    idx.activeProjectId = projectId
    await writeIndex(idx)
    return { ok: true, activeProjectId: projectId, project: await enrich(root, workspaceOfRoot(root), projectId) }
  })
}

export async function renameProject(projectId, title, opts = {}) {
  const nextTitle = String(title || '').trim()
  if (!nextTitle) return { ok: false, error: '项目名称不能为空' }
  const root = await findProjectRoot(projectId, opts)
  if (!root) return { ok: false, error: `项目不存在：${projectId}` }
  const proj = await readProject(root)
  if (!proj) return { ok: false, error: `项目不存在：${projectId}` }
  await writeProject(root, { ...proj, title: nextTitle, updatedAt: Date.now() })
  const ws = workspaceOfRoot(root)
  return { ok: true, project: await enrich(root, ws, projectId) }
}

// 归档：把项目文件夹移出 projects/ 到同工作区 .trash/，projects/ 下即不再有该项目。
export async function archiveProject(projectId, opts = {}) {
  return withDirLock(REGISTRY_DIR, async () => {
    const root = await findProjectRoot(projectId, opts)
    if (!root) return { ok: false, error: `项目不存在：${projectId}` }
    const ws = workspaceOfRoot(root)
    const trash = path.join(workspaceTrashRoot(ws), path.basename(root))
    await fs.mkdir(path.dirname(trash), { recursive: true })
    await fs.rename(root, trash)
    const idx = await readIndex()
    if (idx.activeProjectId === projectId) idx.activeProjectId = ''
    await writeIndex(idx)
    return { ok: true, archived: projectId }
  })
}

export async function restoreProject(projectId, opts = {}) {
  const idx = await readIndex()
  const extra = opts.workspaces && Array.isArray(opts.workspaces)
    ? opts.workspaces.map((w) => (typeof w === 'string' ? w : w && w.path)).filter(Boolean)
    : []
  for (const ws of dedupePaths([...idx.workspaces, ...extra, opts.workspace || ''])) {
    const trash = path.join(workspaceTrashRoot(ws), projectId)
    const root = projectRootInWorkspace(ws, projectId)
    try {
      if (!await readProject(trash)) continue
      await fs.mkdir(path.dirname(root), { recursive: true })
      await fs.rename(trash, root)
      idx.activeProjectId = projectId
      await writeIndex(idx)
      return { ok: true, project: await enrich(root, ws, projectId) }
    } catch { /* 换下一个工作区 */ }
  }
  return { ok: false, error: `项目不在回收站：${projectId}` }
}

export async function activeProjectRoot(opts = {}) {
  const idx = await readIndex()
  if (idx.activeProjectId) {
    const root = await findProjectRoot(idx.activeProjectId, opts)
    if (root) return root
  }
  const all = dedupePaths([...idx.workspaces, opts.workspace || ''])
  const lists = await Promise.all(all.map((ws) => discoverProjects(ws)))
  const first = lists.flat().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0]
  if (first) {
    idx.activeProjectId = first.id
    await writeIndex(idx)
    return first.root
  }
  return ''
}


export function workspaceOfRoot(root) {
  // root = <cwd>/dsh-easy-newmedia/projects/<projId>
  return path.resolve(root, '..', '..', '..')
}