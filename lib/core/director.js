// dsh-easy-newmedia — L1.5 导演规划层（决策稿当前生效版，分场蓝图，不拆镜；每次生成/编辑留历史快照可回退）。
import { runAgentAnalysis, parseJsonLoose } from './agent-loop.js'
import { readLayer, writeLayer, readProject } from './store.js'
import { pickString } from './selfcheck.js'

function submitTool() {
  return {
    name: 'nm_director_submit',
    description: '提交导演规划（分场表 + 时长核算）。',
    parameters: { director_plan: { type: 'json', description: '导演规划对象' } },
    execute: () => ({ ok: true }),
  }
}

export function normalizeDirectorPlan(value, beats = []) {
  let raw = value
  if (typeof raw === 'string') raw = parseJsonLoose(raw)
  if (raw && !Array.isArray(raw) && 'director_plan' in raw) raw = raw.director_plan
  if (typeof raw === 'string') raw = parseJsonLoose(raw)
  if (!raw || typeof raw !== 'object') throw new Error('agent 未返回 director_plan 对象')
  const beatIds = new Set(beats.map((b) => b.beat_id))
  const scenes = (Array.isArray(raw.scenes) ? raw.scenes : []).map((s, i) => {
    const o = s && typeof s === 'object' ? s : {}
    return {
      scene_no: Number(o.scene_no) || i + 1,
      beat_ids: (Array.isArray(o.beat_ids) ? o.beat_ids : []).map(String).filter((id) => beatIds.size === 0 || beatIds.has(id)),
      characters: Array.isArray(o.characters) ? o.characters.map(String) : [],
      locations: Array.isArray(o.locations) ? o.locations.map(String) : [],
      emotion: pickString(o.emotion),
      est_shots: Math.max(0, Number(o.est_shots) || 0),
      est_seconds: Math.max(0, Number(o.est_seconds) || 0),
      transition: pickString(o.transition),
      notes: pickString(o.notes),
    }
  }).filter((s) => s.beat_ids.length || s.est_shots > 0)
  if (!scenes.length) throw new Error('director_plan.scenes 不能为空')
  const estTotalSeconds = scenes.reduce((n, s) => n + s.est_seconds, 0)
  return {
    strategy_summary: pickString(raw.strategy_summary),
    scenes,
    est_total_shots: scenes.reduce((n, s) => n + s.est_shots, 0),
    est_total_seconds: estTotalSeconds,
    notes: pickString(raw.notes),
  }
}

export function checkDirectorPlan(plan, storyScript = {}, targetSeconds = 0) {
  const beats = Array.isArray(storyScript.beats) ? storyScript.beats : []
  const covered = new Set(plan.scenes.flatMap((s) => s.beat_ids))
  const missingBeats = beats.map((b) => b.beat_id).filter((id) => !covered.has(id))
  const target = Number(targetSeconds) > 0 ? Number(targetSeconds) : 0
  const seconds = Number(plan.est_total_seconds) || 0
  const deviation = target > 0 ? Math.abs(seconds - target) / target : 0
  return {
    ok: missingBeats.length === 0 && (target === 0 || deviation <= 0.15),
    has_gap: missingBeats.length > 0 || (target > 0 && deviation > 0.15),
    missing_beats: missingBeats,
    target_seconds: target,
    est_total_seconds: seconds,
    deviation_ratio: Number(deviation.toFixed(3)),
    duration_ok: target === 0 || deviation <= 0.15,
  }
}

export async function buildDirectorPlan(ctx, root, opts = {}, exec) {
  const story = await readLayer(root, 'L1', '', 'story_script.json')
  if (!story?.story_script?.beats?.length) throw new Error('L1 故事脚本未就绪：请先执行 easy_story_build')
  const units = (await readLayer(root, 'L0', '', 'units.json')) || []
  const entities = (await readLayer(root, 'L2', '', 'entities.json')) || {}
  const voices = (await readLayer(root, 'L3', '', 'voice_bindings.json')) || {}
  const proj = await readProject(root)
  const targetSeconds = Number(opts.targetSeconds || proj?.targetSeconds || 0)
  const instruction = [
    '你是新媒体工作台的「导演规划」节点。下面是已确认的故事脚本与项目资产。',
    '你的任务是拆镜前的全局统筹蓝图：分场、每场有谁/在哪、情绪节奏、台词字数与目标时长核算。',
    '**重要边界：不要拆镜**（逐镜拆解是下一层 L4 的职责），只给场次级蓝图。',
    '每场给出 scene_no / beat_ids / characters / locations / emotion / est_shots / est_seconds / transition / notes。',
    '按单镜约 5 秒、约 3.5 字/秒估算，确保 est_total_seconds 接近目标时长；场次覆盖全部 beats。',
    '必须调用 nm_director_submit 提交 director_plan 对象，不要在正文输出 JSON。',
    '',
    '## 故事脚本', JSON.stringify(story.story_script).slice(0, 14000),
    '## 项目实体（角色/场景/道具/界面）', JSON.stringify(entities.entities || []).slice(0, 6000),
    '## 音色绑定', JSON.stringify(voices.bindings || {}).slice(0, 2000),
    '## 目标时长（秒）', targetSeconds || '未指定（按故事自然节奏估算）',
    '## units 数量', units.length,
  ].join('\n')
  const agent = await runAgentAnalysis(ctx, {
    purpose: 'nm-director', sessionIdPrefix: 'nm-director', cwd: opts.cwd || undefined,
    instruction, tools: [submitTool()], timeoutMs: 180000, logger: ctx.logger,
  })
  if (!agent.ok) {
    throw new Error(`导演规划失败（agent 未提交结果，禁止绕开插件自写规划）：${agent.error || '未知原因'}`)
  }
  const plan = normalizeDirectorPlan(agent.result.value, story.story_script.beats)
  const checks = checkDirectorPlan(plan, story.story_script, targetSeconds)
  const out = { layer: 'L1.5', ok: checks.ok, degraded: checks.has_gap, director_plan: plan, checks, createdAt: Date.now() }
  const file = await writeLayer(root, 'L1.5', out)
  return { ...out, path: file, dir: root, root }
}
