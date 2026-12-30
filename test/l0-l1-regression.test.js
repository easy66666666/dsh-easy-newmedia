import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { ensureProject, libSubDir } from '../lib/core/store.js'
import { parseSource } from '../lib/core/source.js'
import { normalizeStoryScript, normalizeUnitsForStory } from '../lib/core/story.js'

async function tmpRoot() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-l0l1-'))
  return path.join(dir, 'workspace', 'dsh-easy-newmedia')
}

// bug 1 回归：registerAsset 直接返回 asset 对象，parseSource 真实路径不得崩，且 asset_id 落到 unit 上。
test('L0 parseSource 真实路径：registerAsset 返回契约与 asset_id 落地', async () => {
  const root = await tmpRoot()
  await ensureProject(root)
  const file = path.join(libSubDir(root, 'materials'), 'note.txt')
  await fs.writeFile(file, '第一段正文。\n\n第二段正文。', 'utf8')
  const res = await parseSource({}, root, [{ index: 0, file }], {})
  assert.equal(res.ok, true)
  assert.equal(res.unit_count, 2)
  for (const u of res.units) assert.match(u.asset_id, /^asset_/)
  const lib = await res.library
  assert.ok(lib.assets.length >= 1)
})

// bug 1 附带问题：代码异常不被吞成「文件有问题」，error 附带堆栈定位。
test('L0 parseSource 异常保留堆栈', async () => {
  const root = await tmpRoot()
  await ensureProject(root)
  const res = await parseSource({}, root, [{ index: 0, file: '/nonexistent/nope.txt' }], {})
  assert.equal(res.ok, false)
  assert.ok(res.items[0].stack)
  assert.match(res.error, /ENOENT|at /)
})

// bug 2 + 同源 bug：u.images[] 是对象数组 {path, ref, caption, asset_id} 时，路径仍须进白名单。
test('L1 normalizeStoryScript / normalizeUnitsForStory 兼容对象形态 u.images', () => {
  const p1 = '/abs/p001_i01.png'
  const p2 = '/abs/p002_i01.png'
  const units = [
    { unit_id: 'u0_p1', title: '第1页', text: '正文', images: [{ path: p1, ref: '[[IMG:p001_i01]]', caption: '二维码', asset_id: 'asset_a' }] },
    { unit_id: 'u0_p2', title: '第2页', text: '正文', images: [{ path: p2, ref: '[[IMG:p002_i01]]', caption: '红框', asset_id: 'asset_b' }] },
  ]
  // 同源 bug：展示给子 agent 的素材清单不得变成 "[object Object]"
  const norm = normalizeUnitsForStory(units)
  assert.deepEqual(norm[0].images, [p1])
  assert.deepEqual(norm[1].images, [p2])

  // 主 bug：source_images 不得被静默清空
  const script = normalizeStoryScript({
    title: 't', logline: 'l', narrative_arc: 'n',
    beats: [{
      beat_id: 'B1', unit_ids: ['u0_p1', 'u0_p2'], title: '第一拍',
      story_text: '完整故事口播', must_not_omit: ['关键点'],
      source_images: [p1, p2, '/abs/不在白名单.png'],
    }],
  }, units)
  assert.deepEqual(script.beats[0].source_images, [p1, p2])
})
