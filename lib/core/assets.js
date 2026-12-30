// dsh-easy-newmedia — L2 资产层（项目级身份源，资产先行的核心）。
// 业界两层模型：实体层回答「这是谁/是什么」（role 人物 / creature 动物·生物 / scene 场景 / prop 道具 / ui 界面 / vfx 特效）；
// 素材层回答「有哪些文件」（原始图 = 用户上传/PDF 提取，衍生图 = AI 生成的设定图/turnaround/分镜图），
// 两层靠绑定相连，原始图与衍生图不作为实体类别。
// 服装 = 角色下「穿好整套的多角度 turnaround（正/侧/背 + 3/4）+ 3–5 条文字锚点」，身份与服装分开、换装不改脸。
// 设定图 / 浮层原图 / 设定文 三分离；事实与提案分离；盘点已有原图优先，只补缺走 I2I。
import path from 'node:path'
import { runAgentAnalysis, parseJsonLoose } from './agent-loop.js'
import { readLayer, writeLayer, readLibrary, registerAsset, libSubDir, ensureProject, readProject, writeProject } from './store.js'
import { pickString } from './selfcheck.js'
import { capabilityErrorMessage } from './adapter.js'
import { pickSubmittedAudioRef, writeAudioRef } from './audio-ref.js'

export const ENTITY_TYPES = ['role', 'creature', 'scene', 'prop', 'ui', 'vfx']
export const OUTFIT_VIEWS = Object.freeze(['正面', '侧面', '背面', '3/4'])
export const OUTFIT_ANCHOR_MAX = 5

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

function normalizeSettingShot(item) {
  if (typeof item === 'string') return item.trim()
  if (!item || typeof item !== 'object') return ''
  const label = pickString(
    item.label || item.name || item.title || item.shot || item.view || item.shot_type
    || item.type || item.desc || item.description || item.caption || item.detail || item.content,
  )
  if (label) return label
  if (item.shot_no !== undefined || item.index !== undefined) return `设定图${item.shot_no ?? item.index}`
  return Object.keys(item).length ? JSON.stringify(item) : ''
}

// 设定图清单兜底：清单必须与 fillImages 的实际生成路径一一对应，绝不承诺实现不了的图。
// 补图只做「1 张身份设定图 + 每套服装 1 张 turnaround」；ui 走浮层原图不生图。
// 已有清单（含旧版「面部近景/正侧背三视图/时段变体」）不覆写，仅由面板兼容展示，不动业务数据。
export function backfillSettingShots(entities = []) {
  const BAD = /^\[object Object\]$|^\{.*\}$/
  for (const e of entities) {
    const clean = (Array.isArray(e.setting_shots) ? e.setting_shots : [])
      .map((s) => pickString(s)).filter((s) => s && !BAD.test(s))
    if (clean.length) { e.setting_shots = clean; continue }
    if (e.type === 'ui') e.setting_shots = ['原始嵌入图']
    else if (e.type === 'scene') e.setting_shots = ['场景主视角']
    else if (e.type === 'prop') e.setting_shots = ['道具单图']
    else if (e.type === 'vfx') e.setting_shots = ['特效参考图']
    else {
      const list = ['身份设定图']
      for (const o of (Array.isArray(e.outfits) ? e.outfits : [])) {
        list.push((o.label ? `${o.label} ` : '') + '穿好整套多角度 turnaround')
      }
      e.setting_shots = list
    }
  }
  return entities
}

// 旧版服装六字段（妆容/发型/内搭/主服/鞋/配饰）并入 3–5 条从头到脚的文字锚点，
// 兼容旧数据只读展示，不写回磁盘（数据由 dsh / 人改动）。
function legacyAnchorsOf(o) {
  const parts = [
    ['妆容', o?.makeup], ['发型', o?.hair], ['内搭', o?.top],
    ['主服', o?.main || o?.clothes], ['鞋', o?.shoes], ['配饰', o?.accessories],
  ].filter(([, v]) => pickString(v))
  if (parts.length) return parts.slice(0, OUTFIT_ANCHOR_MAX).map(([k, v]) => `${k}：${pickString(v)}`)
  const delta = pickString(o?.delta)
  return delta ? [delta] : []
}

