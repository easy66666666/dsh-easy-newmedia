// dsh-easy-newmedia — L4 按拍自检缺口与 L1.5 导演规划对账（落盘前硬门禁，不静默放行）。
import { MAX_H3_NARRATION_CHARS, minShotsForBeat, pickStr } from './storyboard-schema.js'
import { detectFieldGap, shotReadableText } from './selfcheck.js'

export const RECONCILE_TOLERANCE = 0.15

// 一拍自检：要点是否落进台词/画面、镜头语言字段是否齐、台词是否超长、unit_id 是否覆盖、镜数是否够。
export function beatGaps(beat, shots, units = []) {
  const issues = []
  const min = minShotsForBeat(beat)
  if (shots.length < min) issues.push(`拆镜数不足：当前 ${shots.length} 镜，本拍至少 ${min} 镜`)
  const must = Array.isArray(beat?.must_not_omit) ? beat.must_not_omit.map(String).filter(Boolean) : []
  const text = shots.map(shotReadableText).join(' ')
  const lost = must.filter((p) => !text.includes(p))
  if (lost.length) issues.push(`漏掉 must_not_omit 要点（${lost.length} 条）：${lost.join(' / ')}`)
  for (const g of detectFieldGap(shots).shots) {
    issues.push(`第 ${g.shot_no} 镜缺少镜头语言字段：${g.fields.join('、')}`)
  }
  for (const s of shots) {
    const narration = pickStr(s.shot_narration)
    if (!narration) issues.push(`第 ${s.shot_no} 镜 shot_narration 为空`)
    else if (narration.length > MAX_H3_NARRATION_CHARS) {
      issues.push(`第 ${s.shot_no} 镜台词超 ${MAX_H3_NARRATION_CHARS} 字（${narration.length} 字）：${narration}`)
    }
  }
  const covered = new Set(shots.flatMap((s) => (Array.isArray(s.source_refs) ? s.source_refs.map(String) : [])))
  const missingUnits = (Array.isArray(beat?.unit_ids) ? beat.unit_ids : [])
    .map(String).filter((id) => !covered.has(id))
  if (missingUnits.length) issues.push(`source_refs 漏覆盖 unit_id：${missingUnits.join('、')}`)
  return { ok: issues.length === 0, issues }
}

function deviation(actual, est) {
  if (!est) return actual > 0 ? 1 : 0
  return Math.abs(actual - est) / est
}

// 与 L1.5 导演规划对账：全局镜数/时长与逐场估算偏差超 15% 即判缺口，不让 L4 与蓝图脱节。
export function reconcileDirectorPlan(plan, shots = []) {
  if (!plan || !Array.isArray(plan.scenes) || !plan.scenes.length) return null
  const actualShots = shots.length
  const actualSeconds = shots.reduce((n, s) => n + (Number(s.duration_sec) || 0), 0)
  const estShots = Number(plan.est_total_shots) || 0
  const estSeconds = Number(plan.est_total_seconds) || 0
  const scenes = plan.scenes.map((scene) => {
    const beatIds = new Set((scene.beat_ids || []).map(String))
    const list = shots.filter((s) => beatIds.has(String(s.story_beat_id)))
    const sShots = list.length
    const sSeconds = list.reduce((n, s) => n + (Number(s.duration_sec) || 0), 0)
    const pShots = Number(scene.est_shots) || 0
    const pSeconds = Number(scene.est_seconds) || 0
    return {
      scene_no: scene.scene_no, beat_ids: scene.beat_ids || [],
      est_shots: pShots, actual_shots: sShots,
      est_seconds: pSeconds, actual_seconds: Number(sSeconds.toFixed(1)),
      delta_shots: sShots - pShots,
      delta_seconds: Number((sSeconds - pSeconds).toFixed(1)),
      ok: deviation(sShots, pShots) <= RECONCILE_TOLERANCE
        && deviation(sSeconds, pSeconds) <= RECONCILE_TOLERANCE,
    }
  })
  const shotDev = deviation(actualShots, estShots)
  const secondDev = deviation(actualSeconds, estSeconds)
  const ok = shotDev <= RECONCILE_TOLERANCE && secondDev <= RECONCILE_TOLERANCE
    && scenes.every((s) => s.ok)
  return {
    ok, has_gap: !ok, tolerance: RECONCILE_TOLERANCE,
    est_total_shots: estShots, actual_total_shots: actualShots,
    delta_shots: actualShots - estShots, shot_deviation_ratio: Number(shotDev.toFixed(3)),
    est_total_seconds: estSeconds, actual_total_seconds: Number(actualSeconds.toFixed(1)),
    delta_seconds: Number((actualSeconds - estSeconds).toFixed(1)),
    second_deviation_ratio: Number(secondDev.toFixed(3)),
    scenes,
  }
}

// 定向补修：把缺口清单与原提交交回 agent，只修缺口、不插件自造镜头语言或台词。
export function repairInstruction(baseInstruction, issues, submittedShots) {
  return [
    baseInstruction,
    '',
    '## 本拍定向补修（必须处理）',
    '上一轮提交的 shots 未通过自检，请只补齐以下缺口，保留已合格镜头的字段与编号，重新提交完整 shots 数组：',
    ...issues.map((x, i) => `${i + 1}. ${x}`),
    '## 上一轮 shots',
    JSON.stringify(submittedShots).slice(0, 8000),
  ].join('\n')
}
