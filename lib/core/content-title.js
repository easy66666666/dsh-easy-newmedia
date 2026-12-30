// L0 内容标题：从正文 / 图上下文提取人能看懂的短标题，替代「第N页」「嵌入图1」这类占位名。

// 清洗 PDF 上下文：去 [[IMG:]] 标记、去重复页眉页脚、压空白。
export function cleanContextText(text, maxChars = 320) {
  let raw = String(text || '').replace(/\[\[IMG:[^\]]+\]\]/g, ' ')
  if (!raw.trim()) return ''
  // 先压缩「如何快速办理入院 如何快速办理入院 …」这类连续重复短语。
  raw = raw.replace(/([\u4e00-\u9fa5A-Za-z0-9\/:：\-]{4,24})(?:\s+\1){1,}/g, '$1')
  // PDF 页眉页脚常有多处重复，以日期/时间开头的短片段只保留第一次。
  const header = raw.match(/\d{4}[\/\-.]\d{1,2}[\/\-.]\d{1,2}(?:\s+\d{1,2}:\d{2})?(?:\s+[\u4e00-\u9fa5A-Za-z]{2,8})?/)
  if (header) {
    const first = raw.indexOf(header[0])
    raw = raw.slice(0, first + header[0].length) + raw.slice(first + header[0].length).split(header[0]).join(' ')
  }
  // 按句/行切分去掉完全相同或同前缀的重复句，再压空白。
  const pieces = raw.split(/[\n。！？；]+/).map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean)
  const seen = new Set()
  const kept = []
  for (const p of pieces) {
    const key = p.slice(0, 24)
    if (seen.has(key)) continue
    seen.add(key)
    kept.push(p)
  }
  return kept.join(' ').slice(0, maxChars)
}

// 宣教/流程材料常见主题词，命中时优先用固定短标题，避免 OCR 断句把标题截歪。
const TOPIC_RULES = [
  [/入院流程|如何快速办理入院|办理入院/, '入院流程'],
  [/探视要求|预约探视|探视时间/, '探视要求'],
  [/严禁携带|禁止携带|易燃易爆|水果刀/, '入院携带物品须知'],
  [/温馨提示/, '温馨提示'],
  [/身份证|医保卡|银行卡|就诊信息|掌上.{0,6}APP/, '入院证件与登记材料'],
  [/造影光盘|外院做过造影|检查资料/, '外院检查材料'],
  [/收费窗口|缴费|清洁油|探视电梯/, '住院缴费与乘梯指引'],
  [/病区门口|身份核查|配合流行病/, '病区入口身份核查'],
  [/病区问诊|初步问诊|全部病史|诊断证明/, '病区问诊与病史准备'],
  [/家属在病区门外等候|陪护/, '家属等候与陪护'],
  [/扫描下方二维码|观看视频/, '入院流程视频二维码'],
  [/预约二维码|扫码预约/, '预约二维码'],
]

const PLACEHOLDER_PATTERNS = [
  /^i\d+_+\s*第\d+页$/,
  /^第\d+页(\s*·\s*(嵌入图|浮层原图|整页图|图\d+))?$/,
  /\.(pdf|png|jpe?g|webp|gif|txt|md)\s*·\s*第\d+页$/i,
  /^(嵌入图|浮层原图|整页图)\d*$/,
]

export function isPlaceholderTitle(title) {
  const s = String(title || '').trim()
  return !s || PLACEHOLDER_PATTERNS.some((re) => re.test(s))
}

export function titleFromText(text, fallback = '材料内容') {
  const raw = cleanContextText(text, 600)
  if (!raw) return fallback
  for (const [re, label] of TOPIC_RULES) if (re.test(raw)) return label

  // 显式小标题：「第X步：……」「探视要求：……」
  const headed = raw.match(/(?:^|[。；\s])(第[一二三四五六七八九十\d]+步[:：]|[\u4e00-\u9fa5A-Za-z0-9]{2,12}[:：])/)
  if (headed) {
    const h = String(headed[1]).replace(/[:：]$/, '').trim()
    if (h.length >= 2 && h.length <= 16) return h
  }
  // 首句去套话取前 18 字
  const first = raw.split(/[。；！？]/)[0]
    .replace(/^(患者您好|请您|为确保|为保证|为了|通知入院|温馨提示)[:：，, ]*/g, '')
    .replace(/[（(]\d+[）)]/g, '').replace(/\s+/g, '').trim()
  if (first.length >= 4) return first.slice(0, 18)
  return fallback
}

// 同页多图用「· 图N」区分；单图不堆后缀。
export function imageTitleFromText(text, imageIndex = 0, total = 1, fallback = '材料配图') {
  const base = titleFromText(text, fallback)
  return total > 1 ? `${base} · 图${imageIndex + 1}` : base
}
