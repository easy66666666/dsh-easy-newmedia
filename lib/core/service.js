// dsh-easy-newmedia — TypertRemoteService 远程方法（前端工作台专用，v1.5 对象级版本）。
// 网关签名约束：direct 远程方法参数必须是唯一标识符，禁止解构/默认值/rest。
import { TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol'
import {
  PLUGIN_ID, readLibrary, writeLibrary, readLayer,
  setConfirmation, normalizeUsages,
} from './store.js'
import {
  editObject, listSnapshots, revertSnapshot, listTakes, selectTake,
  listVersions, selectVersion,
} from './objects.js'
import { REMOTE_METHODS, resolveRoot, resolveCwd } from './rpc.js'
import { projectStatus } from './status.js'
import {
  listProjects, createProject, switchProject, renameProject,
  archiveProject, restoreProject, registerWorkspace,
} from './projects.js'
import { uploadMaterials } from './upload.js'
import { previewVisual } from './visual.js'
import { identityOf } from './owner.js'

export class NewMediaService extends TypertRemoteService {
  constructor(ctx) {
    super(ctx, PLUGIN_ID)
    this.ctx = ctx
  }
  async resolveRoot(args) { return resolveRoot(this.ctx, args || {}) }
  async status(args) {
    args = args || {}
    const root = await resolveRoot(this.ctx, { ...args, noCreate: true })
    return projectStatus(root, args)
  }
  async snapshot(args) {
    args = args || {}
    const root = await resolveRoot(this.ctx, { ...args, noCreate: true })
    return projectStatus(root, args)
  }
  async confirm(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    const r = await setConfirmation(root, args.layer)
    return { ok: Boolean(r), root, layer: args.layer }
  }
  async getLibrary(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    return { ok: true, root, library: await readLibrary(root), entities: await readLayer(root, 'L2', '', 'entities.json') }
  }
  async markAssetUsage(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    const lib = await readLibrary(root)
    const ids = new Set(args.assetIds || [])
    let touched = 0
    for (const a of (lib.assets || [])) {
      if (!ids.has(a.asset_id)) continue
      a.usage = args.mode === 'remove'
        ? (a.usage || []).filter((u) => !(args.usage || []).includes(u))
        : normalizeUsages([...(a.usage || []), ...(args.usage || [])])
      if (args.settingGroup) a.setting_group = args.settingGroup
      touched += 1
    }
    await writeLibrary(root, lib)
    return { ok: true, root, touched, library: lib }
  }
  async getLayer(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    return { ok: true, root, data: await readLayer(root, args.layer, '', args.base || '') }
  }
  // 结构化字段级编辑（object + id + patch），或整层 JSON 兜底（content）；留历史快照 + 标下游待复核。
  async editObject(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    if (!args.layer) return { ok: false, error: '缺少 layer' }
    let content = args.content
    if (typeof content === 'string') {
      try { content = JSON.parse(content) } catch (e) { return { ok: false, error: `JSON 格式错误：${e.message}` } }
    }
    try {
      return { ok: true, root, ...(await editObject(root, { ...args, content })) }
    } catch (e) {
      return { ok: false, error: e.message }
    }
  }
  async snapshots(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    return { ok: true, root, snapshots: await listSnapshots(root, args.layer || '') }
  }
  async revertSnapshot(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    try {
      const data = await revertSnapshot(root, args.layer, String(args.name || ''))
      return { ok: true, root, layer: args.layer, name: args.name, data }
    } catch (e) {
      return { ok: false, error: e.message }
    }
  }
  async takes(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    const shotNo = Number(args.shot_no) || 1
    return { ok: true, root, shot_no: shotNo, takes: await listTakes(root, shotNo) }
  }
  async selectTake(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    try {
      const meta = await selectTake(root, Number(args.shot_no) || 1, String(args.take || ''))
      return { ok: true, root, shot_no: Number(args.shot_no) || 1, take: args.take, meta }
    } catch (e) {
      return { ok: false, error: e.message }
    }
  }
  async versions(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    return { ok: true, root, versions: await listVersions(root) }
  }
  async selectVersion(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    try {
      const meta = await selectVersion(root, String(args.version || ''))
      return { ok: true, root, version: args.version, meta }
    } catch (e) {
      return { ok: false, error: e.message }
    }
  }
  async preview(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    return previewVisual(root, args)
  }
  async listProjects(args) {
    args = args || {}
    const id = identityOf(args)
    return listProjects({ ...id, includeDeleted: args.includeDeleted, workspace: args.workspace, workspaces: args.workspaces })
  }
  async createProject(args) {
    args = args || {}
    const cwd = String(args.workspace || '').trim() || resolveCwd(this.ctx, { exec: args.exec }) || args.cwd || ''
    return createProject({ ...args, cwd, owner: identityOf(args).owner })
  }
  async switchProject(args) {
    args = args || {}
    return switchProject(args.projectId, identityOf(args))
  }
  async renameProject(args) {
    args = args || {}
    return renameProject(args.projectId, args.title, identityOf(args))
  }
  async archiveProject(args) {
    args = args || {}
    return archiveProject(args.projectId, identityOf(args))
  }
  async restoreProject(args) {
    args = args || {}
    return restoreProject(args.projectId, identityOf(args))
  }
  // 登记工作区路径到工作台（不是登记项目）；targetWorkspace 可指定宿主列表之外的路径，补「没在工作台」的情况。
  // 项目文件夹在工作区内，扫目录自然呈现。
  async scanProjects(args) {
    args = args || {}
    const cwd = String(args.targetWorkspace || '').trim()
      || String(args.workspace || '').trim()
      || resolveCwd(this.ctx, { exec: args.exec }) || args.cwd || ''
    return registerWorkspace(cwd, identityOf(args))
  }
  async uploadMaterial(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    return uploadMaterials(this.ctx, root, args)
  }
}

export function markRemoteMethods() {
  const methods = [
    'resolveRoot', 'status', 'snapshot', 'confirm',
    'getLibrary', 'markAssetUsage', 'getLayer', 'editObject',
    'snapshots', 'revertSnapshot', 'takes', 'selectTake',
    'versions', 'selectVersion', 'preview',
    'listProjects', 'createProject', 'switchProject', 'renameProject',
    'archiveProject', 'restoreProject', 'scanProjects', 'uploadMaterial',
  ].map((method) => Object.freeze({ method, invocation: Object.freeze({ kind: 'direct' }) }))
  Object.defineProperty(NewMediaService.prototype, REMOTE_METHODS, {
    configurable: true,
    value: Object.freeze({ version: 1, methods: Object.freeze(methods) }),
  })
}
