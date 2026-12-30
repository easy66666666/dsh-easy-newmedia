// dsh-easy-newmedia — L2 资产层（项目级身份源，资产先行的核心）。
// 4 类实体：role / scene / prop / ui；衣服是 role 下 outfits[] + 换装衍生，不单列实体。
// 设定图 / 浮层原图 / 设定文 三分离；事实与提案分离；盘点已有原图优先，只补缺走 I2I。
import path from 'node:path'
import { runAgentAnalysis, parseJsonLoose } from './agent-loop.js'
import { readLayer, writeLayer, readLibrary, registerAsset, libSubDir, ensureProject } from './store.js'
import { pickString } from './selfcheck.js'
import { capabilityErrorMessage } from './adapter.js'

export const ENTITY_TYPES = ['role', 'scene', 'prop', 'ui']

function submitTool() {
  return {
    name: 'nm_assets_submit',
    description: '提交全剧实体清单与设定图需求。',
    parameters: { entities: { type: 'json', description: '实体数组' } },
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

// 设定图清单兜底：清单是「应生成/复用的设定图视角」文字列表，不是图片路径。
// 旧版 .map(String) 曾把对象数组毁成 "[object Object]"，此处按实体类型与服装数无损回填规范清单。
export function backfillSettingShots(entities = []) {
  const BAD = /^\[object Object\]$|^\{.*\}$/
  for (const e of entities) {
    const clean = (Array.isArray(e.setting_shots) ? e.setting_shots : [])
      .map((s) => pickString(s)).filter((s) => s && !BAD.test(s))
    if (clean.length) { e.setting_shots = clean; continue }
    if (e.type === 'ui') e.setting_shots = ['原始嵌入图']
    else if (e.type === 'scene') e.setting_shots = ['主视角', '时段变体']
    else if (e.type === 'prop') e.setting_shots = ['道具单图']
    else {
      const list = ['面部近景', '正侧背三视图']
      for (const o of (Array.isArray(e.outfits) ? e.outfits : [])) {
        list.push((o.label ? `${o.label} ` : '') + '全身')
      }
      e.setting_shots = list
    }
  }
  return entities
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
    const outfits = (Array.isArray(e.outfits) ? e.outfits : []).map((o, j) => ({
      outfit_id: pickString(o?.outfit_id) || `${canonical}_outfit${j + 1}`,
      label: pickString(o?.label || o?.name),
      makeup: pickString(o?.makeup), hair: pickString(o?.hair),
      top: pickString(o?.top), main: pickString(o?.main || o?.clothes),
      shoes: pickString(o?.shoes), accessories: pickString(o?.accessories),
      parent_entity_id: pickString(o?.parent_entity_id) || canonical,
      invariant: pickString(o?.invariant) || '脸型/五官/体型/发型锚点',
      delta: pickString(o?.delta) || pickString(o?.main || o?.clothes),
      setting_image_path: knownPaths.has(o?.setting_image_path) ? o.setting_image_path : '',
    }))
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
    '实体只分 4 类：role 人物 / scene 建筑物与场景 / prop 道具 / ui 界面（手机界面/单据/二维码，走 overlay 浮层原图，不是 H3 设定图）。',
    '衣服不是独立实体，挂在 role 下 outfits[]（妆容/发型/内搭/主服/鞋/配饰），换装衍生遵循「换装不改脸」。',
    'appearance_text 必须事实与提案分离：facts 忠于剧本明确事实且必填（不可只写 proposals 或把事实全放 proposals），proposals 标待确认的美术补足。',
    'setting_shots 列设定图清单：每项写简短中文字符串（如「面部近景」「正侧背三视图」「主服全身」），或带 label/name 的对象；角色面部近景+正侧背三视图+每套服装、场景主视角+时段变体、道具单图、ui 用原始嵌入图。',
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
  for (const e of data.entities) {
    if (only && !only.has(e.entity_id)) continue
    if (e.type === 'ui') continue // ui 走 overlay 浮层原图，不生设定图
    if (e.setting_image_paths.length > 0 && opts.missing_only !== false) continue
    const prompt = [
      `角色/场景/道具设定图（身份锚点，干净背景，无文字，无水印）：${e.canonical_name}`,
      `外观锚点：${e.appearance_text?.facts || e.appearance_prompt || ''}`,
      e.type === 'scene' ? '空场，不出现人物；固定骨架、主要陈设、前中后景、光源方向。' : '',
      e.type === 'role' ? '正面清晰近景，五官稳定，用于身份一致性参考。' : '',
    ].filter(Boolean).join('\n')
    try {
      const refImages = (lib.assets || [])
        .filter((a) => (a.usage || []).includes('setting') && `${a.title || ''}${a.setting_group || ''}`.includes(e.canonical_name))
        .slice(0, 3).map((a) => a.path)
      const res = await adapter.generateImage({ prompt, ref_images: refImages, output_dir: settingDir, sid: opts.sid }, exec)
      const reg = await registerAsset(root, {
        path: res.path, kind: 'generated', usage: ['setting'],
        setting_group: `${e.type}_${e.canonical_name}`,
        title: `${e.canonical_name} 设定图`, linked: true,
      })
      e.setting_image_paths.push(res.path)
      done.push({ entity_id: e.entity_id, path: res.path, asset_id: reg.asset_id })
    } catch (err) {
      errors.push({ entity_id: e.entity_id, error: capabilityErrorMessage('image', err) })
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
