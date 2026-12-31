// dsh-easy-newmedia — 宿主上下文辅助：会话工作区定位、SKILL 注册、文件流路由。
import path from 'node:path'
import fsSync from 'node:fs'
import { fileURLToPath } from 'node:url'
import { PLUGIN_ID, defaultRootDir, ownerFromPath, findRootFromPath, readProject, ensureProject, makeId } from './store.js'
import {
  resolveProjectRoot, activeProjectRoot, registerWorkspace,
  workspaceRoot, workspaceOfRoot, projectRootInWorkspace, activeProjectForWorkspace,
  createProject, DEFAULT_OWNER,
} from './projects.js'
import { serveMediaFile } from './media-file.js'

export { serveMediaFile }

export const REMOTE_METHODS = '@deepseek-ai/dsh-typert-protocol/remote-methods'

export function resolveCwd(ctx, opts = {}) {
  const { exec, sid } = opts || {}
  const agent = exec?.agent
  const session = agent?.session
  if (session) {
    for (const source of [agent?.ctx, ctx]) {
      if (!source) continue
      try {
        const wd = typeof source.get === 'function' ? source.get('workingDirectory') : source.workingDirectory
        if (!wd || typeof wd.get !== 'function') continue
        const cwd = wd.get(session)
        if (cwd && path.isAbsolute(cwd)) return path.resolve(cwd)
      } catch { /* 换下一个来源 */ }
    }
    for (const cand of [session.cwd, session.header?.cwd, session.header?.meta?.cwd]) {
      if (typeof cand === 'string' && path.isAbsolute(cand)) return path.resolve(cand)
    }
  }
  if (sid) {
    const sessions = ctx?.get ? ctx.get('sessions', false) : ctx?.sessions
    let s = null
    try { s = sessions?.get?.(sid) || null } catch { s = null }
    if (!s) { try { s = (sessions?.list?.() || []).find((x) => x?.id === sid) || null } catch { s = null } }
    if (s) {
      if (ctx) {
        try {
          const wd = typeof ctx.get === 'function' ? ctx.get('workingDirectory') : ctx.workingDirectory
          if (wd && typeof wd.get === 'function') {
            const cwd = wd.get(s)
            if (cwd && path.isAbsolute(cwd)) return path.resolve(cwd)
          }
        } catch { /* 继续 */ }
      }
      for (const cand of [s.cwd, s.header?.cwd, s.header?.meta?.cwd]) {
        if (typeof cand === 'string' && path.isAbsolute(cand)) return path.resolve(cand)
      }
    }
  }
  return ''
}

export async function resolveCwdAsync(ctx, opts = {}) {
  const live = resolveCwd(ctx, opts)
  if (live) return live
  const sid = opts && opts.sid
  if (!sid || !ctx?.get) return ''
  try {
    const sq = ctx.get('sessionQuery', false)
    if (sq && typeof sq.readSession === 'function') {
      const out = await sq.readSession(sid)
      const header = out?.session || out?.header || null
      for (const cand of [header?.cwd, header?.meta?.cwd]) {
        if (typeof cand === 'string' && path.isAbsolute(cand)) return cand
      }
    }
  } catch { /* 会话不存在或不可读时忽略 */ }
  return ''
}

