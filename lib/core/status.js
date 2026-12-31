// dsh-easy-newmedia — 横切状态工具：一次读回项目固定资产、决策稿当前生效版、逐镜 Take、成片版本、历史快照与待复核标记。
import {
  readProject, readLibrary, readLayer, LAYER_CATEGORY, ASSET_LAYERS,
  STAGES, LAYER_LABEL, ownerFromPath,
} from './store.js'
import {
  listSnapshots, listTakes, listVersions, readStale,
} from './objects.js'
import { confirmationState, detectImageDescriptions, nextUnconfirmedStage, summarizeGates } from './selfcheck.js'
import { listProjects, projectsInWorkspace, workspaceOfRoot } from './projects.js'
import { OVERLAY_SLOTS, SHOT_SIZES, CAMERA_MOVES } from './storyboard-schema.js'
import { readAudioRef } from './audio-ref.js'
import { VOICE_LABELS } from './tts-voices.js'
import { detectSettingReview } from './assets-review.js'

export const ENTITY_TYPE_OPTIONS = Object.freeze([
  { value: 'role', label: '人物' }, { value: 'creature', label: '动物/生物' },
  { value: 'scene', label: '场景' }, { value: 'prop', label: '道具' },
  { value: 'ui', label: '界面' }, { value: 'vfx', label: '特效' },
])
// 声音统一属「声音」大类，内部分两类：人物/动物音色（绑定实体）与背景音/特效音（声景/BGM）。
export const SOUND_CATEGORIES = Object.freeze([
  { value: 'voice', label: '人物/动物音色', desc: '绑定到人物或动物/生物实体的配音音色与样本' },
  { value: 'soundscape', label: '背景音/特效音', desc: '环境音、动作音效与 BGM，有参考优先采用，没给按分镜描述生成' },
])
// 兜底展示用（真值仍来自宿主 textToSpeech.snapshot()）：与当前 local-kokoro-zh 的 9 个音色一致。
export const VOICE_OPTIONS = Object.freeze(
  Object.entries(VOICE_LABELS).map(([value, label]) => ({ value, label: `${label}（${value}）` })),
)
export const USAGE_OPTIONS = Object.freeze([
  { value: 'original', label: '原始图' }, { value: 'setting', label: '设定图（衍生）' },
  { value: 'overlay', label: '浮层原图' }, { value: 'reference', label: '参考素材' },
  { value: 'audio_ref', label: '背景音效参考' }, { value: 'voice', label: '音色样本' },
])
export const IMAGE_KIND_OPTIONS = Object.freeze([
  '界面截图', '二维码', '单据表格', '流程示意', '人物参考', '动物参考', '场景参考', '道具参考', '特效参考', '其他',
])

// PDF 页面渲染图只是整页版面参考，不是从上传文件里抽出来的素材图；
// 兼容旧项目库里已登记的 pages/pNNN.png，避免继续出现在原始图页签和下拉里。
export function isPdfPageRender(a) {
  return /\/pages\/p\d+\.(png|jpe?g|webp|gif|bmp)$/i.test(String(a?.path || ''))
    || (Array.isArray(a?.tags) && a.tags.includes('page'))
}

