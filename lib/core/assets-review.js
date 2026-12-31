// dsh-easy-newmedia — L2 设定图看图验收闭环（Toonflow 状态机：待设计/待生成/待验收/已采用）。
// 补图成功 ≠ 身份正确：逐张看图给出「通过 / 改词 / 重建」结论，未通过不进下一层。
import { readLayer, writeLayer, readLibrary } from './store.js'
import { REVIEW_STATUSES } from './assets-normalize.js'
import { parseJsonLoose } from './storyboard-schema.js'

export const REVIEW_VERDICTS = Object.freeze(['通过', '改词', '重建'])

export function entityImagePaths(e) {
  const out = []
  for (const p of (Array.isArray(e?.setting_image_paths) ? e.setting_image_paths : [])) {
    if (p && !out.includes(p)) out.push(p)
  }
  // 多角度衍生图（场景反打/俯视、道具背面）同样是设定图，必须纳入验收清单与门禁，
  // 否则补图后界面永远显示「待验收」且 easy_assets_review 会以「非本实体设定图」拒绝。
  for (const d of (Array.isArray(e?.setting_derived) ? e.setting_derived : [])) {
    const p = typeof d === 'string' ? d : d?.path
    if (p && !out.includes(p)) out.push(p)
  }
  for (const o of (Array.isArray(e?.outfits) ? e.outfits : [])) {
    if (o?.setting_image_path && !out.includes(o.setting_image_path)) out.push(o.setting_image_path)
  }
  return out
}

export function entityReviewStatus(e, reviews = {}) {
  if (e?.type === 'ui') return '已采用' // ui 走浮层原图，不生设定图
  const paths = entityImagePaths(e)
  if (!paths.length) return '待设计'
  const verdicts = paths.map((p) => reviews[p]?.verdict)
  if (verdicts.includes('重建')) return '待生成'
  if (verdicts.includes('改词')) return '待设计'
  if (verdicts.every((v) => v === '通过')) return '已采用'
  return '待验收'
}

// 验收项定位：优先精确 path；否则用 review_checklist 序号 index（1-based）、
// entity_id + image_index / job 短码，避免逐条手抄超长绝对路径抄错导致反复重建。
function resolveReviewTarget(item, ctx) {
  const { byId, knownPaths, settingPaths, checklistPaths, corrections } = ctx
  const direct = String(item?.path || '').trim()
  const entityId = String(item?.entity_id || '').trim()
  const idx = Number(item?.index)
  const imgIdx = Number(item?.image_index)
  const job = String(item?.job || '').trim()
  const valid = (p) => p && (knownPaths.has(p) || settingPaths.has(p))
  if (valid(direct)) return { target: direct }

  if (!entityId && Number.isInteger(idx) && idx >= 1 && idx <= checklistPaths.length) {
    return { target: checklistPaths[idx - 1] }
  }
  const e = byId.get(entityId)
  const own = e ? entityImagePaths(e) : []
  if (job) {
    const hit = own.find((p) => p.includes(job)) || [...knownPaths].find((p) => p.includes(job))
    if (hit) return { target: hit }
  }
  if (e && own.length) {
    if (Number.isInteger(imgIdx) && imgIdx >= 0 && imgIdx < own.length) return { target: own[imgIdx] }
    if (Number.isInteger(idx) && idx >= 1 && idx <= own.length) return { target: own[idx - 1] }
    if (!direct && !Number.isInteger(idx)) return { target: own[0] }
  }
  // 抄错的长路径往往保留 job 短码（如 20261231-090937-mqrs），唯一命中时自动纠正并回报。
  const jobHint = direct.match(/\d{8}-\d{6}-[a-z0-9]{4}/)?.[0] || ''
  if (jobHint) {
    const hits = [...knownPaths].filter((p) => p.includes(jobHint))
    if (hits.length === 1) {
      corrections.push(`路径抄写有误已自动纠正：${direct} → ${hits[0]}`)
      return { target: hits[0] }
    }
  }
  return { error: `path 不是本实体已登记的设定图，禁止验收外部图片：${direct || JSON.stringify(item)}` }
}

