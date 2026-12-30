// dsh-easy-newmedia — H3 官方提示词确定性编译器（通用多参考，非「视频编辑/人物替换」专用）。
// 按模式决定格式：task=ref2va → 固定六段；Base(I2VA/FL2VA/...) → 三段式。
// 正文英文、中文台词只进 <d>[Chinese] …</d>、配置不进正文、不用负面提示词。
// 确定性编译必做不可绕过；LLM 润色可选，任何开关都不得跳过编译。
export const SIX_SECTION_KEYS = Object.freeze([
  'subject_definitions', 'summary', 'retention_analysis',
  'detailed_description', 'overall_soundscape', 'non_diegetic_music',
])

const SHOT_SIZE_EN = {
  '特写': 'Close-up', '近景': 'Medium close-up', '中景': 'Medium shot',
  '全景': 'Wide shot', '远景': 'Extreme wide shot', '中近景': 'Medium close-up', '过肩': 'Over-the-shoulder shot',
}
const CAMERA_MOVE_EN = {
  '固定': 'The camera holds a static shot',
  '缓慢推近': 'The camera slowly pushes in',
  '缓慢拉远': 'The camera slowly pulls back',
  '横移': 'The camera pans laterally',
  '跟拍': 'The camera tracks alongside the subject',
  '环绕': 'The camera slowly arcs around the subject',
  '摇镜': 'The camera tilts',
  '俯拍下移': 'The camera tilts down from above',
  '仰拍上移': 'The camera tilts up from below',
}
const SLOT_EN = {
  'none': '',
  'right-third': 'the right third of the frame',
  'left-third': 'the left third of the frame',
  'top-third': 'the top third of the frame',
  'bottom-third': 'the bottom third of the frame',
  'center-card': 'a clean central card area',
  'split-left': 'the left half of the frame',
  'split-right': 'the right half of the frame',
}

function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim() }
function asciiOnly(s) { return clean(s).replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim() }
function normalizeDialogue(s) { return clean(s).replace(/<d>\[[^\]]*\][\s\S]*?<\/d>/gi, '').replace(/[「」『』“”]/g, '') }

export function isOfficialSixSection(prompt) {
  return SIX_SECTION_KEYS.every((k) => new RegExp(`^${k}:`, 'm').test(String(prompt || '')))
}
export function isOfficialThreeSection(prompt) {
  return /^integrated_multimodal_description:/m.test(String(prompt || ''))
}

export function extractDialogue(prompt = '', shot = null, narration = '') {
  const fromShot = shot ? (shot.shot_narration || shot.narration || shot.h3_text) : ''
  if (clean(fromShot)) return normalizeDialogue(fromShot)
  if (clean(narration)) return normalizeDialogue(narration)
  const d = String(prompt || '').match(/<d>\[[^\]]*\]\s*([\s\S]*?)<\/d>/i)
  if (d && clean(d[1])) return normalizeDialogue(d[1])
  return ''
}

