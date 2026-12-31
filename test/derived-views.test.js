import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fillImages, matchExistingSettings } from '../lib/core/assets.js'
import { backfillSettingShots, normalizeEntities } from '../lib/core/assets-normalize.js'
import { derivedViewPrompt, isUsableSettingAsset, SETTING_DERIVED_SHOTS } from '../lib/core/assets-prompts.js'
import { ensureProject, readLayer, readLibrary, writeLayer, writeLibrary } from '../lib/core/store.js'

async function tmpRoot() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-derived-'))
  await ensureProject(root)
  return root
}

test('场景与道具流程强制多角度衍生图，清单与生成路径一一对应', () => {
  const entities = [
    { entity_id: 's1', type: 'scene', canonical_name: '病房内部', setting_shots: [] },
    { entity_id: 'p1', type: 'prop', canonical_name: '造影光盘', setting_shots: [] },
  ]
  assert.deepEqual(backfillSettingShots(entities)[0].setting_shots,
    ['场景主视角', '场景反打视角', '场景俯视视角'])
  assert.deepEqual(entities[1].setting_shots, ['道具主图', '道具背面图'])
  assert.deepEqual(SETTING_DERIVED_SHOTS.scene, ['场景反打视角', '场景俯视视角'])
  assert.deepEqual(SETTING_DERIVED_SHOTS.prop, ['道具背面图'])
})

test('角度衍生图提示词以主体图为唯一锚点，单张独立不拼板', () => {
  const scene = { type: 'scene', canonical_name: '病房内部' }
  const back = derivedViewPrompt(scene, '白色墙面、病床、窗户', '场景反打视角')
  const top = derivedViewPrompt(scene, '白色墙面、病床、窗户', '场景俯视视角')
  assert.match(back, /reverse opposite-angle/)
  assert.match(back, /IDENTITY LOCK: <Picture 1> is the authoritative main scene view/)
  assert.match(top, /overhead high-angle/)
  assert.match(top, /only the camera angle changes/)
  assert.match(back, /ONE single independent image/)
  assert.doesNotMatch(back, /2x2 multi-view panel/)

  const prop = { type: 'prop', canonical_name: '造影光盘', appearance_text: { facts: '圆形银色光盘、白色纸质封套' } }
  const rear = derivedViewPrompt(prop, '圆形银色光盘、白色纸质封套', '道具背面图')
  assert.match(rear, /back reference/)
  assert.match(rear, /IDENTITY LOCK: <Picture 1> is the authoritative front hero shot/)
  assert.match(rear, /same visible contents/)
  assert.match(rear, /No 2x2 four-angle panel/)
})

test('衍生图不能被当成主体图复用，合法 setting_derived 归一化保留', () => {
  const scene = { entity_id: 's1', type: 'scene', canonical_name: '病房内部' }
  const main = { path: '/s/main.png', title: '病房内部 场景主视角', setting_group: 'scene_病房内部', usage: ['setting'] }
  const back = { path: '/s/back.png', title: '病房内部 场景反打视角', setting_group: 'scene_病房内部', usage: ['setting'] }
  assert.equal(isUsableSettingAsset(scene, main, 'identity'), true)
  assert.equal(isUsableSettingAsset(scene, back, 'identity'), false)
  assert.equal(isUsableSettingAsset(scene, back, 'derived'), true)
  const out = normalizeEntities([{
    ...scene,
    setting_image_paths: ['/s/main.png'],
    setting_derived: [{ label: '场景反打视角', path: '/s/back.png' }, { label: '乱挂', path: '/s/main.png' }],
  }], [main, back])
  assert.deepEqual(out[0].setting_image_paths, ['/s/main.png'])
  assert.deepEqual(out[0].setting_derived, [{ label: '场景反打视角', path: '/s/back.png', asset_id: '' }])
})

