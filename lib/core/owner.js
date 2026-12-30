// dsh-easy-newmedia — 工作区级权限与权限资源点。
// 身份来源：前端读 /easy-workspace/api/list（宿主权威数据源），RPC 带 owner / isAdmin / workspaces 映射。
// 权限绑在工作区：owner 来自宿主 workspaces[].ownerName，管理员看全部；无账号系统时全部可见。
import path from 'node:path'
import { DEFAULT_OWNER, visibleProjects } from './projects.js'

export const PROJECT_POINT = {
  code: 'dsh-easy-newmedia.projects',
  name: '新媒体工作台工作区',
  description: '跨工作区项目目录的查看与管理（权限绑在工作区，管理员可看全部）',
}

// 软取账号插件的 rbac 服务；无账号系统返回 null，不报错。
export function getRbac(ctx) {
  try {
    const rbac = ctx?.get ? ctx.get('dsh-easy-account', false) : null
    if (rbac && typeof rbac.registerPoints === 'function') return rbac
  } catch { /* 账号插件未加载 */ }
  return null
}

// 幂等登记资源点到权限管理控制台。
export function registerProjectPoint(ctx) {
  const rbac = getRbac(ctx)
  if (!rbac) return false
  try {
    rbac.registerPoints('dsh-easy-newmedia', [PROJECT_POINT])
    return true
  } catch { return false }
}

// 宿主 workspaces[] -> { [absPath]: ownerName }，供后端按工作区判定权限。
export function workspaceOwnersOf(args = {}) {
  const map = {}
  const list = Array.isArray(args.workspaces) ? args.workspaces : []
  for (const w of list) {
    if (!w || typeof w !== 'object') continue
    const p = String(w.path || '').trim()
    const own = String(w.ownerName || w.owner || '').trim()
    if (p && own) map[path.resolve(p)] = own
  }
  return map
}

export function identityOf(args = {}) {
  const owner = String(args.owner || '').trim() || DEFAULT_OWNER
  const isAdmin = args.isAdmin === true || args.isAdmin === 'true'
  return { owner, isAdmin, workspaceOwners: workspaceOwnersOf(args) }
}

// 兜底过滤：按项目所在工作区的 owner 判定。
export function visible(projects, args = {}) {
  const id = identityOf(args)
  return visibleProjects(projects, id)
}
