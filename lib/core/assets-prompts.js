// dsh-easy-newmedia — L2 设定图模板与验收要点（从 assets.js 拆出，保持 core 文件 ≤300 行）。
import { VISUAL_TEXT_GUARD, VISUAL_NO_INVENT } from './visual-anchors.js'

// 设定图按实体类型命名（可灵 O1 主要参考图 / 即梦主图 + 官方三视图 / Toonflow 身份特写 + 场景空间母版 + 道具主图）。
// 每个实体只有 1 张主体图；多角度不拼板、各自作为独立单张衍生图挂在对应主体下。
export const SETTING_TITLE_BY_TYPE = {
  role: '人物身份主图', creature: '主体身份主图',
  scene: '场景主视角', prop: '道具主图', vfx: '特效参考图',
}
// 主体图之外流程强制要求的角度衍生图：场景有反打/俯视，道具至少有正反面。
export const SETTING_DERIVED_SHOTS = Object.freeze({
  scene: ['场景反打视角', '场景俯视视角'],
  prop: ['道具背面图'],
})
const DERIVED_TITLE_RE = /场景反打视角|场景俯视视角|道具背面图|正\/侧\/背三视图/

// 升级兼容：旧规格设定图（角色四面板板 / 四角度 turnaround）或类型不符的图
// 不能再作为「人物身份主图」或「正/侧/背三视图」复用，否则新规格在旧项目上永远不生效。
// 历史资产仍留在 library / history 可追溯，只更新实体当前引用并由补图流程重出。
const LEGACY_SPEC = /角色设定板|四面板|四视图|四角度|turnaround|道具板|原始嵌入图|场景反打视角|场景俯视视角|道具背面图|正\/侧\/背三视图/i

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
  } else if (kind === 'derived') {
    if (!DERIVED_TITLE_RE.test(title)) return false
  }
  return true
}

// 设定图逐张验收要点：补图成功 ≠ 身份正确，模型必须打开 path 看图核对后再往下走。
export const REVIEW_CHECKS = {
  identity: [
    '人物/生物：单独 1 张正面头肩身份主图（至锁骨，自然表情），脸型/五官/发型/肤色与 appearance_text.facts 一致，无全身多角度、无换装图、无剧情动作',
    '场景：空间结构（前中后景、陈设、光逻辑）与 facts 一致，不臆造无关物品',
    '道具：单件物体是完整 1 张主体产品主图（不做 2x2 四宫格拼接、无重复网格与臆造服装），形状/材质/配色与 facts 一致且 facts 点名的每件物件都出现；容器型（袋/包/盒/收纳）只出现一个居中容器、内容物仅从袋口微露、无网格重复、无整排服装、无编号文字；叠放型（整齐叠放/一叠/成摞）是一组紧凑叠放的小件、边缘可辨，不臆造文件夹/包装盒/空白展板、不成网格陈列；散开多件组合核对每件独立出现、数量与 facts 一致、未粘连成单一物体',
    '中性灰底、均光、无文字/水印/多余道具',
  ],
  turnaround: [
    '核对整套正面/侧面/背面三角度同高同基线、同一时刻同一造型，且脸型/五官/发型与身份主图一致',
    '逐条核对 anchors 从头到脚全部出现，invariant（脸型/五官/体型/发型锚点）未变',
    '中性灰底、无文字/水印/多余道具',
  ],
  derived: [
    '每张衍生图是独立单张，不与主体图或其它角度拼成 2×2 / 多宫格，无重复网格、无文字水印',
    '与主体图逐项对照：墙门窗、陈设布局、配色、材质、光方向与道具轮廓/内容物必须一致，只换机位不换空间/物体；不一致判「重建」',
    '场景：反打/俯视与「场景主视角」是同一个空间，不是另一条走廊或另一个大厅',
    '道具：背面图与「道具主图」是同一件（或同一组）物体，背面露出的内容物与正面一致，不臆造新物件、容器或服装；叠放型背面仍是同一叠紧凑小件，不是散开网格陈列',
  ],
}

