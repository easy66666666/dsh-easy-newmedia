// dsh-easy-newmedia — L2 实体/服装规整（从 assets.js 拆出，保持 core 文件 ≤300 行）。
// 业界两层模型：实体 6 类 role/creature/scene/prop/ui/vfx；原始图与衍生图属素材层，不登记为实体。
// 人物主体 = 独立 1 张正面身份主图；服装 = 每套独立 1 张正/侧/背三视图板 + 3–5 条文字锚点，身份与服装分开、换装不改脸。
// 丢弃或截断字段一律回传 warning，不再静默丢数据（warnings 由调用方写进工具返回值）。
import path from 'node:path'
import { parseJsonLoose } from './agent-loop.js'
import { pickString } from './selfcheck.js'
import { VISUAL_TEXT_GUARD, VISUAL_NO_INVENT, visualAnchorsFromFacts } from './visual-anchors.js'
import { isUsableSettingAsset, SETTING_DERIVED_SHOTS } from './assets-prompts.js'

export const ENTITY_TYPES = ['role', 'creature', 'scene', 'prop', 'ui', 'vfx']
// 业界 costume sheet 固定正/侧/背三视图；3/4 属可选角度，不进默认模板。
export const OUTFIT_VIEWS = Object.freeze(['正面', '侧面', '背面'])
export const OUTFIT_ANCHOR_MAX = 5
// Toonflow 资产表验收状态机，未逐张看图通过不得进下一层
export const REVIEW_STATUSES = Object.freeze(['待设计', '待生成', '待验收', '已采用'])
// 模型常写成 entity_type / 中文类型名，统一归一化到 type，但仍回传告警要求按规范写 type。
const TYPE_ALIASES = Object.freeze({
  人物: 'role', 角色: 'role', 动物: 'creature', 生物: 'creature',
  场景: 'scene', 道具: 'prop', 界面: 'ui', 特效: 'vfx',
})
const OUTFIT_KEYS = new Set(['outfit_id', 'label', 'name', 'anchors', 'invariant', 'views', 'setting_image_path'])
const LEGACY_OUTFIT_KEYS = new Set(['makeup', 'hair', 'top', 'main', 'clothes', 'shoes', 'accessories', 'delta'])
const ENTITY_KEYS = new Set([
  'entity_id', 'type', 'canonical_name', 'name', 'aliases', 'appearance_text', 'appearance',
  'description', 'appearance_prompt', 'setting_shots', 'outfits', 'variants',
  'setting_image_paths', 'setting_derived', 'overlay_refs', 'beats', 'voice_binding', 'voice_id', 'id', 'review_status',
])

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
// 每个实体只有 1 张主体图；场景补反打/俯视、道具补背面、人物补每套服装正/侧/背三视图，
// 所有多角度均各自独立单张衍生图，不拼板；ui 走浮层原图不生图。
// 已有清单不覆写，仅由面板兼容展示，不动业务数据。
export function backfillSettingShots(entities = []) {
  const BAD = /^\[object Object\]$|^\{.*\}$/
  for (const e of entities) {
    const clean = (Array.isArray(e.setting_shots) ? e.setting_shots : [])
      .map((s) => pickString(s)).filter((s) => s && !BAD.test(s))
    if (clean.length) { e.setting_shots = clean; continue }
    if (e.type === 'ui') e.setting_shots = ['原始嵌入图']
    else if (e.type === 'scene') e.setting_shots = ['场景主视角', ...SETTING_DERIVED_SHOTS.scene]
    else if (e.type === 'prop') e.setting_shots = ['道具主图', ...SETTING_DERIVED_SHOTS.prop]
    else if (e.type === 'vfx') e.setting_shots = ['特效参考图']
    else {
      const list = ['身份主图']
      for (const o of (Array.isArray(e.outfits) ? e.outfits : [])) {
        list.push((o.label ? `${o.label} ` : '') + '正/侧/背三视图')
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

function pushWarning(warnings, entry) {
  if (Array.isArray(warnings)) warnings.push(entry)
}

export function normalizeOutfit(o, canonical, index, knownPaths = new Set(), warnings = null) {
  const raw = o && typeof o === 'object' ? o : {}
  const label = pickString(raw.label || raw.name) || `${canonical} 造型${index + 1}`
  const rawAnchors = Array.isArray(raw.anchors)
    ? raw.anchors.map(normalizeSettingShot).filter(Boolean)
    : legacyAnchorsOf(raw)
  const anchors = rawAnchors.slice(0, OUTFIT_ANCHOR_MAX)
  const rawViews = Array.isArray(raw.views) && raw.views.length
    ? raw.views.map(String).filter((v) => OUTFIT_VIEWS.includes(v))
    : [...OUTFIT_VIEWS]
  const views = rawViews.length ? rawViews : [...OUTFIT_VIEWS]
  const keys = Object.keys(raw)
  const legacy = keys.filter((k) => LEGACY_OUTFIT_KEYS.has(k))
  const unknown = keys.filter((k) => !OUTFIT_KEYS.has(k) && !LEGACY_OUTFIT_KEYS.has(k))
  const base = { scope: 'outfit', entity: canonical, outfit: label }
  if (legacy.length) {
    pushWarning(warnings, { ...base, field: 'legacy_fields', fields: legacy,
      warning: `服装「${label}」的旧六字段 ${legacy.join('/')} 已只读并入 anchors，禁止继续按六字段写服装；请只写 3–5 条从头到脚 anchors` })
  }
  if (unknown.length) {
    pushWarning(warnings, { ...base, field: 'unknown_fields', fields: unknown,
      warning: `服装「${label}」丢弃了未识别字段 ${unknown.join('/')}；服装只接受 outfit_id/label/anchors/invariant/views/setting_image_path` })
  }
  if (rawAnchors.length > OUTFIT_ANCHOR_MAX) {
    pushWarning(warnings, { ...base, field: 'anchors', kept: OUTFIT_ANCHOR_MAX, dropped: rawAnchors.length - OUTFIT_ANCHOR_MAX,
      warning: `服装「${label}」的 anchors 超过 ${OUTFIT_ANCHOR_MAX} 条，已截断为前 ${OUTFIT_ANCHOR_MAX} 条，请精简后重写` })
  }
  if (Array.isArray(raw.views) && raw.views.length && rawViews.length !== raw.views.length) {
    pushWarning(warnings, { ...base, field: 'views', kept: views,
      warning: `服装「${label}」的 views 含非法角度，已保留 ${views.join('/')}（仅支持 ${OUTFIT_VIEWS.join('/')}）` })
  }
  const missingViews = OUTFIT_VIEWS.filter((v) => !views.includes(v))
  if (missingViews.length) {
    for (const v of missingViews) views.push(v)
    pushWarning(warnings, { ...base, field: 'views', kept: views,
      warning: `服装「${label}」的 views 缺 ${missingViews.join('/')}，已按正/侧/背三视图模板补齐；请同步修正业务数据，禁止只出单角度或混入 3/4` })
  }
  if (pickString(raw.setting_image_path) && !knownPaths.has(raw.setting_image_path)) {
    pushWarning(warnings, { ...base, field: 'setting_image_path',
      warning: `服装「${label}」的 setting_image_path 不在设定库已登记资产中，已置空；禁止手填设定图路径` })
  }
  return {
    outfit_id: pickString(raw.outfit_id) || `${canonical}_outfit${index + 1}`,
    label,
    anchors,
    invariant: pickString(raw.invariant) || '脸型/五官/体型/发型锚点不变',
    views,
    setting_image_path: knownPaths.has(raw.setting_image_path) ? raw.setting_image_path : '',
  }
}

// 服装三视图板提示词：以人物身份主图为唯一身份锁，同一时刻同一造型，正/侧/背三角度同高同基线。
export function turnaroundPrompt(entity, outfit) {
  const anchors = visualAnchorsFromFacts((Array.isArray(outfit?.anchors) ? outfit.anchors : []).join('；'))
  const identity = visualAnchorsFromFacts(entity?.appearance_text?.facts || entity?.appearance_prompt || '')
  const views = (Array.isArray(outfit?.views) && outfit.views.length ? outfit.views : OUTFIT_VIEWS).join(' / ')
  return [
    `Costume three-view turnaround sheet for the same person at one moment, wearing one complete outfit: ${entity.canonical_name} — ${outfit?.label || 'main outfit'}.`,
    'IDENTITY LOCK: the provided identity portrait is authoritative — reproduce the exact same face, eyes, hairstyle, skin tone and body proportions; do not invent a different age or gender.',
    `Identity invariants that must not change: ${outfit?.invariant || 'face, eyes, hairstyle, body proportions'}.`,
    VISUAL_TEXT_GUARD,
    `Identity appearance anchors (semantic guidance only): ${identity}.`,
    `Outfit anchors (top to bottom, one complete set only): ${anchors}.`,
    `Views: ${views} (front, side, back only), three full-body figures side by side, equal height on one baseline, empty hands, no props, neutral grey seamless studio background, even soft lighting, no text, no labels, no watermarks.`,
    VISUAL_NO_INVENT,
  ].filter(Boolean).join('\n')
}

// 界面实体与 L0 浮层原图的自动关联：按实体名与资产标题的中文词重叠打分，兜底取未占用的浮层图。
// 避免模型手填路径填错后被整批丢弃、还要逐个 easy_edit 修补。
function overlayMatchScore(name, title) {
  const a = String(name || '').replace(/[\s·（）()\-_/]/g, '')
  const b = String(title || '').replace(/[\s·（）()\-_/]/g, '')
  if (!a || !b) return 0
  if (a === b) return 100
  const grams = (s, n = 2) => {
    const out = new Set()
    for (let i = 0; i + n <= s.length; i++) out.add(s.slice(i, i + n))
    return out
  }
  const ga = grams(a), gb = grams(b)
  let hit = 0
  for (const g of ga) if (gb.has(g)) hit += 1
  // 长方形词重合度，短词（如「二维码」）也能拿到足够分
  return Math.round((hit / Math.max(1, Math.min(ga.size, gb.size))) * 60 + (a.includes(b) || b.includes(a) ? 20 : 0))
}

function autoLinkOverlay(entity, overlayAssets, used, warnings, base) {
  const candidates = overlayAssets.filter((a) => a.path)
  if (!candidates.length) return
  const ranked = candidates
    .map((a) => ({ a, score: overlayMatchScore(entity.canonical_name, a.title || path.basename(a.path)) }))
    .sort((x, y) => y.score - x.score || Number(used.has(x.a.path)) - Number(used.has(y.a.path)))
  // 只在名称确实匹配时自动关联；不再无脑兜底塞一张未占用的图，避免把相邻页截图误挂到界面实体。
  const best = ranked.find((x) => x.score > 0 && !used.has(x.a.path))
  if (!best) return
  entity.overlay_refs = [best.a.path]
  used.add(best.a.path)
  pushWarning(warnings, { ...base, field: 'overlay_refs',
    warning: `ui 实体「${entity.canonical_name}」未填有效浮层原图，已按名称自动关联「${best.a.title || path.basename(best.a.path)}」` })
}

export function normalizeEntities(value, assets = [], warnings = null) {
  let raw = value
  if (typeof raw === 'string') raw = parseJsonLoose(raw)
  if (raw && !Array.isArray(raw) && 'entities' in raw) raw = raw.entities
  if (typeof raw === 'string') raw = parseJsonLoose(raw)
  if (!Array.isArray(raw)) throw new Error('agent 未返回 entities 数组')
  const knownPaths = new Set(assets.map((a) => a.path))
  const overlayAssets = assets.filter((a) => (a.usage || []).includes('overlay'))
  const overlayPaths = new Set(overlayAssets.map((a) => a.path))
  const usedOverlay = new Set()
  const seen = new Map()
  const out = []
  for (let i = 0; i < raw.length; i++) {
    const e = raw[i] && typeof raw[i] === 'object' ? raw[i] : {}
    const rawType = pickString(e.type ?? e.entity_type ?? e.entityType)
    const type = ENTITY_TYPES.includes(rawType) ? rawType : (TYPE_ALIASES[rawType] || 'prop')
    const canonical = pickString(e.canonical_name || e.name)
    const base = { scope: 'entity', entity: canonical || `第${i + 1}项` }
    if (e.type === undefined && (e.entity_type !== undefined || e.entityType !== undefined)) {
      pushWarning(warnings, { ...base, field: 'type',
        warning: `实体「${canonical || `第${i + 1}项`}」写成了 ${e.entity_type !== undefined ? 'entity_type' : 'entityType'}，规范字段名是 type（已按值归一化为 ${type}）；请改写成 type` })
    } else if (!rawType) {
      pushWarning(warnings, { ...base, field: 'type',
        warning: `实体「${canonical || `第${i + 1}项`}」缺少 type 字段，已回退为 prop；请显式写 type（${ENTITY_TYPES.join('/')}）` })
    } else if (!ENTITY_TYPES.includes(rawType)) {
      pushWarning(warnings, { ...base, field: 'type',
        warning: `实体类型 ${rawType} 不在 6 类之内，已${TYPE_ALIASES[rawType] ? `归一化为 ${type}` : '回退为 prop'}；请从 ${ENTITY_TYPES.join('/')} 中选` })
    }
    const unknownEntityKeys = Object.keys(e).filter((k) => !ENTITY_KEYS.has(k))
    if (unknownEntityKeys.length) {
      pushWarning(warnings, { ...base, field: 'unknown_fields', fields: unknownEntityKeys,
        warning: `实体「${canonical || `第${i + 1}项`}」丢弃了未识别字段 ${unknownEntityKeys.join('/')}；不要写业务数据未定义的字段` })
    }
    if (!canonical) {
      pushWarning(warnings, { ...base, field: 'canonical_name',
        warning: `第 ${i + 1} 项实体缺少 canonical_name，已跳过，请补全中文实体名` })
      continue
    }
    const key = `${type}:${canonical}`
    if (seen.has(key)) {
      pushWarning(warnings, { ...base, field: 'duplicate',
        warning: `实体「${canonical}」与前面同类型实体重名，已跳过重复项` })
      continue
    }
    const appearance = e.appearance_text && typeof e.appearance_text === 'object'
      ? {
        facts: pickString(e.appearance_text.facts || e.appearance_text.description || e.appearance_text.appearance || e.description),
        constraints: pickString(e.appearance_text.constraints),
        proposals: pickString(e.appearance_text.proposals),
      }
      : { facts: pickString(e.appearance_text || e.description), constraints: '', proposals: '' }
    const settingShots = (Array.isArray(e.setting_shots) ? e.setting_shots : [])
      .map(normalizeSettingShot).filter(Boolean)
    const id = pickString(e.entity_id) || `e${i + 1}_${type}`
    const assetByPath = new Map(assets.map((a) => [a.path, a]))
    const outfits = (Array.isArray(e.outfits) ? e.outfits : [])
      .map((o, j) => normalizeOutfit(o, canonical, j, knownPaths, warnings))
      .map((o) => {
        if (o.setting_image_path && !isUsableSettingAsset({ type, canonical_name: canonical, entity_id: id }, assetByPath.get(o.setting_image_path), 'outfit')) {
          return { ...o, setting_image_path: '' }
        }
        return o
      })
    const entity = {
      entity_id: id,
      type, canonical_name: canonical,
      aliases: Array.isArray(e.aliases) ? e.aliases.map(String) : [],
      appearance_text: appearance,
      setting_shots: settingShots,
      outfits,
      variants: Array.isArray(e.variants) ? e.variants : [],
      setting_image_paths: [...new Set((Array.isArray(e.setting_image_paths) ? e.setting_image_paths : [])
        .filter((p) => knownPaths.has(p)
          && isUsableSettingAsset({ type, canonical_name: canonical, entity_id: id }, assetByPath.get(p), 'identity')))].slice(0, 1),
      setting_derived: (Array.isArray(e.setting_derived) ? e.setting_derived : [])
        .map((d) => {
          const label = pickString(d && (d.label || d.name || d.view))
          const p = pickString(d && d.path)
          if (!label || !p || !knownPaths.has(p)) return null
          const a = assetByPath.get(p)
          if (!isUsableSettingAsset({ type, canonical_name: canonical, entity_id: id }, a, 'derived')) return null
          return { label, path: p, asset_id: a?.asset_id || '' }
        }).filter(Boolean),
      overlay_refs: [...new Set((Array.isArray(e.overlay_refs) ? e.overlay_refs : [])
        .filter((p) => overlayPaths.has(p)))],
      appearance_prompt: pickString(e.appearance_prompt || appearance.facts),
      beats: Array.isArray(e.beats) ? e.beats : [],
      voice_binding: '',
      review_status: REVIEW_STATUSES.includes(e.review_status) ? e.review_status : '待设计',
    }
    if (type === 'ui') {
      const rawOverlay = Array.isArray(e.overlay_refs) ? e.overlay_refs : []
      const dropped = rawOverlay.filter((p) => !overlayPaths.has(p))
      if (dropped.length) {
        pushWarning(warnings, { ...base, field: 'overlay_refs', dropped: dropped.length,
          warning: `ui 实体「${canonical}」的 overlay_refs 有 ${dropped.length} 个路径不是设定库已登记的浮层原图（usage:overlay），已丢弃；禁止手填路径` })
      }
      for (const p of entity.overlay_refs) usedOverlay.add(p)
      if (!entity.overlay_refs.length) {
        autoLinkOverlay(entity, overlayAssets, usedOverlay, warnings, base)
      }
      if (!entity.overlay_refs.length) {
        pushWarning(warnings, { ...base, field: 'overlay_refs',
          warning: `ui 实体「${canonical}」无法关联浮层原图：设定库里没有 usage 含 overlay 的资产` })
      }
    }
    seen.set(key, entity)
    out.push(entity)
  }
  if (!out.length) throw new Error('entities 不能为空：故事脚本未提取出任何实体')
  return out
}
