import test from 'node:test'
import assert from 'node:assert/strict'
import {
  compileOfficialPrompt, compileSixSection, compileThreeSection,
  isOfficialSixSection, isOfficialThreeSection, injectDialogue,
} from '../lib/core/h3-official.js'

const shot = {
  shot_no: 1, duration_sec: 5, shot_size: '中景', camera_move: '固定',
  visual_action: '患者坐在沙发上看手机', shot_narration: '如需探视，请提前预约',
  overlay_slot: 'split-right', identity_refs: ['/lib/role.png'],
}

test('通用多参考六段编译（非视频编辑模板）', () => {
  const p = compileSixSection(shot, {
    identity_refs: ['/lib/role.png'], first_frame: true, audio_sample: true,
    narration: '如需探视，请提前预约',
  })
  assert.equal(isOfficialSixSection(p), true)
  assert.match(p, /\[reference generation\]/)
  assert.match(p, /<Subject 1>/)
  assert.match(p, /<Picture 1>/)
  assert.match(p, /<Audio 1>/)
  assert.doesNotMatch(p, /\[video editing\]/)
  assert.doesNotMatch(p, /replaces the original person/)
  assert.doesNotMatch(p, /患者坐在沙发上/)
  assert.match(p, /<d>\[Chinese\] 如需探视，请提前预约<\/d>/)
  assert.match(p, /right half of the frame/)
})

test('按模式决定格式 + 确定性编译结果含台词', () => {
  const six = compileOfficialPrompt(shot, { mode: 'ref2va', identity_refs: ['/lib/role.png'] })
  assert.equal(six.mode, 'ref2va')
  assert.equal(isOfficialSixSection(six.prompt), true)
  assert.equal(six.dialogue, '如需探视，请提前预约')
  const base = compileOfficialPrompt(shot, { mode: 'base' })
  assert.equal(base.mode, 'base')
  assert.equal(isOfficialThreeSection(base.prompt), true)
  assert.match(base.prompt, /<d>\[Chinese\]/)
})

test('台词注入幂等、不重复', () => {
  const once = injectDialogue(compileThreeSection(shot, {}), '逐字台词')
  const twice = injectDialogue(once, '逐字台词')
  assert.equal((once.match(/<d>\[Chinese\]/g) || []).length, 1)
  assert.equal((twice.match(/<d>\[Chinese\]/g) || []).length, 1)
})
