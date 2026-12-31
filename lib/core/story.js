// dsh-easy-newmedia — L1 故事层（项目级固定，正式剧本，跨 run 复用）。
// 职责：把解析产出的全量 units 梳理成「讲一个完整故事」的故事脚本，并做全量覆盖自检。
// 故事脚本是「素材解析阶段」的第三块交付（解析入库 + 设定图备齐 + 故事脚本全量覆盖），
// 位于分镜之前：先把因果/前提/条件/要求/关键数字讲清楚，第二步分镜只负责按故事脚本拆镜，
// 不再一边读 PDF 一边直接压成 ≤20 字镜头（那样会把「因为什么、什么前提下、有什么要求」压没）。

import { readLayer, writeLayer, readLibrary } from './store.js'
import { runAgentAnalysis, parseJsonLoose } from './agent-loop.js'
import { detectStoryCoverage, detectImageDescriptions } from './selfcheck.js'
import { extractUnitPoints } from './story-points.js'

export { detectStoryCoverage }

function pickString(v, fallback = '') {
  return typeof v === 'string' ? v.trim() : fallback
}

function pickArray(v) {
  if (Array.isArray(v)) return v.map((x) => pickString(x)).filter(Boolean)
  if (typeof v === 'string' && v.trim()) return [v.trim()]
  return []
}

// u.images[] 的元素既可能是字符串路径，也可能是 { path, ref, caption, asset_id } 对象。
// 统一取出真实绝对路径，避免把对象 stringify 成 "[object Object]" 或 "{ path: ... }"。
function imagePathOf(p) {
  if (typeof p === 'string') return p.trim()
  if (p && typeof p === 'object') return pickString(p.path)
  return ''
}

// 把解析 job 的 units 规整成故事脚本规划的输入（全量、不截断数量，单条 text 只做展示截断）。
export function normalizeUnitsForStory(rawUnits = []) {
  const list = Array.isArray(rawUnits) ? rawUnits : []
  const out = []
  list.forEach((u, i) => {
    if (!u || typeof u !== 'object') return
    const unitId = pickString(u.unit_id || u.unitId || `u${i + 1}`)
    const images = Array.isArray(u.images) ? u.images.map(imagePathOf).filter(Boolean)
      : (u.image ? [imagePathOf(u.image)].filter(Boolean) : [])
    out.push({
      unit_id: unitId,
      kind: pickString(u.kind || u.role),
      title: pickString(u.title),
      text: pickString(u.text || u.note || u.description),
      images,
      tags: pickArray(u.tags),
      word_count: Number.isFinite(Number(u.word_count)) ? Number(u.word_count) : undefined,
    })
  })
  return out
}

