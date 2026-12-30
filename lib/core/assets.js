// dsh-easy-newmedia — L2 资产层（项目级身份源，资产先行的核心）。
// 实体与服装规整已拆到 assets-normalize.js（本文件 re-export 保持兼容）。
// 设定图 / 浮层原图 / 设定文 三分离；事实与提案分离；盘点已有原图优先，只补缺走 I2I。
import path from 'node:path'
import { runAgentAnalysis } from './agent-loop.js'
import { readLayer, writeLayer, readLibrary, registerAsset, libSubDir, ensureProject, readProject } from './store.js'
import { capabilityErrorMessage } from './adapter.js'
import { pickSubmittedAudioRef, writeAudioRef } from './audio-ref.js'
import { backfillSettingShots, normalizeEntities, normalizeOutfit, turnaroundPrompt } from './assets-normalize.js'
import { VISUAL_TEXT_GUARD, VISUAL_NO_INVENT, visualAnchorsFromFacts } from './visual-anchors.js'

export {
  ENTITY_TYPES, OUTFIT_VIEWS, OUTFIT_ANCHOR_MAX,
  backfillSettingShots, normalizeEntities, normalizeOutfit, turnaroundPrompt,
} from './assets-normalize.js'

// 设定图按实体类型命名，scene/prop/vfx 不叫「身份设定图」，避免资产页标签误导。
const SETTING_TITLE_BY_TYPE = {
  role: '身份设定图', creature: '身份设定图',
  scene: '场景主视角', prop: '道具单图', vfx: '特效参考图',
}

// 设定图逐张验收要点：补图成功 ≠ 身份正确，模型必须打开 path 看图核对后再往下走。
const REVIEW_CHECKS = {
  identity: [
    '核对脸型/五官/发型或物体结构是否与 appearance_text.facts 一致，不臆造无关物品',
    '中性灰底、均光、无文字/水印/多余道具',
  ],
  turnaround: [
    '核对整套正面/侧面/背面/3/4 同高等高、同一时刻同一造型',
    '逐条核对 anchors 从头到脚全部出现，invariant（脸型/五官/体型/发型锚点）未变',
    '中性灰底、无文字/水印/多余道具',
  ],
}

function submitTool() {
  return {
    name: 'nm_assets_submit',
    description: '提交全剧实体清单、设定图需求与可选的背景音效参考。',
    parameters: {
      entities: { type: 'json', description: '实体数组' },
      audio_ref: { type: 'json', description: '（可选）材料给出的背景音效/环境音/BGM 参考，字符串或 {description,bgm,path}' },
    },
    execute: () => ({ ok: true }),
  }
}

// 盘点已有库：原图能用的贴 usage:setting，不重复生图。
export function matchExistingSettings(entities, assets) {
  const settingAssets = assets.filter((a) => (a.usage || []).includes('setting'))
  const matched = []
  for (const e of entities) {
    const names = [e.canonical_name, ...(e.aliases || [])].map((s) => String(s).toLowerCase()).filter(Boolean)
    const group = `${e.type}_${e.canonical_name}`
    for (const a of settingAssets) {
      const hay = `${a.title || ''} ${a.setting_group || ''} ${a.caption || ''}`.toLowerCase()
      if (names.some((n) => hay.includes(n)) || String(a.setting_group || '') === group) {
        if (!e.setting_image_paths.includes(a.path)) e.setting_image_paths.push(a.path)
        matched.push({ entity_id: e.entity_id, asset_id: a.asset_id, path: a.path })
      }
    }
  }
  return matched
}

