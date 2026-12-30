import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { ensureProject, writeLayer, registerAsset, libSubDir } from '../lib/core/store.js'
import { normalizeDirectorPlan, checkDirectorPlan } from '../lib/core/director.js'
import { checkComposeDuration } from '../lib/core/compose.js'
import { previewVisual } from '../lib/core/visual.js'

async function seedRoot() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-layers-'))
  const root = path.join(dir, 'workspace', 'dsh-easy-newmedia')
  await ensureProject(root)
  const setting = path.join(libSubDir(root, 'setting'), 'role.png')
  await fs.writeFile(setting, 'png')
  await registerAsset(root, { path: setting, kind: 'generated', usage: ['setting'], title: '角色设定图' })
  await writeLayer(root, 'L0', [{ unit_id: 'u1', text: '探视须知' }], { base: 'units.json', history: false })
  await writeLayer(root, 'L1', { story_script: { beats: [{ beat_id: 'B1', unit_ids: ['u1'], story_text: '如需探视请预约', must_not_omit: ['预约'] }] } }, { base: 'story_script.json', history: false })
  await writeLayer(root, 'L2', { entities: [{ entity_id: 'e1', type: 'role', canonical_name: '家属', setting_image_paths: [setting] }] }, { base: 'entities.json', history: false })
  await writeLayer(root, 'L3', { bindings: [{ entity_id: 'e1', voice: 'zf_xiaoxiao', sample_path: '/tmp/sample.wav' }] }, { base: 'voice_bindings.json', history: false })
  await writeLayer(root, 'L4', {
    shots: [{
      shot_no: 1, story_beat_id: 'B1', duration_sec: 5, shot_size: '中景',
      camera: '正面', camera_move: '固定', move_reason: '稳定', visual_action: '看手机',
      shot_narration: '如需探视请提前预约', overlay_slot: 'none',
      entity_refs: [{ entity_id: 'e1', outfit_id: '' }], identity_refs: [setting], source_refs: ['u1'],
    }],
    total_duration_sec: 5,
  }, { history: false })
  return { root, setting }
}

test('导演规划规范化与 5 分多时长核算', () => {
  const plan = normalizeDirectorPlan({
    scenes: [{ scene_no: 1, beat_ids: ['B1'], characters: ['家属'], locations: ['病房'], emotion: '平和', est_shots: 70, est_seconds: 350 }],
  }, [{ beat_id: 'B1' }])
  assert.equal(plan.est_total_seconds, 350)
  assert.equal(checkDirectorPlan(plan, { beats: [{ beat_id: 'B1' }] }, 352).duration_ok, true)
  assert.equal(checkDirectorPlan(plan, { beats: [{ beat_id: 'B1' }] }, 200).duration_ok, false)
})

test('成片时长核对（防 2:56 vs 5:52 事故）', () => {
  const clips = Array.from({ length: 70 }, () => ({ duration: 5 }))
  const ok = checkComposeDuration(clips, 352, 350)
  assert.equal(ok.ok, true)
  assert.equal(ok.expected_seconds, 350)
  const bad = checkComposeDuration(clips, 352, 176)
  assert.equal(bad.ok, false)
})

test('试演只编译、不调模型、带素材编号与台词', async () => {
  const { root, setting } = await seedRoot()
  const out = await previewVisual(root, { shot_no: 1 })
  assert.equal(out.ok, true)
  assert.equal(out.dialogue, '如需探视请提前预约')
  assert.deepEqual(out.materials.identity_refs, [setting])
  assert.match(out.prompt, /^subject_definitions:/m)
  assert.match(out.prompt, /<d>\[Chinese\] 如需探视请提前预约<\/d>/)
})