// 素材层两分：原始图（用户上传/PDF 提取的真实图片）与衍生图（AI 生成的设定图 / turnaround / 分镜图）。
// 页面渲染图单列 'page'，不进任何素材下拉与图注目标。
export function assetBucket(a) {
  const p = String(a?.path || '')
  const usage = Array.isArray(a?.usage) ? a.usage : []
  if (isPdfPageRender(a)) return 'page'
  if (a?.kind === 'generated' || usage.includes('setting') || /\/setting\//.test(p)) return 'derived'
  return 'original'
}

const IMG_RE = /\.(png|jpe?g|webp|gif|bmp|heic)$/i
const AUDIO_RE = /\.(mp3|wav|m4a|aac|ogg)$/i

function shortLabel(a) {
  const desc = String(a?.description || '').trim()
  const title = String(a?.title || '').trim()
  if (title && desc) return `${title} · ${desc.slice(0, 36)}`
  return title || desc.slice(0, 48) || String(a?.path || '').split('/').slice(-2).join('/')
}

// 前端所有「修改」下拉的唯一数据源：只给人类看得懂的中文选项，不让人填内部 id / 路径。
export function buildOptions({ assets = [], entities = [], voices = [], units = [], story = {}, storyboard = {}, audioRef = {}, voiceOptions = null }) {
  const images = assets.filter((a) => IMG_RE.test(String(a?.path || '')))
  const originals = images.filter((a) => assetBucket(a) === 'original')
  const derived = images.filter((a) => assetBucket(a) === 'derived')
  const entityName = Object.fromEntries(entities.map((e) => [e.entity_id, e.canonical_name || e.entity_id]))
  // setting_group 形如 role_患者，界面只显示中文实体名，不露内部标识。
  const groupName = Object.fromEntries(entities.map((e) => [`${e.type}_${e.canonical_name || e.entity_id}`, e.canonical_name || e.entity_id]))
  const labelOf = (group) => groupName[group] || String(group || '').replace(/^(role|creature|scene|prop|ui|vfx)_/, '') || '设定图'
  const withThumb = (list) => list.map((a) => ({ value: a.path, label: shortLabel(a), asset_id: a.asset_id, thumb: a.path, name: a.title || '' }))
  return {
    entityTypes: ENTITY_TYPE_OPTIONS,
    soundCategories: SOUND_CATEGORIES,
    voiceOptions: voiceOptions && voiceOptions.length ? voiceOptions : VOICE_OPTIONS,
    usageOptions: USAGE_OPTIONS,
    imageKinds: IMAGE_KIND_OPTIONS,
    shotSizes: SHOT_SIZES,
    cameraMoves: CAMERA_MOVES,
    overlaySlots: OVERLAY_SLOTS,
    entities: entities.map((e) => ({
      value: e.entity_id,
      label: `${e.canonical_name || e.entity_id}（${ENTITY_TYPE_OPTIONS.find((t) => t.value === e.type)?.label || '实体'}）`,
      type: e.type,
      outfits: (Array.isArray(e.outfits) ? e.outfits : []).map((o) => ({
        value: o.outfit_id,
        label: `${e.canonical_name || e.entity_id} · ${o.label || o.outfit_id}（整套 turnaround）`,
      })),
    })),
    originalImages: withThumb(originals),
    settingImages: withThumb(derived.filter((a) => (a.usage || []).includes('setting'))).map((o) => {
      const a = derived.find((x) => x.path === o.value) || {}
      return { ...o, label: `${labelOf(a.setting_group)} · ${o.label}` }
    }),
    derivedImages: withThumb(derived),
    overlayImages: withThumb(images.filter((a) => assetBucket(a) === 'original' && (a.usage || []).includes('overlay'))),
    audioRefs: assets.filter((a) => AUDIO_RE.test(String(a?.path || ''))).map((a) => ({
      value: a.path, label: shortLabel(a), asset_id: a.asset_id,
    })),
    units: units.map((u) => ({ value: u.unit_id, label: u.title || u.unit_id })),
    beats: (story?.story_script?.beats || []).map((b) => ({ value: b.beat_id, label: `${b.title || b.beat_id}（${b.beat_id}）` })),
    shots: (storyboard?.shots || []).map((s) => ({
      value: s.shot_no, label: `第 ${s.shot_no} 镜 · ${String(s.visual_action || s.shot_narration || '').slice(0, 26)}`,
    })),
    entityName,
    audioRef,
  }
}

async function shotTakeSummary(root, shotNo) {
  return { shot_no: Number(shotNo), takes: await listTakes(root, shotNo) }
}

export async function projectStatus(root, opts = {}) {
  const visibility = {
    owner: opts.owner || ownerFromPath(opts.workspace || root) || '',
    isAdmin: opts.isAdmin === true,
    workspaceOwners: opts.workspaceOwners, workspaces: opts.workspaces,
  }
  const projectList = await listProjects(visibility)
  if (!root || !(await readProject(root))) {
    return {
      ok: false, empty: true, schema_version: 3,
      error: '当前工作区还没有项目，请点「新建项目」或「登记工作区到工作台」',
      root: root || '', workspace: opts.workspace || '',
      projects: projectList.projects, activeProjectId: projectList.activeProjectId,
      owner: visibility.owner, isAdmin: visibility.isAdmin,
    }
  }
  const project = await readProject(root)
  // 当前工作区 = 当前项目所在工作区（由会话 cwd 决定），绝不取账号默认区。
  const workspace = workspaceOfRoot(root)
  const workspaceProjects = workspace ? await projectsInWorkspace(workspace, visibility) : []
  const lib = await readLibrary(root)
  const units = (await readLayer(root, 'L0', '', 'units.json')) || []
  const story = await readLayer(root, 'L1', '', 'story_script.json')
  const entities = await readLayer(root, 'L2', '', 'entities.json')
  const voices = await readLayer(root, 'L3', '', 'voice_bindings.json')
  const director = await readLayer(root, 'L1.5')
  const storyboard = await readLayer(root, 'L4')
  const versions = await listVersions(root)
  const selectedVersion = versions.find((v) => v.selected) || versions[versions.length - 1]
  const snapshots = await listSnapshots(root)
  const stale = await readStale(root)
  const reviews = (await readLayer(root, 'L2', '', 'reviews.json')) || {}
  const gates = {
    ...(storyboard?.gates || {}),
    image_descriptions: detectImageDescriptions(lib.assets || [], units),
    setting_review: detectSettingReview(entities?.entities || [], reviews),
  }
  const audioRef = await readAudioRef(root)
  const options = buildOptions({
    assets: lib.assets || [], entities: entities?.entities || [], voices: voices?.bindings || [],
    units, story, storyboard: storyboard || {}, audioRef,
  })
  const shotNos = (storyboard?.shots || []).map((s) => Number(s.shot_no))
  const shotTakes = await Promise.all(shotNos.map((no) => shotTakeSummary(root, no)))
  const totalTakes = shotTakes.reduce((n, s) => n + s.takes.length, 0)
  const layers = {}
  for (const s of STAGES) {
    const ready = s === 'L0' ? units.length > 0
      : s === 'L1' ? Boolean(story?.story_script)
      : s === 'L2' ? Boolean(entities?.entities?.length)
      : s === 'L3' ? Boolean(voices?.bindings?.length)
      : s === 'L1.5' ? Boolean(director?.director_plan)
      : s === 'L4' ? Boolean(storyboard?.shots?.length)
      : s === 'L5' ? totalTakes > 0
      : versions.length > 0
    const history_count = snapshots.filter((h) => h.layer === s).length
    layers[s] = {
      label: LAYER_LABEL[s], category: LAYER_CATEGORY[s],
      scope: ASSET_LAYERS.has(s) ? 'project' : (s === 'L1.5' || s === 'L4') ? 'plan' : s === 'L5' ? 'shots' : 'output',
      ready, ok: ready ? (s === 'L4' ? storyboard?.ok !== false : true) : false,
      stale: Boolean(stale[s]), history_count,
      version_count: (s === 'L1.5' || s === 'L4') ? history_count + (ready ? 1 : 0)
        : s === 'L5' ? totalTakes : s === 'L6' ? versions.length : 0,
    }
  }
  return {
    ok: true, schema_version: 3, root, project,
    workspace, owner: project.owner || 'default', isAdmin: visibility.isAdmin,
    projects: projectList.projects, activeProjectId: projectList.activeProjectId,
    workspace_projects: workspaceProjects,
    library: {
      path: `${root}/library/library.json`,
      assets: lib.assets || [],
      asset_count: (lib.assets || []).length,
      setting_count: (lib.assets || []).filter((a) => (a.usage || []).includes('setting')).length,
      overlay_count: (lib.assets || []).filter((a) => (a.usage || []).includes('overlay')).length,
      original_count: options.originalImages.length,
      derived_count: options.derivedImages.length,
    },
    options,
    audio_ref: audioRef,
    setting_reviews: reviews,
    counts: {
      units: units.length, beats: story?.story_script?.beats?.length || 0,
      entities: entities?.entities?.length || 0, voices: voices?.bindings?.length || 0,
      scenes: director?.director_plan?.scenes?.length || 0,
      shots: storyboard?.shots?.length || 0,
      duration_sec: storyboard?.total_duration_sec || 0,
      takes: totalTakes, versions: versions.length,
    },
    gates, gate_summary: summarizeGates(gates),
    confirmations: confirmationState({ project, run: {} }),
    next_unconfirmed: nextUnconfirmedStage({ project, run: {} }),
    artifacts: {
      story_script: story?.path || '', entities: entities?.path || '',
      voice_bindings: voices?.path || '', director_plan: director?.path || '',
      storyboard: storyboard?.path || '', final_video: selectedVersion?.path || '',
    },
    snapshots, shot_takes: shotTakes, versions, stale,
    layers,
  }
}
