import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ensureProject, writeLayer, readLayer, writeLibrary, libSubDir } from '../lib/core/store.js'
import { fillImages, submitTool } from '../lib/core/assets.js'
import { validateObservableFacts, visualAnchorsRequired } from '../lib/core/visual-anchors.js'
import { reviewSettingImages, detectSettingReview } from '../lib/core/assets-review.js'
import { normalizeOutfit, REVIEW_STATUSES } from '../lib/core/assets-normalize.js'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const tmp = path.join(rootDir, 'test', '.tmp-gates-merge')
async function freshRoot(name) {
  await fs.rm(tmp, { recursive: true, force: true })
  const root = path.join(tmp, name)
  await ensureProject(root)
  return root
}

test('事实三层提交校验：拒收剧情/流程/数字，接受可观测物理外观', async () => {
  const bad = '成人患者，由医生通知明日入住成人外科五病房；电话88322236，需提前理发剪指甲'
  const reasons = validateObservableFacts(bad)
  assert.ok(reasons.length >= 2)
  assert.match(reasons.join('；'), /数字/)
  assert.match(reasons.join('；'), /剧情|流程/)
  assert.equal(visualAnchorsRequired(bad), '')
  const good = '淡蓝色护士服，燕尾帽，盘发，白色护士鞋'
  assert.deepEqual(validateObservableFacts(good), [])
  assert.match(visualAnchorsRequired(good), /淡蓝色护士服/)

  const tool = submitTool()
  const rejected = await tool.execute({ entities: [{ canonical_name: '护士', appearance_text: { facts: bad } }] })
  assert.equal(rejected.ok, false)
  assert.ok(rejected.rejected >= 1)
  for (const err of rejected.errors) assert.match(err, /entities\[0\]「护士」/)
  const accepted = await tool.execute({ entities: [{ canonical_name: '护士', appearance_text: { facts: good, constraints: '脸型不变', proposals: '待确认' } }] })
  assert.equal(accepted.ok, true)
})

test('补图输入硬门禁：facts 无可观测外观时直接拒绝，不调生图接口、禁止盲画', async () => {
  const root = await freshRoot('block')
  await writeLayer(root, 'L2', {
    entities: [{ entity_id: 'e1', type: 'scene', canonical_name: '医院大厅',
      appearance_text: { facts: '在病区门口进行身份核查、流行病学调查；电话88322236' },
      setting_image_paths: [], outfits: [] }],
  }, { base: 'entities.json', history: false })
  let calls = 0
  const adapter = { generateImage: async () => { calls += 1; throw new Error('不应被调用') } }
  const res = await fillImages({}, root, adapter, {})
  assert.equal(res.ok, false)
  assert.equal(res.filled, 0)
  assert.equal(calls, 0)
  assert.equal(res.blocked.length, 1)
  assert.match(res.blocked[0].reason, /easy_edit/)
  assert.match(res.review_hint, /禁止盲画/)
  await fs.rm(tmp, { recursive: true, force: true })
})

test('服装 views 正/侧/背三视图硬门禁：缺角度补齐、3/4 不进默认并回传 warning', () => {
  const warnings = []
  const o = normalizeOutfit({ label: '病号服', views: ['正面', '侧面'], anchors: ['浅蓝上衣', '深色长裤', '白鞋'] }, '患者', 0, new Set(), warnings)
  assert.deepEqual(o.views, ['正面', '侧面', '背面'])
  assert.ok(warnings.some((w) => w.field === 'views' && /三视图/.test(w.warning)))
})