export function normalizeOutfit(o, canonical, index, knownPaths = new Set()) {
  const label = pickString(o?.label || o?.name) || `${canonical} 造型${index + 1}`
  const anchors = Array.isArray(o?.anchors)
    ? o.anchors.map(normalizeSettingShot).filter(Boolean)
    : legacyAnchorsOf(o)
  const views = Array.isArray(o?.views) && o.views.length
    ? o.views.map(String).filter((v) => OUTFIT_VIEWS.includes(v))
    : [...OUTFIT_VIEWS]
  return {
    outfit_id: pickString(o?.outfit_id) || `${canonical}_outfit${index + 1}`,
    label,
    anchors: anchors.slice(0, OUTFIT_ANCHOR_MAX),
    invariant: pickString(o?.invariant) || '脸型/五官/体型/发型锚点不变',
    views: views.length ? views : [...OUTFIT_VIEWS],
    setting_image_path: knownPaths.has(o?.setting_image_path) ? o.setting_image_path : '',
  }
}

// 服装 turnaround 设定图提示词：同一时刻同一造型，中性灰底、均光、无文字水印。
export function turnaroundPrompt(entity, outfit) {
  const anchors = (Array.isArray(outfit?.anchors) ? outfit.anchors : []).join('；')
  const views = (Array.isArray(outfit?.views) && outfit.views.length ? outfit.views : OUTFIT_VIEWS).join(' / ')
  return [
    `Full-body character turnaround sheet for the same person at one moment, wearing one complete outfit: ${entity.canonical_name} — ${outfit?.label || 'main outfit'}.`,
    `Outfit anchors (top to bottom, one complete set only): ${anchors || entity.appearance_text?.facts || ''}.`,
    `Identity invariants that must not change: ${outfit?.invariant || 'face, eyes, hairstyle, body proportions'}.`,
    `Views: ${views}, equal height side by side, empty hands, no props, neutral grey seamless studio background, even soft lighting, no text, no labels, no watermarks.`,
  ].filter(Boolean).join('\n')
}