test('补图流程为主体图与多角度各自出独立单张，并回写 setting_derived', async () => {
  const root = await tmpRoot()
  let n = 0
  const seen = []
  const adapter = {
    generateImage: async ({ ref_images: refs, prompt }) => {
      seen.push({ refs, prompt })
      const p = `${root}/library/setting/jobs/gen_${++n}/output.png`
      await fs.mkdir(path.dirname(p), { recursive: true })
      await fs.writeFile(p, 'png')
      return { path: p }
    },
  }
  await writeLayer(root, 'L2', {
    layer: 'L2', ok: true,
    entities: [
      { entity_id: 's1', type: 'scene', canonical_name: '病房内部',
        appearance_text: { facts: '白色墙面、两张病床、窗户、顶灯' },
        setting_shots: ['场景主视角', '场景反打视角', '场景俯视视角'], setting_image_paths: [], setting_derived: [], outfits: [] },
      { entity_id: 'p1', type: 'prop', canonical_name: '造影光盘',
        appearance_text: { facts: '圆形银色光盘、白色纸质封套' },
        setting_shots: ['道具主图', '道具背面图'], setting_image_paths: [], setting_derived: [], outfits: [] },
    ],
  }, { base: 'entities.json' })
  await writeLibrary(root, { assets: [] })
  const res = await fillImages({}, root, adapter, {})
  assert.equal(res.ok, true)
  assert.equal(res.filled, 5, '场景 1+2、道具 1+1 共 5 张独立图')
  const kinds = res.review_checklist.map((d) => d.kind)
  assert.deepEqual(kinds, ['identity', 'derived', 'derived', 'identity', 'derived'])
  assert.deepEqual(seen[1].refs, [res.review_checklist[0].path], '场景反打只以主体主视角为锚点')
  assert.deepEqual(seen[2].refs, [res.review_checklist[0].path], '场景俯视只以主体主视角为锚点')
  assert.deepEqual(seen[4].refs, [res.review_checklist[3].path], '道具背面只以正面主体主图为锚点')
  const entities = (await readLayer(root, 'L2', '', 'entities.json')).entities
  assert.equal(entities[0].setting_image_paths.length, 1)
  assert.deepEqual(entities[0].setting_derived.map((d) => d.label), ['场景反打视角', '场景俯视视角'])
  assert.equal(entities[1].setting_image_paths.length, 1)
  assert.deepEqual(entities[1].setting_derived.map((d) => d.label), ['道具背面图'])
})

test('每个实体恒 1 张主体图：旧项目升级残留多张时收敛，历史图仍留在 library', async () => {
  const root = await tmpRoot()
  const p1 = `${root}/library/setting/jobs/old1/output.png`
  const p2 = `${root}/library/setting/jobs/old2/output.png`
  const assets = [
    { asset_id: 'a1', path: p1, kind: 'generated', usage: ['setting'], title: '病房内部 场景主视角', setting_group: 'scene_病房内部' },
    { asset_id: 'a2', path: p2, kind: 'generated', usage: ['setting'], title: '病房内部 场景主视角', setting_group: 'scene_病房内部' },
  ]
  await writeLibrary(root, { assets })
  const norm = normalizeEntities([{
    entity_id: 's1', type: 'scene', canonical_name: '病房内部', setting_image_paths: [p1, p2],
  }], assets)
  assert.deepEqual(norm[0].setting_image_paths, [p1])
  const target = { entity_id: 's1', type: 'scene', canonical_name: '病房内部', setting_image_paths: [] }
  const matched = matchExistingSettings([target], assets)
  assert.ok(matched.length >= 1)
  assert.equal(target.setting_image_paths.length, 1, '盘点命中多张也只挂 1 张主体图')

  await writeLayer(root, 'L2', {
    layer: 'L2', ok: true,
    entities: [{ entity_id: 's1', type: 'scene', canonical_name: '病房内部',
      appearance_text: { facts: '白色墙面、两张病床、窗户、顶灯' },
      setting_shots: ['场景主视角', '场景反打视角', '场景俯视视角'],
      setting_image_paths: [p1, p2], setting_derived: [], outfits: [] }],
  }, { base: 'entities.json' })
  let n = 0
  const adapter = {
    generateImage: async () => {
      const p = `${root}/library/setting/jobs/new_${++n}/output.png`
      await fs.mkdir(path.dirname(p), { recursive: true })
      await fs.writeFile(p, `png-${n}`)
      return { path: p }
    },
  }
  const res = await fillImages({}, root, adapter, {})
  assert.equal(res.filled, 2, '主体图已就位，只补两张角度衍生图')
  const entities = (await readLayer(root, 'L2', '', 'entities.json')).entities
  assert.deepEqual(entities[0].setting_image_paths, [p1])
  assert.equal((await readLibrary(root)).assets.length, assets.length + 2, '旧主体图仍留在 library 可追溯')
})
