// dsh-easy-newmedia — L4 分镜层（决策稿当前生效版，分镜中枢；每次生成/编辑留历史快照可回退）。
// 一拍一次模型调用、一拍拆 2–4 镜；上游 L1/L2/L3/L1.5 内部直读，不经 DSH 搬运。
import { runAgentAnalysis, runPool } from './agent-loop.js'
import { readLayer, writeLayer, readLibrary } from './store.js'
import {
  ROUTES, coerceSubmittedShots, normalizeShots, buildFieldGap,
  minShotsForBeat, h3LengthRange, pickStr,
} from './storyboard-schema.js'
import {
  detectStoryCoverage, detectUnitCoverage, detectStoryCoverageInShots,
  detectFieldGap, detectSettingBackfill, summarizeGates,
} from './selfcheck.js'
import { beatGaps, reconcileDirectorPlan, repairInstruction } from './storyboard-gates.js'

function submitBeatTool() {
  return {
    name: 'nm_beat_shots_submit',
    description: '提交这一拍拆出的镜头数组（shots）。',
    parameters: { shots: { type: 'json', description: '镜头数组，至少 2 镜' } },
    execute: () => ({ ok: true }),
  }
}

function beatInstruction(ctx) {
  return [
    '你是新媒体工作台的「分镜拆镜」节点。下面是一拍故事内容与全剧固定资产、导演规划。',
    '把这一拍拆成 2–4 个可执行镜头卡；一镜一个核心动作 + 最多一个运镜；单镜 ≤5 秒。',
    '逐镜字段：story_beat_id / shot_no / duration_sec / start_sec / end_sec / shot_narration / subtitle / shot_size / camera / camera_move / move_reason / visual_action / overlay_slot / overlay{path,trigger_sec,hold_sec,position} / entity_refs[{entity_id,outfit_id}] / identity_refs（设定图绝对路径数组） / continuity（上镜结束→本镜开始） / sfx / transition / source_refs（unit_id 数组）。',
    '硬约束：① 镜头语言字段 camera / camera_move / move_reason / shot_size / visual_action 必须逐项填实，绝不伪造「固定」，不确定就留空串；② 需要弹浮层的镜头 camera_move 必须「固定」、主体左半屏右半屏留白，overlay.path 只能用下面真实原图路径；③ entity_refs 只填 entity_id/outfit_id，不复述外貌；④ identity_refs 只能从下面设定图清单中选择真实路径，缺图留空不要编；⑤ shot_narration 逐字准确，长度匹配 3.5 字/秒、上限 20 字且不得为空，中文台词只进 shot_narration；⑥ 每拍 must_not_omit 的要点都要落进台词或画面；⑦ source_refs 覆盖本拍关联的全部 unit_id；⑧ 按本场导演规划 est_shots / est_seconds 拆镜，不得大幅偏离。',
    '必须调用 nm_beat_shots_submit 提交 shots 数组（结构化的 JSON 数组，不要把 shots 序列化成字符串），不要在正文输出 JSON。',
    '',
    '## 本拍', JSON.stringify(ctx.beat).slice(0, 5000),
    '## 本拍关联 units', JSON.stringify(ctx.units).slice(0, 5000),
    '## 导演规划（本场）', JSON.stringify(ctx.scene || {}).slice(0, 2000),
    '## 实体编号与设定图', JSON.stringify(ctx.entityCatalog).slice(0, 7000),
    '## 设定图真实路径清单', JSON.stringify(ctx.settingPaths).slice(0, 4000),
    '## 浮层原图真实路径清单', JSON.stringify(ctx.overlayPaths).slice(0, 4000),
    '## 音色绑定', JSON.stringify(ctx.voices).slice(0, 2000),
    '## 导演规划总预算', JSON.stringify(ctx.planSummary || {}).slice(0, 1000),
  ].join('\n')
}

