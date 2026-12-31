import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { isUsableSettingAsset, matchExistingSettings, fillImages } from '../lib/core/assets.js'
import { normalizeEntities } from '../lib/core/assets-normalize.js'
import { ensureProject, readLayer, writeLayer, writeLibrary, libSubDir } from '../lib/core/store.js'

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
