import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { reconcileUnitTitles, mergeUnitTitleWithImage } from '../lib/core/unit-titles.js'
import { extractUnitPoints, pointCovered } from '../lib/core/story-points.js'
import { detectStoryCoverage } from '../lib/core/selfcheck.js'
import { buildStoryScriptInstruction } from '../lib/core/story.js'
import { ensureProject, writeLayer, readLayer } from '../lib/core/store.js'

async function tmpRoot() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-points-'))
  await ensureProject(root, { title: '要点覆盖测试' })
  return root
}

const IMG = '/proj/library/overlay/p003_i01.png'
const ASSETS = [{
  path: IMG, kind: 'original', usage: ['overlay'],
  title: 'APP无偿献血登记入口',
  description: '掌上阜外APP无偿献血登记入口截图，供家属按图完成登记',
}]

const UNITS = [{
  unit_id: 'u0_p3',
  title: '温馨提示',
  text: '温馨提示：请提前查看掌上阜外APP [[IMG:p003_i01]]',
  images: [IMG],
}]

test('L0 泛化标题与绑定图内容标题合并，占位标题回填，具体人工标题保留', async () => {
  const root = await tmpRoot()
  const units = [
    { ...UNITS[0] },
    { unit_id: 'u0_p9', title: '第9页 · 浮层原图', text: '[[IMG:p003_i01]]', images: [IMG] },
    { unit_id: 'u0_p1', title: '入院流程', text: '（1）身份证', images: [IMG] },
  ]
  const res = await reconcileUnitTitles(root, units, ASSETS)
  assert.equal(res.updated, 2)
  assert.equal(res.merged, 1)
  const saved = await readLayer(root, 'L0', '', 'units.json')
  assert.equal(saved[0].title, '温馨提示 · APP无偿献血登记入口')
  assert.equal(saved[1].title, 'APP无偿献血登记入口')
  assert.equal(saved[2].title, '入院流程', '人工具体标题不被绑定图覆盖')
  assert.equal(mergeUnitTitleWithImage('入院流程', '入院流程二维码'), '入院流程', '同主题不重复追加')
  await fs.rm(root, { recursive: true, force: true })
})

test('要点覆盖自检：unit_id 全挂上但绑定图主题没落点仍然亮红灯', () => {
  const points = extractUnitPoints(UNITS[0], ASSETS)
  assert.ok(points.some((p) => p.source === 'image' && p.point.includes('无偿献血登记')))
  const unrelatedBeat = {
    beat_id: 'B3', unit_ids: ['u0_p3'], title: '入院禁区与陪护条件',
    story_text: '入院禁区严禁携带易燃易爆物品，陪护需符合条件。',
    must_not_omit: ['严禁携带'], source_images: [IMG],
  }
  const bad = detectStoryCoverage({ beats: [unrelatedBeat] }, UNITS, ASSETS)
  assert.equal(bad.missing_unit_ids.length, 0, 'unit_id 已覆盖')
  assert.ok(bad.has_gap, '但要点未覆盖必须亮红灯')
  assert.ok(bad.unrepresented_points.some((p) => p.point.includes('无偿献血登记')))
  assert.equal(bad.point_coverage.represented, 0)

  const goodBeat = {
    ...unrelatedBeat,
    title: '入院禁区与无偿献血登记入口',
    story_text: '入院禁区严禁携带易燃易爆物品；因血源紧张，家属可通过掌上阜外APP无偿献血登记入口提前登记。',
    must_not_omit: ['严禁携带', 'APP无偿献血登记入口'],
  }
  const good = detectStoryCoverage({ beats: [goodBeat] }, UNITS, ASSETS)
  assert.equal(good.has_gap, false)
  assert.equal(good.unrepresented_points.length, 0)
  assert.equal(pointCovered('APP无偿献血登记入口', goodBeat.story_text), true)
})

test('故事脚本指令把要点与图标题交给模型，并要求图文混合页按主题拆拍', () => {
  const instruction = buildStoryScriptInstruction(UNITS, { assets: ASSETS })
  assert.match(instruction, /3b\. \*\*图文混合单元按主题拆拍\*\*/)
  assert.match(instruction, /可核对语义要点/)
  assert.match(instruction, /APP无偿献血登记入口/)
  assert.match(instruction, /"points":/)
  const repair = buildStoryScriptInstruction(UNITS, {
    assets: ASSETS, repair: { unrepresented_points: [{ unit_id: 'u0_p3', point: 'APP无偿献血登记入口' }] },
  })
  assert.match(repair, /unrepresented_points 逐条/)
})