// 给「故事脚本规划」子 agent 的指令：核心是把每页复述变成连贯故事，讲清因果/前提/条件/要求。
export function buildStoryScriptInstruction(units, opts = {}) {
  const assets = Array.isArray(opts.assets) ? opts.assets : []
  const assetByPath = new Map(assets.filter((a) => a?.path).map((a) => [a.path, a]))
  const compact = units.map((u) => ({
    unit_id: u.unit_id,
    title: u.title,
    text: u.text.slice(0, 1800),
    images: u.images,
    image_titles: (u.images || []).map((p) => {
      const a = assetByPath.get(p)
      return a ? { path: p, title: a.title || '', description: a.description || '' } : null
    }).filter(Boolean),
    points: extractUnitPoints(u, assets).map((x) => x.point),
    tags: u.tags,
  }))
  return [
    '你是患者宣教视频的「故事脚本编剧」。下面是素材解析产出的**全部**图文单元（units）。',
    '你的任务不是逐页复述 PDF，而是把这些素材梳理成一份**讲给患者听的完整故事脚本**，让观众明白「为什么、什么前提下、有什么要求、具体怎么办」。',
    '',
    '## 核心原则（这是本环节存在的唯一理由）',
    '1. **讲故事，不列条目**：先交代背景与因果，再讲前提/条件，最后才给做法与数字。按故事逻辑组织节奏，不按 PDF 页序干巴巴罗列。',
    '2. **因果与前提必须显性写出来**，绝不能只留结论：',
    '   - 例（探视）：❌「探视先预约，下午两点到五点」；✅「如需探视，须提前通过医院公众号预约，预约成功后在下午两点到五点凭预约信息进入病区探视，每次限 X 人」。先说「如需探视」这个前提，再讲怎么约、何时探、有什么限制。',
    '   - 例（无偿献血）：❌「登记无偿献血」；✅「因临床血资源紧张，外科手术前鼓励家属登记无偿献血；登记表在掌上阜外医院 App 首页入口，按提示填写即可」。先说「因为血资源紧张、术前用血需求」这个原因，再讲去哪登记、怎么办。',
    '   - 例（陪护）：陪护**有明确条件与禁区**（谁可陪护、需不需要核酸/陪护证、哪些区域禁止陪护、几人陪护），必须把条件与禁区讲清楚，不能只写「可陪护」。',
    '3. **每个 unit 都要覆盖，且要点不得丢**：解析单元里的关键因果、前提、条件、禁忌、时间、数字、电话、办理入口、二维码用途，一条都不能少。数字/禁忌/时间/电话逐字准确。每个 unit 附了 `points`（可核对语义要点，含正文条目、绑定图主题与关键数字）与 `image_titles`，这些要点必须在故事拍的 title / story_text / must_not_omit 里有明确落点；只把 unit_id 挂进拍、内容只字不提视为未覆盖。',
    '3b. **图文混合单元按主题拆拍**：一个 unit 含多个独立主题（例如正文讲一条提示、绑定图是另一个办理入口或二维码）时，允许把同一 unit_id 拆进多个拍、或新增独立拍，禁止把整页塞进主题不相关的拍；拍的 title 必须说清这一拍实际讲什么，且绑定图反映的入口/二维码用途要在某拍的标题或正文里点明。',
    '4. **画面与可读内容（硬约束）**：每个 beat 的 `source_images` 必须非空，至少填 1 张本拍 unit 的真实原图绝对路径（从 `images[].path` 原样复制，不得编造或留空数组）；需要观众看清的二维码、红框、登记入口、单据务必保留对应原图（后期走原图浮层），不要把屏幕文字交给 H3 重画。',
    '5. **`story_text` 是完整故事化口播**：像真人给患者讲故事一样，一段 60–150 字，把「因为…所以…；如需…则…；有…要求」串起来。它是下一步分镜拆镜与写口播稿的母本，分镜只允许拆分/压缩时长，不允许丢掉因果与前提。',
    '6. **`must_not_omit` 列硬要点**：每个 beat 列出 1–6 条「绝对不能丢」的关键信息（因果、前提、条件、禁忌、关键数字/入口），分镜阶段会逐条自检是否进入口播。',
    '',
    '## 输出字段（必须调用 story_script_submit 提交一个 story_script 对象，不要在正文输出 JSON）',
    'story_script: {',
    '  title: "故事标题",',
    '  logline: "一句话讲清整个故事讲什么",',
    '  narrative_arc: "完整故事主线：起因→准备→办理→入院→探视/献血→…",',
    '  beats: [ {',
    '    beat_id: "B1",',
    '    unit_ids: ["对应解析 unit_id，可多个"],',
    '    title: "这一拍讲什么",',
    '    why: "为什么患者要关心这一段（背景/因果/动机）",',
    '    prerequisite: "前提或条件；没有就写空字符串（如：如需探视 / 外科手术前 / 办理入院时）",',
    '    requirements: ["具体要求/条件/禁区/限制条件，逐条列"],',
    '    key_facts: ["关键数字/时间/电话/办理入口/禁忌，逐字准确"],',
    '    story_text: "60–150 字完整故事化口播，把因果、前提、要求、做法串起来",',
    '    must_not_omit: ["绝对不能丢的关键因果/前提/条件/数字短语，供分镜阶段自检"],',
    '    source_images: ["本拍依据的原图绝对路径，只能来自下面素材"]',
    '  } ]',
    '}',
    '',
    '## 示范（仅参考「因果/前提/要求」的颗粒度，不要照抄内容）',
    '设某单元解析出「错峰探视需微信公众号预约，时间 14:00–17:00，每次限 1 人」：',
    '{ beat_id: "B7", unit_ids: ["u1_p8"], title: "错峰探视怎么约",',
    '  why: "家属常临时来探视却不知道要预约，容易白跑一趟",',
    '  prerequisite: "如需探视",',
    '  requirements: ["须提前通过医院微信公众号预约", "每次限 1 人", "按预约时段进入"],',
    '  key_facts: ["探视时间 14:00–17:00", "医院微信公众号预约入口"],',
    '  story_text: "如需来院探视，请先别直接到病区。因为病区实行错峰探视管理，需要提前在医院微信公众号上预约，约好后按下午两点到五点的时段，凭预约信息进入，每次限一位家属，避免影响患者休息。",',
    '  must_not_omit: ["如需探视", "微信公众号预约", "14:00", "17:00", "每次限1人"],',
    '  source_images: ["<探视须知原图绝对路径>"] }',
    '',
    opts.repair ? [
      '## 上一轮覆盖自检未通过，必须定向补修',
      '上一轮提交的脚本存在以下硬缺口，禁止原样重交：',
      JSON.stringify(opts.repair).slice(0, 3000),
      '对 missing_unit_ids 逐条补进对应 beat（可新增 beat），对 thin_beats 补齐 story_text 与 must_not_omit；',
      '对 unrepresented_points 逐条在对应拍的 title / story_text / must_not_omit 里补写明确落点，必要时把图文混合单元拆成独立拍，禁止把整页塞进主题不相关的拍；',
      '对 beats_without_source_images 逐拍补 source_images：从对应 unit 的 images[].path 里取真实绝对路径，至少填 1 张，禁止留空数组或编造路径；',
      '必须重新提交**完整** story_script（含所有原有 beat），不要只提交补丁片段。',
      '## 上一轮脚本', JSON.stringify(opts.previous || {}).slice(0, 14000),
    ].join('\n') : '',
    '## 素材（全部 units，必须逐个覆盖，不得遗漏）',
    JSON.stringify(compact),
    opts.librarySummary ? '## 设定库清单（仅供了解可用原图，story_script 里 source_images 只能来自上面 units 或此处真实路径）\n' + String(opts.librarySummary).slice(0, 4000) : '',
  ].filter(Boolean).join('\n')
}

