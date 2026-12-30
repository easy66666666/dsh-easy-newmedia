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
import { describeProjectImages } from './image-describe.js'
import { reviewSettingImages } from './assets-review.js'
import { readAudioRef, writeAudioRef } from './audio-ref.js'
import { voiceOptionsOf } from './tts-voices.js'

export class NewMediaService extends TypertRemoteService {
  constructor(ctx) {
    super(ctx, PLUGIN_ID)
    this.ctx = ctx
  }
  async resolveRoot(args) { return resolveRoot(this.ctx, args || {}) }
  async status(args) {
    args = args || {}
    const root = await resolveRoot(this.ctx, { ...args, noCreate: true })
    const st = await projectStatus(root, args)
    return { ...st, options: { ...(st.options || {}), voiceOptions: voiceOptionsOf(this.ctx) } }
  }
  async snapshot(args) {
    return this.status(args)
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
  // 可视化表单编辑单张资产（标题 / 图描述 / 上下文 / 标签），不暴露整层 JSON。
  async updateAsset(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    if (!args.assetId) return { ok: false, error: '缺少 assetId' }
    const lib = await readLibrary(root)
    const asset = (lib.assets || []).find((a) => a.asset_id === args.assetId)
    if (!asset) return { ok: false, error: `未找到资产 ${args.assetId}` }
    const patch = args.patch && typeof args.patch === 'object' ? args.patch : {}
    for (const key of ['title', 'description', 'context_text', 'caption', 'setting_group', 'image_kind']) {
      if (Object.prototype.hasOwnProperty.call(patch, key)) asset[key] = String(patch[key] ?? '')
    }
    if (Array.isArray(patch.usage)) asset.usage = normalizeUsages(patch.usage)
    if (Array.isArray(patch.tags)) asset.tags = patch.tags.map(String)
    asset.updatedAt = Date.now()
    await writeLibrary(root, lib)
    return { ok: true, root, asset, library: lib }
  }
  // 手动强制重生成原图描述：看图 + 看上下文，写回 library.json；默认自动流程只补缺、不覆盖人工描述。
  async describeAssets(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    return { ok: true, root, ...(await describeProjectImages(this.ctx, root, {
      cwd: args.cwd, assetIds: args.assetIds, force: args.force === true,
    })) }
  }
  // 背景音效参考：有参考优先用，无参考则生成阶段按分镜描述自动铺环境音。
  async audioRef(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    if (args.readOnly) return { ok: true, root, audio_ref: await readAudioRef(root) }
    const next = await writeAudioRef(root, args)
    return { ok: true, root, audio_ref: await readAudioRef(root), saved: next }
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
  // 设定图逐张看图验收：通过/改词/重建，写回 reviews.json 与实体 review_status。
  async reviewSettingImages(args) {
    args = args || {}
    const root = await this.resolveRoot(args)
    try {
      return { ok: true, root, ...(await reviewSettingImages(root, args.items)) }
    } catch (e) {
      return { ok: false, root, error: e.message }
    }
  }
}

export function markRemoteMethods() {
  const methods = [
    'resolveRoot', 'status', 'snapshot', 'confirm',
    'getLibrary', 'markAssetUsage', 'updateAsset', 'describeAssets', 'audioRef', 'getLayer', 'editObject',
    'snapshots', 'revertSnapshot', 'takes', 'selectTake',
    'versions', 'selectVersion', 'preview',
    'listProjects', 'createProject', 'switchProject', 'renameProject',
    'archiveProject', 'restoreProject', 'scanProjects', 'uploadMaterial', 'reviewSettingImages',
  ].map((method) => Object.freeze({ method, invocation: Object.freeze({ kind: 'direct' }) }))
  Object.defineProperty(NewMediaService.prototype, REMOTE_METHODS, {
    configurable: true,
    value: Object.freeze({ version: 1, methods: Object.freeze(methods) }),
  })
}
