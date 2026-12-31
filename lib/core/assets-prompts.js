// dsh-easy-newmedia — L2 设定图模板与验收要点（从 assets.js 拆出，保持 core 文件 ≤300 行）。
import { VISUAL_TEXT_GUARD, VISUAL_NO_INVENT } from './visual-anchors.js'

// 设定图按实体类型命名（Toonflow 角色板 / 场景空间母版 / 道具板，即梦主图+特写+多视图）。
export const SETTING_TITLE_BY_TYPE = {
  role: '角色设定板', creature: '角色设定板',
  scene: '场景主视角', prop: '道具板', vfx: '特效参考图',
}

// 设定图逐张验收要点：补图成功 ≠ 身份正确，模型必须打开 path 看图核对后再往下走。
export const REVIEW_CHECKS = {
  identity: [
    '角色板：头部特写 + 正面/右侧 90°/背面全身四面板同身份等高，脸型/五官/发型与 appearance_text.facts 一致',
    '场景：空间结构（前中后景、陈设、光逻辑）与 facts 一致，不臆造无关物品',
    '道具：单件物体核对四视图形状材质；多件物品组合核对平铺陈列中每件独立出现、数量与 facts 一致、未粘连成单一物体',
    '中性灰底、均光、无文字/水印/多余道具',
  ],
  turnaround: [
    '核对整套正面/侧面/背面/3/4 四角度同高等高、同一时刻同一造型',
    '逐条核对 anchors 从头到脚全部出现，invariant（脸型/五官/体型/发型锚点）未变',
    '中性灰底、无文字/水印/多余道具',
  ],
}

// 多件物品组合道具（证件材料/生活用品/工具包等）不能用单物体 2x2 四视图模板：
// 四视图要求同一物体四个角度，组合道具会被画成空白板或臆造成连体衣，改走平铺陈列板。
export function isMultiItemProp(e, anchors = '') {
  if (e?.type !== 'prop') return false
  const text = `${e.canonical_name || ''} ${e.appearance_text?.facts || ''} ${anchors}`
  if (/多件|一组|一套|组合|分别|各自独立|平铺|用品|材料|清单|套装|物品/.test(text)) return true
  const parts = String(anchors || e?.appearance_text?.facts || '')
    .split(/[、,，;；。\n]+/).map((s) => s.trim()).filter(Boolean)
  return parts.length >= 3
}

// 按 Toonflow / 即梦模板生成身份/空间/物件设定板提示词；anchors 已由调用方做过非空门禁。
export function settingBoardPrompt(e, anchors) {
  const isCharacter = e.type === 'role' || e.type === 'creature'
  const common = [
    VISUAL_TEXT_GUARD,
    `Observable physical appearance anchors (semantic guidance only, NOT letters to draw): ${anchors}`,
    VISUAL_NO_INVENT,
    'Hard rule: no visible text of any kind, no garbled characters, no labels, no watermarks.',
  ]
  if (isCharacter) {
    return [
      `Character reference board (neutral grey seamless studio background, even soft lighting): ${e.canonical_name}.`,
      'Four panels of the exact same person at one state, equal body height, consistent face, eyes, hairstyle, skin tone and proportions:',
      '1) head-and-shoulders close-up for facial identity; 2) full-body front view; 3) full-body right 90-degree side view; 4) full-body back view.',
      'Empty hands, no props, no costume change, no plot action or environment.',
      ...common,
    ].join('\n')
  }
  if (e.type === 'scene') {
    return [
      `Scene spatial master reference (neutral studio framing, no people, no plot action): ${e.canonical_name}.`,
      'Wide three-quarter establishing view showing the full spatial skeleton: foreground, midground and background, wall/door/window structure, main furnishings and their layout, one consistent key light direction; lock the architecture and anchor furniture, no text or signage.',
      'For a public hall or lobby (大厅), show a wide public architectural space with high ceiling, reception desk and waiting seating, not a small private office cubicle.',
      ...common,
    ].join('\n')
  }
  if (e.type === 'prop') {
    if (isMultiItemProp(e, anchors)) {
      return [
        `Flat-lay prop catalog board (neutral grey seamless studio background, even soft overhead lighting): ${e.canonical_name}.`,
        'Show EVERY listed component separately in a neat single-row or grid flat lay, clearly separated with visible gaps; each item retains its own shape, material and color exactly as described; count matches the list, no missing items, no blank panels, no merging or sewing separate items into one garment or object.',
        'No 2x2 four-angle multi-view of a single object; no paper sheet with unreadable blank panels substituting for the listed items.',
        ...common,
      ].join('\n')
    }
    return [
      `Prop reference board (neutral grey seamless studio background, even soft lighting): ${e.canonical_name}.`,
      '2x2 multi-view panel of the exact same object at one state (front, side, back, three-quarter), consistent shape, scale, material, color and wear; complete and uncropped, no unrelated objects.',
      'If the name denotes a document, list, card, form or material (清单/证件/材料/单据), show ONE plain paper sheet or card with a blank unreadable surface, never bottles, cosmetics, badges, seals, medals or unrelated objects.',
      ...common,
    ].join('\n')
  }
  return [
    `Visual effect reference frame (neutral grey studio background): ${e.canonical_name}.`,
    'Lock shape, color, scale and intensity, no people.',
    ...common,
  ].join('\n')
}