test('看图验收闭环：通过/改词/重建写回 review_status 并驱动 setting_review 门禁', async () => {
  const root = await freshRoot('review')
  const settingDir = libSubDir(root, 'setting')
  const img = path.join(settingDir, 'nurse_board.png')
  await fs.writeFile(img, 'png')
  await writeLibrary(root, { assets: [{ asset_id: 'a1', path: img, kind: 'generated', usage: ['setting'], title: '护士 角色设定板' }] })
  await writeLayer(root, 'L2', {
    entities: [{ entity_id: 'role_nurse', type: 'role', canonical_name: '护士',
      appearance_text: { facts: '淡蓝色护士服，燕尾帽，盘发' },
      setting_image_paths: [img], outfits: [], review_status: '待验收' }],
  }, { base: 'entities.json', history: false })
  assert.equal(detectSettingReview([{ entity_id: 'role_nurse', type: 'role', canonical_name: '护士', setting_image_paths: [img] }], {}).ok, false)

  const changed = await reviewSettingImages(root, [{ path: img, verdict: '改词', note: '帽子画错' }])
  assert.equal(changed.entity_status.role_nurse, '待设计')
  assert.equal((await readLayer(root, 'L2', '', 'entities.json')).entities[0].review_status, '待设计')

  const bad = await reviewSettingImages(root, [{ path: '/tmp/outside.png', verdict: '通过' }]).catch((e) => e)
  assert.match(String(bad.message), /禁止验收外部图片/)

  const passed = await reviewSettingImages(root, [{ path: img, verdict: '通过', note: '四视图一致' }])
  assert.equal(passed.entity_status.role_nurse, '已采用')
  assert.equal(passed.adopted_count, 1)
  const reviews = await readLayer(root, 'L2', '', 'reviews.json')
  assert.equal(reviews[img].verdict, '通过')
  assert.equal(detectSettingReview([{ entity_id: 'role_nurse', type: 'role', canonical_name: '护士', setting_image_paths: [img] }], reviews).ok, true)

  const rebuild = await reviewSettingImages(root, [{ path: img, verdict: '重建' }])
  assert.equal(rebuild.entity_status.role_nurse, '待生成')
  assert.deepEqual([...REVIEW_STATUSES], ['待设计', '待生成', '待验收', '已采用'])
  await fs.rm(tmp, { recursive: true, force: true })
})

test('资产并轨：左侧 6 步、资产页 6 页签，底层 L0 层编号不变', async () => {
  const theme = await fs.readFile(path.join(rootDir, 'lib/client-src/01-theme.js'), 'utf8')
  assert.equal((theme.match(/num: '0\d'/g) || []).length, 6)
  assert.match(theme, /sub: \['实体', '声音', '原始图', '衍生图', '上传材料', '文本与图文单元'\]/)
  assert.match(theme, /easy_source_parse: 'L2'/)
  assert.doesNotMatch(theme, /label: '素材'/)
  const shell = await fs.readFile(path.join(rootDir, 'lib/client-src/04-shell.js'), 'utf8')
  assert.match(shell, /\['parse', 'L0', 'parse_job\.json'\]/)
  const review = await fs.readFile(path.join(rootDir, 'lib/core/assets-review.js'), 'utf8')
  assert.match(review, /detectSettingReview/)
})