export function storySubmitTool() {
  return {
    name: 'story_script_submit',
    description: '提交完整故事脚本：含 title/logline/narrative_arc/beats 数组。每个 beat 必须含 story_text、must_not_omit、unit_ids，以及 source_images（从对应 unit 的 images[].path 选真实绝对路径，含原图的拍至少 1 张，禁止留空数组）。',
    parameters: { story_script: { type: 'json', description: '完整故事脚本对象' } },
    execute: () => ({ ok: true }),
  }
}

// 规范化故事脚本：只保留真实 unit_id 与真实原图路径，过滤空 beat。
export function normalizeStoryScript(value, units = []) {
  let raw = value
  if (typeof raw === 'string') raw = parseJsonLoose(raw)
  if (raw && !Array.isArray(raw) && 'story_script' in raw) raw = raw.story_script
  if (typeof raw === 'string') raw = parseJsonLoose(raw)
  if (!raw || typeof raw !== 'object') throw new Error('agent 未返回 story_script 对象')
  const knownIds = new Set()
  const knownPaths = new Set()
  for (const u of units) {
    knownIds.add(u.unit_id)
    for (const p of (u.images || [])) { const img = imagePathOf(p); if (img) knownPaths.add(img) }
  }
  const beatsRaw = Array.isArray(raw.beats) ? raw.beats : []
  const beats = beatsRaw.map((b, i) => {
    const entry = b && typeof b === 'object' ? b : {}
    const unitIds = pickArray(entry.unit_ids).filter((id) => knownIds.has(id))
    const sourceImages = pickArray(entry.source_images).filter((p) => knownPaths.has(p))
    return {
      beat_id: pickString(entry.beat_id) || `B${i + 1}`,
      unit_ids: unitIds,
      title: pickString(entry.title),
      why: pickString(entry.why),
      prerequisite: pickString(entry.prerequisite),
      requirements: pickArray(entry.requirements),
      key_facts: pickArray(entry.key_facts),
      story_text: pickString(entry.story_text),
      must_not_omit: pickArray(entry.must_not_omit),
      source_images: sourceImages,
    }
  }).filter((b) => b.story_text || b.unit_ids.length)
  if (!beats.length) throw new Error('story_script.beats 不能为空')
  return {
    title: pickString(raw.title),
    logline: pickString(raw.logline),
    narrative_arc: pickString(raw.narrative_arc),
    beats,
  }
}

// 从解析 job 读取全量 units（job.json 或 result.json），作为故事脚本的硬基准，防止上游漏传。
export function extractUnitsFromParseJob(job) {
  if (!job || typeof job !== 'object') return []
  const list = Array.isArray(job.units) && job.units.length
    ? job.units
    : (Array.isArray(job.items) ? job.items.flatMap((it) => (Array.isArray(it?.units) ? it.units : [])) : [])
  return normalizeUnitsForStory(list)
}

// easy_story_script 的 output.schema：必须与 buildStoryScript 的返回字段完全一致。
// additionalProperties:false 下，任何未声明字段（曾漏 job_dir）都会触发 ToolOutputError；
// story_script 失败时为 null，必须允许 null 分支。
export const STORY_SCRIPT_OUTPUT_SCHEMA = {
  type: 'object', additionalProperties: false,
  properties: {
    ok: { type: 'boolean' },
    path: { type: 'string' }, story_script_path: { type: 'string' },
    dir: { type: 'string' }, job_id: { type: 'string' }, job_dir: { type: 'string' },
    parse_job_id: { type: 'string' },
    story_script: { oneOf: [{ type: 'object', additionalProperties: true }, { type: 'null' }] },
    coverage: { type: 'object', additionalProperties: true },
    items: { type: 'array', items: { type: 'object', additionalProperties: true } },
    repair_report: { type: 'array', items: { type: 'object', additionalProperties: true } },
    degraded: { type: 'boolean' }, error: { type: 'string' },
  },
}

