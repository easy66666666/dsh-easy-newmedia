import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {
  ensureProject, readProject, registerAsset, readLibrary, writeLayer, readLayer,
  setConfirmation, assertInsideRoot, libSubDir, planDir, planHistoryDir,
  shotsDir, outputDir,
} from '../lib/core/store.js'
import { listSnapshots } from '../lib/core/objects.js'

async function tmpRoot() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-store-'))
  return path.join(dir, 'workspace', 'dsh-easy-newmedia')
}

test('对象级底座目录初始化：library/ + plan/ + shots/ + output/，无 runs/ 层', async () => {
  const root = await tmpRoot()
  const p = await ensureProject(root, { title: '入院必看' })
  assert.equal(p.title, '入院必看')
  for (const sub of ['materials', 'source', 'story', 'original', 'text', 'overlay', 'setting', 'voice', 'history']) {
    assert.equal((await fs.stat(libSubDir(root, sub))).isDirectory(), true)
  }
  for (const dir of [planDir(root), planHistoryDir(root), shotsDir(root), outputDir(root)]) {
    assert.equal((await fs.stat(dir)).isDirectory(), true)
  }
  await assert.rejects(() => fs.stat(path.join(root, 'runs')))
})

test('资产登记去重与 usage 合并', async () => {
  const root = await tmpRoot()
  await ensureProject(root)
  const img = path.join(libSubDir(root, 'original'), 'a.png')
  await fs.writeFile(img, 'hello')
  const r1 = await registerAsset(root, { path: img, kind: 'original', usage: ['original'] })
  assert.ok(r1.asset_id)
  const r2 = await registerAsset(root, { path: img, usage: ['setting'], title: '设定图' })
  assert.equal(r2.asset_id, r1.asset_id)
  assert.deepEqual(r2.usage.sort(), ['original', 'setting'])
  const lib = await readLibrary(root)
  assert.equal(lib.assets.length, 1)
})

test('写层留历史快照 + 确认门 + 路径越界防护', async () => {
  const root = await tmpRoot()
  await ensureProject(root)
  await writeLayer(root, 'L1', { ok: true, v: 1 }, { base: 'story_script.json' })
  await writeLayer(root, 'L1', { ok: true, v: 2 }, { base: 'story_script.json' })
  assert.equal((await readLayer(root, 'L1', '', 'story_script.json')).v, 2)
  const hist = await listSnapshots(root, 'L1')
  assert.equal(hist.length, 1)
  await setConfirmation(root, 'L1')
  assert.ok((await readProject(root)).confirmations.L1)
  assert.throws(() => assertInsideRoot(root, '/tmp/outside.json'), /越界/)
})
