// dsh-easy-newmedia — L4 分镜卡规范化与常量（缺值保留 ''，不伪造「固定」）。
export const ROUTES = Object.freeze(['h3_story', 'image_compose'])
export const OVERLAY_SLOTS = Object.freeze(['none', 'right-third', 'left-third', 'top-third', 'bottom-third', 'center-card', 'split-left', 'split-right'])
export const SHOT_SIZES = Object.freeze(['特写', '近景', '中景', '全景', '远景', '中近景', '过肩'])
export const CAMERA_MOVES = Object.freeze(['固定', '缓慢推近', '缓慢拉远', '横移', '跟拍', '环绕', '摇镜', '俯拍下移', '仰拍上移'])
export const SHOT_SECONDS = 5
export const H3_CHARS_PER_SEC = 3.5
export const MAX_H3_NARRATION_CHARS = 20

export function parseJsonLoose(value) {
  if (typeof value !== 'string') return value
  let text = value.trim()
  if (text.startsWith('```')) text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  const first = text.search(/[[{]/)
  const last = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']'))
  if (first >= 0 && last > first) text = text.slice(first, last + 1)
  return JSON.parse(text)
}

export function parseMaybeJson(value) {
  if (typeof value !== 'string') return value
  try { return parseJsonLoose(value) } catch { return value }
}

// 接住模型把 shots 提交成 JSON 字符串的情况（昨晚事故根因之一）。
export function coerceSubmittedShots(submitted) {
  let val = submitted
  if (val && typeof val === 'object' && !Array.isArray(val) && 'shots' in val) val = val.shots
  val = parseMaybeJson(val)
  if (val && !Array.isArray(val) && typeof val === 'object' && Array.isArray(val.shots)) val = val.shots
  return Array.isArray(val) ? val.filter((s) => s && typeof s === 'object') : []
}

export function h3LengthRange(durationSec) {
  const d = Math.max(1, Number(durationSec) || SHOT_SECONDS)
  return { min: Math.max(4, Math.floor(d * H3_CHARS_PER_SEC) - 2), max: Math.min(MAX_H3_NARRATION_CHARS, Math.ceil(d * H3_CHARS_PER_SEC) + 2) }
}

export function minShotsForBeat(beat) {
  const textLen = String(beat?.story_text || '').length
  const must = Array.isArray(beat?.must_not_omit) ? beat.must_not_omit.length : 0
  return Math.max(2, Math.min(4, Math.ceil(textLen / 120) + (must > 3 ? 1 : 0)))
}

export function pickStr(v) { return typeof v === 'string' ? v.trim() : '' }

export function pickArr(v) {
  if (Array.isArray(v)) return v.map(String).filter(Boolean)
  if (typeof v === 'string' && v.trim()) return [v.trim()]
  return []
}

// 规范化单镜：镜头语言字段缺值保留 ''，不伪造 '固定'；overlay 与身份锚点只引用真实路径/编号。
export function normalizeShots(shotsRaw, opts = {}) {
  const validPaths = new Set(opts.validPaths || [])
  const validEntities = new Set((opts.entities || []).map((e) => e.entity_id))
  const out = []
  let cursor = 0
  for (let i = 0; i < shotsRaw.length; i++) {
    const s = shotsRaw[i]
    const duration = Math.max(1, Math.min(8, Number(s.duration_sec) || SHOT_SECONDS))
    const shotNo = Number(s.shot_no) || i + 1
    const start = Number.isFinite(Number(s.start_sec)) ? Number(s.start_sec) : cursor
    const end = Number.isFinite(Number(s.end_sec)) ? Number(s.end_sec) : start + duration
    cursor = end
    const overlaySlot = OVERLAY_SLOTS.includes(s.overlay_slot) ? s.overlay_slot : 'none'
    const overlayPath = pickStr(s.overlay?.path)
    const overlay = overlaySlot !== 'none' && overlayPath ? {
      path: validPaths.size ? (validPaths.has(overlayPath) ? overlayPath : '') : overlayPath,
      trigger_sec: Number(s.overlay?.trigger_sec) || 0,
      fade_in_sec: Number(s.overlay?.fade_in_sec) || 0,
      position: pickStr(s.overlay?.position) || overlaySlot,
      highlight: pickStr(s.overlay?.highlight),
      hold_sec: Number(s.overlay?.hold_sec) || duration,
      note: pickStr(s.overlay?.note),
    } : null
    const identityRefs = pickArr(s.identity_refs).filter((p) => validPaths.size === 0 || validPaths.has(p))
    const entityRefs = (Array.isArray(s.entity_refs) ? s.entity_refs : []).map((r) => ({
      entity_id: pickStr(r?.entity_id || r),
      outfit_id: pickStr(r?.outfit_id),
    })).filter((r) => validEntities.size === 0 || validEntities.has(r.entity_id))
    const shotNarration = pickStr(s.shot_narration || s.narration)
    out.push({
      shot_no: shotNo,
      story_beat_id: pickStr(s.story_beat_id),
      start_sec: start, end_sec: end, duration_sec: duration,
      shot_narration: shotNarration,
      narration: pickStr(s.narration) || shotNarration,
      subtitle: pickStr(s.subtitle) || shotNarration,
      shot_size: SHOT_SIZES.includes(s.shot_size) ? s.shot_size : '',
      camera: pickStr(s.camera),
      camera_move: CAMERA_MOVES.includes(s.camera_move) ? s.camera_move : '',
      move_reason: pickStr(s.move_reason),
      visual_action: pickStr(s.visual_action),
      overlay_slot: overlaySlot,
      overlay,
      entity_refs: entityRefs,
      identity_refs: identityRefs,
      prev_tail_frame: '',
      continuity: pickStr(s.continuity),
      sfx: pickStr(s.sfx),
      transition: pickStr(s.transition),
      source_refs: pickArr(s.source_refs),
    })
  }
  return out
}

export function buildFieldGap(shots = []) {
  const REQUIRED = ['camera', 'camera_move', 'move_reason', 'shot_size', 'visual_action']
  const gaps = []
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i] || {}
    const missing = REQUIRED.filter((k) => !pickStr(s[k]))
    if (missing.length) gaps.push({ shot_no: s.shot_no || i + 1, fields: missing })
  }
  return {
    missing_camera: gaps.filter((g) => g.fields.includes('camera')).length,
    missing_camera_move: gaps.filter((g) => g.fields.includes('camera_move')).length,
    missing_move_reason: gaps.filter((g) => g.fields.includes('move_reason')).length,
    shots: gaps,
  }
}
