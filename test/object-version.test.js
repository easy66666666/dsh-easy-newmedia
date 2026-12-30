import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {
  ensureProject, writeLayer, readLayer, readJson, shotDir, outputDir,
  planDir, SELECTED_FILE,
} from '../lib/core/store.js'
import {
  editObject, versionAction, listSnapshots, revertSnapshot,
  appendTake, listTakes, selectTake, appendVersion, listVersions, selectVersion,
  markStale, readStale,
} from '../lib/core/objects.js'
import { projectStatus } from '../lib/core/status.js'

async function tmpRoot() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-v15-'))
  const root = path.join(dir, 'workspace', 'dsh-easy-newmedia')
  await ensureProject(root, { title: '测试项目' })
  return root
}

test('决策稿当前生效版：每次生成/编辑留快照，可回退且不覆盖旧快照', async () => {
  const root = await tmpRoot()
  await writeLayer(root, 'L1.5', { director_plan: { scenes: [{ scene_no: 1 }] }, v: 1 })
  await writeLayer(root, 'L4', { shots: [{ shot_no: 1, shot_narration: '原台词' }, { shot_no: 2, shot_narration: '二' }], v: 1 })
  assert.equal((await readLayer(root, 'L4')).shots[0].shot_narration, '原台词')
  assert.equal((await readJson(path.join(planDir(root), 'director_plan.json'))).v, 1)
  assert.equal((await readJson(path.join(planDir(root), 'storyboard.json'))).v, 1)

  const before = await listSnapshots(root, 'L4')
  assert.equal(before.length, 0, '首写无前版本可快照')
  const out = await editObject(root, { layer: 'L4', object: 'shots', id: 1, patch: { shot_narration: '改后台词' } })
  assert.equal(out.mode, 'patch')
  assert.equal((await readLayer(root, 'L4')).shots[0].shot_narration, '改后台词')
  const snaps = await listSnapshots(root, 'L4')
  assert.equal(snaps.length, 1)
  assert.equal((await readJson(snaps[0].file)).shots[0].shot_narration, '原台词', '快照保存改前版本')

  await revertSnapshot(root, 'L4', snaps[0].name)
  assert.equal((await readLayer(root, 'L4')).shots[0].shot_narration, '原台词')
  assert.equal((await readStale(root)).L4 > 0, true, '回退标下游待复核')
  assert.equal((await listSnapshots(root, 'L4')).length, 1, '回退不删旧快照')
})

test('结构化字段编辑：按 id 精确改单条对象，不影响其他对象', async () => {
  const root = await tmpRoot()
  await writeLayer(root, 'L4', {
    shots: [
      { shot_no: 1, shot_narration: '一', camera_move: '推' },
      { shot_no: 2, shot_narration: '二', camera_move: '拉' },
    ],
  }, { history: false })
  await editObject(root, { layer: 'L4', object: 'shots', id: 2, patch: { shot_narration: '二改' } })
  const sb = await readLayer(root, 'L4')
  assert.equal(sb.shots[0].shot_narration, '一')
  assert.equal(sb.shots[1].shot_narration, '二改')
  assert.equal(sb.shots[1].camera_move, '拉')
  // 对象级字段（非数组）也可改
  await writeLayer(root, 'L1.5', { director_plan: { strategy_summary: '旧策略' } }, { history: false })
  await editObject(root, { layer: 'L1.5', object: 'director_plan', patch: { strategy_summary: '新策略' } })
  assert.equal((await readLayer(root, 'L1.5')).director_plan.strategy_summary, '新策略')
  await assert.rejects(() => editObject(root, { layer: 'L4', object: 'shots', id: 999, patch: { a: 1 } }), /找到/)
})

test('逐镜多 Take：局部重拍只新增 Take，绝不覆盖旧 Take，可选版', async () => {
  const root = await tmpRoot()
  const mp4 = path.join(shotDir(root, 1), 'src.mp4')
  await fs.mkdir(path.dirname(mp4), { recursive: true })
  await fs.writeFile(mp4, 'video-bytes')
  const m1 = await appendTake(root, 1, { prompt: 'p1' }, mp4)
  const m2 = await appendTake(root, 1, { prompt: 'p2' }, mp4)
  assert.equal(m1.take, 'take_001')
  assert.equal(m2.take, 'take_002')
  assert.equal(m1.mp4, path.join(shotDir(root, 1), 'take_001.mp4'))
  assert.equal(m2.mp4, path.join(shotDir(root, 1), 'take_002.mp4'))
  assert.equal(await fs.readFile(m1.mp4, 'utf8'), 'video-bytes')
  assert.equal(await fs.readFile(m2.mp4, 'utf8'), 'video-bytes')
  const takes = await listTakes(root, 1)
  assert.equal(takes.length, 2)
  assert.equal(takes.find((t) => t.selected).take, 'take_002')
  await selectTake(root, 1, 'take_001')
  assert.equal((await listTakes(root, 1)).find((t) => t.selected).take, 'take_001')
  assert.equal((await readJson(path.join(shotDir(root, 1), SELECTED_FILE))).take, 'take_001')
  await assert.rejects(() => selectTake(root, 1, 'take_999'), /未找到/)
})

