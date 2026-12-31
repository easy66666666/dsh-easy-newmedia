// dsh-easy-newmedia — 四道自检门禁 + 确认门。
// 门禁（硬，自动）：有缺口不进下一层；确认门（软，人把关）：审美与取舍由人确认。
import { PROJECT_LAYERS, STAGES } from './store.js'
import { isPlaceholderTitle } from './content-title.js'
import { extractStoryPoints, checkPointCoverage } from './story-points.js'

export function pickString(v) {
  return typeof v === 'string' ? v.trim() : ''
}

// 门禁 1：故事层覆盖——每个 unit_id 被某拍覆盖、每拍有 story_text 与 must_not_omit，
// 含原图的拍必须在 source_images 里绑定本拍 unit 的真实原图绝对路径（禁止全空放行），
// 且 unit 的语义要点（正文条目/绑定图主题/关键数字）必须在故事拍标题或正文里有落点。
export function detectStoryCoverage(script, units = [], assets = []) {
  const inputUnits = Array.isArray(units) ? units : []
  const inputIds = []
  const unitImagesById = new Map()
  const normalizedUnits = []
  for (const u of inputUnits) {
    const id = pickString(u?.unit_id)
    if (id && !inputIds.includes(id)) inputIds.push(id)
    normalizedUnits.push({
      ...u,
      unit_id: id,
      images: (Array.isArray(u?.images) ? u.images : [])
        .map((p) => pickString(typeof p === 'string' ? p : p?.path))
        .filter(Boolean),
    })
    const imgs = (Array.isArray(u?.images) ? u.images : [])
      .map((p) => pickString(typeof p === 'string' ? p : p?.path))
      .filter(Boolean)
    if (id) unitImagesById.set(id, imgs)
  }
  const beats = Array.isArray(script?.beats) ? script.beats : []
  const coveredBy = new Map()
  for (const b of beats) {
    for (const id of (Array.isArray(b?.unit_ids) ? b.unit_ids : [])) {
      if (inputIds.includes(id) && !coveredBy.has(id)) coveredBy.set(id, b.beat_id)
    }
  }
  const missingUnitIds = inputIds.filter((id) => !coveredBy.has(id))
  const thinBeats = beats
    .filter((b) => !pickString(b?.story_text) || !(Array.isArray(b?.must_not_omit) && b.must_not_omit.length))
    .map((b) => b.beat_id)
  const beatsWithoutSourceImages = beats
    .filter((b) => {
      const expected = (Array.isArray(b?.unit_ids) ? b.unit_ids : [])
        .flatMap((id) => unitImagesById.get(id) || [])
      if (!expected.length) return false // 纯文字单元没有原图，不强制
      const given = (Array.isArray(b?.source_images) ? b.source_images : [])
        .map((p) => pickString(typeof p === 'string' ? p : p?.path))
      return !given.some((p) => expected.includes(p))
    })
    .map((b) => b.beat_id)
  const points = extractStoryPoints(normalizedUnits, assets)
  const pointCheck = checkPointCoverage(beats, points)
  const unrepresentedPoints = pointCheck.unrepresented_points
  const hasGap = missingUnitIds.length > 0 || thinBeats.length > 0
    || beatsWithoutSourceImages.length > 0 || unrepresentedPoints.length > 0
  return {
    ok: !hasGap,
    has_gap: hasGap,
    input_unit_count: inputIds.length,
    covered_unit_count: coveredBy.size,
    missing_unit_ids: missingUnitIds,
    thin_beats: thinBeats,
    beats_without_source_images: beatsWithoutSourceImages,
    unrepresented_points: unrepresentedPoints,
    point_coverage: { total: pointCheck.total, represented: pointCheck.represented },
    beat_count: beats.length,
  }
}

// 门禁 2：unit_coverage——每个 unit_id 同时出现在 tts_script 与 shots[].source_refs。
export function detectUnitCoverage(storyboard, units = []) {
  const inputIds = [...new Set((Array.isArray(units) ? units : []).map((u) => pickString(u?.unit_id)).filter(Boolean))]
  const ttsText = JSON.stringify(storyboard?.tts_script || '')
  const shotRefs = new Set()
  for (const s of (Array.isArray(storyboard?.shots) ? storyboard.shots : [])) {
    for (const id of (Array.isArray(s?.source_refs) ? s.source_refs : [])) shotRefs.add(String(id))
  }
  const missingInTts = inputIds.filter((id) => !ttsText.includes(id))
  const missingInShots = inputIds.filter((id) => !shotRefs.has(id))
  return {
    ok: missingInTts.length === 0 && missingInShots.length === 0,
    has_gap: missingInTts.length > 0 || missingInShots.length > 0,
    input_unit_count: inputIds.length,
    missing_in_tts_script: missingInTts,
    missing_in_shots: missingInShots,
  }
}

// 要点判定只看真正会落到台词/画面的可读文本，不让字段名、路径或编号误命中。
export function shotReadableText(s) {
  return [
    pickString(s?.shot_narration), pickString(s?.subtitle), pickString(s?.visual_action),
    pickString(s?.continuity), pickString(s?.overlay?.note),
  ].join(' ')
}