export function normalizeEntities(value, assets = []) {
  let raw = value
  if (typeof raw === 'string') raw = parseJsonLoose(raw)
  if (raw && !Array.isArray(raw) && 'entities' in raw) raw = raw.entities
  if (typeof raw === 'string') raw = parseJsonLoose(raw)
  if (!Array.isArray(raw)) throw new Error('agent 未返回 entities 数组')
  const knownPaths = new Set(assets.map((a) => a.path))
  const seen = new Map()
  const out = []
  for (let i = 0; i < raw.length; i++) {
    const e = raw[i] && typeof raw[i] === 'object' ? raw[i] : {}
    const type = ENTITY_TYPES.includes(e.type) ? e.type : 'prop'
    const canonical = pickString(e.canonical_name || e.name)
    if (!canonical) continue
    const key = `${type}:${canonical}`
    if (seen.has(key)) continue
    const appearance = e.appearance_text && typeof e.appearance_text === 'object'
      ? {
        facts: pickString(e.appearance_text.facts || e.appearance_text.description || e.appearance_text.appearance || e.description),
        proposals: pickString(e.appearance_text.proposals),
      }
      : { facts: pickString(e.appearance_text || e.description), proposals: '' }
    const settingShots = (Array.isArray(e.setting_shots) ? e.setting_shots : [])
      .map(normalizeSettingShot).filter(Boolean)
    const outfits = (Array.isArray(e.outfits) ? e.outfits : [])
      .map((o, j) => normalizeOutfit(o, canonical, j, knownPaths))
    const entity = {
      entity_id: pickString(e.entity_id) || `e${i + 1}_${type}`,
      type, canonical_name: canonical,
      aliases: Array.isArray(e.aliases) ? e.aliases.map(String) : [],
      appearance_text: appearance,
      setting_shots: settingShots,
      outfits,
      variants: Array.isArray(e.variants) ? e.variants : [],
      setting_image_paths: (Array.isArray(e.setting_image_paths) ? e.setting_image_paths : [])
        .filter((p) => knownPaths.has(p)),
      overlay_refs: (Array.isArray(e.overlay_refs) ? e.overlay_refs : [])
        .filter((p) => knownPaths.has(p)),
      appearance_prompt: pickString(e.appearance_prompt || appearance.facts),
      beats: Array.isArray(e.beats) ? e.beats : [],
      voice_binding: '',
    }
    seen.set(key, entity)
    out.push(entity)
  }
  if (!out.length) throw new Error('entities 不能为空：故事脚本未提取出任何实体')
  return out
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
    '业界两层模型，绝不混成一层：① 实体层（回答「这是谁/是什么」）分 6 类：role 人物 / creature 动物·生物 / scene 场景 / prop 道具 / ui 界面（手机界面/单据/二维码，走 overlay 浮层原图，不是 H3 设定图）/ vfx 特效（光效/烟雾/粒子等视觉特效）；② 素材层（回答「有哪些文件」）另分原始图（用户上传/PDF 提取）与衍生图（AI 生成的设定图/turnaround/分镜图），通过绑定挂到实体，不把「原始图/衍生图」登记成实体。',
    '服装不独立成实体、也不拆妆容/发型/内搭/主服/鞋/配饰六项：挂在 role 下 outfits[]，每套 = 穿好整套的多角度 turnaround（views 固定正面/侧面/背面/3/4）+ 3–5 条从头到脚的可观测文字锚点 anchors + invariant（换装不改脸的身份锚点），身份与服装分开。',
    'appearance_text 必须事实与提案分离：facts 忠于剧本明确事实且必填（不可只写 proposals 或把事实全放 proposals），proposals 标待确认的美术补足。',
    'setting_shots 列设定图清单，必须与 fillImages 的实际生成路径一一对应，禁止列实现不了的项：每项写简短中文字符串或带 label/name 的对象；role 写「身份设定图」+ 每套服装「${label} 穿好整套多角度 turnaround」、creature 写「身份设定图」、scene 写「场景主视角」、prop 写「道具单图」、vfx 写「特效参考图」、ui 写「原始嵌入图」。不要写「面部近景」「正侧背三视图」「时段变体」——插件不生成这些图。',
    'ui 界面实体必须在 overlay_refs 中填写所关联的 L0 浮层原图绝对路径数组（从「设定库已有资产」里 usage 含 overlay 的项选，可多选）；这是界面实体与原始图之间唯一的机器可读连接，不生成设定图。',
    '声音统一属「声音」资产大类，内部两类：人物/动物音色（绑定 role 或 creature 实体，用于配音）与背景音/特效音（环境音、动作音效、BGM，随 nm_assets_submit 的 audio_ref 提交，不绑具体角色）；若材料给出背景音效/环境音/BGM 参考，随 audio_ref 参数一并提交（描述或音频路径），供生成阶段优先采用；未给则生成阶段按分镜描述自动铺环境音。',
    '同名归并、同名不同实体不误并；瞬时表情/单镜姿态/纯换机位不建资产。',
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
  const entities = backfillSettingShots(normalizeEntities(agent.result.value, lib.assets || []))
  const matched = matchExistingSettings(entities, lib.assets || [])
  const totalShots = entities.reduce((n, e) => n + Math.max(1, (e.setting_shots || []).length), 0)
  const out = {
    layer: 'L2', ok: true, degraded: false, entities, matched_existing: matched,
    setting_shot_total: totalShots, setting_image_ready: entities.filter((e) => e.setting_image_paths.length).length,
    createdAt: Date.now(),
  }
  const file = await writeLayer(root, 'L2', out, { base: 'entities.json' })
  return { ...out, path: file, dir: root, root, entity_count: entities.length }
}