// 台词唯一发声通道；画外音固定短语 + 闭唇声明，绝不经过 LLM 改写。
export function injectDialogue(prompt, dialogue) {
  const line = normalizeDialogue(dialogue)
  if (!line) return String(prompt || '')
  const text = String(prompt || '')
  const voiceover = ` A calm, clear Chinese off-screen narrator (S1) says in an off-screen voiceover: <d>[Chinese] ${line}</d> while the on-screen character's lips remain completely closed.`
  const cleaned = text.replace(/\s*A calm, clear Chinese off-screen narrator \(S1\) says in an off-screen voiceover: <d>\[Chinese\][^<]*<\/d> while the on-screen character's lips remain completely closed\./g, '')
  if (isOfficialSixSection(cleaned)) {
    return cleaned.replace(/(detailed_description:[^\n]*)/, (m) => m + voiceover)
  }
  if (isOfficialThreeSection(cleaned)) {
    return cleaned.replace(/(integrated_multimodal_description:[^\n]*)/, (m) => m + voiceover)
  }
  return cleaned
}

// 兜底：<d> 外正文不允许中文行。
export function ensureEnglishBody(prompt) {
  const text = String(prompt || '')
  if (!isOfficialSixSection(text) && !isOfficialThreeSection(text)) return text
  const placeholder = '<<<DIALOGUE_BLOCK>>>'
  const shielded = text.replace(/<d>\[Chinese\][^<]*<\/d>/g, (m) => `${placeholder}${m}${placeholder}`)
  const lines = []
  for (const line of shielded.split('\n')) {
    if (line.includes(placeholder) || !/[\u4e00-\u9fa5]/.test(line)) { lines.push(line); continue }
    const m = /^([a-z_]+:)\s*(.*)$/.exec(line)
    if (m) lines.push(`${m[1]}${asciiOnly(m[2]) ? ` ${asciiOnly(m[2])}` : ''}`)
  }
  return lines.join('\n').replace(new RegExp(placeholder, 'g'), '')
}

function cameraPhrase(shot) {
  const size = SHOT_SIZE_EN[shot.shot_size] || 'Medium shot'
  const move = CAMERA_MOVE_EN[shot.camera_move] || 'The camera holds a static shot'
  return `${size}. ${move}`
}

function slotHint(shot) {
  const slot = shot.overlay_slot && shot.overlay_slot !== 'none' ? SLOT_EN[shot.overlay_slot] : ''
  if (!slot) return ''
  return ` Leave ${slot} clean and uncluttered for a graphic overlay added in post-production; keep the main subject clear of this area.`
}

// 通用多参考六段编译：subject_definitions 逐个定义 <Subject N> / <Picture N> / <Audio N>。
export function compileSixSection(shot = {}, ctx = {}) {
  const s = shot && typeof shot === 'object' ? shot : {}
  const refs = Array.isArray(ctx.identity_refs) ? ctx.identity_refs : (Array.isArray(s.identity_refs) ? s.identity_refs : [])
  const firstFrame = Boolean(ctx.first_frame || s.first_frame)
  const tailFrame = Boolean(ctx.prev_tail_frame)
  const audioSample = Boolean(ctx.audio_sample || s.audio_sample)
  const subjectLines = []
  for (let i = 0; i < refs.length; i++) {
    subjectLines.push(`<Subject ${i + 1}> is the identity and appearance anchor defined by reference image ${i + 1} (face, hairstyle, clothing, and spatial layout).`)
  }
  if (firstFrame) subjectLines.push(`<Picture 1> is the opening-frame reference that locks the composition at 0 seconds; apply Add Guide to anchor it to the output timeline.`)
  if (tailFrame) subjectLines.push(`<Picture ${firstFrame ? 2 : 1}> is the previous shot's tail frame, used as the continuity reference for the starting state.`)
  if (audioSample) subjectLines.push(`<Audio 1> is the fixed voice-timbre sample; match only the speaker's timbre, not the old spoken words.`)
  if (!subjectLines.length) subjectLines.push('No external reference assets are supplied; maintain a single consistent subject throughout the clip.')

  const action = asciiOnly(s.visual_action_en || s.visual_action) || 'The subject performs the described action calmly and naturally.'
  const duration = Number(s.duration_sec) || 5
  const summary = `[reference generation] A ${duration}-second clip consistent with the supplied subject, opening-frame, continuity and voice-timbre references.`
  const retention = [
    'Retain: the identity, face, hairstyle, clothing and props of <Subject N>, the spatial layout of the scene, and the fixed voice timbre from <Audio 1>.',
    'Exclude: incorrect backgrounds, original subtitles, original background music, and any Chinese on-screen text (readable text is added as a separate overlay in post-production).',
  ].join(' ')
  const detailed = `[Shot ${Number(s.shot_no) || 1}] ${cameraPhrase(s)} ${clean(action).replace(/\.$/, '')}.${slotHint(s)}`
  const soundscape = asciiOnly(s.sfx_en) || 'Clean room tone and subtle natural ambience matching the scene.'
  const dialogue = extractDialogue('', s, ctx.narration)
  const body = [
    `subject_definitions: ${subjectLines.join(' ')}`,
    `summary: ${summary}`,
    `retention_analysis: ${retention}`,
    `detailed_description: ${detailed}`,
    `overall_soundscape: ${soundscape}.`,
    'non_diegetic_music: N/A',
  ].join('\n')
  return ensureEnglishBody(injectDialogue(body, dialogue))
}

// 官方 base-en §2.1 关键帧对齐首行：I2VA / FL2VA / L2VA 必须首行声明参考图与时间线对齐。
export function buildKeyframeAlignmentLine(ctx = {}) {
  const first = Boolean(ctx.first_frame)
  const last = Boolean(ctx.prev_tail_frame || ctx.last_frame)
  const sec = Number(ctx.seconds || (ctx.shot && ctx.shot.duration_sec)) || 5
  const sss = sec.toFixed(2)
  if (first && last) {
    return `How the reference pictures align with the target video — Picture 1 (from [Shot 1]) aligns with the 0.00-second mark of the target video; Picture 2 (from [Shot 1]) aligns with the ${sss}-second mark of the target video.`
  }
  if (first) {
    return 'For the target video, at 0.00 seconds into the target video, <Picture 1> (from [Shot 1]) is fully referenced.'
  }
  if (last) {
    return `How the reference pictures align with the target video — <Picture 1> (from [Shot 1]) aligns with the ${sss}-second mark of the target video.`
  }
  return ''
}

// Base 模式三段式编译（I2VA / FL2VA / T2VA）。
export function compileThreeSection(shot = {}, ctx = {}) {
  const s = shot && typeof shot === 'object' ? shot : {}
  const action = asciiOnly(s.visual_action_en || s.visual_action) || 'The subject performs the described action calmly and naturally.'
  const refs = Array.isArray(ctx.identity_refs) ? ctx.identity_refs : (Array.isArray(s.identity_refs) ? s.identity_refs : [])
  const refHint = refs.length ? ` The subject identity stays consistent with reference image${refs.length > 1 ? 's' : ''} <Picture 1>${refs.length > 1 ? ` through <Picture ${refs.length}>` : ''}.` : ''
  const integrated = `[Shot ${Number(s.shot_no) || 1}] ${cameraPhrase(s)} ${clean(action).replace(/\.$/, '')}.${slotHint(s)}${refHint}`
  const soundscape = asciiOnly(s.sfx_en) || 'Clean room tone and subtle natural ambience matching the scene.'
  const dialogue = extractDialogue('', s, ctx.narration)
  const body = [
    `integrated_multimodal_description: ${integrated}`,
    `overall_soundscape: ${soundscape}.`,
    'non_diegetic_music: N/A',
  ].join('\n\n')
  const withDialogue = ensureEnglishBody(injectDialogue(body, dialogue))
  const line = buildKeyframeAlignmentLine({ ...ctx, shot: s })
  return line ? `${line}\n\n${withDialogue}` : withDialogue
}

// 按模式编译，永不绕过；返回 { prompt, mode, dialogue, originalPrompt, parameters }。
export function compileOfficialPrompt(shot = {}, ctx = {}) {
  const mode = String(ctx.mode || 'ref2va').toLowerCase() === 'base' ? 'base' : 'ref2va'
  const prompt = mode === 'ref2va' ? compileSixSection(shot, ctx) : compileThreeSection(shot, ctx)
  const dialogue = extractDialogue('', shot, ctx.narration)
  return {
    prompt, mode, dialogue,
    originalPrompt: JSON.stringify(shot, null, 2),
    parameters: {
      task: mode === 'ref2va' ? 'ref2va' : 'fl2va',
      preset: ctx.preset || 'standard768',
      reference_count: (ctx.identity_refs || []).length + (ctx.first_frame ? 1 : 0) + (ctx.audio_sample ? 1 : 0),
    },
  }
}