// 容器/载体型道具（文件袋、手提袋、收纳袋、盒、包）本质是「一个容器 + 少量内含物」，
// 若走多件平铺目录板，模型会把内容物升格成整排服装商品目录、把容器复制成网格。
// 通用规则：凡实体名或事实首句指向单一容器，一律走「单个容器主视图」。
const CONTAINER_ENTITY_RE = /(袋|包|盒|箱|夹|封套|收纳|文件袋|手提袋|收纳袋|bag|pouch|case|folder|box|container)/i
export function isContainerProp(e) {
  if (e?.type !== 'prop') return false
  const name = String(e.canonical_name || '')
  const firstFact = String(e.appearance_text?.facts || '').split(/[。；;]/)[0].slice(0, 12)
  return CONTAINER_ENTITY_RE.test(name) || CONTAINER_ENTITY_RE.test(firstFact)
}

// 紧凑叠放/成组型道具（如「身份证医保卡银行卡整齐叠放」）：事实描述的是一组紧密叠放的小件，
// 不是散开的商品目录。走平铺网格板会逼模型臆造文件夹/空白展板/整排服装，与事实严重不符。
const STACKED_PROP_RE = /(叠放|叠成|堆叠|一叠|一摞|一沓|整齐码放|紧密排列|收拢|合在一起|stacked|neatly\s+stacked)/i
export function isStackedProp(e, anchors = '') {
  if (e?.type !== 'prop') return false
  if (isContainerProp(e)) return false
  const text = `${e.canonical_name || ''} ${e.appearance_text?.facts || ''} ${anchors}`
  return STACKED_PROP_RE.test(text)
}

