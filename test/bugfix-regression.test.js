import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { ensureProject, libSubDir, layerPath, readLayer, readLibrary, writeLayer, writeLibrary } from '../lib/core/store.js'
import { editObject, appendTake, appendVersion } from '../lib/core/objects.js'
import { projectStatus } from '../lib/core/status.js'
import { DEFAULT_VOICES, assignVoices } from '../lib/core/voice.js'
import { normalizeEntities, backfillSettingShots } from '../lib/core/assets.js'
import { detectStoryCoverage } from '../lib/core/story.js'
import { beatGaps, reconcileDirectorPlan } from '../lib/core/storyboard-gates.js'
import { buildStoryboard } from '../lib/core/storyboard.js'
import { parseSource } from '../lib/core/source.js'

const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')

async function tmpRoot() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-fix-'))
  const root = path.join(dir, 'workspace', 'dsh-easy-newmedia')
  await ensureProject(root)
  return root
}

// 模拟 DSH 内部 agent：按 instruction 是否含「本拍定向补修」返回不同提交值。
function mockAgentCtx(submitFor) {
  return {
    agents: {
      create: async ({ setup }) => {
        const tools = []
        let idleResolve
        const idle = new Promise((r) => { idleResolve = r })
        const agentCtx = {
          effect: (fn) => fn(),
          tools: { register: (t) => tools.push(t), guard: () => {} },
          on: () => {},
        }
        setup(agentCtx)
        return {
          agent: {
            followup(msg) {
              const args = submitFor(msg.content[0].text)
              setTimeout(async () => {
                for (const t of tools) {
                  if (t.name === 'nm_beat_shots_submit' && args) await t.execute(args)
                }
                idleResolve()
              }, 0)
            },
            whenIdle: () => idle,
          },
          dispose: async () => {},
        }
      },
    },
    get: () => null,
    logger: () => ({ info() {}, warn() {} }),
  }
}

test('easy_edit 的 patch / content 接受 type:json 网关传来的 JSON 字符串', async () => {
  const root = await tmpRoot()
  await writeLayer(root, 'L4', {
    shots: [{ shot_no: 1, shot_narration: '原文' }, { shot_no: 2, shot_narration: '二' }],
  }, { history: false })
  const p = await editObject(root, { layer: 'L4', object: 'shots', id: 1, patch: JSON.stringify({ shot_narration: '改后' }) })
  assert.equal(p.mode, 'patch')
  assert.equal((await readLayer(root, 'L4')).shots[0].shot_narration, '改后')
  const c = await editObject(root, { layer: 'L4', base: 'storyboard.json', content: JSON.stringify({ shots: [{ shot_no: 9, shot_narration: '整层' }] }) })
  assert.equal(c.mode, 'content')
  assert.equal((await readLayer(root, 'L4')).shots[0].shot_narration, '整层')
  await assert.rejects(
    () => editObject(root, { layer: 'L2', content: '{}' }),
    /必须传 base/,
    'content 不传 base 不得静默落到层默认文件',
  )
  await assert.rejects(
    () => editObject(root, { layer: 'L4', object: 'shots', id: 1, patch: '{坏json' }),
    /JSON 格式错误/,
  )
})

test('L3 默认音色对齐 dsh-media-voice，bindings 支持 JSON 字符串', async () => {
  assert.deepEqual(DEFAULT_VOICES, ['zf_xiaoxiao', 'zm_yunxi', 'zf_xiaoyi'])
  assert.equal(DEFAULT_VOICES.includes('zf_xiaoxuan'), false)
  const root = await tmpRoot()
  await writeLayer(root, 'L2', {
    entities: [
      { entity_id: 'e1_role', type: 'role', canonical_name: '护士', appearance_text: { facts: '白色护士服' } },
      { entity_id: 'e2_role', type: 'role', canonical_name: '医生', appearance_text: { facts: '白大褂' } },
    ],
  }, { base: 'entities.json' })
  const seen = []
  const adapter = {
    synthesizeItems: async (items) => {
      seen.push(...items)
      return { items: items.map((it) => ({ index: it.index, path: `/tmp/nm_voice_${it.index}.mp3`, duration_sec: 1.5 })) }
    },
  }
  const res = await assignVoices({}, root, adapter, { bindings: JSON.stringify({ e1_role: 'zf_xiaoyi' }) })
  assert.equal(res.ok, true)
  assert.equal(res.errors.length, 0)
  assert.equal(seen.find((x) => x.index === 0).voice, 'zf_xiaoyi')
  assert.equal(seen.find((x) => x.index === 1).voice, 'zm_yunxi')
})

