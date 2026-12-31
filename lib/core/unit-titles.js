// L0 占位 unit.title 回填：优先取绑定图的真实内容标题（看图生成），其次从正文提取。
// 图片页（正文只有 [[IMG:…]] 或空）不能靠正文补名，必须从图注回填，否则 image_descriptions 门禁修不好。
import { titleFromText, isPlaceholderTitle } from './content-title.js'
import { readLibrary, writeLayer } from './store.js'

export async function backfillPlaceholderUnitTitles(root, units, assets = null) {
  const list = Array.isArray(units) ? units : []
  const libAssets = Array.isArray(assets) ? assets : ((await readLibrary(root)).assets || [])
  const titleByPath = new Map()
  for (const a of libAssets) {
    const title = String(a?.title || '').trim()
    if (a?.path && title && !isPlaceholderTitle(title)) titleByPath.set(a.path, title)
  }
  let updated = 0
  for (const u of list) {
    if (!isPlaceholderTitle(u?.title)) continue
    const imagePaths = [
      ...(Array.isArray(u?.images) ? u.images : []).map((im) => typeof im === 'string' ? im : String(im?.path || '')),
      String(u?.image_ref || ''),
    ]
    let next = imagePaths.map((p) => titleByPath.get(p)).find(Boolean) || ''
    if (!next) {
      const fromText = titleFromText(u?.text, '')
      if (fromText && !isPlaceholderTitle(fromText)) next = fromText
    }
    if (next && next !== u.title) { u.title = next; updated += 1 }
  }
  if (updated > 0) await writeLayer(root, 'L0', list, { base: 'units.json', history: false })
  return updated
}
