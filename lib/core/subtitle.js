// 字幕模块（纯函数 + 文件落盘）：由口播文案 + 音频时长推导时间轴，输出 srt/vtt/ass。
// TTS 只返回段级时长、没有词/句级时间戳：段内按标点切句，按字符宽度占比分配时长。
import fs from 'node:fs/promises'
import path from 'node:path'

export const SUBTITLE_MODES = ['burn', 'soft', 'off']
export const SUBTITLE_MAX_WIDTH = 40 // 半角宽度单位：CJK=2、ASCII=1 → 约 20 个汉字一行
export const SUBTITLE_MIN_CUE = 0.8 // 单条字幕最短停留秒数
export const SUBTITLE_FONT = process.platform === 'darwin' ? 'Hiragino Sans GB'
  : process.platform === 'win32' ? 'Microsoft YaHei' : 'Noto Sans CJK SC'

export function normalizeSubtitleMode(v) {
  const m = String(v || '').trim().toLowerCase()
  return SUBTITLE_MODES.includes(m) ? m : ''
}
// 标点按半角计宽（视觉上不占整字），避免「大家好，」这类短句被单独成屏
export function charWidth(ch) {
  if (/[，。！？；：、,.!?;:]/.test(ch)) return 1
  return /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/.test(ch) ? 2 : 1
}
export function textWidth(s) { let n = 0; for (const ch of String(s || '')) n += charWidth(ch); return n }

// 先按标点切句，再合并短句到一行宽度；仍超宽的硬切
export function splitSubtitleText(text, maxWidth = SUBTITLE_MAX_WIDTH) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim()
  if (!clean) return []
  const parts = clean.match(/[^，。！？；：、,.!?;:]+[，。！？；：、,.!?;:]*/g) || [clean]
  const merged = []
  let cur = ''
  for (const part of parts) {
    // 短句（<10 字）允许略微超宽，避免「如图所示，」这类残句单独成屏闪一下
    const limit = textWidth(cur) < 20 ? maxWidth + 10 : maxWidth
    if (!cur) cur = part
    else if (textWidth(cur + part) <= limit) cur += part
    else { merged.push(cur); cur = part }
  }
  if (cur) merged.push(cur)
  const hardMax = maxWidth + 10
  const out = []
  for (const cue of merged) {
    if (textWidth(cue) <= hardMax) { out.push(cue); continue }
    let buf = ''
    for (const ch of cue) {
      if (buf && textWidth(buf + ch) > hardMax) { out.push(buf); buf = '' }
      buf += ch
    }
    if (buf) out.push(buf)
  }
  // 句尾停顿类标点（，、；：）在字幕里显得割裂，去掉；句末的 。！？ 保留
  return out.map((t) => t.trim().replace(/[，、；：,;:]+$/, '').trim()).filter(Boolean)
}

// 单段局部时间（0 → clip.duration）
export function buildClipCues(clip) {
  const dur = Number(clip.duration) || 0
  if (dur <= 0) return []
  const texts = splitSubtitleText(clip.narration || '')
  if (!texts.length) return []
  const weights = texts.map((t) => Math.max(1, textWidth(t)))
  const totalW = weights.reduce((a, b) => a + b, 0)
  const cues = []
  let t = 0
  for (let i = 0; i < texts.length; i += 1) {
    const isLast = i === texts.length - 1
    const share = totalW ? (dur * weights[i]) / totalW : dur / texts.length
    let end = isLast ? dur : Math.min(dur, t + Math.max(SUBTITLE_MIN_CUE, share))
    if (end <= t) end = Math.min(dur, t + 0.2)
    cues.push({ start: t, end, text: texts[i] })
    t = end
  }
  return cues
}

// 全部 clip 的全局时间轴（偏移 = 前面 clip 时长累加，与成片拼接一致）
export function buildGlobalCues(clips) {
  const out = []
  let offset = 0
  for (const clip of clips || []) {
    const local = buildClipCues(clip)
    for (const c of local) out.push({ start: offset + c.start, end: offset + c.end, text: c.text, seg: clip.seg })
    offset += Number(clip.duration) || 0
  }
  return out
}

