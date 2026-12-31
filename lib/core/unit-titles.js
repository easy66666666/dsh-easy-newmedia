// L0 unit 标题对账：优先取绑定图的真实内容标题（看图生成），其次从正文提取。
// 图片页（正文只有 [[IMG:…]] 或空）不能靠正文补名；图文混合页的正文只有「温馨提示」这类
// 泛化引导语时，也要把绑定图的具体对象合并进标题，否则下游把整页当成一句提示而丢掉图主题。
import { titleFromText, isPlaceholderTitle } from './content-title.js'
import { readLibrary, writeLayer } from './store.js'

// 泛化引导标题：本身不指向具体对象/主题，遇到绑定图必须补充图内容。
const GENERIC_TITLE = /^(温馨提示|注意事项|重要提示|说明|提示|材料内容|材料原图|第\d+页|整页图|嵌入图\d*)$|^\s*$/

function bigrams(s, n = 2) {
  const out = new Set()
  for (let i = 0; i + n <= s.length; i++) out.add(s.slice(i, i + n))
  return out
}

function compact(s) {
  return String(s || '').replace(/[\s·（）()\-_/、，,。：:；;]/g, '')
}

// 同一主题不重复追加；不同主题合并成「正文标题 · 图内容标题」，长度可控。
export function mergeUnitTitleWithImage(unitTitle, imageTitle) {
  const a = compact(unitTitle)
  const b = compact(imageTitle)
  if (!a || !b || a === b || a.includes(b) || b.includes(a)) return unitTitle
  const ga = bigrams(a), gb = bigrams(b)
  let hit = 0
  for (const g of ga) if (gb.has(g)) hit += 1
  if (ga.size && gb.size && hit / Math.min(ga.size, gb.size) >= 0.5) return unitTitle
  const merged = `${unitTitle} · ${imageTitle}`
  return merged.length <= 36 ? merged : `${unitTitle} · ${imageTitle.slice(0, 18)}`
}

// 从绑定图里取最能说明内容的对象标题；图标题泛化时退回图描述提炼。
function imageTitleOf(paths, titleByPath, descByPath) {
  for (const p of paths) {
    const title = titleByPath.get(p)
    if (title && !isPlaceholderTitle(title) && !GENERIC_TITLE.test(title.trim())) return title
  }
  for (const p of paths) {
    const desc = descByPath.get(p)
    if (!desc) continue
    const extracted = titleFromText(desc, '')
    if (extracted && !isPlaceholderTitle(extracted) && !GENERIC_TITLE.test(extracted)) return extracted
  }
  return ''
}

export async function reconcileUnitTitles(root, units, assets = null) {
  const list = Array.isArray(units) ? units : []
  const libAssets = Array.isArray(assets) ? assets : ((await readLibrary(root)).assets || [])
  const titleByPath = new Map()
  const descByPath = new Map()
  for (const a of libAssets) {
    if (!a?.path) continue
    const title = String(a.title || '').trim()
    const desc = String(a.description || '').trim()
    if (title && !isPlaceholderTitle(title)) titleByPath.set(a.path, title)
    if (desc) descByPath.set(a.path, desc)
  }
  let updated = 0
  let merged = 0
  for (const u of list) {
    const imagePaths = [
      ...(Array.isArray(u?.images) ? u.images : []).map((im) => typeof im === 'string' ? im : String(im?.path || '')),
      String(u?.image_ref || ''),
    ].filter(Boolean)
    const imageTitle = imageTitleOf(imagePaths, titleByPath, descByPath)
    const current = String(u?.title || '').trim()
    let next = current
    if (isPlaceholderTitle(current)) {
      next = imageTitle || titleFromText(u?.text, '')
    } else if (GENERIC_TITLE.test(current) && imageTitle) {
      next = mergeUnitTitleWithImage(current, imageTitle)
      if (next !== current) merged += 1
    }
    if (next && next !== current) { u.title = next; updated += 1 }
  }
  if (updated > 0) await writeLayer(root, 'L0', list, { base: 'units.json', history: false })
  return { updated, merged }
}

// 兼容旧调用方：只回填占位标题时返回数字。
export async function backfillPlaceholderUnitTitles(root, units, assets = null) {
  const res = await reconcileUnitTitles(root, units, assets)
  return res.updated
}