export async function fillImages(ctx, root, adapter, opts = {}, exec) {
  const data = await readLayer(root, 'L2', '', 'entities.json')
  if (!data?.entities?.length) throw new Error('L2 实体清单未就绪：请先执行 easy_assets_extract')
  const lib = await readLibrary(root)
  const only = Array.isArray(opts.entity_ids) ? new Set(opts.entity_ids) : null
  const settingDir = libSubDir(root, 'setting')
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
    e.outfits = (Array.isArray(e.outfits) ? e.outfits : []).map((o, j) => normalizeOutfit(o, e.canonical_name, j, new Set((lib.assets || []).map((a) => a.path))))
    const refImages = (lib.assets || [])
      .filter((a) => (a.usage || []).includes('setting') && `${a.title || ''}${a.setting_group || ''}`.includes(e.canonical_name))
      .slice(0, 3).map((a) => a.path)
    // 1) 实体身份设定图（把身份与服装分开，保证换装不换脸）
    if (e.setting_image_paths.length === 0 || opts.missing_only === false) {
      const facts = e.appearance_text?.facts || e.appearance_prompt || ''
      const prompt = [
        `Entity identity reference sheet (neutral grey studio background, even lighting, no text, no watermark): ${e.canonical_name}`,
        `Observable identity anchors: ${facts || 'No detailed appearance facts provided; follow the entity name literally and do not invent unrelated items.'}`,
        e.type === 'scene' ? 'Empty scene, no people; lock spatial skeleton, main furnishings, foreground/midground/background and key light direction.' : '',
        e.type === 'role' ? 'Clean front and three-quarter views, stable face and hairstyle, empty hands, no props, for identity consistency.' : '',
        e.type === 'creature' ? 'Clean front, side and back views, stable anatomy, markings and silhouette, empty hands, no props, for identity consistency.' : '',
        e.type === 'prop' ? 'Isolated prop reference sheet on a neutral grey studio background; if the name denotes a set, lay out every listed component separately and legibly; no unrelated objects, no text, no watermark.' : '',
        e.type === 'vfx' ? 'Single visual effect reference frame on a neutral grey studio background, lock shape, color, scale and intensity, no people, no text.' : '',
      ].filter(Boolean).join('\n')
      try {
        const out = await generate(prompt, refImages, `${e.type}_${e.canonical_name}`, `${e.canonical_name} 身份设定图`)
        e.setting_image_paths.push(out.path)
        done.push({ entity_id: e.entity_id, path: out.path, asset_id: out.asset_id, kind: 'identity' })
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
            (e.setting_image_paths || []).slice(0, 2),
            `${e.type}_${e.canonical_name}`,
            `${e.canonical_name} · ${o.label} 多角度 turnaround`,
          )
          o.setting_image_path = out.path
          done.push({ entity_id: e.entity_id, outfit_id: o.outfit_id, path: out.path, asset_id: out.asset_id, kind: 'turnaround' })
        } catch (err) {
          errors.push({ entity_id: e.entity_id, outfit_id: o.outfit_id, error: capabilityErrorMessage('image', err) })
        }
      }
    }
  }
  data.updatedAt = Date.now()
  data.setting_image_ready = data.entities.filter((e) => e.setting_image_paths.length).length
  const file = await writeLayer(root, 'L2', data, { base: 'entities.json' })
  return {
    ok: errors.length === 0, degraded: errors.length > 0,
    root, dir: root, path: file, filled: done.length, errors,
    setting_image_ready: data.setting_image_ready, entity_count: data.entities.length,
  }
}