test('资产页一级页签不被二级视图顶掉，页签 key 统一且可返回', async () => {
  const assets = await fs.readFile(path.join(rootDir, 'lib/client-src/30-block-assets.js'), 'utf8')
  const source = await fs.readFile(path.join(rootDir, 'lib/client-src/10-block-source.js'), 'utf8')
  const client = await fs.readFile(path.join(rootDir, 'lib/client.js'), 'utf8')
  // 只有一个 Segmented，就是资产页 6 个一级页签；解析视图以 embedded 传入，不整页 return
  assert.equal((assets.match(/Segmented\(\{/g) || []).length, 1)
  assert.doesNotMatch(assets, /return mapped \? BlockSource/)
  assert.doesNotMatch(assets, /ASSET_SOURCE_SUB/)
  assert.match(assets, /BlockSource\(Object\.assign\(\{\}, props, \{ embedded: true \}\)\)/)
  assert.match(assets, /⬆ 上传材料/)
  assert.match(assets, /sub === '原始图' \? Btn/)
  // 解析视图没有自己的 Segmented / setSub，sub 直接沿用一级页签名
  assert.doesNotMatch(source, /Segmented\(/)
  assert.doesNotMatch(source, /setSub/)
  assert.match(source, /sub === '上传材料'/)
  assert.match(source, /sub === '文本与图文单元'/)
  assert.doesNotMatch(client, /ASSET_SOURCE_SUB/)
})

test('图文单元列表占满可用高度且单元之间有清晰分隔', async () => {
  const theme = await fs.readFile(path.join(rootDir, 'lib/client-src/01-theme.js'), 'utf8')
  const source = await fs.readFile(path.join(rootDir, 'lib/client-src/10-block-source.js'), 'utf8')
  const assets = await fs.readFile(path.join(rootDir, 'lib/client-src/30-block-assets.js'), 'utf8')
  assert.match(theme, /\.nm-work\{display:flex;flex-direction:column/)
  assert.match(theme, /\.nm-asset-body\{display:flex;flex-direction:column;flex:1;min-height:0\}/)
  assert.match(theme, /\.nm-asset-content\{display:flex;flex-direction:column;flex:1;min-height:0;overflow:auto\}/)
  assert.match(theme, /\.nm-unit-list\{display:flex;flex-direction:column;flex:1;min-height:0;overflow:auto\}/)
  assert.match(theme, /\.nm-unit-item\{padding:12px 14px;border-bottom:1px solid var\(--nm-border\)\}/)
  assert.match(assets, /h\('div', \{ className: 'nm-asset-body' \}/)
  assert.match(assets, /h\('div', \{ className: 'nm-asset-content' \}/)
  assert.doesNotMatch(source, /className: 'nm-list'/)
  assert.match(source, /className: 'nm-unit-list'/)
  assert.match(source, /className: 'nm-unit-item'/)
  assert.match(source, /'单元 ' \+ \(i \+ 1\)/)
})

test('多角度衍生图纳入验收清单与门禁，未验收不得放行', async () => {
  const root = await freshRoot('derived-review')
  const pMain = `${root}/library/setting/jobs/main/output.png`
  const pBack = `${root}/library/setting/jobs/back/output.png`
  for (const p of [pMain, pBack]) {
    await fs.mkdir(path.dirname(p), { recursive: true })
    await fs.writeFile(p, 'png')
  }
  await writeLibrary(root, { assets: [
    { asset_id: 'a1', path: pMain, kind: 'generated', usage: ['setting'], title: '道具主图' },
    { asset_id: 'a2', path: pBack, kind: 'generated', usage: ['setting'], title: '道具背面图' },
  ] })
  const entity = {
    entity_id: 'p1', type: 'prop', canonical_name: '证件材料组合',
    appearance_text: { facts: '身份证医保卡银行卡整齐叠放' },
    setting_image_paths: [pMain], setting_derived: [{ label: '道具背面图', path: pBack, asset_id: 'a2' }], outfits: [],
  }
  await writeLayer(root, 'L2', { layer: 'L2', ok: true, entities: [entity] }, { base: 'entities.json' })
  assert.equal(detectSettingReview([entity], {}).ok, false, '主体图未验收应拦截')
  assert.equal(detectSettingReview([entity], { [pMain]: { verdict: '通过' } }).ok, false, '衍生图未验收也应拦截')
  const res = await reviewSettingImages(root, [
    { path: pMain, verdict: '通过' }, { path: pBack, verdict: '通过' },
  ])
  assert.equal(res.reviewed, 2, '衍生图可以直接按 path 验收，不再被判非本实体设定图')
  assert.equal(res.entity_status.p1, '已采用')
  const data = await readLayer(root, 'L2', '', 'entities.json')
  const reviews = await readLayer(root, 'L2', '', 'reviews.json')
  assert.equal(data.entities[0].review_status, '已采用')
  assert.equal(detectSettingReview(data.entities, reviews).ok, true)
})

test('上传材料 PDF 多页预览：弹窗接收 paths 数组且翻页不被重置', async () => {
  const shell = await fs.readFile(path.join(rootDir, 'lib/client-src/04-shell.js'), 'utf8')
  const ui = await fs.readFile(path.join(rootDir, 'lib/client-src/03-ui.js'), 'utf8')
  assert.match(shell, /Array\.isArray\(lb\) \? \{ paths: lb/)
  assert.match(ui, /Array\.isArray\(props\.paths\) \? props\.paths : \[props\.path\]/)
  assert.match(ui, /useEffect\(function \(\) \{ setIdx\(0\) \}, \[listKey\]\)/)
})