test('L2 setting_shots 对象数组不变成 [object Object]，appearance_text.facts 兜底', () => {
  const entities = normalizeEntities({
    entities: [{
      entity_id: 'e1', type: 'role', canonical_name: '护士',
      appearance_text: { description: '白色护士服，短发', proposals: '可加听诊器' },
      setting_shots: ['面部近景', { label: '正侧背三视图', shot_no: 2 }, { name: '主服全身' }, { shot_no: 4 }],
    }],
  }, [])
  assert.equal(entities[0].appearance_text.facts, '白色护士服，短发')
  assert.equal(entities[0].appearance_text.proposals, '可加听诊器')
  assert.deepEqual(entities[0].setting_shots, ['面部近景', '正侧背三视图', '主服全身', '设定图4'])
})

test('L4 按拍自检抓出要点丢失、字段缺口、超 20 字台词与 unit 漏覆盖', () => {
  const beat = { beat_id: 'B1', unit_ids: ['u1', 'u2'], story_text: '讲解预约流程', must_not_omit: ['预约', '14:00'] }
  const shots = [
    {
      shot_no: 1, story_beat_id: 'B1', source_refs: ['u1'], shot_narration: '预约',
      camera: '正面', camera_move: '固定', move_reason: '稳定', shot_size: '中景', visual_action: '看手机',
    },
    {
      shot_no: 2, story_beat_id: 'B1', source_refs: [], shot_narration: '这是一句明显超过二十个字的超长台词不该落盘',
      camera: '正面', camera_move: '', move_reason: '', shot_size: '中景', visual_action: '走进病房',
    },
  ]
  const gaps = beatGaps(beat, shots, [])
  assert.equal(gaps.ok, false)
  assert.ok(gaps.issues.some((x) => x.includes('14:00')))
  assert.ok(gaps.issues.some((x) => x.includes('camera_move')))
  assert.ok(gaps.issues.some((x) => x.includes('超 20 字')))
  assert.ok(gaps.issues.some((x) => x.includes('u2')))
})

test('L4 与 L1.5 对账：镜数/时长偏离蓝图超 15% 即报缺口', () => {
  const plan = {
    est_total_shots: 10, est_total_seconds: 50,
    scenes: [{ scene_no: 1, beat_ids: ['B1'], est_shots: 10, est_seconds: 50 }],
  }
  const short = reconcileDirectorPlan(plan, Array.from({ length: 8 }, (_, i) => ({
    shot_no: i + 1, story_beat_id: 'B1', duration_sec: 5,
  })))
  assert.equal(short.ok, false)
  assert.equal(short.has_gap, true)
  assert.equal(short.delta_shots, -2)
  assert.equal(short.delta_seconds, -10)
  const aligned = reconcileDirectorPlan(plan, Array.from({ length: 10 }, (_, i) => ({
    shot_no: i + 1, story_beat_id: 'B1', duration_sec: 5,
  })))
  assert.equal(aligned.ok, true)
})