// L1 入口：内部直读项目底座全量 units，禁止由上游搬运。
export async function buildStoryScriptLayer(ctx, root, opts = {}, exec) {
  const rawUnits = (await readLayer(root, 'L0', '', 'units.json')) || []
  const units = normalizeUnitsForStory(rawUnits)
  if (!units.length) throw new Error('L0 全量 units 为空：请先执行 easy_source_parse')
  const lib = await readLibrary(root)
  // L0 图描述是 L1 硬门禁：原图缺描述/占位标题/占位 unit 标题时禁止进故事脚本，避免模型读不到图用途而瞎写。
  const imageDescriptions = detectImageDescriptions(lib.assets || [], rawUnits)
  if (imageDescriptions.has_gap) {
    const err = new Error(
      `L0 图描述门禁未通过，禁止进入 L1 故事脚本：缺描述 ${imageDescriptions.missing_description_count} 张、`
      + `占位图名 ${imageDescriptions.placeholder_title_count} 张、占位 unit 标题 ${imageDescriptions.placeholder_unit_title_count} 个。`
      + '请先调 easy_describe_assets(force:true) 补齐原图描述与标题（或在界面点「重生成图描述」），再重跑 easy_story_build。'
    )
    err.gate = 'image_descriptions'
    err.image_descriptions = imageDescriptions
    throw err
  }
  const instruction = buildStoryScriptInstruction(units, {
    assets: lib.assets || [],
    librarySummary: (lib.assets || []).slice(0, 40).map((a) => `${a.title}: ${a.path}`).join('\n'),
  })
  const agent = await runAgentAnalysis(ctx, {
    purpose: 'nm-story', sessionIdPrefix: 'nm-story', cwd: opts.cwd || undefined,
    instruction, tools: [storySubmitTool()], timeoutMs: 240000, logger: ctx.logger,
  })
  if (!agent.ok) {
    throw new Error(`故事脚本生成失败（agent 内核或模型侧问题，禁止绕开插件自写故事）：${agent.error || 'agent 未提交结果'}`)
  }
  let script = normalizeStoryScript(agent.result.value, units)
  let coverage = detectStoryCoverage(script, units, lib.assets || [])
  const repairReport = []
  // 覆盖自检有缺口时交回 agent 定向补修一轮，仍不合格则如实标 ok:false，不允许带缺口静默往下走。
  if (coverage.has_gap) {
    const repairInstruction = buildStoryScriptInstruction(units, {
      assets: lib.assets || [], librarySummary: '', repair: coverage, previous: script,
    })
    const repairAgent = await runAgentAnalysis(ctx, {
      purpose: 'nm-story-repair', sessionIdPrefix: 'nm-story-repair', cwd: opts.cwd || undefined,
      instruction: repairInstruction, tools: [storySubmitTool()], timeoutMs: 240000, logger: ctx.logger,
    })
    let repaired = null
    let repairError = ''
    try {
      if (!repairAgent.ok) throw new Error(repairAgent.error || 'agent 未提交补修结果')
      const candidate = normalizeStoryScript(repairAgent.result.value, units)
      const candidateCoverage = detectStoryCoverage(candidate, units, lib.assets || [])
      const gapCount = (c) => c.missing_unit_ids.length + c.thin_beats.length
        + (c.beats_without_source_images || []).length + (c.unrepresented_points || []).length
      const before = gapCount(coverage)
      const after = gapCount(candidateCoverage)
      if (after < before) { repaired = { script: candidate, coverage: candidateCoverage } }
      else repairError = '补修未减少缺口'
    } catch (err) { repairError = String(err?.message || err) }
    repairReport.push({
      before: {
        missing_unit_ids: coverage.missing_unit_ids, thin_beats: coverage.thin_beats,
        beats_without_source_images: coverage.beats_without_source_images || [],
        unrepresented_points: coverage.unrepresented_points || [],
      },
      accepted: Boolean(repaired), error: repairError || '',
      after: repaired ? {
        missing_unit_ids: repaired.coverage.missing_unit_ids,
        thin_beats: repaired.coverage.thin_beats,
        beats_without_source_images: repaired.coverage.beats_without_source_images || [],
        unrepresented_points: repaired.coverage.unrepresented_points || [],
      } : null,
    })
    if (repaired) { script = repaired.script; coverage = repaired.coverage }
  }
  const out = {
    layer: 'L1', ok: !coverage.has_gap, degraded: coverage.has_gap,
    story_script: script, coverage, units,
    ...(repairReport.length ? { repair_report: repairReport } : {}),
    createdAt: Date.now(),
  }
  const file = await writeLayer(root, 'L1', out, { base: 'story_script.json' })
  return { ...out, path: file, dir: root, root, beat_count: script.beats.length }
}
