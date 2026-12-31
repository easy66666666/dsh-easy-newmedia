// dsh-easy-newmedia — L2 资产层（项目级身份源，资产先行的核心）。
// 实体与服装规整已拆到 assets-normalize.js（本文件 re-export 保持兼容）。
// 设定图 / 浮层原图 / 设定文 三分离；事实与提案分离；盘点已有原图优先，只补缺走 I2I。
import path from 'node:path'
import { runAgentAnalysis } from './agent-loop.js'
import { readLayer, writeLayer, readLibrary, registerAsset, libSubDir, ensureProject, readProject } from './store.js'
import { capabilityErrorMessage } from './adapter.js'
import { pickSubmittedAudioRef, writeAudioRef } from './audio-ref.js'
import { backfillSettingShots, normalizeEntities, normalizeOutfit, turnaroundPrompt } from './assets-normalize.js'
import { visualAnchorsFromFacts, visualAnchorsRequired, validateObservableFacts } from './visual-anchors.js'
import {
  SETTING_TITLE_BY_TYPE, SETTING_DERIVED_SHOTS, REVIEW_CHECKS,
  settingBoardPrompt, derivedViewPrompt, isUsableSettingAsset,
} from './assets-prompts.js'

export {
  ENTITY_TYPES, OUTFIT_VIEWS, OUTFIT_ANCHOR_MAX,
  backfillSettingShots, normalizeEntities, normalizeOutfit, turnaroundPrompt,
} from './assets-normalize.js'