test('L4 定向补修闭环：首次有缺口交回 agent 补修，合格才落盘并留 repair_report', async () => {
  const root = await tmpRoot()
  await writeLayer(root, 'L1', {
    story_script: { beats: [{ beat_id: 'B1', unit_ids: ['u1'], story_text: '护士讲解预约流程', must_not_omit: ['预约'] }] },
  }, { base: 'story_script.json', history: false })
  await writeLayer(root, 'L0', [{ unit_id: 'u1', title: 'u1', text: '预约' }], { base: 'units.json', history: false })
  await writeLayer(root, 'L1.5', {
    director_plan: {
      est_total_shots: 2, est_total_seconds: 10,
      scenes: [{ scene_no: 1, beat_ids: ['B1'], est_shots: 2, est_seconds: 10 }],
    },
  }, { history: false })
  const settingPath = path.join(libSubDir(root, 'setting'), 'nurse.png')
  const lib = await readLibrary(root)
  lib.assets.push({ asset_id: 'asset_setting_1', path: settingPath, kind: 'generated', usage: ['setting'] })
  await writeLibrary(root, lib)
  const good = [
    {
      shot_no: 1, story_beat_id: 'B1', duration_sec: 5, source_refs: ['u1'], shot_narration: '预约',
      identity_refs: [settingPath],
      camera: '正面', camera_move: '固定', move_reason: '稳定', shot_size: '中景', visual_action: '看手机',
    },
    {
      shot_no: 2, story_beat_id: 'B1', duration_sec: 5, source_refs: ['u1'], shot_narration: '按时进入',
      identity_refs: [settingPath],
      camera: '正面', camera_move: '缓慢推近', move_reason: '强调', shot_size: '近景', visual_action: '走进病房',
    },
  ]
  const bad = [
    { ...good[0], camera_move: '', move_reason: '' },
    { ...good[1], shot_narration: '这是一句明显超过二十个字的超长台词不该落盘' },
  ]
  let calls = 0
  const ctx = mockAgentCtx((instruction) => {
    calls += 1
    return { shots: instruction.includes('本拍定向补修') ? good : bad }
  })
  const out = await buildStoryboard(ctx, root, {}, {})
  assert.equal(calls, 2, '首轮有缺口触发一次定向补修')
  assert.equal(out.ok, true)
  assert.equal(out.repair_report.length, 1)
  assert.equal(out.repair_report[0].fixed, true)
  assert.equal(out.shots.length, 2)
  assert.equal(out.gates.director_reconcile.ok, true)
})

test('L4 补修仍有缺口时不标 ok，对账缺口出现在 gate_summary', async () => {
  const root = await tmpRoot()
  await writeLayer(root, 'L1', {
    story_script: { beats: [{ beat_id: 'B1', unit_ids: ['u1'], story_text: '护士讲解预约流程', must_not_omit: ['预约'] }] },
  }, { base: 'story_script.json', history: false })
  await writeLayer(root, 'L0', [{ unit_id: 'u1', title: 'u1', text: '预约' }], { base: 'units.json', history: false })
  await writeLayer(root, 'L1.5', {
    director_plan: {
      est_total_shots: 6, est_total_seconds: 30,
      scenes: [{ scene_no: 1, beat_ids: ['B1'], est_shots: 6, est_seconds: 30 }],
    },
  }, { history: false })
  const bad = {
    shot_no: 1, story_beat_id: 'B1', duration_sec: 5, source_refs: ['u1'], shot_narration: '预约',
    camera: '正面', camera_move: '', move_reason: '', shot_size: '中景', visual_action: '看手机',
  }
  const ctx = mockAgentCtx(() => ({ shots: [bad] }))
  const out = await buildStoryboard(ctx, root, {}, {})
  assert.equal(out.ok, false)
  assert.equal(out.degraded, true)
  assert.ok(out.gate_summary.failed.includes('field_gap'))
  assert.ok(out.gate_summary.failed.includes('director_reconcile'))
})

