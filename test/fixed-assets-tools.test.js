import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import { apply } from '../lib/index.js'
import { ensureProject, readLayer, writeLayer } from '../lib/core/store.js'
import { editObject } from '../lib/core/objects.js'
import { reviewSettingImages } from '../lib/core/assets-review.js'
import { normalizeEntities } from '../lib/core/assets-normalize.js'
import { isMultiItemProp, settingBoardPrompt, fillImages } from '../lib/core/assets.js'
import { derivedViewPrompt } from '../lib/core/assets-prompts.js'
import { writeLibrary } from '../lib/core/store.js'

async function tmpRoot(prefix = 'nm-fa-') {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix))
  return path.join(dir, 'workspace', 'dsh-easy-newmedia')
}

function registeredTools() {
  const root = new Context()
  const tools = []
  root.provide('tools', { register: (t) => tools.push(t) })
  root.provide('agents', {})
  root.provide('webServer', { register: () => () => {} })
  root.provide('skills', { register: () => () => {} })
  root.provide('logger', () => ({ info() {}, warn() {}, error() {} }))
  root.provide('attachments', { admitPromptContent: async () => [] })
  apply(root.extend({ label: 'test-fixed-assets' }))
  return tools
}

test('P0: easy_assets_review 的 items 是标准 array schema，且工具层兼容 JSON 字符串', async () => {
  const tool = registeredTools().find((t) => t.name === 'easy_assets_review')
  assert.ok(tool)
  const items = tool.parameters.properties.items
  assert.equal(items.type, 'array', '宿主对 type:json 按 annotation-only 传字符串，必须用标准 array')
  assert.equal(items.items.type, 'object')
  assert.equal(items.items.properties.index.type, 'integer')
  assert.equal(items.items.properties.entity_id.type, 'string')

  const root = await tmpRoot()
  await ensureProject(root)
  const img = '/tmp/setting.png'
  await writeLayer(root, 'L2', {
    layer: 'L2', ok: true,
    entities: [{ entity_id: 'e1_role', type: 'role', canonical_name: '患者', setting_image_paths: [img], review_status: '待验收' }],
  }, { base: 'entities.json' })
  const res = await reviewSettingImages(root, JSON.stringify([{ path: img, verdict: '通过', note: '无文字' }]))
  assert.equal(res.reviewed, 1)
  assert.equal(res.entity_status.e1_role, '已采用')
  const reviews = await readLayer(root, 'L2', '', 'reviews.json')
  assert.equal(reviews[img].verdict, '通过')
  const entities = await readLayer(root, 'L2', '', 'entities.json')
  assert.equal(entities.entities[0].review_status, '已采用')
})

test('P0: 验收可按清单序号 / 实体图序号 / job 短码定位，抄错长路径自动纠偏，外部图片仍拒绝', async () => {
  const root = await tmpRoot('nm-fa-review-')
  await ensureProject(root)
  const base = '/lib/setting/jobs/'
  const p1 = `${base}20261231-090824-c9ug/output.png`
  const p2 = `${base}20261231-090937-mqrs/output.png`
  await writeLayer(root, 'L2', {
    layer: 'L2', ok: true,
    entities: [
      { entity_id: 'e1_scene', type: 'scene', canonical_name: '病房', setting_image_paths: [p1], review_status: '待验收' },
      { entity_id: 'e5_prop', type: 'prop', canonical_name: '医疗证件', setting_image_paths: [p2], review_status: '待验收' },
    ],
  }, { base: 'entities.json' })
  const res = await reviewSettingImages(root, JSON.stringify([
    { index: 1, verdict: '通过', note: '场景通过' },
    { entity_id: 'e5_prop', image_index: 0, verdict: '重建', note: '卡片画错' },
  ]))
  assert.equal(res.reviewed, 2)
  assert.equal((await readLayer(root, 'L2', '', 'reviews.json'))[p1].verdict, '通过')
  assert.equal((await readLayer(root, 'L2', '', 'reviews.json'))[p2].verdict, '重建')

  // entity_id + index（1 起）组合定位也应命中该实体对应图，而非误报外部图片
  const byEntityIndex = await reviewSettingImages(root, [
    { entity_id: 'e5_prop', index: 1, verdict: '通过', note: '按实体序号通过' },
  ])
  assert.equal(byEntityIndex.reviewed, 1)
  assert.equal((await readLayer(root, 'L2', '', 'reviews.json'))[p2].verdict, '通过')

  // 模拟模型抄错长路径但保留 job 短码：自动纠正并回报，不再让模型反复重建
  const corrected = await reviewSettingImages(root, [
    { path: '/tmp/projects/proj_20261231-090937-mqrs/output.png', verdict: '通过', note: '重画通过' },
  ])
  assert.equal(corrected.reviewed, 1)
  assert.ok(corrected.warnings.some((w) => /路径抄写有误已自动纠正/.test(w.warning)))
  await assert.rejects(
    () => reviewSettingImages(root, [{ path: '/tmp/outside.png', verdict: '通过' }]),
    /禁止验收外部图片/,
  )
})

