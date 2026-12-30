// dsh-easy-newmedia — 背景音效参考与分镜声景编译。
// 用户/材料给了背景音效参考就优先参考；没给就在生成阶段根据分镜描述确定性铺环境音与配乐。
// 声音分层遵循业界共识：对白 > 环境音/关键动作音 > 配乐；提示词用物理拟声，不写曲名/艺人。
import { readProject, writeProject, readLibrary } from './store.js'
import { pickString } from './selfcheck.js'

// 中文物理拟声 → 英文提示词短语（H3 正文只允许英文，<d> 之外不能有中文）。
const AUDIO_LEXICON = [
  [/暴雨|大雨|雷雨|闷雷|雷声/, 'heavy rain patter with low distant thunder and a steady white-noise bed'],
  [/雨点|雨声|下雨|雨滴|降雨/, 'steady rain patter on hard surfaces with a soft wet ambience'],
  [/呼啸|大风|狂风/, 'strong wind rushing through the space with low airflow resonance'],
  [/风声|微风/, 'gentle wind and soft air movement'],
  [/鸟鸣|森林|树林/, 'birdsong and leaves rustling in a light breeze'],
  [/海浪|海风|海边/, 'rolling waves and light coastal wind'],
  [/车流|街道|马路|喇叭/, 'distant traffic flow and faint street ambience'],
  [/脚步|走路|行走/, 'measured footsteps with the matching floor material'],
  [/敲门|开门|关门|门/, 'a soft door click and brief wooden resonance'],
  [/键盘|打印机|办公/, 'soft keyboard taps and a low office ventilation hum'],
  [/仪器|机器|设备/, 'a low ventilation hum and quiet equipment beeps'],
  [/医院|病区|走廊|病房/, 'quiet indoor room tone with faint distant corridor activity'],
  [/推车|轮声/, 'distant cart wheels rolling on the corridor floor'],
  [/电梯/, 'a soft elevator chime and low mechanical hum'],
  [/广播|叫号/, 'muted public-address announcements with light reverberation'],
  [/安静|寂静|无声/, 'GENERIC_QUIET'],
  [/人群|低语|交谈/, 'muted distant conversation and light room tone'],
  [/水|洗手|水流/, 'soft running water and subtle splashes'],
  [/嘈杂|喧闹/, 'busy layered background chatter with moderate ambience'],
]

// 配乐风格参考：英文化，只写风格与乐器，不写曲名/艺人。
const MUSIC_LEXICON = [
  [/大提琴/, 'a low cello drone'], [/钢琴/, 'soft solo piano'], [/弦乐/, 'subtle string pad'],
  [/吉他/, 'muted acoustic guitar'], [/鼓|节拍/, 'a restrained low percussion pulse'],
  [/电子|合成/, 'minimal electronic ambience'], [/竖琴|长笛/, 'delicate woodwind and harp tones'],
  [/舒缓|温柔|平静/, 'calm and gentle'], [/紧张|悬疑/, 'tense and understated'],
  [/悲伤|忧郁/, 'melancholic and sparse'], [/欢快|明亮/, 'light and bright'],
  [/低音量|不抢人声/, 'at low volume beneath the voiceover'],
]

export function toEnglishMusic(s) {
  const text = pickString(s)
  if (!text) return ''
  if (!/[\u4e00-\u9fa5]/.test(text)) return text.replace(/\s+/g, ' ').replace(/\.+$/, '').trim()
  const hits = []
  for (const [re, phrase] of MUSIC_LEXICON) {
    if (re.test(text) && !hits.includes(phrase)) hits.push(phrase)
  }
  return hits.slice(0, 3).join(', ')
}

export function toEnglishSound(s) {
  const text = pickString(s)
  if (!text) return ''
  if (!/[\u4e00-\u9fa5]/.test(text)) return text.replace(/\s+/g, ' ').replace(/\.+$/, '').trim()
  let hits = []
  for (const [re, phrase] of AUDIO_LEXICON) {
    if (!re.test(text)) continue
    const val = phrase === 'GENERIC_QUIET' ? 'near-silent clean room tone with minimal air hum' : phrase
    if (!hits.includes(val)) hits.push(val)
  }
  // 具体环境音已命中时，不再叠加「安静底噪」这种泛化描述，避免语义打架。
  if (hits.length > 1) hits = hits.filter((h) => h !== 'near-silent clean room tone with minimal air hum')
  return hits.slice(0, 2).join('; ')
}

export async function readAudioRef(root) {
  const proj = (await readProject(root)) || {}
  const lib = (await readLibrary(root)) || { assets: [] }
  const ref = proj.audio_ref && typeof proj.audio_ref === 'object' ? proj.audio_ref : {}
  const assets = (lib.assets || []).filter((a) => (a.usage || []).includes('audio_ref') || /\.(mp3|wav|m4a|aac|ogg)$/i.test(a.path || ''))
  return {
    description: pickString(ref.description || (typeof proj.audio_ref === 'string' ? proj.audio_ref : '')),
    bgm: pickString(ref.bgm),
    path: pickString(ref.path),
    asset_id: pickString(ref.asset_id),
    audio_assets: assets.map((a) => ({ asset_id: a.asset_id, path: a.path, title: a.title || '' })),
    source: ref.source === 'auto' ? 'auto' : (ref.description || ref.bgm || ref.path ? 'provided' : 'auto'),
  }
}

export async function writeAudioRef(root, input = {}) {
  const proj = (await readProject(root)) || {}
  const cur = proj.audio_ref && typeof proj.audio_ref === 'object' ? proj.audio_ref : {}
  const next = {
    description: pickString(input.description !== undefined ? input.description : cur.description),
    bgm: pickString(input.bgm !== undefined ? input.bgm : cur.bgm),
    path: pickString(input.path !== undefined ? input.path : cur.path),
    asset_id: pickString(input.asset_id !== undefined ? input.asset_id : cur.asset_id),
    source: input.source === 'auto' ? 'auto' : 'provided',
    updatedAt: Date.now(),
  }
  await writeProject(root, { ...proj, audio_ref: next })
  return next
}

export function pickSubmittedAudioRef(value) {
  if (!value || typeof value !== 'object') return null
  const ref = value.audio_ref
  if (typeof ref === 'string' && ref.trim()) return { description: ref.trim() }
  if (ref && typeof ref === 'object') {
    const description = pickString(ref.description || ref.text || ref.ambience)
    const bgm = pickString(ref.bgm || ref.music)
    const path = pickString(ref.path || ref.audio_path)
    if (description || bgm || path) return { description, bgm, path }
  }
  return null
}

// 生成阶段确定性编译：有参考用参考，无参考按分镜描述（sfx / visual_action）铺环境音与配乐。
export function buildSoundscape(shot = {}, ref = null) {
  const provided = toEnglishSound(ref?.description || shot?.sfx_ref || '')
  const fromShot = toEnglishSound(shot?.sfx_en || shot?.sfx || shot?.ambience || '')
  const fromAction = toEnglishSound(shot?.visual_action || '')
  const strip = (v) => String(v || '').replace(/\s+/g, ' ').replace(/\.+$/, '').trim()
  const soundscape = strip(provided || fromShot || fromAction)
    || 'Clean room tone and subtle natural ambience matching the scene'
  const music = strip(toEnglishMusic(ref?.bgm || shot?.bgm_ref || ''))
    || 'A restrained low-level ambient bed matching the scene mood, leaving the voiceover clear'
  return { soundscape, music, source: provided || ref?.bgm ? 'provided' : 'auto' }
}