export async function extractAssets(ctx, root, opts = {}, exec) {
  await ensureProject(root, { cwd: opts.cwd })
  const story = await readLayer(root, 'L1', '', 'story_script.json')
  if (!story?.story_script?.beats?.length) throw new Error('L1 故事脚本未就绪：请先执行 easy_story_build')
  const units = (await readLayer(root, 'L0', '', 'units.json')) || []
  const lib = await readLibrary(root)
  const instruction = [
    '你是新媒体工作台的「资产提取」节点。从已确认故事脚本派生全剧唯一身份源。',
    '业界两层模型，绝不混成一层：① 实体层（回答「这是谁/是什么」）分 6 类，每个实体必须显式写 `type` 字段（字段名就是 type，不是 entity_type / entityType，值只能取：role 人物 / creature 动物·生物 / scene 场景 / prop 道具 / ui 界面（手机界面/单据/二维码，走 overlay 浮层原图，不是 H3 设定图）/ vfx 特效（光效/烟雾/粒子等视觉特效））；② 素材层（回答「有哪些文件」）另分原始图（用户上传/PDF 提取）与衍生图（AI 生成的设定图/turnaround/分镜图），通过绑定挂到实体，不把「原始图/衍生图」登记成实体。',
    '服装不独立成实体、也不拆妆容/发型/内搭/主服/鞋/配饰六项：挂在 role 下 outfits[]，每套 = 穿好整套的多角度 turnaround（views 固定正面/侧面/背面/3/4）+ 3–5 条从头到脚的可观测文字锚点 anchors + invariant（换装不改脸的身份锚点），身份与服装分开。',
    'appearance_text 必须事实与提案分离：facts 忠于剧本明确事实且必填（不可只写 proposals 或把事实全放 proposals），proposals 标待确认的美术补足。',
    'setting_shots 列设定图清单，必须与 fillImages 的实际生成路径一一对应，禁止列实现不了的项：每项写简短中文字符串或带 label/name 的对象；role 写「身份设定图」+ 每套服装「${label} 穿好整套多角度 turnaround」、creature 写「身份设定图」、scene 写「场景主视角」、prop 写「道具单图」、vfx 写「特效参考图」、ui 写「原始嵌入图」。不要写「面部近景」「正侧背三视图」「时段变体」——插件不生成这些图。',
    'ui 界面实体必须在 overlay_refs 中填写所关联的 L0 浮层原图绝对路径数组（从「设定库已有资产」里 usage 含 overlay 的项选，可多选，至少 1 张，禁止留空数组）；这是界面实体与原始图之间唯一的机器可读连接，不生成设定图；留空或路径无效会被 warnings 明确报出。',
    'appearance_text.facts 是叙述性设定文（含剧情/电话/办理流程），只作为外观视觉依据：请只写可观测的物理外观描述（颜色、服装、发型、形状、材质），不要把剧情句子、数字、电话写进 facts，也不要把文字内容当作画面元素。',
    '声音统一属「声音」资产大类，内部两类：人物/动物音色（绑定 role 或 creature 实体，用于配音）与背景音/特效音（环境音、动作音效、BGM，随 nm_assets_submit 的 audio_ref 提交，不绑具体角色）；若材料给出背景音效/环境音/BGM 参考，随 audio_ref 参数一并提交（描述或音频路径），供生成阶段优先采用；未给则生成阶段按分镜描述自动铺环境音。',
    '同名归并、同名不同实体不误并；瞬时表情/单镜姿态/纯换机位不建资产。',
    '硬约束：只通过 nm_assets_submit 提交结果，禁止直接写 entities.json/library.json 或任何层文件、禁止手调生图/TTS 接口；服装只写 anchors（3–5 条从头到脚锚点）/invariant/views，禁止再写妆容/发型/内搭/主服/鞋/配饰六字段；setting_shots 只列上述可实现项，禁止列面部近景/正侧背三视图/时段变体；音色只从宿主 available_voices 中选、不凭空编 voice_id。被丢弃的字段会以 warnings 回报，不要忽略。',
    '必须调用 nm_assets_submit 提交 entities 数组，不要在正文输出 JSON。',
    '',
    '## 故事脚本', JSON.stringify(story.story_script).slice(0, 14000),
    '## 设定库已有资产（优先盘点复用）', JSON.stringify((lib.assets || []).slice(0, 60)).slice(0, 8000),
    '## units 原图引用', JSON.stringify(units.slice(0, 40).map((u) => ({ unit_id: u.unit_id, title: u.title, images: u.images, overlay: u.overlay }))).slice(0, 5000),
  ].join('\n')
  const agent = await runAgentAnalysis(ctx, {
    purpose: 'nm-assets', sessionIdPrefix: 'nm-assets', cwd: opts.cwd || undefined,
    instruction, tools: [submitTool()], timeoutMs: 240000, logger: ctx.logger,
  })
  if (!agent.ok) {
    throw new Error(`实体提取失败（agent 未提交结果，禁止绕开插件自写资产）：${agent.error || '未知原因'}`)
  }
  const submittedRef = pickSubmittedAudioRef(agent.result.value)
  if (submittedRef && !(await readProject(root))?.audio_ref?.description) {
    await writeAudioRef(root, submittedRef)
  }
  const warnings = []
  const entities = backfillSettingShots(normalizeEntities(agent.result.value, lib.assets || [], warnings))
  const matched = matchExistingSettings(entities, lib.assets || [])
  const totalShots = entities.reduce((n, e) => n + Math.max(1, (e.setting_shots || []).length), 0)
  const out = {
    layer: 'L2', ok: true, degraded: false, entities, matched_existing: matched,
    setting_shot_total: totalShots, setting_image_ready: entities.filter((e) => e.setting_image_paths.length).length,
    createdAt: Date.now(),
  }
  const file = await writeLayer(root, 'L2', out, { base: 'entities.json' })
  return { ...out, warnings, path: file, dir: root, root, entity_count: entities.length }
}

