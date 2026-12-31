import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { isUsableSettingAsset, matchExistingSettings, fillImages } from '../lib/core/assets.js'
import { normalizeEntities } from '../lib/core/assets-normalize.js'
import { ensureProject, readLayer, writeLayer, writeLibrary, libSubDir } from '../lib/core/store.js'
import { assetBucket, buildOptions } from '../lib/core/status.js'
import { detectImageDescriptions } from '../lib/core/selfcheck.js'
import { SETTING_TITLE_BY_TYPE, settingBoardPrompt } from '../lib/core/assets-prompts.js'

const ENTITY = { type: 'role', canonical_name: '护士', entity_id: 'e3_role' }

async function tmpRoot() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-upgrade-'))
  await ensureProject(root)
  return root
}

test('旧规格与错类型设定图不作为当前身份/三视图引用，新规格引用保留', () => {
  const group = 'role_护士'
  const oldBoard = { path: '/s/old_board.png', title: '护士 角色设定板', setting_group: group, usage: ['setting'] }
  const oldTurn = { path: '/s/old_turn.png', title: '护士 · 护士服 四角度 turnaround', setting_group: group, usage: ['setting'] }
  const wrongScene = { path: '/s/scene.png', title: '病区走廊/护士站 场景主视角', setting_group: 'scene_病区走廊/护士站', usage: ['setting'] }
  const newIdentity = { path: '/s/new_id.png', title: '护士 人物身份主图', setting_group: group, usage: ['setting'] }
  const newTurn = { path: '/s/new_turn.png', title: '护士 · 护士服 正/侧/背三视图', setting_group: group, usage: ['setting'] }
  for (const a of [oldBoard, oldTurn, wrongScene]) assert.equal(isUsableSettingAsset(ENTITY, a, 'identity'), false)
  assert.equal(isUsableSettingAsset(ENTITY, newIdentity, 'identity'), true)
  assert.equal(isUsableSettingAsset(ENTITY, oldTurn, 'outfit'), false)
  assert.equal(isUsableSettingAsset(ENTITY, newTurn, 'outfit'), true)

  const entities = normalizeEntities([{
    ...ENTITY,
    setting_image_paths: [oldBoard.path, wrongScene.path, newIdentity.path],
    outfits: [{ label: '护士服', setting_image_path: oldTurn.path, views: ['正面', '侧面', '背面'] }],
  }], [oldBoard, oldTurn, wrongScene, newIdentity, newTurn])
  assert.deepEqual(entities[0].setting_image_paths, [newIdentity.path])
  assert.equal(entities[0].outfits[0].setting_image_path, '')
  const matched = matchExistingSettings(entities, [oldBoard, oldTurn, wrongScene, newIdentity, newTurn])
  assert.deepEqual(matched.map((m) => m.path), [newIdentity.path], '只盘点新规格身份主图，不贴回旧规格图')
})

test('旧项目升级后 missing_only 补图仍重出人物身份主图并回报 warning', async () => {
  const root = await tmpRoot()
  const dir = libSubDir(root, 'setting')
  await fs.mkdir(dir, { recursive: true })
  const oldBoard = path.join(dir, 'old_board.png')
  await fs.writeFile(oldBoard, 'png')
  await writeLibrary(root, { assets: [{
    asset_id: 'a_old', path: oldBoard, kind: 'generated', usage: ['setting'],
    setting_group: 'role_护士', title: '护士 角色设定板',
  }] })
  await writeLayer(root, 'L2', {
    layer: 'L2', ok: true,
    entities: [{
      ...ENTITY,
      appearance_text: { facts: '短发，白色护士服，燕尾帽', proposals: '' },
      setting_shots: ['身份主图', '护士服 正/侧/背三视图'],
      setting_image_paths: [oldBoard],
      outfits: [{ outfit_id: 'o1', label: '护士服', anchors: ['白色护士服', '燕尾帽', '白色软底鞋'], views: ['正面', '侧面', '背面'], setting_image_path: '' }],
    }],
  }, { base: 'entities.json', history: false })
  let n = 0
  const adapter = { generateImage: async ({ output_dir }) => {
    const p = path.join(output_dir, `new_${++n}.png`)
    await fs.writeFile(p, 'png')
    return { path: p }
  } }
  const res = await fillImages({}, root, adapter, { missing_only: true }, null)
  assert.equal(res.filled, 2, '应重出身份主图 + 服装三视图')
  assert.equal(res.review_checklist[0].label, '护士 人物身份主图')
  assert.match(res.review_checklist[1].label, /正\/侧\/背三视图/)
  assert.ok(res.warnings.some((w) => /旧规格或类型不符/.test(w.warning)))
  const saved = await readLayer(root, 'L2', '', 'entities.json')
  assert.notEqual(saved.entities[0].setting_image_paths[0], oldBoard)
  await fs.rm(root, { recursive: true, force: true })
})

