// dsh-easy-newmedia — L2 资产层（项目级身份源，资产先行的核心）。
// 实体与服装规整已拆到 assets-normalize.js（本文件 re-export 保持兼容）。
// 设定图 / 浮层原图 / 设定文 三分离；事实与提案分离；盘点已有原图优先，只补缺走 I2I。
import path from 'node:path'
import { runAgentAnalysis } from './agent-loop.js'
import { readLayer, writeLayer, readLibrary, registerAsset, libSubDir, ensureProject, readProject } from './store.js'
import { capabilityErrorMessage } from './adapter.js'
import { pickSubmittedAudioRef, writeAudioRef } from './audio-ref.js'
import { backfillSettingShots, normalizeEntities, normalizeOutfit, turnaroundPrompt } from './assets-normalize.js'
import { VISUAL_TEXT_GUARD, VISUAL_NO_INVENT, visualAnchorsFromFacts, visualAnchorsRequired, validateObservableFacts } from './visual-anchors.js'

export {
  ENTITY_TYPES, OUTFIT_VIEWS, OUTFIT_ANCHOR_MAX,
  backfillSettingShots, normalizeEntities, normalizeOutfit, turnaroundPrompt,
} from './assets-normalize.js'

// 设定图按实体类型命名（Toonflow 角色板 / 场景空间母版 / 道具板，即梦主图+特写+多视图）。
const SETTING_TITLE_BY_TYPE = {
  role: '角色设定板', creature: '角色设定板',
  scene: '场景主视角', prop: '道具板', vfx: '特效参考图',
}

// 设定图逐张验收要点：补图成功 ≠ 身份正确，模型必须打开 path 看图核对后再往下走。
const REVIEW_CHECKS = {
  identity: [
    '角色板：头部特写 + 正面/右侧 90°/背面全身四面板同身份等高，脸型/五官/发型与 appearance_text.facts 一致',
    '场景：空间结构（前中后景、陈设、光逻辑）与 facts 一致，不臆造无关物品',
    '道具：单件物体核对四视图形状材质；多件物品组合核对平铺陈列中每件独立出现、数量与 facts 一致、未粘连成单一物体',
    '中性灰底、均光、无文字/水印/多余道具',
  ],
  turnaround: [
    '核对整套正面/侧面/背面/3/4 四角度同高等高、同一时刻同一造型',
    '逐条核对 anchors 从头到脚全部出现，invariant（脸型/五官/体型/发型锚点）未变',
    '中性灰底、无文字/水印/多余道具',
  ],
}

// 多件物品组合道具（证件材料/生活用品/工具包等）不能用单物体 2x2 四视图模板：
// 四视图要求同一物体四个角度，组合道具会被画成空白板或臆造成连体衣，改走平铺陈列板。
export function isMultiItemProp(e, anchors = '') {
  if (e?.type !== 'prop') return false
  const text = `${e.canonical_name || ''} ${e.appearance_text?.facts || ''} ${anchors}`
  if (/多件|一组|一套|组合|分别|各自独立|平铺|用品|材料|清单|套装|物品/.test(text)) return true
  const parts = String(anchors || e?.appearance_text?.facts || '')
    .split(/[、,，;；。\n]+/).map((s) => s.trim()).filter(Boolean)
  return parts.length >= 3
}

// 按 Toonflow / 即梦模板生成身份/空间/物件设定板提示词；anchors 已由调用方做过非空门禁。
export function settingBoardPrompt(e, anchors) {
  const isCharacter = e.type === 'role' || e.type === 'creature'
  const common = [
    VISUAL_TEXT_GUARD,
    `Observable physical appearance anchors (semantic guidance only, NOT letters to draw): ${anchors}`,
    VISUAL_NO_INVENT,
    'Hard rule: no visible text of any kind, no garbled characters, no labels, no watermarks.',
  ]
  if (isCharacter) {
    return [
      `Character reference board (neutral grey seamless studio background, even soft lighting): ${e.canonical_name}.`,
      'Four panels of the exact same person at one state, equal body height, consistent face, eyes, hairstyle, skin tone and proportions:',
      '1) head-and-shoulders close-up for facial identity; 2) full-body front view; 3) full-body right 90-degree side view; 4) full-body back view.',
      'Empty hands, no props, no costume change, no plot action or environment.',
      ...common,
    ].join('\n')
  }
  if (e.type === 'scene') {
    return [
      `Scene spatial master reference (neutral studio framing, no people, no plot action): ${e.canonical_name}.`,
      'Wide three-quarter establishing view showing the full spatial skeleton: foreground, midground and background, wall/door/window structure, main furnishings and their layout, one consistent key light direction; lock the architecture and anchor furniture, no text or signage.',
      'For a public hall or lobby (大厅), show a wide public architectural space with high ceiling, reception desk and waiting seating, not a small private office cubicle.',
      ...common,
    ].join('\n')
  }
  if (e.type === 'prop') {
    if (isMultiItemProp(e, anchors)) {
      return [
        `Flat-lay prop catalog board (neutral grey seamless studio background, even soft overhead lighting): ${e.canonical_name}.`,
        'Show EVERY listed component separately in a neat single-row or grid flat lay, clearly separated with visible gaps; each item retains its own shape, material and color exactly as described; count matches the list, no missing items, no blank panels, no merging or sewing separate items into one garment or object.',
        'No 2x2 four-angle multi-view of a single object; no paper sheet with unreadable blank panels substituting for the listed items.',
        ...common,
      ].join('\n')
    }
    return [
      `Prop reference board (neutral grey seamless studio background, even soft lighting): ${e.canonical_name}.`,
      '2x2 multi-view panel of the exact same object at one state (front, side, back, three-quarter), consistent shape, scale, material, color and wear; complete and uncropped, no unrelated objects.',
      'If the name denotes a document, list, card, form or material (清单/证件/材料/单据), show ONE plain paper sheet or card with a blank unreadable surface, never bottles, cosmetics, badges, seals, medals or unrelated objects.',
      ...common,
    ].join('\n')
  }
  return [
    `Visual effect reference frame (neutral grey studio background): ${e.canonical_name}.`,
    'Lock shape, color, scale and intensity, no people.',
    ...common,
  ].join('\n')
}