export function buildTwoScripts(shots, storyScript = {}, units = []) {
  // tts_script：给路线 B（逐页讲故事长稿），以 beats 的 story_text 为母本。
  const tts_script = (storyScript.beats || []).map((b) => ({
    beat_id: b.beat_id, title: b.title || '', unit_ids: b.unit_ids || [],
    text: b.story_text || '', must_not_omit: b.must_not_omit || [],
  }))
  // h3_script：给路线 A（逐镜口播），与 shots[].shot_narration 同源，不从 tts_script 硬截。
  const h3_script = shots.map((s) => ({
    shot_no: s.shot_no, duration_sec: s.duration_sec,
    text: s.shot_narration, range: h3LengthRange(s.duration_sec),
    source_refs: s.source_refs,
  }))
  return { tts_script, h3_script, unit_ids: units.map((u) => u.unit_id) }
}

export async function buildStoryboard(ctx, root, adapter, opts = {}, exec) {
  const storyData = await readLayer(root, 'L1', '', 'story_script.json')
  if (!storyData?.story_script?.beats?.length) throw new Error('L1 故事脚本未就绪：请先执行 easy_story_build')
  const units = (await readLayer(root, 'L0', '', 'units.json')) || []
  const entitiesData = (await readLayer(root, 'L2', '', 'entities.json')) || {}
  const voicesData = (await readLayer(root, 'L3', '', 'voice_bindings.json')) || {}
  const directorData = (await readLayer(root, 'L1.5')) || {}
  const lib = await readLibrary(root)
  const storyScript = storyData.story_script
  const beats = storyScript.beats
  const settingPaths = [...new Set([
    ...(lib.assets || []).filter((a) => (a.usage || []).includes('setting')).map((a) => a.path),
    ...(entitiesData.entities || []).flatMap((e) => e.setting_image_paths || []),
  ])]
  const overlayPaths = (lib.assets || []).filter((a) => (a.usage || []).includes('overlay')).map((a) => a.path)
  const entityCatalog = (entitiesData.entities || []).map((e) => ({
    entity_id: e.entity_id, type: e.type, canonical_name: e.canonical_name,
    outfits: (e.outfits || []).map((o) => o.outfit_id),
    setting_image_paths: e.setting_image_paths || [], appearance_text: e.appearance_text,
  }))
  const scenes = directorData.director_plan?.scenes || []
  const onlyBeats = Array.isArray(opts.beat_ids) ? new Set(opts.beat_ids) : null
  const targets = beats.filter((b) => !onlyBeats || onlyBeats.has(b.beat_id))
  if (!targets.length) throw new Error('未找到需要拆镜的拍')

  const planSummary = directorData.director_plan
    ? {
      est_total_shots: directorData.director_plan.est_total_shots,
      est_total_seconds: directorData.director_plan.est_total_seconds,
    }
    : null
  const normOpts = {
    validPaths: new Set([...settingPaths, ...overlayPaths]),
    entities: entitiesData.entities || [],
  }
  const repairReports = []
  const results = await runPool(targets.map((beat) => async () => {
    const beatUnits = units.filter((u) => (beat.unit_ids || []).includes(u.unit_id))
    const scene = scenes.find((s) => (s.beat_ids || []).includes(beat.beat_id)) || {}
    const instruction = beatInstruction({
      beat, units: beatUnits, scene, entityCatalog, settingPaths, overlayPaths,
      voices: voicesData.bindings || [], planSummary,
    })
    const agent = await runAgentAnalysis(ctx, {
      purpose: 'nm-beat-shots', sessionIdPrefix: 'nm-beat-shots', cwd: opts.cwd || undefined,
      instruction, tools: [submitBeatTool()], timeoutMs: 240000, logger: ctx.logger,
    })
    if (!agent.ok) {
      throw new Error(`第 ${beat.beat_id} 拍未返回镜头（agent 未提交 shots；这是插件运行态/模型参数形态问题，不是 agent 内核不通；禁止绕开插件自写拆镜）：${agent.error || '未知原因'}`)
    }
    const rawShots = coerceSubmittedShots(agent.result.value)
    if (!rawShots.length) throw new Error(`第 ${beat.beat_id} 拍提交了空 shots`)
    let beatShots = normalizeShots(rawShots.map((s) => ({ ...s, story_beat_id: beat.beat_id })), normOpts)
    let gaps = beatGaps(beat, beatShots, beatUnits)
    if (!gaps.ok) {
      // 缺口交回 agent 定向补修（不插件自造镜头语言或台词）；补修后不更优则保留原提交，剩余缺口照实报。
      const repair = await runAgentAnalysis(ctx, {
        purpose: 'nm-beat-shots-repair', sessionIdPrefix: 'nm-beat-shots-repair',
        cwd: opts.cwd || undefined,
        instruction: repairInstruction(instruction, gaps.issues, rawShots),
        tools: [submitBeatTool()], timeoutMs: 240000, logger: ctx.logger,
      })
      let repairError = repair.ok ? '' : (repair.error || '补修 agent 未提交结果')
      if (repair.ok) {
        const repairedRaw = coerceSubmittedShots(repair.result.value)
        if (repairedRaw.length) {
          const candidate = normalizeShots(repairedRaw.map((s) => ({ ...s, story_beat_id: beat.beat_id })), normOpts)
          const candidateGaps = beatGaps(beat, candidate, beatUnits)
          if (candidateGaps.issues.length < gaps.issues.length) {
            beatShots = candidate
            gaps = candidateGaps
          } else repairError = '补修结果未减少缺口，保留原提交'
        } else repairError = '补修提交了空 shots'
      }
      repairReports.push({
        beat_id: beat.beat_id, rounds: 1, fixed: gaps.ok,
        remaining_issues: gaps.issues, repair_error: repairError,
      })
    }
    return beatShots
  }), 2)
  const errors = []
  const perBeat = []
  for (let i = 0; i < targets.length; i++) {
    const r = results[i]
    if (Array.isArray(r)) perBeat.push({ beat: targets[i], shots: r })
    else errors.push({ beat_id: targets[i].beat_id, error: String(r?.error || r) })
  }
  const shots = perBeat.flatMap((p) => p.shots).map((s, i) => ({ ...s, shot_no: i + 1 }))
  const two = buildTwoScripts(shots, storyScript, units)
  const reconcile = reconcileDirectorPlan(directorData.director_plan, shots)
  const gates = {
    coverage: detectStoryCoverage(storyScript, units, lib.assets || []),
    unit_coverage: detectUnitCoverage({ ...two, shots }, units),
    story_coverage: detectStoryCoverageInShots({ shots }, storyScript, minShotsForBeat),
    field_gap: detectFieldGap(shots),
    setting_backfill: detectSettingBackfill(shots, lib.assets || []),
    ...(reconcile ? { director_reconcile: reconcile } : {}),
  }
  const summary = summarizeGates(gates)
  const route = ROUTES.includes(opts.route) ? opts.route : 'h3_story'
  const out = {
    layer: 'L4', ok: summary.ok && errors.length === 0,
    degraded: !summary.ok || errors.length > 0,
    route, strategy_summary: pickStr(directorData.director_plan?.strategy_summary),
    visual_style: pickStr(opts.visual_style),
    ...two, shots,
    gates, field_gap: gates.field_gap, director_reconcile: reconcile,
    repair_report: repairReports,
    needs_setting_backfill: gates.setting_backfill.needs_setting_backfill,
    missing_setting_refs: gates.setting_backfill.missing_setting_refs,
    errors, total_duration_sec: shots.reduce((n, s) => n + s.duration_sec, 0),
    createdAt: Date.now(),
  }
  const file = await writeLayer(root, 'L4', out)
  return {
    ...out, path: file, dir: root, root,
    shot_count: shots.length, gate_summary: summary,
  }
}