test('成片多版本：每次合成新增 version_XXX，绝不覆盖，可选版交付', async () => {
  const root = await tmpRoot()
  const src = path.join(outputDir(root), 'clips', 'tmp.mp4')
  await fs.mkdir(path.dirname(src), { recursive: true })
  await fs.writeFile(src, 'final-1')
  const v1 = await appendVersion(root, { ok: true }, src)
  await fs.writeFile(src, 'final-2')
  const v2 = await appendVersion(root, { ok: true }, src)
  assert.equal(v1.version, 'version_001')
  assert.equal(v2.version, 'version_002')
  assert.equal(await fs.readFile(v1.path, 'utf8'), 'final-1')
  assert.equal(await fs.readFile(v2.path, 'utf8'), 'final-2')
  assert.equal((await listVersions(root)).find((v) => v.selected).version, 'version_002')
  await selectVersion(root, 'version_001')
  assert.equal((await listVersions(root)).find((v) => v.selected).version, 'version_001')
  await assert.rejects(() => selectVersion(root, 'version_999'), /未找到/)
})

test('versionAction 覆盖 history/revert/takes/select_take/versions/select_version', async () => {
  const root = await tmpRoot()
  await writeLayer(root, 'L4', { shots: [{ shot_no: 1, shot_narration: 'a' }] })
  await editObject(root, { layer: 'L4', object: 'shots', id: 1, patch: { shot_narration: 'b' } })
  const hist = await versionAction(root, { action: 'history', layer: 'L4' })
  assert.equal(hist.snapshots.length, 1)
  await versionAction(root, { action: 'revert', layer: 'L4', name: hist.snapshots[0].name })
  assert.equal((await readLayer(root, 'L4')).shots[0].shot_narration, 'a')
  await appendTake(root, 1, { prompt: 'p1' })
  await appendTake(root, 1, { prompt: 'p2' })
  assert.equal((await versionAction(root, { action: 'takes', shot_no: 1 })).takes.length, 2)
  await versionAction(root, { action: 'select_take', shot_no: 1, take: 'take_001' })
  assert.equal((await listTakes(root, 1)).find((t) => t.selected).take, 'take_001')
  await appendVersion(root, { ok: true })
  await appendVersion(root, { ok: true })
  assert.equal((await versionAction(root, { action: 'versions' })).versions.length, 2)
  await versionAction(root, { action: 'select_version', version: 'version_001' })
  assert.equal((await listVersions(root)).find((v) => v.selected).version, 'version_001')
  await assert.rejects(() => versionAction(root, { action: 'unknown' }), /未知 action/)
})

test('status v3 暴露对象级状态，不再返回 runs / baseRunId', async () => {
  const root = await tmpRoot()
  await writeLayer(root, 'L4', { shots: [{ shot_no: 1, duration_sec: 5 }, { shot_no: 2, duration_sec: 5 }] })
  await appendTake(root, 1)
  await appendTake(root, 1)
  await appendVersion(root, { ok: true })
  await markStale(root, 'L2')
  const st = await projectStatus(root, {})
  assert.equal(st.schema_version, 3)
  assert.equal(st.runs, undefined)
  assert.equal(st.baseRunId, undefined)
  assert.equal(st.counts.shots, 2)
  assert.equal(st.counts.takes, 2)
  assert.equal(st.counts.versions, 1)
  assert.equal(st.shot_takes.length, 2)
  assert.equal(st.shot_takes[0].takes.length, 2)
  assert.equal(st.versions.length, 1)
  assert.equal(st.layers.L4.category, 'decision')
  assert.equal(st.layers.L4.scope, 'plan')
  assert.equal(st.layers.L5.scope, 'shots')
  assert.equal(st.layers.L6.scope, 'output')
  assert.equal(st.layers.L2.stale, true)
})