test('P1: easy_edit content 模式按 object 解析 reviews.json，未知 object 明确报错', async () => {
  const root = await tmpRoot()
  await ensureProject(root)
  await writeLayer(root, 'L2', {
    layer: 'L2', ok: true, entities: [{ entity_id: 'e1_role', type: 'role', canonical_name: '患者' }],
  }, { base: 'entities.json' })
  const out = await editObject(root, { layer: 'L2', object: 'reviews', content: JSON.stringify({ '/tmp/a.png': { verdict: '通过' } }) })
  assert.equal(out.base, 'reviews.json')
  assert.equal((await readLayer(root, 'L2', '', 'reviews.json'))['/tmp/a.png'].verdict, '通过')
  assert.equal((await readLayer(root, 'L2', '', 'entities.json')).entities.length, 1, '禁止覆盖 entities.json')
  await assert.rejects(
    () => editObject(root, { layer: 'L2', object: 'unknown', content: '{}' }),
    /必须传 base|不对应 L2 的层内文件/,
  )
})

test('P1: ui 实体留空 overlay_refs 时按名称自动关联浮层原图', () => {
  const warnings = []
  const assets = [
    { asset_id: 'a1', path: '/lib/original/p001_i01.png', title: '成人宣教视频二维码', usage: ['overlay'] },
    { asset_id: 'a2', path: '/lib/original/p005_i01.png', title: '掌上阜外APP首页', usage: ['overlay'] },
    { asset_id: 'a3', path: '/lib/original/p003_i01.png', title: '普通整页图', usage: ['original'] },
  ]
  const entities = normalizeEntities([
    { entity_id: 'e12_ui', type: 'ui', canonical_name: '掌上阜外APP首页', overlay_refs: [] },
    { entity_id: 'e14_ui', type: 'ui', canonical_name: '入院宣教二维码', overlay_refs: [] },
  ], assets, warnings)
  assert.equal(entities[0].overlay_refs[0], '/lib/original/p005_i01.png')
  assert.equal(entities[1].overlay_refs[0], '/lib/original/p001_i01.png')
  assert.ok(warnings.some((w) => /自动关联/.test(w.warning)))
})

test('P0: 重建道具时排除旧错图参考，并替换实体当前设定图引用，避免模式固化', async () => {
  const root = await tmpRoot('nm-fa-rebuild-')
  await ensureProject(root)
  const oldBad = `${root}/library/setting/jobs/old_bad/output.png`
  await fs.mkdir(path.dirname(oldBad), { recursive: true })
  await fs.writeFile(oldBad, 'png')
  await writeLibrary(root, {
    assets: [{ asset_id: 'a_bad', path: oldBad, kind: 'generated', usage: ['setting'],
      title: '医疗证件 道具板', setting_group: 'prop_医疗证件' }],
  })
  await writeLayer(root, 'L2', {
    layer: 'L2', ok: true,
    entities: [{ entity_id: 'e5_prop', type: 'prop', canonical_name: '医疗证件',
      appearance_text: { facts: '蓝色塑料卡片和绿色塑料卡片，平铺摆放' },
      setting_image_paths: [oldBad], outfits: [], review_status: '待生成' }],
  }, { base: 'entities.json' })
  await writeLayer(root, 'L2', { [oldBad]: { path: oldBad, verdict: '重建', note: '画成银行卡网格' } },
    { base: 'reviews.json', history: false })

  const seenRefs = []
  const adapter = {
    generateImage: async ({ ref_images: refs }) => {
      seenRefs.push(refs)
      const p = `${root}/library/setting/jobs/rebuilt_${seenRefs.length}/output.png`
      await fs.mkdir(path.dirname(p), { recursive: true })
      await fs.writeFile(p, 'png')
      return { path: p }
    },
  }
  const res = await fillImages({}, root, adapter, { entity_ids: ['e5_prop'], missing_only: false })
  assert.equal(res.filled, 2, '主体图 + 道具背面衍生图各自独立单张')
  assert.deepEqual(seenRefs[0], [], '旧错图不得作为重建参考图')
  const entities = await readLayer(root, 'L2', '', 'entities.json')
  assert.deepEqual(entities.entities[0].setting_image_paths, [res.review_checklist[0].path],
    '重建应替换旧图引用，不能无限累积旧「重建」结论')
  assert.equal(entities.entities[0].setting_derived.length, 1)
  assert.match(entities.entities[0].setting_derived[0].label, /道具背面图/)
  assert.deepEqual(seenRefs[1], [res.review_checklist[0].path], '背面衍生图以新主体图为唯一锚点')
})

