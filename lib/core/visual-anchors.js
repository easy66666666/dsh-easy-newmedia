// dsh-easy-newmedia — 视觉锚点净化与可观测性门禁。
// 背景：appearance_text.facts 只应写可观测物理外观（颜色、服装、发型、形状、材质、空间陈设、光线）。
// 若把剧情/办理流程/电话写进 facts，直接拼进生图 prompt 会被模型当成画面文字渲染，或据此臆造道具。
// 本模块只把「可观测的物理外观片段」送进提示词，提交与补图两道门禁都拒绝空锚点，禁止盲画。

// 叙述性/流程/条件/数字信息：一律不得作为画面内容
const NARRATIVE_RE = /(入院|出院|办理|通知|须|必须|需要|请|应当|提前|预约|携带|无需|不用|仅限|禁止|不得|通过|公众号|APP|电话|联系|咨询|流程|登记|填写|观看|扫描|核查|调查|探视|陪护|手术|献血|规定|要求|说明|注意|如需|因为|所以|原因|前提|每次|时间|下午|上午|明日|今日|当天|就诊|住院|病房|门口|查看|出示|凭|为了|避免|保证|缴费|取药|检查|患者您好|用于|以及|方可|即可|不得|仅限)/i

// 可观测的物理外观词汇
const VISUAL_RE = /(头发|短发|长发|发型|脸|五官|眼|眉|鼻|嘴|肤色|皮肤|身高|体型|身材|年龄|岁|老|青年|中年|儿童|服装|衣服|衣|服|裤|裙|鞋|帽|口罩|眼镜|手套|围裙|白大褂|护士服|病号服|西装|外套|衬衫|颜色|色|材质|布料|棉|纸|塑|金属|卡|证件|清单|单据|表格|表单|册|本|盒|瓶|袋|箱|包|大厅|柜台|前台|床|桌|椅|窗|门|墙|灯|地板|走廊|标牌|形状|尺寸|大小|图案|条纹|格纹|花纹|标志|光|烟|雾|粒子|轮廓|比例|外观|造型|长|短|宽|窄|干净|整齐|破旧|折叠|透明|圆形|方形|长方形|hair|face|eye|uniform|coat|shirt|dress|mask|glasses|shoe|hat|paper|card|sheet|form|document|lobby|hall|desk|bed|chair|color|colour|shape|size|material|striped|round|square)/i

export const VISUAL_TEXT_GUARD = 'VISUAL REFERENCE ONLY: the notes below are physical appearance guidance, NOT text to be drawn. Never render any Chinese characters, English letters, numbers, captions, labels, signs, interface text, or watermark anywhere in the image.'

export const VISUAL_NO_INVENT = 'Do not invent age, gender, ethnicity, brands, logos or unrelated objects that are not explicitly stated; if not stated, keep the depiction neutral and age/gender ambiguous.'

// 容器/载体词：组合道具（文件袋、手提袋、收纳袋、工具包、盒）必须以容器为主体，
// 否则「内含衣物/用品」等内容物会被平铺成服装展示板，容器反被压成一个小方块。
const CONTAINER_RE = /(袋|包|盒|箱|夹|套|封套|收纳|载体|bag|pouch|case|folder|box|container|envelope)/i
// 纯空泛、无画面信息短语
const VAGUE_RE = /^(物品可见|内容可见|可见|内含|内部|表面|完整|完好)$/

// 把叙述性事实拆成可观测外观短句；容器片段排最前，没有任何可用片段时返回空数组，不回退原文。
export function visualClauses(text, maxClauses = 8) {
  const raw = String(text || '')
    .replace(/\[\[IMG:[^\]]+\]\]/g, ' ')
    .replace(/https?:\/\/\S+/gi, ' ')
  const parts = raw.split(/[。！？；\n，,、|：:]+/)
  const out = []
  const seen = new Set()
  for (const piece of parts) {
    const s = piece.replace(/^[\s\-—_·•=*|"'「」『』()（）\[\]【】]+|[\s"'「」『』()（）\[\]【】]+$/g, '').trim()
    if (!s || s.length < 2 || s.length > 36) continue
    if (/\d/.test(s)) continue // 电话、时间、年龄数字、页码都不进画面
    if (NARRATIVE_RE.test(s)) continue
    if (VAGUE_RE.test(s)) continue
    if (!VISUAL_RE.test(s)) continue
    if (seen.has(s)) continue
    seen.add(s)
    out.push(s)
  }
  out.sort((a, b) => Number(CONTAINER_RE.test(b)) - Number(CONTAINER_RE.test(a)))
  return out.slice(0, maxClauses)
}

// 生成提示词里的「外观锚点」段：净化后只留视觉项，缺失时给安全兜底，绝不把叙述文原样塞进去。
export function visualAnchorsFromFacts(facts) {
  const clauses = visualClauses(facts)
  if (clauses.length) return clauses.join('；')
  return 'No detailed appearance facts provided; follow the entity name literally and do not invent unrelated items.'
}

// 判定设定文是否含不可直接入画的叙述信息（用于提示与自检）
export function hasNarrativeText(facts) {
  return visualClauses(facts).length < String(facts || '').split(/[。！？；\n，,、|：:]+/).filter((s) => s.trim()).length
}

// 提交门禁：facts 必须只含可观测物理外观（Toonflow 三层中的「事实」），拒绝剧情/流程/数字。
// 返回拒绝理由数组；空数组表示通过。绝不把叙述性设定文落进 entities.json。
const NON_VISUAL_HARD_RE = /(办理|通知|预约|携带|无需|仅限|禁止|不得|通过|公众号|APP|电话|联系|咨询|流程|登记|填写|观看|扫描|核查|调查|探视|陪护|手术|献血|规定|要求|说明|注意|如需|因为|所以|原因|前提|每次|就诊|住院|出示|凭|为了|避免|保证|缴费|取药|用于|方可|即可|明日|今日|当天|上午|下午)/i

export function validateObservableFacts(facts) {
  const text = typeof facts === 'string' ? facts.trim() : ''
  if (!text) {
    return ['appearance_text.facts 为空且必填：请写可观测的物理外观（人物写发型/脸型/服装颜色/鞋帽；场景写墙门窗/陈设/布局/光线；道具写形状/材质/配色），不要把剧情写进 facts']
  }
  const errors = []
  if (/\d/.test(text)) {
    errors.push('appearance_text.facts 含数字（电话、楼层、日期、编号、尺码等）：数字会被模型画进画面，请全部删去，入画号码统一留在剧本/资产表备注')
  }
  if (NON_VISUAL_HARD_RE.test(text)) {
    errors.push('appearance_text.facts 含剧情/办理流程/说明性句子：只写可观测的物理外观（颜色、服装、发型、形状、材质、空间陈设、光线），剧情与出处请写进 proposals 或资产表备注')
  }
  if (visualClauses(text).length === 0) {
    errors.push('appearance_text.facts 净化后没有可观测外观片段：禁止落库后盲画，请按 physical appearance 重写')
  }
  return errors
}

// 补图门禁用：没有可观测锚点就返回空串，调用方据此硬拒绝补图，不回退「按名字盲画」。
export function visualAnchorsRequired(facts) {
  return visualClauses(facts).join('；')
}