// 散开多件组合道具（事实明确点名平铺/分别/逐件陈列）才走平铺陈列板。
// 仅含「组合/材料/用品/清单」等成组名词不足以判定平铺：证件材料、洗漱用品等常见组合其实是叠放或装在一个容器里，
// 一律推成网格目录板会让模型臆造文件夹、空白面板和成排服装。
export function isMultiItemProp(e, anchors = '') {
  if (e?.type !== 'prop') return false
  if (isContainerProp(e) || isStackedProp(e, anchors)) return false
  const text = `${e.canonical_name || ''} ${e.appearance_text?.facts || ''} ${anchors}`
  if (/平铺|分别|各自独立|逐件|单排陈列|分散摆放|并排分开|分别列出/.test(text)) return true
  // 不能用「逗号分段 >=3」判定多件：单件物体的「瓶身/内装/盘面/表面」等属性句会被误判成多件目录，
  // 导致重复网格与臆造无关物品。
  const ATTR_RE = /^(瓶身|盘面|表面|内装|袋口|拉链|尺寸|形状|材质|颜色|图案|无|带有|用于|置于|耳挂式)/
  const parts = String(anchors || e?.appearance_text?.facts || '')
    .split(/[、,，;；。\n]+/).map((s) => s.trim()).filter(Boolean)
    .filter((p) => !ATTR_RE.test(p))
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
    if (isContainerProp(e)) {
      return [
        `Single hero prop reference (neutral grey seamless studio background, even soft lighting, ONE centered object): ${e.canonical_name}.`,
        'Show ONE single container/carrier only, as a single product shot; never a grid, never repeated copies of the container, never a flat-lay catalog of separate items.',
        'If contents are explicitly stated, let them only peek slightly out of the opening at realistic small scale; do not lay contents out as standalone products beside the container.',
        'NEVER depict shirts, trousers, dresses, folded-clothing racks, apparel or garments; no text, numbers, labels, item indices or watermarks anywhere.',
        ...common,
      ].join('\n')
    }
    if (isStackedProp(e, anchors)) {
      return [
        `Single hero prop reference (neutral grey seamless studio background, even soft lighting, ONE tight compact group): ${e.canonical_name}.`,
        'Show the listed items as ONE realistic compact stack/group exactly as described (neatly stacked cards, sheets or small parts), at true relative scale; visible edges and materials of individual items remain distinguishable, never spread into a catalog or grid.',
        'Do NOT invent a folder, bag, box, envelope, display board, blank panel, garment or any container not explicitly named in the facts; no repeated copies, no extra objects.',
        'No title, caption, numbers, item indices (01/02/03), labels or any visible text anywhere in the image.',
        ...common,
      ].join('\n')
    }
    if (isMultiItemProp(e, anchors)) {
      return [
        `Flat-lay prop catalog board (neutral grey seamless studio background, even soft overhead lighting): ${e.canonical_name}.`,
        'Only show the exact items named in the facts, each clearly visible at realistic relative scale; if a container is explicitly named in the facts, it is the PRIMARY subject and contents stay small beside or emerging from it — never invent a container that is not in the facts.',
        'Show EVERY listed component separately in a neat single-row flat lay, clearly separated with visible gaps; each item retains its own shape, material and color exactly as described; count matches the list, no missing items, no blank panels, no merging or sewing separate items into one garment or object.',
        'Never replace the container and small contents with standalone garments, shirts, trousers, folded-clothing racks or a catalog of apparel; if clothing is explicitly listed, show only one tiny folded bundle beside the container, never a row of clothes.',
        'No 2x2 four-angle multi-view of a single object; no grid, no repeated copies, no paper sheet with unreadable blank panels substituting for the listed items.',
        'No title, caption, numbers, item indices (01/02/03), labels or any visible text anywhere in the image.',
        ...common,
      ].join('\n')
    }
    return [
      `Single hero prop reference (neutral grey seamless studio background, even soft lighting, ONE centered object): ${e.canonical_name}.`,
      'ONE single product shot of the exact object at one state, shown from a natural slight three-quarter front angle; complete and uncropped, consistent shape, scale, material, color and wear, no unrelated objects.',
      'Hard rule: NOT a 2x2 four-view sheet, NOT a collage or grid of repeated angles, NOT multiple panels; one clean standalone image only.',
      'If the facts explicitly name more than one distinct object, show every named object separately at realistic relative scale instead of duplicating one object into repeated grid rows; never invent shirts, trousers or apparel.',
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

// 多角度衍生图：每张独立单张，以主体图为唯一锚点，只换机位不改身份 / 空间 / 外形。
export function derivedViewPrompt(e, anchors, label) {
  const common = [
    VISUAL_TEXT_GUARD,
    `Observable physical appearance anchors (supplement only what <Picture 1> does not show; semantic guidance, NOT letters to draw): ${anchors}`,
    VISUAL_NO_INVENT,
    'Hard rule: ONE single independent image; no visible text, labels, numbers, watermarks, no multi-view sheet, no 2x2 grid, no repeated copies.',
  ]
  if (e.type === 'scene') {
    const isTop = /俯视|俯瞰|高角度/i.test(String(label || ''))
    return [
      `Scene ${isTop ? 'overhead high-angle' : 'reverse opposite-angle'} reference (single independent frame, no people, no plot action): ${e.canonical_name}.`,
      'IDENTITY LOCK: <Picture 1> is the authoritative main scene view of this exact space — reproduce its exact spatial layout, wall/door/window structure, floor, main furnishings, colors and key light direction; only the camera angle changes, never invent a different corridor, lobby or room.',
      isTop
        ? 'Show a clear high-angle overhead view revealing the full layout and furniture arrangement while keeping every architectural landmark and light direction from <Picture 1>.'
        : 'Shoot from the opposite side of <Picture 1>, showing the same architectural landmarks and furnishings from the reverse direction so the two views connect seamlessly in editing.',
      ...common,
    ].join('\n')
  }
  const stacked = isStackedProp(e, anchors)
  const multi = isMultiItemProp(e, anchors)
  return [
    `Prop ${stacked ? 'reverse-side compact group' : (multi ? 'reverse-side group' : 'back')} reference (neutral grey seamless studio background, even soft lighting, ONE single independent image): ${e.canonical_name}.`,
    stacked
      ? 'IDENTITY LOCK: <Picture 1> is the authoritative front hero shot — show the exact same compact stack/group of items from the reverse side, keeping the same arrangement, count, shape, scale, material, color and visible edges; one tight stack, never a spread-out grid or catalog; no invented container, blank panel or garments.'
      : multi
        ? 'IDENTITY LOCK: <Picture 1> is the authoritative front hero shot — show the exact same group of items from the reverse side, keeping every item separated, count, shape, scale, material, color and visible contents unchanged; no merged or invented objects.'
        : 'IDENTITY LOCK: <Picture 1> is the authoritative front hero shot — show the exact same object from the back, keeping identical shape, scale, material, color, wear and the same visible contents; only the viewing angle changes.',
    'No 2x2 four-angle panel, no repeated copies, no flat-lay catalog, no invented garments or unrelated objects.',
    ...common,
  ].join('\n')
}