test('P2: 多件物品组合道具走平铺陈列板，单件道具走单张主体主图不做四宫格拼接', () => {
  const multi = { type: 'prop', canonical_name: '证件材料', appearance_text: { facts: '身份证卡片、医保卡、口罩、电子体温计' } }
  assert.equal(isMultiItemProp(multi, '卡片、口罩、体温计'), true)
  const p1 = settingBoardPrompt(multi, '浅蓝色卡片、蓝色口罩、白色体温计')
  assert.match(p1, /Flat-lay prop catalog board/)
  assert.match(p1, /PRIMARY subject/)
  assert.match(p1, /Never replace the container and small contents with standalone garments/)
  assert.match(p1, /No title, caption, numbers, item indices/)
  assert.match(p1, /No 2x2 four-angle multi-view/)
  assert.doesNotMatch(p1, /NOT a 2x2 four-view sheet/)

  const single = { type: 'prop', canonical_name: '造影光盘', appearance_text: { facts: '圆形银色光盘，白色纸质封套' } }
  assert.equal(isMultiItemProp(single, '圆形银色盘面'), false)
  const p2 = settingBoardPrompt(single, '圆形银色盘面')
  assert.match(p2, /ONE single product shot/)
  assert.match(p2, /NOT a 2x2 four-view sheet/)

  const container = { type: 'prop', canonical_name: '日常用物包', appearance_text: { facts: '浅灰色布质手提袋，内含餐具、水杯、洗漱用品、衣物' } }
  const p3 = settingBoardPrompt(container, '浅灰色布质手提袋；餐具；水杯；洗漱用品；衣物')
  assert.match(p3, /Single hero prop reference/)
  assert.match(p3, /ONE single container\/carrier only/)
  assert.match(p3, /NEVER depict shirts, trousers, dresses, folded-clothing racks, apparel or garments/)
  assert.doesNotMatch(p3, /Flat-lay prop catalog board/)

  const oil = { type: 'prop', canonical_name: '清洁油', appearance_text: { facts: '小型棕色或透明塑料瓶，瓶身有通用标签，内装淡黄色液体' } }
  assert.equal(isMultiItemProp(oil, '小型棕色或透明塑料瓶；瓶身有通用标签；内装淡黄色液体'), false,
    '单件物体的属性句不得被误判成多件组合')
  const p4 = settingBoardPrompt(oil, '小型棕色或透明塑料瓶；瓶身有通用标签；内装淡黄色液体')
  assert.match(p4, /ONE single product shot/)
  assert.match(p4, /NOT a 2x2 four-view sheet/)
})

test('叠放型道具走紧凑产品主图，不进网格平铺目录板、不臆造文件夹', () => {
  const stacked = { type: 'prop', canonical_name: '证件材料组合', appearance_text: { facts: '身份证医保卡银行卡整齐叠放' } }
  assert.equal(isMultiItemProp(stacked, '身份证医保卡银行卡整齐叠放'), false, '叠放型不是散开平铺组合')
  const p = settingBoardPrompt(stacked, '身份证医保卡银行卡整齐叠放')
  assert.match(p, /ONE tight compact group/)
  assert.match(p, /Do NOT invent a folder, bag, box/)
  assert.doesNotMatch(p, /Flat-lay prop catalog board/)
  assert.doesNotMatch(p, /grid flat lay/)
  const d = derivedViewPrompt(stacked, '身份证医保卡银行卡整齐叠放', '道具背面图')
  assert.match(d, /reverse-side compact group/)
  assert.match(d, /one tight stack, never a spread-out grid/)
})
