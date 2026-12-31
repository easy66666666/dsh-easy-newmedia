// dsh-easy-newmedia — L2 设定图模板与验收要点（从 assets.js 拆出，保持 core 文件 ≤300 行）。
import { VISUAL_TEXT_GUARD, VISUAL_NO_INVENT } from './visual-anchors.js'

// 设定图按实体类型命名（可灵 O1 主要参考图 / 即梦主图 + 官方三视图 / Toonflow 身份特写 + 场景空间母版 + 道具板）。
// 人物主体只出 1 张正面身份主图，全身多角度归每套服装的三视图板，两者文件分开。
export const SETTING_TITLE_BY_TYPE = {
  role: '人物身份主图', creature: '主体身份主图',
  scene: '场景主视角', prop: '道具板', vfx: '特效参考图',
}

// 升级兼容：旧规格设定图（角色四面板板 / 四角度 turnaround）或类型不符的图
// 不能再作为「人物身份主图」或「正/侧/背三视图」复用，否则新规格在旧项目上永远不生效。
// 历史资产仍留在 library / history 可追溯，只更新实体当前引用并由补图流程重出。
const LEGACY_SPEC = /角色设定板|四面板|四视图|四角度|turnaround|场景主视角|道具板|特效参考图|原始嵌入图/i

export function isUsableSettingAsset(entity, asset, kind = 'identity') {
  if (!asset?.path) return false
  const title = String(asset.title || '')
  const group = String(asset.setting_group || '')
  const expectedGroup = `${entity?.type}_${entity?.canonical_name}`
  if (group && group !== expectedGroup && group !== entity?.entity_id) return false
  if (kind === 'identity') {
    if (LEGACY_SPEC.test(title)) return false
    const expectedTitle = SETTING_TITLE_BY_TYPE[entity?.type] || '身份主图'
    if (title && !title.includes(expectedTitle) && !/身份主图/.test(title)) return false
  } else if (kind === 'outfit') {
    if (/角色设定板|四角度|四视图|场景主视角|道具板|特效参考图|原始嵌入图/.test(title)) return false
    if (title && !/三视图/.test(title)) return false
  }
  return true
}

// 设定图逐张验收要点：补图成功 ≠ 身份正确，模型必须打开 path 看图核对后再往下走。
export const REVIEW_CHECKS = {
  identity: [
    '人物/生物：单独 1 张正面头肩身份主图（至锁骨，自然表情），脸型/五官/发型/肤色与 appearance_text.facts 一致，无全身多角度、无换装图、无剧情动作',
    '场景：空间结构（前中后景、陈设、光逻辑）与 facts 一致，不臆造无关物品',
    '道具：单件物体核对四视图形状材质；多件物品组合核对平铺陈列中每件独立出现、数量与 facts 一致、未粘连成单一物体',
    '中性灰底、均光、无文字/水印/多余道具',
  ],
  turnaround: [
    '核对整套正面/侧面/背面三角度同高同基线、同一时刻同一造型，且脸型/五官/发型与身份主图一致',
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

// 按可灵 O1 主要参考图 / 即梦主图 / Toonflow 身份特写 + 场景空间母版 + 道具板生成提示词；anchors 已由调用方做过非空门禁。
// 人物主体只出 1 张正面身份主图，多角度与服装走单独的 costume turnaround sheet。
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
      `Single front-facing character identity portrait (head-and-shoulders up to the collarbone, neutral grey seamless studio background, even soft lighting): ${e.canonical_name}.`,
      'Lock facial identity only: face shape, eyes, hairstyle, skin tone and neutral expression; one single panel, not a multi-view sheet.',
      'No full-body turnaround, no side/back views, no costume sheet, no props, no plot action, no environment.',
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
