import test from 'node:test'
import assert from 'node:assert/strict'
import {
  coerceSubmittedShots, normalizeShots, buildFieldGap, minShotsForBeat, h3LengthRange,
} from '../lib/core/storyboard-schema.js'

test('接住 shots 被提交成 JSON 字符串的情况', () => {
  const raw = JSON.stringify({ shots: [{ shot_no: 1, visual_action: '走进病房' }, { shot_no: 2 }] })
  const shots = coerceSubmittedShots({ shots: raw })
  assert.equal(shots.length, 2)
  assert.equal(shots[0].visual_action, '走进病房')
})

test('镜头语言缺值保留空串，不伪造固定', () => {
  const shots = normalizeShots([
    { shot_no: 1, camera: '正面', camera_move: '缓慢推近', move_reason: '强调', shot_size: '中景', visual_action: '推门' },
    { shot_no: 2, camera: '正面', camera_move: '', move_reason: '', shot_size: '中景', visual_action: '看手机' },
  ])
  assert.equal(shots[0].camera_move, '缓慢推近')
  assert.equal(shots[1].camera_move, '')
  assert.equal(shots[1].move_reason, '')
  const gap = buildFieldGap(shots)
  assert.equal(gap.missing_camera_move, 1)
  assert.equal(gap.missing_move_reason, 1)
})

test('拆镜数与口播长度核算', () => {
  assert.ok(minShotsForBeat({ story_text: '长'.repeat(180), must_not_omit: ['a', 'b', 'c', 'd'] }) >= 3)
  assert.equal(minShotsForBeat({ story_text: '短', must_not_omit: [] }), 2)
  assert.ok(h3LengthRange(5).max <= 20)
})