test('PDF 页面渲染图不是原始图：不进下拉、不触发图描述门禁，嵌入图一图一 asset', () => {
  const page = { path: '/lib/original/i000_____/pages/p001.png', kind: 'original', usage: ['narrative'], tags: ['page', 'p1'], title: '整页图' }
  const embedded = { path: '/lib/original/i000_____/extracted/p001_i01.png', kind: 'original', usage: ['original', 'overlay'], title: '二维码' }
  const uploaded = { path: '/lib/original/i001_upload.png', kind: 'original', usage: ['original'], title: '用户上传图' }
  assert.equal(assetBucket(page), 'page')
  assert.equal(assetBucket(embedded), 'original')
  assert.equal(assetBucket(uploaded), 'original')
  const opts = buildOptions({ assets: [page, embedded, uploaded] })
  assert.deepEqual(opts.originalImages.map((o) => o.value), [embedded.path, uploaded.path])
  assert.deepEqual(opts.overlayImages.map((o) => o.value), [embedded.path])
  const gate = detectImageDescriptions([page, embedded, uploaded], [])
  assert.equal(gate.original_image_count, 2)
  assert.ok(!gate.missing_description.includes(page.path))
})

test('单件道具出单张主体主图，不做 2x2 四宫格拼接', () => {
  assert.equal(SETTING_TITLE_BY_TYPE.prop, '道具主图')
  const prop = { type: 'prop', canonical_name: '清洁油', appearance_text: { facts: '小型棕色塑料瓶，内装淡黄色液体' } }
  const prompt = settingBoardPrompt(prop, '小型棕色塑料瓶；淡黄色液体')
  assert.match(prompt, /ONE single product shot/)
  assert.match(prompt, /NOT a 2x2 four-view sheet/)
  assert.doesNotMatch(prompt, /2x2 multi-view panel of the exact same object/)
})

test('上传材料卡片可点击预览，UI 原图直用不误报待验收', async () => {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  const source = await fs.readFile(path.join(rootDir, 'lib/client-src/10-block-source.js'), 'utf8')
  assert.match(source, /it\.material_copy \|\| it\.file/)
  assert.match(source, /var pageRefs = \(it\.units \|\| \[\]\)/)
  assert.match(source, /onLightbox\(lightboxPaths\)/)
  const ui = await fs.readFile(path.join(rootDir, 'lib/client-src/03-ui.js'), 'utf8')
  assert.match(ui, /function Lightbox\(props\)/)
  assert.match(ui, /← 上一页/)
  assert.match(ui, /下一页 →/)
  const assets = await fs.readFile(path.join(rootDir, 'lib/client-src/30-block-assets.js'), 'utf8')
  assert.match(assets, /主体图（每个实体 1 张/)
  assert.match(assets, /衍生图 · 多角度/)
  assert.doesNotMatch(assets, /在衍生图中查看全部设定图/)
  assert.match(assets, /r\.ready \? '原图直用' : '待关联'/)
})