test('L0 只读附件 EACCES 给出可操作提示，PDF 环境具备 .venv 自愈', async () => {
  const root = await tmpRoot()
  const origCopyFile = fs.copyFile
  fs.copyFile = async () => {
    const err = new Error('permission denied')
    err.code = 'EACCES'
    throw err
  }
  try {
    const file = path.join(libSubDir(root, 'materials'), 'cover.png')
    await fs.writeFile(file, 'png-bytes', 'utf8')
    const res = await parseSource({}, root, [{ index: 0, file }], {})
    assert.equal(res.ok, false)
    assert.match(res.error, /源文件只读或无权读取.*EACCES/)
  } finally {
    fs.copyFile = origCopyFile
  }
  const pdf = await fs.readFile(path.join(rootDir, 'lib', 'core', 'pdf.js'), 'utf8')
  assert.match(pdf, /function ensureVenv/)
  assert.match(pdf, /export function resolveUv/)
  assert.match(pdf, /uv, \['venv', '--python', '3\.12'/)
  assert.match(pdf, /uv, \['pip', 'install', '--python', VENV_PYTHON, 'pymupdf'/)
})

test('status 返回完整 library.assets，恢复设定图与原图页签', async () => {
  const root = await tmpRoot()
  const p = path.join(libSubDir(root, 'original'), 'p001.png')
  await fs.writeFile(p, 'png', 'utf8')
  await writeLibrary(root, { assets: [{ asset_id: 'a1', path: p, kind: 'original', usage: [] }] })
  const st = await projectStatus(root, { owner: 'default' })
  assert.equal(st.ok, true)
  assert.equal(st.library.asset_count, 1)
  assert.equal(st.library.assets.length, 1)
  assert.equal(st.library.assets[0].path, p)
})

test('backfillSettingShots 清理 [object Object] 与空清单', () => {
  const entities = [
    { entity_id: 'e1', type: 'role', canonical_name: '患者', setting_shots: ['[object Object]'], outfits: [{ label: '病号服' }] },
    { entity_id: 'e2', type: 'ui', canonical_name: '二维码', setting_shots: [] },
    { entity_id: 'e3', type: 'scene', canonical_name: '病区', setting_shots: ['主视角'] },
  ]
  backfillSettingShots(entities)
  assert.deepEqual(entities[0].setting_shots, ['身份设定图', '病号服 穿好整套多角度 turnaround'])
  assert.deepEqual(entities[1].setting_shots, ['原始嵌入图'])
  assert.deepEqual(entities[2].setting_shots, ['主视角'])
})

test('story.js 与 selfcheck.js 共用一份 detectStoryCoverage，返回 ok 字段', () => {
  const units = [{ unit_id: 'u1', images: ['/p/u1.png'] }, { unit_id: 'u2', images: ['/p/u2.png'] }]
  const beat = { beat_id: 'B1', unit_ids: ['u1', 'u2'], story_text: '文本', must_not_omit: ['要点'], source_images: ['/p/u1.png'] }
  assert.equal(detectStoryCoverage({ beats: [beat] }, units).ok, true)
  assert.equal(detectStoryCoverage({ beats: [beat] }, units).has_gap, false)
  assert.equal(detectStoryCoverage({ beats: [{ ...beat, unit_ids: ['u1'] }] }, units).ok, false)
})

test('editObject 支持 scene_no 与 L5/L6 指定 Take/版本 meta 编辑', async () => {
  const root = await tmpRoot()
  await writeLayer(root, 'L1.5', {
    director_plan: { scenes: [{ scene_no: 1, title: 'A' }, { scene_no: 2, title: 'B' }] },
  }, { base: 'director_plan.json' })
  await editObject(root, { layer: 'L1.5', object: 'scenes', id: '2', patch: { title: 'B2' } })
  const dp = await readLayer(root, 'L1.5', '', 'director_plan.json')
  assert.equal(dp.director_plan.scenes[1].title, 'B2')

  await appendTake(root, 1, { status: 'pending', dialogue: '台词1' })
  await appendTake(root, 2, { status: 'pending', dialogue: '台词2' })
  await editObject(root, { layer: 'L5', base: 'shot_002.json', content: { status: 'completed', dialogue: '改后' } })
  const meta2 = JSON.parse(await fs.readFile(path.join(root, 'shots', 'shot_002', 'take_001.meta.json'), 'utf8'))
  assert.equal(meta2.dialogue, '改后')

  await appendVersion(root, { filename: 'a.mp4' })
  await appendVersion(root, { filename: 'b.mp4' })
  await editObject(root, { layer: 'L6', base: 'version_001.meta.json', content: { filename: 'b-rename.mp4' } })
  const v1 = JSON.parse(await fs.readFile(path.join(root, 'output', 'version_001.meta.json'), 'utf8'))
  assert.equal(v1.filename, 'b-rename.mp4')
  assert.equal(await layerPath(root, 'L6', '', 'version_001.meta.json'), path.join(root, 'output', 'version_001.meta.json'))
})
