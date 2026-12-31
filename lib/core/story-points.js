// L1 要点覆盖自检：从每个 unit 提取「可核对的具体语义要点」，而不只数 unit_id。
// 通用机制，不绑定任何具体材料：图文混合页的正文可能只有「温馨提示」，真正内容在绑定图里；
// 若故事拍只把 unit_id 挂上却没在标题/口播里体现图对象或页内条目，就会出现要点缺口。
import { cleanContextText, isPlaceholderTitle } from './content-title.js'

const GENERIC_POINT = /^(温馨提示|注意事项|重要提示|说明|提示|材料内容|材料原图|患者您好|须知|公告|目录|第\d+页)$/
const NOISE_SUFFIX = /(截图|页面|界面|图片|参考图|浮层原图|原始嵌入图|示意图|照片)$/
const NUMBER_FACT = /(?:\d{3,4}[- ]?\d{7,8}|\d{1,2}:\d{2}\s*[—–\-~至]\s*\d{1,2}:\d{2}|\d+月\d+日|\d+\s*[—–\-~至]\s*\d+\s*人|\d+\s*(?:分钟|小时|天|工作日|周岁))/g

export function normPointText(s) {
  return String(s || '').replace(/[\s·（）()\-_/、，,。：:；;"'“”‘’\[\]【】《》!！?？]/g, '')
}

function coreOf(s) {
  return normPointText(s).replace(NOISE_SUFFIX, '')
}

function cleanPoint(s, max = 24) {
  return String(s || '')
    .replace(/\[\[IMG:[^\]]+\]\]/g, ' ')
    .replace(/^[\s•·\-*]+|[\s。；;，,：:]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

function dedupe(list, limit = 4) {
  const out = []
  for (const item of list) {
    const k = normPointText(item.point)
    if (k.length < 3 || GENERIC_POINT.test(k)) continue
    if (out.some((x) => {
      const a = normPointText(x.point)
      return a.includes(k) || k.includes(a)
    })) continue
    out.push(item)
    if (out.length >= limit) break
  }
  return out
}

// 从图文单元提取可核对要点：绑定图内容标题 → unit 标题 → 正文编号条目/小标题 → 关键数字事实。
export function extractUnitPoints(unit, assets = []) {
  const u = unit || {}
  const unitId = String(u.unit_id || '')
  const paths = [
    ...(Array.isArray(u.images) ? u.images : []).map((p) => typeof p === 'string' ? p : String(p?.path || '')),
    String(u.image_ref || ''),
  ].filter(Boolean)
  const byPath = new Map()
  for (const a of (Array.isArray(assets) ? assets : [])) {
    if (a?.path) byPath.set(a.path, a)
  }
  const points = []
  const add = (point, source) => {
    const text = cleanPoint(point)
    if (text) points.push({ unit_id: unitId, point: text, source })
  }
  // 1) 绑定图的真实内容标题（看图生成），这是图文页最容易被正文首句埋掉的主题
  for (const p of paths) {
    const a = byPath.get(p)
    const t = String(a?.title || '').trim()
    if (t && !isPlaceholderTitle(t) && !GENERIC_POINT.test(t)) add(t, 'image')
  }
  // 2) unit 内容标题
  const title = String(u.title || '').trim()
  if (title && !isPlaceholderTitle(title) && !GENERIC_POINT.test(title)) add(title, 'title')
  // 3) 正文里的编号条目、小标题、关键数字事实
  const text = cleanContextText(u.text, 4000)
  const lines = text.split(/[\n。；;]+/).map((s) => s.trim()).filter(Boolean)
  let textPoints = 0
  for (const line of lines) {
    const numbered = line.match(/^(?:[（(]\d+[)）]|\d+[.、)）]|[①②③④⑤⑥⑦⑧⑨⑩]|•|-)\s*(.+)$/)
    if (numbered) {
      add(numbered[1], 'text')
      textPoints += 1
      if (textPoints >= 2) break
    }
  }
  for (const line of lines) {
    const headed = line.match(/【([^】]{2,20})】|([^\s。；;，,]{2,12})[：:]/)
    if (headed) {
      const label = (headed[1] || headed[2] || '').trim()
      if (!/^(患者您好|温馨提示|您好|注意)$/.test(label)) { add(label, 'text'); break }
    }
  }
  const facts = text.match(NUMBER_FACT) || []
  for (const f of facts.slice(0, 2)) add(f, 'key_fact')
  return dedupe(points, 4)
}

export function extractStoryPoints(units = [], assets = []) {
  const out = []
  for (const u of (Array.isArray(units) ? units : [])) {
    out.push(...extractUnitPoints(u, assets))
  }
  return out
}

function beatReadableText(beats = []) {
  return (Array.isArray(beats) ? beats : []).map((b) => {
    const e = b || {}
    return [
      e.title, e.why, e.prerequisite, e.story_text,
      ...(Array.isArray(e.requirements) ? e.requirements : []),
      ...(Array.isArray(e.key_facts) ? e.key_facts : []),
      ...(Array.isArray(e.must_not_omit) ? e.must_not_omit : []),
    ].join(' ')
  }).join(' ')
}

// 覆盖判定：整段核心词命中，或任一 ≥4 字连续辨识片段命中（如「无偿献血登记」），
// 避免要求逐字照抄的同时又不允许只用「unit_id 挂上、内容只字不提」蒙混过关。
export function pointCovered(point, text) {
  const hay = normPointText(text)
  const p = normPointText(point)
  const c = coreOf(point)
  if (!c || c.length < 3) return true
  if (hay.includes(c) || hay.includes(p)) return true
  for (let len = Math.min(8, c.length); len >= 4; len--) {
    for (let i = 0; i + len <= c.length; i++) {
      if (hay.includes(c.slice(i, i + len))) return true
    }
  }
  return false
}

export function checkPointCoverage(beats, points = []) {
  const hay = beatReadableText(beats)
  const unrepresented = points.filter((p) => !pointCovered(p.point, hay))
  return {
    total: points.length,
    represented: points.length - unrepresented.length,
    unrepresented_points: unrepresented,
  }
}