// 门禁 3：story_coverage——每拍 must_not_omit 全进镜头、每拍拆镜数 ≥ minShotsForBeat。
export function detectStoryCoverageInShots(storyboard, storyScript, minShots = 2) {
  const beats = Array.isArray(storyScript?.beats) ? storyScript.beats : []
  const shots = Array.isArray(storyboard?.shots) ? storyboard.shots : []
  const shotText = shots.map(shotReadableText).join(' ')
  const perBeat = beats.map((b) => {
    const beatShots = shots.filter((s) => s.story_beat_id === b.beat_id)
    const min = typeof minShots === 'function' ? minShots(b) : minShots
    const missingPoints = (Array.isArray(b.must_not_omit) ? b.must_not_omit : [])
      .filter((p) => !shotText.includes(String(p)))
    return {
      beat_id: b.beat_id, shot_count: beatShots.length,
      min_shots: min, too_few: beatShots.length < min,
      missing_must_not_omit: missingPoints,
    }
  })
  const hasGap = perBeat.some((b) => b.too_few || b.missing_must_not_omit.length)
  return { ok: !hasGap, has_gap: hasGap, min_shots_for_beat: minShots, beats: perBeat }
}

// 门禁 4：field_gap——每镜镜头语言字段缺失清单，缺值保留 ''，不伪造「固定」。
export function detectFieldGap(shots = []) {
  const REQUIRED = ['camera', 'camera_move', 'move_reason', 'shot_size', 'visual_action']
  const gaps = []
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i] || {}
    const missing = REQUIRED.filter((k) => !pickString(s[k]))
    if (missing.length) gaps.push({ shot_no: s.shot_no || i + 1, fields: missing })
  }
  return {
    ok: gaps.length === 0,
    missing_camera: gaps.filter((g) => g.fields.includes('camera')).length,
    missing_camera_move: gaps.filter((g) => g.fields.includes('camera_move')).length,
    missing_move_reason: gaps.filter((g) => g.fields.includes('move_reason')).length,
    shots: gaps,
  }
}

// 设定图缺口兜底：identity_refs 为空则回 L2 补图，不允许分镜自己编外貌。
export function detectSettingBackfill(shots = [], libraryAssets = []) {
  const validPaths = new Set((Array.isArray(libraryAssets) ? libraryAssets : [])
    .filter((a) => (a.usage || []).includes('setting')).map((a) => a.path))
  const missing = []
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i] || {}
    const refs = Array.isArray(s.identity_refs) ? s.identity_refs : []
    const usable = refs.filter((r) => typeof r === 'string' && (validPaths.size === 0 || validPaths.has(r)))
    if (!usable.length) missing.push({ shot_no: s.shot_no || i + 1, entity_refs: s.entity_refs || [] })
  }
  return { ok: missing.length === 0, needs_setting_backfill: missing.length > 0, missing_setting_refs: missing }
}

// L0 图注门禁：原图必须有看图生成的内容标题与一句话描述，units 不能停在「文件名 · 第N页」。
// 失败不阻塞入库，但必须让 easy_project_status 的 gate_summary 亮红灯，agent 才知道要去补。
export function detectImageDescriptions(assets = [], units = []) {
  const list = (Array.isArray(assets) ? assets : []).filter((a) =>
    a && /^.+\.(png|jpe?g|webp|gif)$/i.test(String(a.path || ''))
    && !/\/pages\/p\d+\.(png|jpe?g|webp|gif|bmp)$/i.test(String(a.path || ''))
    && !(Array.isArray(a.tags) && a.tags.includes('page'))
    && (a.kind === 'original' || (a.usage || []).includes('original') || (a.usage || []).includes('overlay')))
  const missingDescription = []
  const placeholderTitle = []
  for (const a of list) {
    const path = String(a.path || '')
    if (!pickString(a.description)) missingDescription.push(path)
    if (!pickString(a.title) || isPlaceholderTitle(a.title)) placeholderTitle.push(path)
  }
  const placeholderUnitTitle = (Array.isArray(units) ? units : [])
    .filter((u) => !pickString(u?.title) || isPlaceholderTitle(u.title))
    .map((u) => String(u?.unit_id || ''))
  const hasGap = missingDescription.length > 0 || placeholderTitle.length > 0 || placeholderUnitTitle.length > 0
  return {
    ok: !hasGap, has_gap: hasGap,
    original_image_count: list.length,
    missing_description_count: missingDescription.length,
    placeholder_title_count: placeholderTitle.length,
    placeholder_unit_title_count: placeholderUnitTitle.length,
    missing_description: missingDescription,
    placeholder_title: placeholderTitle,
    placeholder_unit_title: placeholderUnitTitle,
  }
}

export function summarizeGates(gates = {}) {
  const list = Object.entries(gates)
  const failed = list.filter(([, g]) => g && (g.ok === false || g.has_gap === true)).map(([k]) => k)
  return { ok: failed.length === 0, failed, passed: list.length - failed.length, total: list.length }
}

export function confirmationState({ project = {}, run = {} } = {}) {
  const pc = project.confirmations || {}
  const rc = run.confirmations || {}
  const out = {}
  for (const stage of STAGES) {
    const at = PROJECT_LAYERS.has(stage) ? pc[stage] : rc[stage]
    out[stage] = Boolean(at)
  }
  return out
}

export function nextUnconfirmedStage({ project = {}, run = {} } = {}) {
  const state = confirmationState({ project, run })
  return STAGES.find((s) => !state[s]) || ''
}