export function submitTool() {
  return {
    name: 'nm_assets_submit',
    description: '提交全剧实体清单、设定图需求与可选的背景音效参考。提交前逐实体校验 appearance_text.facts：必须只写可观测物理外观，含剧情/流程/数字将被拒收并指出字段与原因，请修正后重新提交。',
    parameters: {
      entities: { type: 'json', description: '实体数组' },
      audio_ref: { type: 'json', description: '（可选）材料给出的背景音效/环境音/BGM 参考，字符串或 {description,bgm,path}' },
    },
    async execute(args) {
      let list = args?.entities
      if (typeof list === 'string') {
        try { list = JSON.parse(list) } catch (e) { return { ok: false, errors: [`entities 不是合法 JSON：${e.message}`] } }
      }
      if (list && !Array.isArray(list) && Array.isArray(list.entities)) list = list.entities
      if (!Array.isArray(list) || !list.length) return { ok: false, errors: ['entities 必须是非空数组'] }
      const errors = []
      for (let i = 0; i < list.length; i++) {
        const e = list[i] && typeof list[i] === 'object' ? list[i] : {}
        const name = e.canonical_name || e.name || `第${i + 1}项`
        const facts = e.appearance_text && typeof e.appearance_text === 'object'
          ? (e.appearance_text.facts ?? e.appearance_text.description ?? e.appearance_text.appearance)
          : (e.appearance_text ?? e.description)
        for (const reason of validateObservableFacts(facts)) {
          errors.push(`entities[${i}]「${name}」：${reason}`)
        }
      }
      if (errors.length) return { ok: false, rejected: errors.length, errors }
      return { ok: true }
    },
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
    'appearance_text 按 Toonflow 三层填写，事实/约束/提案分离：facts 必填且只写可观测的物理外观（人物写发型/脸型/服装颜色/鞋帽；场景写墙门窗/陈设/布局/光线；道具写形状/材质/配色），禁止剧情句子、办理流程、电话号码、楼层、日期、编号等任何数字；constraints 写不可变身份锚点与不可入画文字；proposals 写剧本未明确、待美术确认的补足项与出处。推导过程留在资产条目，不整段塞进生成提示词。',
    'setting_shots 列设定图清单，必须与 fillImages 的实际生成路径一一对应，禁止列实现不了的项：每项写简短中文字符串或带 label/name 的对象；role 写「角色设定板（头部特写+正/侧/背全身四视图）」+ 每套服装「${label} 穿好整套多角度 turnaround」、creature 写「身份设定图」、scene 写「场景主视角」、prop 写「道具板」、vfx 写「特效参考图」、ui 写「原始嵌入图」。不要写「时段变体」——插件不生成该图。',
    'ui 界面实体关联 L0 浮层原图（usage 含 overlay 的已登记绝对路径），这是界面实体与原始图之间唯一的机器可读连接，不生成设定图；overlay_refs 可留空，留空或填错时插件会按实体名与浮层标题自动关联一张并在 warnings 中回报，不需要手工逐个修补路径。',
    '验收状态按 Toonflow 状态机走：待设计 / 待生成 / 待验收 / 已采用；提取阶段不自行标「已采用」，补图后由人或 dsh 逐张看图给出「通过 / 改词 / 重建」结论，未通过不得进下一层。',
    '声音统一属「声音」资产大类，内部两类：人物/动物音色（绑定 role 或 creature 实体，用于配音）与背景音/特效音（环境音、动作音效、BGM，随 nm_assets_submit 的 audio_ref 提交，不绑具体角色）；若材料给出背景音效/环境音/BGM 参考，随 audio_ref 参数一并提交（描述或音频路径），供生成阶段优先采用；未给则生成阶段按分镜描述自动铺环境音。',
    '同名归并、同名不同实体不误并；瞬时表情/单镜姿态/纯换机位不建资产；材料里的「携带物品清单/生活用品清单」归并为 1–2 个概括性道具实体，不逐件拆成独立道具，否则补图四视图模板会反复画错。',
    '硬约束：只通过 nm_assets_submit 提交结果，禁止直接写 entities.json/library.json 或任何层文件、禁止手调生图/TTS 接口；服装只写 anchors（3–5 条从头到脚锚点）/invariant/views（views 必须含正面/侧面/背面/3/4 四角度），禁止再写妆容/发型/内搭/主服/鞋/配饰六字段；setting_shots 只列上述可实现项，禁止列时段变体；facts 含剧情/流程/数字会被提交校验直接拒收，修正后重新提交；音色只从宿主 available_voices 中选、不凭空编 voice_id。被丢弃的字段会以 warnings 回报，不要忽略。',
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
  const rejection = agent.result.toolResult
  if (rejection && rejection.ok === false) {
    throw new Error(`实体提取被提交校验拒绝（禁止落库）：\n${(rejection.errors || ['未知原因']).join('\n')}\n请按可观测物理外观重写 appearance_text.facts 后重新执行 easy_assets_extract`)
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
  const blocked = []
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
    // 补图输入硬门禁：facts 净化后没有可观测外观就拒绝盲画，明确回报该怎么改。
    const facts = e.appearance_text?.facts || e.appearance_prompt || ''
    const anchors = visualAnchorsRequired(facts)
    if (!anchors) {
      const reason = `实体「${e.canonical_name}」的 appearance_text.facts 无可观测物理外观锚点（为空或只含剧情/流程/数字），禁止盲画；请先用 easy_edit 把 L2 该实体 appearance_text.facts 改写为可观测外观（颜色/服装/发型/形状/材质/空间陈设/光线），再按 entity_ids 重跑 easy_assets_fill_images`
      blocked.push({ entity_id: e.entity_id, entity_name: e.canonical_name, reason })
      errors.push({ entity_id: e.entity_id, error: reason })
      continue
    }
    const refImages = (lib.assets || [])
      .filter((a) => (a.usage || []).includes('setting') && `${a.title || ''}${a.setting_group || ''}`.includes(e.canonical_name))
      .slice(0, 3).map((a) => a.path)
    // 1) 实体设定板（角色四视图含头部特写 / 场景空间母版 / 道具板），身份与服装分开
    let identityRef = (e.setting_image_paths || [])[0] || ''
    if (e.setting_image_paths.length === 0 || opts.missing_only === false) {
      try {
        const shotTitle = SETTING_TITLE_BY_TYPE[e.type] || '身份设定图'
        const out = await generate(settingBoardPrompt(e, anchors), refImages, `${e.type}_${e.canonical_name}`, `${e.canonical_name} ${shotTitle}`)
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
    // 2) 每套服装单独一张「穿好整套的四角度 turnaround」，必须锁同一张身份设定图
    if (e.type === 'role') {
      if (!identityRef) {
        const reason = `实体「${e.canonical_name}」缺少身份设定图，身份与服装必须分离，禁止无身份锁直接出换装图；请先补齐身份设定板再重跑`
        blocked.push({ entity_id: e.entity_id, entity_name: e.canonical_name, reason })
        errors.push({ entity_id: e.entity_id, error: reason })
        continue
      }
      for (const o of e.outfits) {
        if (o.setting_image_path && opts.missing_only !== false) continue
        try {
          const out = await generate(
            turnaroundPrompt(e, o),
            [identityRef],
            `${e.type}_${e.canonical_name}`,
            `${e.canonical_name} · ${o.label} 四角度 turnaround`,
          )
          o.setting_image_path = out.path
          done.push({
            entity_id: e.entity_id, entity_name: e.canonical_name, outfit_id: o.outfit_id,
            path: out.path, asset_id: out.asset_id, kind: 'turnaround',
            label: `${e.canonical_name} · ${o.label} 四角度 turnaround`,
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
    root, dir: root, path: file, filled: done.length, errors, warnings, blocked,
    review_required: true, review_checklist,
    review_hint: blocked.length
      ? `有 ${blocked.length} 个实体被输入门禁拦下（facts 无可观测外观或缺少身份锁）：先用 easy_edit 改写 appearance_text.facts 再重跑，禁止盲画；已生成的图仍须逐张打开 review_checklist[].path 看图验收并给出「通过/改词/重建」结论。`
      : '补图成功不等于身份正确：请逐张打开 review_checklist[].path 看图验收（核对四视图/锚点/无水印/未臆造物品），并给出「通过/改词/重建」结论，未通过不得进下一层；禁止绕过 easy_assets_fill_images 手调生图接口。',
    setting_image_ready: data.setting_image_ready, entity_count: data.entities.length,
  }
}