// 数据根目录：project_id（扫工作区文件夹）> 显式 output_dir > 从路径反查 > 当前工作区的项目 > 工作区内兜底建一个。
// 唯一事实来源 = <cwd>/dsh-easy-newmedia/projects/<projId>/ 文件夹，右侧「工作区文件」可见。
export async function resolveRoot(ctx, opts = {}) {
  // 先算会话工作区：新工作区规范是 <工作区根>/<姓名>/...，工具执行上下文通常不带 owner，
  // 若直接默认 'default' 会把本人姓名下的工作区滤掉，导致 easy_project_status 找不到刚建的项目。
  const sid = String(opts.sid || opts.exec?.agent?.session?.id || '').trim()
  const cwd = String(opts.workspace || '').trim()
    || opts.cwd || resolveCwd(ctx, { exec: opts.exec, sid })
    || (sid ? await resolveCwdAsync(ctx, { sid }) : '')
  const inferredOwner = cwd
    ? (opts.workspaceOwners?.[path.resolve(cwd)] || ownerFromPath(cwd))
    : ''
  const owner = String(opts.owner || '').trim() || inferredOwner || DEFAULT_OWNER
  const vis = { owner, isAdmin: opts.isAdmin, workspaceOwners: opts.workspaceOwners, workspaces: opts.workspaces }
  const pid = typeof opts.project_id === 'string' ? opts.project_id.trim() : ''
  if (pid) {
    const found = await resolveProjectRoot(pid, vis)
    if (found) return found
    if (path.isAbsolute(pid) && await readProject(pid)) {
      await registerWorkspace(workspaceOfRoot(path.resolve(pid)))
      return path.resolve(pid)
    }
  }
  const explicitDir = typeof opts.output_dir === 'string' && opts.output_dir.trim()
    ? path.resolve(opts.output_dir.trim()) : ''
  // 人类/agent 常把 output_dir 填成「工作区插件根 <cwd>/dsh-easy-newmedia」，
  // 但工作台只扫 <cwd>/dsh-easy-newmedia/projects/*，落进插件根会导致界面看不到任务。
  // 该目录若无 project.json 就不是项目根，自动转由工作区规则建/选项目。
  const isWorkspacePluginRoot = Boolean(explicitDir && cwd
    && explicitDir === path.resolve(cwd, PLUGIN_ID)
    && !(await readProject(explicitDir)))
  if (explicitDir && !isWorkspacePluginRoot) return explicitDir
  const found = findRootFromPath(opts.path || opts.dir || '')
  if (found) { await registerWorkspace(workspaceOfRoot(found)); return found }

  // 前端传入的 workspace（来自宿主 /easy-workspace/api/list）优先于服务进程 cwd（已在函数开头算出）。
  if (cwd) {
    const ws = path.resolve(cwd)
    const inWs = await activeProjectForWorkspace(ws, vis)
    if (inWs) return inWs
    // 只读 RPC 默认绝不能凭空建项目文件夹：文件夹在就是有项目、没有就是没有。
    // 只有工具执行（withRoot 显式 noCreate:false）或显式新建项目才创建。
    if (opts.noCreate !== false) return ''
    const created = await createProject({ cwd: ws, owner, title: '' })
    if (created?.ok && created.project?.root) return created.project.root
    return projectRootInWorkspace(ws, makeId('proj'))
  }
  // 前端 RPC 不传 workspace 时（当前工作区由会话决定，而非账号默认区），
  // 沿用当前活跃项目所在文件夹——文件夹单一真相：活跃项目即当前工作区。
  // 只读 RPC 同样适用，但绝不凭空建项目。
  const active = await activeProjectRoot(vis)
  if (active) return active
  if (opts.noCreate !== false) return ''
  return defaultRootDir('')
}

export function registerMediaRoute(ctx, routePath = '/dsh-easy-newmedia/file') {
  return ctx.effect(() => ctx.webServer.register({
    kind: 'exact', path: routePath,
    handler: (req, res) => serveMediaFile(ctx, req, res),
  }), 'newmedia: media file stream route')
}

// 注册工作台 SKILL.md（宿主 skills 服务用 registerProvider 契约）。
export function registerWorkbenchSkill(ctx) {
  const skills = ctx.get ? ctx.get('skills', false) : ctx.skills
  if (!skills || typeof skills.registerProvider !== 'function') return () => {}
  const pluginRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
  const skillFile = path.join(pluginRoot, 'SKILL.md')
  if (!fsSync.existsSync(skillFile)) return () => {}
  const DEFAULT_DESC = '新媒体工作台总控 SOP：素材解析→故事→资产→音色→导演规划→分镜→画面→成片'
  const provider = () => ({
    name: PLUGIN_ID,
    async list() {
      let description = DEFAULT_DESC
      try {
        const md = fsSync.readFileSync(skillFile, 'utf8')
        const m = md.match(/^description:\s*(.+)$/m)
        if (m) description = m[1].replace(/^["']|["']$/g, '')
      } catch { /* 用默认描述 */ }
      return {
        candidates: [{
          name: PLUGIN_ID, description,
          invocation: { modelInvocable: true, userInvocable: true },
          provider: PLUGIN_ID, source: 'bundled', rank: 95,
          resourceBase: { kind: 'directory', path: pluginRoot },
          locator: skillFile,
        }],
        complete: true,
      }
    },
    async get(candidate) {
      const content = fsSync.readFileSync(skillFile, 'utf8')
      const { rank: _r, locator: _l, ...summary } = candidate
      return { ...summary, content }
    },
  })
  try {
    return skills.registerProvider(provider) || (() => {})
  } catch { return () => {} }
}