export { isContainerProp, isMultiItemProp, settingBoardPrompt, isUsableSettingAsset } from './assets-prompts.js'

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
      if (!isUsableSettingAsset(e, a, 'identity')) continue // 不把旧规格/错类型设定图贴回当前实体
      const hay = `${a.title || ''} ${a.setting_group || ''} ${a.caption || ''}`.toLowerCase()
      if (names.some((n) => hay.includes(n)) || String(a.setting_group || '') === group) {
        matched.push({ entity_id: e.entity_id, asset_id: a.asset_id, path: a.path })
        if (!e.setting_image_paths.length) e.setting_image_paths.push(a.path) // 每个实体只认 1 张主体图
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
    '人物主体与服装按业界分开：人物主体 = 独立 1 张正面头肩身份主图（锁脸型/五官/发型/肤色，不含全身多角度）；服装不独立成实体、也不拆妆容/发型/内搭/主服/鞋/配饰六项，挂在 role 下 outfits[]，每套 = 独立 1 张穿好整套的正/侧/背三视图板（views 固定正面/侧面/背面，三角度同高同基线、3/4 不进默认）+ 3–5 条从头到脚的可观测文字锚点 anchors + invariant（换装不改脸的身份锚点），以人物身份主图为唯一身份锁。',
    'appearance_text 按 Toonflow 三层填写，事实/约束/提案分离：facts 必填且只写可观测的物理外观（人物写发型/脸型/服装颜色/鞋帽；场景写墙门窗/陈设/布局/光线；道具写形状/材质/配色），禁止剧情句子、办理流程、电话号码、楼层、日期、编号等任何数字；constraints 写不可变身份锚点与不可入画文字；proposals 写剧本未明确、待美术确认的补足项与出处。推导过程留在资产条目，不整段塞进生成提示词。',
    'setting_shots 列设定图清单，必须与 fillImages 的实际生成路径一一对应，禁止列实现不了的项：每项写简短中文字符串或带 label/name 的对象；每个实体只有 1 张主体图，多角度一律各自独立单张衍生图、不拼板。role 写「身份主图」+ 每套服装「${label} 正/侧/背三视图」、creature 写「身份主图」、scene 写「场景主视角」+「场景反打视角」+「场景俯视视角」、prop 写「道具主图」+「道具背面图」（至少正反面）、vfx 写「特效参考图」、ui 写「原始嵌入图」。不要写「时段变体」——插件不生成该图。',
    'ui 界面实体关联 L0 浮层原图（usage 含 overlay 的已登记绝对路径），这是界面实体与原始图之间唯一的机器可读连接，不生成设定图；overlay_refs 可留空，留空或填错时插件会按实体名与浮层标题自动关联一张并在 warnings 中回报，不需要手工逐个修补路径。',
    '验收状态按 Toonflow 状态机走：待设计 / 待生成 / 待验收 / 已采用；提取阶段不自行标「已采用」，补图后由人或 dsh 逐张看图给出「通过 / 改词 / 重建」结论，未通过不得进下一层。',
    '声音统一属「声音」资产大类，内部两类：人物/动物音色（绑定 role 或 creature 实体，用于配音）与背景音/特效音（环境音、动作音效、BGM，随 nm_assets_submit 的 audio_ref 提交，不绑具体角色）；若材料给出背景音效/环境音/BGM 参考，随 audio_ref 参数一并提交（描述或音频路径），供生成阶段优先采用；未给则生成阶段按分镜描述自动铺环境音。',
    '同名归并、同名不同实体不误并；瞬时表情/单镜姿态/纯换机位不建资产；材料里的「携带物品清单/生活用品清单」归并为 1–2 个概括性道具实体，不逐件拆成独立道具，否则补图主图模板会反复画错。',
    '硬约束：只通过 nm_assets_submit 提交结果，禁止直接写 entities.json/library.json 或任何层文件、禁止手调生图/TTS 接口；服装只写 anchors（3–5 条从头到脚锚点）/invariant/views（views 固定正面/侧面/背面三视图，禁止填 3/4），禁止再写妆容/发型/内搭/主服/鞋/配饰六字段；setting_shots 只列上述可实现项，禁止列时段变体；facts 含剧情/流程/数字会被提交校验直接拒收，修正后重新提交；音色只从宿主 available_voices 中选、不凭空编 voice_id。被丢弃的字段会以 warnings 回报，不要忽略。',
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
  const assetByPath = new Map((lib.assets || []).map((a) => [a.path, a]))
  const reviews = (await readLayer(root, 'L2', '', 'reviews.json')) || {}
  const rebuilding = only || (opts.missing_only === false ? new Set(data.entities.map((e) => e.entity_id)) : new Set())
  // 重建极易被「之前画错的旧图」污染：旧图既不能当参考图，也不能继续挂在实体上让旧「重建」结论拖死新图。
  const excludedRefs = new Set(Object.entries(reviews)
    .filter(([, r]) => r && (r.verdict === '重建' || r.verdict === '改词'))
    .map(([p]) => p))
  for (const e of data.entities) {
    if (rebuilding.has(e.entity_id)) {
      for (const p of (e.setting_image_paths || [])) excludedRefs.add(p)
      for (const d of (Array.isArray(e.setting_derived) ? e.setting_derived : [])) if (d?.path) excludedRefs.add(d.path)
      for (const o of (e.outfits || [])) if (o?.setting_image_path) excludedRefs.add(o.setting_image_path)
    }
  }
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
    // 每个实体恒 1 张主体图；旧项目升级时可能累积多张，历史图仍留在 library 可追溯。
    e.setting_image_paths = (Array.isArray(e.setting_image_paths) ? e.setting_image_paths : []).slice(0, 1)
    e.setting_derived = (Array.isArray(e.setting_derived) ? e.setting_derived : [])
      .filter((d) => d && d.label && d.path)
    e.outfits = (Array.isArray(e.outfits) ? e.outfits : []).map((o, j) => normalizeOutfit(o, e.canonical_name, j, knownPaths, warnings))
    // 升级兼容：旧规格设定图（角色四面板板 / 四角度 turnaround）或错类型图不作为当前身份/服装引用，
    // 历史图仍留在 library，只是从实体当前引用与参考图里排除，由本次补图重出符合新规格的图。
    const staleIdentity = (e.setting_image_paths || []).filter((p) => !isUsableSettingAsset(e, assetByPath.get(p), 'identity'))
    if (staleIdentity.length) {
      for (const p of staleIdentity) excludedRefs.add(p)
      e.setting_image_paths = (e.setting_image_paths || []).filter((p) => !staleIdentity.includes(p))
      warnings.push({ entity_id: e.entity_id, entity_name: e.canonical_name, field: 'setting_image_paths',
        warning: `实体「${e.canonical_name}」当前身份图含 ${staleIdentity.length} 张旧规格或类型不符的图，已排除并重出「${SETTING_TITLE_BY_TYPE[e.type] || '身份主图'}」；历史图仍可在衍生图查看` })
    }
    for (const o of e.outfits) {
      if (o.setting_image_path && !isUsableSettingAsset(e, assetByPath.get(o.setting_image_path), 'outfit')) {
        excludedRefs.add(o.setting_image_path)
        warnings.push({ entity_id: e.entity_id, entity_name: e.canonical_name, field: 'outfit.setting_image_path',
          warning: `服装「${o.label}」当前设定图不是正/侧/背三视图，已排除并重出；历史图仍可在衍生图查看` })
        o.setting_image_path = ''
      }
    }
    // 补图输入硬门禁：facts 净化后没有可观测外观就拒绝盲画，明确回报该怎么改。
    const facts = e.appearance_text?.facts || e.appearance_prompt || ''
    const anchors = visualAnchorsRequired(facts)
    if (!anchors) {
      const reason = `实体「${e.canonical_name}」的 appearance_text.facts 无可观测物理外观锚点（为空或只含剧情/流程/数字），禁止盲画；请先用 easy_edit 把 L2 该实体 appearance_text.facts 改写为可观测外观（颜色/服装/发型/形状/材质/空间陈设/光线），再按 entity_ids 重跑 easy_assets_fill_images`
      blocked.push({ entity_id: e.entity_id, entity_name: e.canonical_name, reason })
      errors.push({ entity_id: e.entity_id, error: reason })
      continue
    }
    // 参考图只取验收通过的其它设定图，自动屏蔽被判「重建/改词」的旧图与本次重建实体的旧图。
    const refImages = (lib.assets || [])
      .filter((a) => (a.usage || []).includes('setting')
        && `${a.title || ''}${a.setting_group || ''}`.includes(e.canonical_name)
        && !excludedRefs.has(a.path)
        && reviews[a.path]?.verdict === '通过')
      .slice(0, 3).map((a) => a.path)
    // 1) 实体身份主图（人物/生物只出正面头肩身份主图 / 场景空间母版 / 单张道具主图），与服装分开
    let identityRef = (e.setting_image_paths || [])[0] || ''
    if (e.setting_image_paths.length === 0 || opts.missing_only === false) {
      try {
        const shotTitle = SETTING_TITLE_BY_TYPE[e.type] || '身份主图'
        const out = await generate(settingBoardPrompt(e, anchors), refImages, `${e.type}_${e.canonical_name}`, `${e.canonical_name} ${shotTitle}`)
        // 重建替代旧图：旧图仍在 library 资产与历史快照中可追溯，但不再挂到实体当前引用上。
        e.setting_image_paths = [out.path]
        excludedRefs.add(out.path)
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
    // 2) 每套服装单独一张「正/侧/背三视图板」，必须锁同一张人物身份主图
    if (e.type === 'role') {
      if (!identityRef) {
        const reason = `实体「${e.canonical_name}」缺少人物身份主图，身份与服装必须分离，禁止无身份锁直接出换装图；请先补齐身份主图再重跑`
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
            `${e.canonical_name} · ${o.label} 正/侧/背三视图`,
          )
          o.setting_image_path = out.path
          done.push({
            entity_id: e.entity_id, entity_name: e.canonical_name, outfit_id: o.outfit_id,
            path: out.path, asset_id: out.asset_id, kind: 'turnaround',
            label: `${e.canonical_name} · ${o.label} 正/侧/背三视图`,
            checks: REVIEW_CHECKS.turnaround,
          })
        } catch (err) {
          errors.push({ entity_id: e.entity_id, outfit_id: o.outfit_id, error: capabilityErrorMessage('image', err) })
        }
      }
    }
    // 3) 场景 / 道具多角度衍生图：每张独立单张，以主体图为唯一锚点，只换机位不改身份 / 空间 / 外形。
    const derivedLabels = SETTING_DERIVED_SHOTS[e.type] || []
    if (derivedLabels.length) {
      if (!identityRef) {
        const reason = `实体「${e.canonical_name}」缺少主体图，禁止无锚点直接出角度衍生图；请先补齐主体图再重跑`
        blocked.push({ entity_id: e.entity_id, entity_name: e.canonical_name, reason })
        errors.push({ entity_id: e.entity_id, error: reason })
        continue
      }
      for (const label of derivedLabels) {
        const existing = e.setting_derived.find((d) => d.label === label)
        if (existing && !excludedRefs.has(existing.path) && opts.missing_only !== false) continue
        try {
          const out = await generate(
            derivedViewPrompt(e, anchors, label),
            [identityRef],
            `${e.type}_${e.canonical_name}`,
            `${e.canonical_name} ${label}`,
          )
          e.setting_derived = e.setting_derived.filter((d) => d.label !== label)
          e.setting_derived.push({ label, path: out.path, asset_id: out.asset_id })
          done.push({
            entity_id: e.entity_id, entity_name: e.canonical_name,
            path: out.path, asset_id: out.asset_id, kind: 'derived',
            label: `${e.canonical_name} ${label}`, checks: REVIEW_CHECKS.derived,
          })
        } catch (err) {
          errors.push({ entity_id: e.entity_id, error: capabilityErrorMessage('image', err) })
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
      : '补图成功不等于身份正确：请逐张打开 review_checklist[].path 看图验收（核对主体图 / 场景反打与俯视 / 道具背面 / 服装三视图 / 锚点 / 无水印 / 未臆造物品，且每张衍生图与主体图一致），并给出「通过/改词/重建」结论，未通过不得进下一层；禁止绕过 easy_assets_fill_images 手调生图接口。',
    setting_image_ready: data.setting_image_ready, entity_count: data.entities.length,
  }
}
