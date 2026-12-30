import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
import { ensureProject, libSubDir, readLayer, readLibrary, registerAsset, writeLayer } from '../lib/core/store.js'
import { parseSource } from '../lib/core/source.js'
import { uploadMaterials } from '../lib/core/upload.js'
import { fillImages } from '../lib/core/assets.js'
import { projectStatus } from '../lib/core/status.js'

async function tmpRoot() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-inc-'))
  return path.join(dir, 'workspace', 'dsh-easy-newmedia')
}

test('补充素材增量合并 units，不覆盖历史 unit 与文件记录', async () => {
  const root = await tmpRoot()
  await ensureProject(root)
  const first = path.join(libSubDir(root, 'materials'), 'first.txt')
  const second = path.join(libSubDir(root, 'materials'), 'second.txt')
  await fs.writeFile(first, '第一段正文。', 'utf8')
  await fs.writeFile(second, '第二段正文。', 'utf8')

  const r1 = await parseSource({}, root, [{ index: 0, file: first }], {})
  assert.equal(r1.ok, true)
  assert.equal(r1.units.length, 1)
  assert.equal(r1.units[0].unit_id, 'u0_p1')

  const r2 = await parseSource({}, root, [{ index: 0, file: second }], {})
  assert.equal(r2.ok, true)
  const units = (await readLayer(root, 'L0', '', 'units.json')) || []
  assert.equal(units.length, 2)
  assert.deepEqual(units.map((u) => u.unit_id), ['u0_p1', 'u1_p1'])
  const job = await readLayer(root, 'L0', '', 'parse_job.json')
  assert.equal(job.items.length, 2)
  assert.equal(job.unit_count, 2)
})

test('上传一张图片只登记 1 条 original 资产，不重复出现 materials 副本', async () => {
  const root = await tmpRoot()
  await ensureProject(root)
  const png = path.join(os.tmpdir(), `nm-pic-${Date.now()}.png`)
  await fs.writeFile(png, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'))
  const res = await uploadMaterials({}, root, {
    files: [{ name: '病房参考.png', base64: (await fs.readFile(png)).toString('base64') }],
  })
  assert.equal(res.ok, true)
  const lib = await readLibrary(root)
  const pics = lib.assets.filter((a) => /\.png$/i.test(a.path))
  assert.equal(pics.length, 1)
  assert.match(pics[0].path, /\/library\/original\//)
  await fs.unlink(png)
})

test('选图选项带缩略图与中文实体名，且所有选图表单统一 visual 选择器', async () => {
  const root = await tmpRoot()
  await ensureProject(root)
  const img = path.join(libSubDir(root, 'setting'), 'scene.png')
  await fs.writeFile(img, 'png')
  await writeLayer(root, 'L2', {
    entities: [{ entity_id: 'e1', type: 'scene', canonical_name: '医院大厅', setting_image_paths: [] }],
  }, { base: 'entities.json', history: false })
  await registerAsset(root, {
    path: img, kind: 'generated', usage: ['setting'], setting_group: 'scene_医院大厅', title: '医院大厅 场景主视角',
  })
  const st = await projectStatus(root, { owner: 'default' })
  assert.equal(st.options.settingImages[0].thumb, img)
  assert.match(st.options.settingImages[0].label, /医院大厅/)
  assert.doesNotMatch(st.options.settingImages[0].label, /scene_/)

  const dir = path.join(rootDir, 'lib', 'client-src')
  const ui = await fs.readFile(path.join(dir, '03-ui.js'), 'utf8')
  const forms = await fs.readFile(path.join(dir, '29-asset-forms.js'), 'utf8')
  const shotForms = await fs.readFile(path.join(dir, '03c-forms.js'), 'utf8')
  const source = await fs.readFile(path.join(dir, '10-block-source.js'), 'utf8')
  assert.match(ui, /function imagePicker\(/)
  assert.match(ui, /f\.visual \? imagePicker/)
  assert.equal((forms.match(/visual: true/g) || []).length, 6)
  assert.equal((shotForms.match(/visual: true/g) || []).length, 2)
  assert.match(source, /visual: true/)
  assert.match(await fs.readFile(path.join(dir, '50-block-storyboard.js'), 'utf8'), /hasOverlay \? Badge\(/)
})

test('设定图按实体类型命名，场景不叫「身份设定图」', async () => {
  const root = await tmpRoot()
  await ensureProject(root)
  await writeLayer(root, 'L2', {
    entities: [{ entity_id: 'e1', type: 'scene', canonical_name: '医院大厅', appearance_text: { facts: '高挑明亮公共空间，前台柜台，候诊座椅' }, setting_image_paths: [], outfits: [] }],
  }, { base: 'entities.json', history: false })
  const outPath = path.join(libSubDir(root, 'setting'), 'hall.png')
  await fs.writeFile(outPath, 'png')
  const adapter = { generateImage: async () => ({ path: outPath }) }
  const res = await fillImages({}, root, adapter, {})
  assert.equal(res.ok, true)
  const lib = await readLibrary(root)
  assert.equal(lib.assets[0].title, '医院大厅 场景主视角')
  assert.equal(res.review_checklist[0].label, '医院大厅 场景主视角')
})