export async function reviewSettingImages(root, items = [], opts = {}) {
  // 宿主 type:'json' 参数与 RPC 可能传 JSON 字符串，统一先解析（与 assignVoices 口径一致）。
  let raw = items
  if (typeof raw === 'string') {
    try { raw = parseJsonLoose(raw) } catch (err) {
      throw new Error(`items JSON 格式错误：${String(err?.message || err)}`)
    }
  }
  const list = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.items) ? raw.items : [])
  if (!list.length) throw new Error('缺少 items：请传 [{index|entity_id|path, verdict, note}]，verdict 为 通过/改词/重建')
  const data = await readLayer(root, 'L2', '', 'entities.json')
  if (!data?.entities?.length) throw new Error('L2 实体清单未就绪：请先执行 easy_assets_extract')
  const lib = await readLibrary(root)
  const settingPaths = new Set(((lib?.assets || [])).filter((a) => (a.usage || []).includes('setting')).map((a) => a.path))
  const entities = data.entities
  const byId = new Map(entities.map((e) => [e.entity_id, e]))
  const knownPaths = new Set(entities.flatMap(entityImagePaths))
  const checklistPaths = entities.filter((e) => e.type !== 'ui').flatMap(entityImagePaths)
  const corrections = []
  const ctx = { byId, knownPaths, settingPaths, checklistPaths, corrections }
  const reviews = (await readLayer(root, 'L2', '', 'reviews.json')) || {}
  const errors = []
  const reviewed = []
  for (const item of list) {
    const verdict = String(item?.verdict || '').trim()
    const note = String(item?.note || '').trim()
    const entityId = String(item?.entity_id || '').trim()
    if (!REVIEW_VERDICTS.includes(verdict)) {
      errors.push(`验收结论 "${verdict}" 非法，只能是 ${REVIEW_VERDICTS.join('/')}`)
      continue
    }
    const found = resolveReviewTarget(item, ctx)
    if (found.error) { errors.push(found.error); continue }
    const target = found.target
    const prev = reviews[target] || {}
    reviews[target] = {
      path: target, entity_id: entityId || (entities.find((e) => entityImagePaths(e).includes(target)) || {}).entity_id || prev.entity_id || '',
      verdict, note, at: Date.now(), history: [...(Array.isArray(prev.history) ? prev.history : []), { verdict, note, at: Date.now() }].slice(-10),
    }
    reviewed.push({ path: target, verdict, note, entity_id: reviews[target].entity_id })
  }
  if (errors.length) throw new Error(`验收失败：\n${errors.join('\n')}`)
  let adopted = 0
  const entityStatus = {}
  for (const e of entities) {
    const st = entityReviewStatus(e, reviews)
    if (st === '已采用') adopted += 1
    entityStatus[e.entity_id] = st
    if (REVIEW_STATUSES.includes(st) && e.review_status !== st) e.review_status = st
  }
  const file = await writeLayer(root, 'L2', reviews, { base: 'reviews.json', history: false })
  data.updatedAt = Date.now()
  const entityFile = await writeLayer(root, 'L2', data, { base: 'entities.json' })
  return {
    ok: true, root, reviewed: reviewed.length, results: reviewed,
    entity_status: entityStatus, adopted_count: adopted, entity_count: entities.length,
    ...(corrections.length ? { warnings: corrections.map((c) => ({ field: 'items', warning: c })) } : {}),
    path: entityFile, reviews_path: file,
    review_hint: adopted < entities.filter((e) => e.type !== 'ui').length
      ? `仍有 ${entities.filter((e) => e.type !== 'ui').length - adopted} 个实体未验收通过（通过/改词/重建），未通过不得进下一层`
      : '全部实体设定图已验收通过，可进入下一层',
  }
}

// 自检门禁：每个生成了设定图的非 ui 实体都必须有逐张看图「通过」结论才算已采用。
export function detectSettingReview(entities = [], reviews = {}) {
  const list = Array.isArray(entities) ? entities : []
  const pending = []
  let adopted = 0
  for (const e of list) {
    if (e?.type === 'ui') continue
    const paths = entityImagePaths(e)
    if (!paths.length) continue
    const st = entityReviewStatus(e, reviews)
    if (st === '已采用') adopted += 1
    else pending.push({ entity_id: e.entity_id, entity_name: e.canonical_name, status: st, path: paths[0] })
  }
  return {
    ok: pending.length === 0, has_gap: pending.length > 0,
    adopted_count: adopted, pending_count: pending.length, pending,
  }
}