export async function fillImages(ctx, root, adapter, opts = {}, exec) {
  const data = await readLayer(root, 'L2', '', 'entities.json')
  if (!data?.entities?.length) throw new Error('L2 实体清单未就绪：请先执行 easy_assets_extract')
  const lib = await readLibrary(root)
  const only = Array.isArray(opts.entity_ids) ? new Set(opts.entity_ids) : null
  const settingDir = libSubDir(root, 'setting')
  const knownPaths = new Set((lib.assets || []).map((a) => a.path))
  const warnings = []
  const done = []
  const errors = []
  const generate = async (prompt, refImages, settingGroup, title) => {
    const res = await adapter.generateImage({ prompt, ref_images: refImages, output_dir: settingDir, sid: opts.sid }, exec)
    const reg = await registerAsset(root, {
      path: res.path, kind: 'generated', usage: ['setting'],
      setting_group: settingGroup, title, linked: true,
    })
    return { path: res.path, asset_id: reg.asset_id }
  }
  for (const e of data.entities) {
    if (only && !only.has(e.entity_id)) continue
    if (e.type === 'ui') continue // ui 走 overlay 浮层原图，不生设定图
    e.outfits = (Array.isArray(e.outfits) ? e.outfits : []).map((o, j) => normalizeOutfit(o, e.canonical_name, j, knownPaths, warnings))
    const refImages = (lib.assets || [])
      .filter((a) => (a.usage || []).includes('setting') && `${a.title || ''}${a.setting_group || ''}`.includes(e.canonical_name))
      .slice(0, 3).map((a) => a.path)
    // 1) 实体身份设定图（把身份与服装分开，保证换装不换脸）
    let identityRef = (e.setting_image_paths || [])[0] || ''
    if (e.setting_image_paths.length === 0 || opts.missing_only === false) {
      const facts = e.appearance_text?.facts || e.appearance_prompt || ''
      const prompt = [
        `Entity identity reference sheet (neutral grey studio background, even lighting, no text, no watermark): ${e.canonical_name}`,
        VISUAL_TEXT_GUARD,
        `Observable physical appearance anchors (semantic guidance only, NOT letters to draw): ${visualAnchorsFromFacts(facts)}`,
        e.type === 'scene' ? 'Empty scene, no people; lock spatial skeleton, main furnishings, foreground/midground/background and key light direction. For a public hall or lobby (大厅), show a wide public architectural space with high ceiling, reception desk and waiting seating, not a small private office cubicle.' : '',
        e.type === 'role' ? 'Clean front and three-quarter views, stable face and hairstyle, empty hands, no props, for identity consistency.' : '',
        e.type === 'creature' ? 'Clean front, side and back views, stable anatomy, markings and silhouette, empty hands, no props, for identity consistency.' : '',
        e.type === 'prop' ? 'Isolated prop reference sheet on a neutral grey studio background; depict the literal physical object denoted by the entity name only. If the name denotes a document, list, card, form or material (清单/证件/材料/单据), show ONE plain paper sheet or card with a blank unreadable surface, never bottles, cosmetics, badges, seals, medals or unrelated objects; if the name denotes a set, lay out every listed component separately and legibly; no unrelated objects, no text, no watermark.' : '',
        e.type === 'vfx' ? 'Single visual effect reference frame on a neutral grey studio background, lock shape, color, scale and intensity, no people, no text.' : '',
        VISUAL_NO_INVENT,
        'Hard rule: no visible text of any kind, no garbled characters, no labels, no watermarks.',
      ].filter(Boolean).join('\n')
      try {
        const shotTitle = SETTING_TITLE_BY_TYPE[e.type] || '身份设定图'
        const out = await generate(prompt, refImages, `${e.type}_${e.canonical_name}`, `${e.canonical_name} ${shotTitle}`)
        e.setting_image_paths.unshift(out.path)
        identityRef = out.path
        done.push({
          entity_id: e.entity_id, entity_name: e.canonical_name, path: out.path,
          asset_id: out.asset_id, kind: 'identity', label: `${e.canonical_name} ${shotTitle}`,
          checks: REVIEW_CHECKS.identity,
        })
      } catch (err) {
        errors.push({ entity_id: e.entity_id, error: capabilityErrorMessage('image', err) })
      }
    }
    // 2) 每套服装单独一张「穿好整套的多角度 turnaround」，以身份设定图为参考图
    if (e.type === 'role') {
      for (const o of e.outfits) {
        if (o.setting_image_path && opts.missing_only !== false) continue
        try {
          const out = await generate(
            turnaroundPrompt(e, o),
            identityRef ? [identityRef] : [],
            `${e.type}_${e.canonical_name}`,
            `${e.canonical_name} · ${o.label} 多角度 turnaround`,
          )
          o.setting_image_path = out.path
          done.push({
            entity_id: e.entity_id, entity_name: e.canonical_name, outfit_id: o.outfit_id,
            path: out.path, asset_id: out.asset_id, kind: 'turnaround',
            label: `${e.canonical_name} · ${o.label} 多角度 turnaround`,
            checks: REVIEW_CHECKS.turnaround,
          })
        } catch (err) {
          errors.push({ entity_id: e.entity_id, outfit_id: o.outfit_id, error: capabilityErrorMessage('image', err) })
        }
      }
    }
  }
  data.updatedAt = Date.now()
  data.setting_image_ready = data.entities.filter((e) => e.setting_image_paths.length).length
  const file = await writeLayer(root, 'L2', data, { base: 'entities.json' })
  const review_checklist = done.map((d, i) => ({
    index: i + 1, entity_id: d.entity_id, entity_name: d.entity_name,
    outfit_id: d.outfit_id || '', kind: d.kind, label: d.label,
    path: d.path, asset_id: d.asset_id, checks: d.checks,
  }))
  return {
    ok: errors.length === 0, degraded: errors.length > 0,
    root, dir: root, path: file, filled: done.length, errors, warnings,
    review_required: true, review_checklist,
    review_hint: '补图成功不等于身份正确：请逐张打开 review_checklist[].path 看图验收（核对身份/锚点/无水印/未臆造物品），不要只按 filled 数量判断完成；发现不符时用 easy_edit 修正实体或按 entity_ids 重补，禁止绕过 easy_assets_fill_images 手调生图接口。',
    setting_image_ready: data.setting_image_ready, entity_count: data.entities.length,
  }
}