function pad2(n) { return String(n).padStart(2, '0') }
export function fmtSubTime(sec, sep) {
  const ms = Math.max(0, Math.round((Number(sec) || 0) * 1000))
  return `${pad2(Math.floor(ms / 3600000))}:${pad2(Math.floor((ms % 3600000) / 60000))}:${pad2(Math.floor((ms % 60000) / 1000))}${sep}${String(ms % 1000).padStart(3, '0')}`
}
export function fmtAssTime(sec) {
  const cs = Math.max(0, Math.round((Number(sec) || 0) * 100))
  return `${Math.floor(cs / 360000)}:${pad2(Math.floor((cs % 360000) / 6000))}:${pad2(Math.floor((cs % 6000) / 100))}.${pad2(cs % 100)}`
}
function assText(text) {
  return String(text || '').replace(/\r?\n/g, ' ').replace(/[{}]/g, (m) => (m === '{' ? '｛' : '｝')).trim()
}
export function toSrt(cues) {
  return cues.map((c, i) => `${i + 1}\n${fmtSubTime(c.start, ',')} --> ${fmtSubTime(c.end, ',')}\n${c.text}\n`).join('\n')
}
export function toVtt(cues) {
  return 'WEBVTT\n\n' + cues.map((c, i) => `${i + 1}\n${fmtSubTime(c.start, '.')} --> ${fmtSubTime(c.end, '.')}\n${c.text}\n`).join('\n')
}
export function toAss(cues, font = SUBTITLE_FONT) {
  const header = [
    '[Script Info]', 'ScriptType: v4.00+', 'PlayResX: 1280', 'PlayResY: 720',
    'WrapStyle: 2', 'ScaledBorderAndShadow: yes', '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    `Style: Default,${font},34,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,2,1,2,60,60,48,1`,
    '', '[Events]',
    'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ].join('\n')
  const lines = cues.map((c) => `Dialogue: 0,${fmtAssTime(c.start)},${fmtAssTime(c.end)},Default,,0,0,0,,${assText(c.text)}`)
  return header + '\n' + (lines.length ? lines.join('\n') + '\n' : '')
}
export function safeSegName(seg) { return String(seg || 'seg').replace(/[^a-zA-Z0-9_-]/g, '_') }

// 写字幕到任务目录：subtitle.{srt,vtt,ass,json} 全局时间；burn 模式另写 subs/<seg>.ass 段内局部时间（供烧录）。
export async function writeSubtitles(dir, clips, options = {}) {
  const font = options.font || SUBTITLE_FONT
  const mode = options.mode || 'burn'
  const subsDir = path.join(dir, 'subs')
  if (mode === 'burn') {
    await fs.mkdir(subsDir, { recursive: true })
    for (const clip of clips) {
      const local = buildClipCues(clip)
      const file = path.join(subsDir, `${safeSegName(clip.seg)}.ass`)
      if (local.length) await fs.writeFile(file, toAss(local, font), 'utf8')
      else await fs.rm(file, { force: true }).catch(() => {})
    }
  } else {
    // 外挂模式不需要段内 ASS；清掉旧的烧录用文件，避免残留误导
    await fs.rm(subsDir, { recursive: true, force: true }).catch(() => {})
  }
  const cues = buildGlobalCues(clips)
  const paths = { srt: '', vtt: '', ass: '', json: '' }
  if (cues.length) {
    paths.srt = path.join(dir, 'subtitle.srt')
    paths.vtt = path.join(dir, 'subtitle.vtt')
    paths.ass = path.join(dir, 'subtitle.ass')
    paths.json = path.join(dir, 'subtitle.json')
    await fs.writeFile(paths.srt, toSrt(cues), 'utf8')
    await fs.writeFile(paths.vtt, toVtt(cues), 'utf8')
    await fs.writeFile(paths.ass, toAss(cues, font), 'utf8')
    await fs.writeFile(paths.json, JSON.stringify({ cues, font, generatedAt: Date.now() }, null, 2), 'utf8')
  }
  return { cues: cues.length, paths }
}
export async function clearSubtitles(dir) {
  for (const name of ['subtitle.srt', 'subtitle.vtt', 'subtitle.ass', 'subtitle.json']) {
    await fs.rm(path.join(dir, name), { force: true }).catch(() => {})
  }
  await fs.rm(path.join(dir, 'subs'), { recursive: true, force: true }).catch(() => {})
}
