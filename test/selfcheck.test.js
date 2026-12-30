import test from 'node:test'
import assert from 'node:assert/strict'
import {
  detectStoryCoverage, detectUnitCoverage, detectStoryCoverageInShots,
  detectFieldGap, detectSettingBackfill, summarizeGates, confirmationState, nextUnconfirmedStage,
} from '../lib/core/selfcheck.js'

const units = [
  { unit_id: 'u1', images: ['/p/u1.png'] },
  { unit_id: 'u2', images: ['/p/u2.png'] },
]
const script = {
  beats: [
    { beat_id: 'B1', unit_ids: ['u1'], story_text: '完整故事', must_not_omit: ['预约'], source_images: ['/p/u1.png'] },
    { beat_id: 'B2', unit_ids: ['u2'], story_text: '第二段故事', must_not_omit: ['14:00'], source_images: ['/p/u2.png'] },
  ],
}

test('四道门禁：覆盖 / units / 要点 / 字段缺口', () => {
  assert.equal(detectStoryCoverage(script, units).ok, true)
  assert.equal(detectStoryCoverage({ beats: [script.beats[0]] }, units).ok, false)
  const sb = {
    tts_script: [{ text: 'u1 对应故事，u2 对应故事' }],
    shots: [
      { story_beat_id: 'B1', source_refs: ['u1'], shot_narration: '预约', camera: '正面', camera_move: '固定', move_reason: '稳定', shot_size: '中景', visual_action: '走进病房' },
      { story_beat_id: 'B1', source_refs: ['u1'], shot_narration: '预约', camera: '正面', camera_move: '', move_reason: '', shot_size: '中景', visual_action: '看手机' },
      { story_beat_id: 'B2', source_refs: ['u2'], shot_narration: '14:00', camera: '正面', camera_move: '固定', move_reason: '稳定', shot_size: '近景', visual_action: '出示预约' },
      { story_beat_id: 'B2', source_refs: ['u2'], shot_narration: '按时进入', camera: '正面', camera_move: '固定', move_reason: '稳定', shot_size: '近景', visual_action: '进入病区' },
    ],
  }
  const uc = detectUnitCoverage(sb, units)
  assert.equal(uc.ok, true)
  assert.equal(uc.has_gap, false, '全部覆盖时 has_gap 必须为 false（防误判）')
  const sc = detectStoryCoverageInShots(sb, script, 2)
  assert.equal(sc.ok, true)
  const fg = detectFieldGap(sb.shots)
  assert.equal(fg.ok, false)
  assert.equal(fg.missing_camera_move, 1)
  assert.equal(fg.missing_move_reason, 1)
  assert.equal(summarizeGates({ coverage: detectStoryCoverage(script, units), field_gap: fg }).failed[0], 'field_gap')
})

test('故事层 source_images 全空不放行，缺图拍号明确列出；纯文字单元不强制', () => {
  const empty = detectStoryCoverage({
    beats: [{ beat_id: 'B1', unit_ids: ['u1'], story_text: '完整故事', must_not_omit: ['预约'], source_images: [] }],
  }, units)
  assert.equal(empty.ok, false)
  assert.equal(empty.has_gap, true)
  assert.deepEqual(empty.beats_without_source_images, ['B1'])
  const fake = detectStoryCoverage({
    beats: [{ beat_id: 'B1', unit_ids: ['u1'], story_text: '完整故事', must_not_omit: ['预约'], source_images: ['/p/编造.png'] }],
  }, units)
  assert.equal(fake.ok, false)
  const textOnly = detectStoryCoverage({
    beats: [{ beat_id: 'B1', unit_ids: ['u3'], story_text: '纯文本', must_not_omit: ['要点'], source_images: [] }],
  }, [{ unit_id: 'u3', images: [] }])
  assert.equal(textOnly.ok, true)
})

test('设定图缺口兜底与确认门', () => {
  const assets = [{ path: '/a/setting.png', usage: ['setting'] }]
  const shots = [{ shot_no: 1, identity_refs: ['/a/setting.png'] }, { shot_no: 2, identity_refs: [] }]
  const bd = detectSettingBackfill(shots, assets)
  assert.equal(bd.needs_setting_backfill, true)
  assert.deepEqual(bd.missing_setting_refs.map((x) => x.shot_no), [2])
  const state = confirmationState({ project: { confirmations: { L1: 1 } }, run: { confirmations: { L4: 2 } } })
  assert.equal(state.L1, true)
  assert.equal(state.L4, true)
  assert.equal(state.L0, false)
  assert.equal(nextUnconfirmedStage({ project: { confirmations: { L1: 1 } }, run: {} }), 'L0')
})
