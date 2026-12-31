import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'
import {
  cleanContextText, extractImageContext, buildDescribeTargets,
  describeImageAssets, describeProjectImages, ensureImageDescriptions,
} from '../lib/core/image-describe.js'
import { ensureProject, registerAsset, readLibrary, writeLibrary } from '../lib/core/store.js'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
async function tmpRoot() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-visual-'))
  const root = path.join(dir, 'workspace', 'dsh-easy-newmedia')
  await ensureProject(root)
  return root
}

test('上下文清洗去重页眉与连续重复短语并去 [[IMG:]] 标记', () => {
  const raw = '2026/12/25 入院必看 请带身份证\n[[IMG:p001_i01]]\n2026/12/25 入院必看 请带医保卡。如何快速办理入院 如何快速办理入院 如何快速办理入院'
  const out = cleanContextText(raw)
  assert.ok(!out.includes('[[IMG:'))
  assert.match(out, /请带身份证/)
  assert.match(out, /请带医保卡/)
  assert.equal((out.match(/2026\/12\/25/g) || []).length, 1)
  assert.equal((out.match(/如何快速办理入院/g) || []).length, 1)
})

test('extractImageContext 取 [[IMG:]] 前后文字而非整页正文', () => {
  const farBefore = 'unrelated_far_marker。' + Array.from({ length: 20 }, (_, i) => `第${i}段与图片无关的前文说明`).join('。')
  const farAfter = Array.from({ length: 20 }, (_, i) => `第${i}段与图片无关的后文说明`).join('。') + '。unrelated_far_marker'
  const unit = { text: farBefore + '\n第一步准备材料。名称与证件要求如下。[[IMG:p002_i01]] 请到住院登记窗口办理。\n' + farAfter }
  const ctx = extractImageContext(unit, '[[IMG:p002_i01]]')
  assert.match(ctx, /住院登记窗口/)
  assert.ok(!ctx.includes('[[IMG:'))
  assert.ok(!ctx.includes('unrelated_far_marker'))
})

test('buildDescribeTargets 关联图片路径与图文上下文', () => {
  const units = [{
    unit_id: 'u0_p1', image_ref: '/p/page1.png',
    text: '请扫描下方二维码观看视频 [[IMG:p001_i01]] 如何快速办理入院。',
    images: [{ path: '/p/p001_i01.png', ref: '[[IMG:p001_i01]]' }],
  }]
  const targets = buildDescribeTargets(units)
  assert.equal(targets.length, 1, 'PDF 整页渲染图不是素材图，不进图注目标')
  assert.equal(targets[0].path, '/p/p001_i01.png')
  const qr = targets[0]
  assert.equal(qr.unit_id, 'u0_p1')
  assert.match(qr.context, /二维码观看视频/)
})

test('describeImageAssets 看图 + 看上下文写回 description，并同步同 sha 浮层副本', async () => {
  const root = await tmpRoot()
  const img = path.join(root, 'library', 'original', 'qr.png')
  const overlay = path.join(root, 'library', 'overlay', 'qr.png')
  await fs.mkdir(path.dirname(img), { recursive: true })
  await fs.mkdir(path.dirname(overlay), { recursive: true })
  await fs.writeFile(img, 'fake-png')
  await fs.writeFile(overlay, 'fake-png')
  const a1 = await registerAsset(root, { path: img, kind: 'original', usage: [] })
  const a2 = await registerAsset(root, { path: overlay, kind: 'original', usage: ['overlay'] })

  let seenInstruction = ''
  const ctx = {
    get: (name) => name === 'attachments' ? {
      admitPromptContent: async () => [{ type: 'image', attachment: { id: 'att-1' } }],
    } : null,
    agents: {
      create: async ({ setup }) => {
        const tools = []
        let done
        const idle = new Promise((r) => { done = r })
        setup({ effect: (fn) => fn(), tools: { register: (t) => tools.push(t), guard: () => {} }, on: () => {} })
        return {
          agent: {
            followup(msg) {
              seenInstruction = msg.content[0].text
              setTimeout(async () => {
                await tools[0].execute({ title: '视频观看二维码', description: '页面顶部二维码，供患者扫码观看入院流程视频', kind: '二维码' })
                done()
              }, 0)
            },
            whenIdle: () => idle,
          },
          dispose: async () => {},
        }
      },
    },
  }
  const out = await describeImageAssets(ctx, root, [{ path: img, context: '请您扫描下方二维码观看视频', unit_id: 'u0_p1' }])
  assert.equal(out.described, 1)
  assert.match(seenInstruction, /请您扫描下方二维码观看视频/)
  const lib = await readLibrary(root)
  const got1 = lib.assets.find((a) => a.asset_id === a1.asset_id)
  const got2 = lib.assets.find((a) => a.asset_id === a2.asset_id)
  assert.match(got1.description, /入院流程视频/)
  assert.equal(got1.title, '视频观看二维码')
  assert.equal(got1.context_text, '请您扫描下方二维码观看视频')
  assert.equal(got2.description, got1.description, '同 sha 浮层副本应共享描述')
})

test('前端缩略图点击放大、可视化表单、无主界面 JSON 直出', async () => {
  const client = await fs.readFile(path.join(rootDir, 'lib', 'client.js'), 'utf8')
  assert.match(client, /var open = props\.onClick \|\| props\.onLightbox/)
  assert.match(client, /function FormModal\(props\)/)
  assert.match(client, /字段修改请用各页内的中文表单/)
  assert.doesNotMatch(client, /对象集合/)
  assert.ok(!/h\('pre', \{ className: 'nm-pre' \}, JSON\.stringify/.test(client), '主界面不应直出 JSON')
  // ui 实体不再把所有 overlay 原图无条件挂到每张卡上
  assert.ok(!/e\.type === 'ui' && usage\.includes\('overlay'\)/.test(client))
})

test('entityImageRefs 对 ui 实体只认 overlay_refs / image_refs，不再模糊挂图', async () => {
  let client = (await fs.readFile(path.join(rootDir, 'lib', 'client.js'), 'utf8'))
    .replace('module.exports = { apply: apply, inject: inject }',
      'module.exports = { apply: apply, inject: inject, entityImageRefs: entityImageRefs }')
  const fakeEl = () => ({ id: '', textContent: '', style: {}, appendChild() {}, setAttribute() {} })
  const sandbox = {
    window: { __ModuleLoader__: { load() {} } },
    document: { documentElement: { dataset: {} }, head: fakeEl(), getElementById: () => null, createElement: fakeEl, querySelector: () => null, querySelectorAll: () => [] },
    localStorage: { getItem: () => null, setItem() {} }, navigator: {}, console,
    setTimeout, clearTimeout, setInterval, clearInterval,
  }
  let captured = null
  sandbox.window.__ModuleLoader__.load = (m) => { captured = m }
  vm.runInNewContext(client, sandbox, { filename: 'client.js' })
  const mod = captured.factory(() => ({
    createElement: () => null, Fragment: 'Fragment',
    useEffect() {}, useState: (v) => [v, () => {}], useRef: (v) => ({ current: v }), useMemo: (f) => f(),
  }))
  const assets = [
    { path: '/p/mini.png', usage: ['overlay'], description: '掌上阜外医院微信小程序住院登记入口截图', title: '第2页 · 浮层原图' },
    { path: '/p/qr.png', usage: ['overlay'], description: '探视预约二维码，扫码预约', title: '第5页 · 浮层原图' },
  ]
  const entity = {
    entity_id: 'ui_wechat_mini_program', type: 'ui', canonical_name: '微信小程序住院登记界面',
    aliases: [], overlay_refs: ['/p/mini.png'],
  }
  const refs = mod.entityImageRefs(entity, {}, assets)
  assert.equal(Array.from(refs.originals).join(','), '/p/mini.png', '只应显示显式关联的浮层原图，不挂相邻页重复截图')
})

test('entityImageRefs 不把 AI 生成设定图或同名历史重建图当复用原图挂到卡片', async () => {
  let client = (await fs.readFile(path.join(rootDir, 'lib', 'client.js'), 'utf8'))
    .replace('module.exports = { apply: apply, inject: inject }',
      'module.exports = { apply: apply, inject: inject, entityImageRefs: entityImageRefs }')
  const fakeEl = () => ({ id: '', textContent: '', style: {}, appendChild() {}, setAttribute() {} })
  const sandbox = {
    window: { __ModuleLoader__: { load() {} } },
    document: { documentElement: { dataset: {} }, head: fakeEl(), getElementById: () => null, createElement: fakeEl, querySelector: () => null, querySelectorAll: () => [] },
    localStorage: { getItem: () => null, setItem() {} }, navigator: {}, console,
    setTimeout, clearTimeout, setInterval, clearInterval,
  }
  let captured = null
  sandbox.window.__ModuleLoader__.load = (m) => { captured = m }
  vm.runInNewContext(client, sandbox, { filename: 'client.js' })
  const mod = captured.factory(() => ({
    createElement: () => null, Fragment: 'Fragment',
    useEffect() {}, useState: (v) => [v, () => {}], useRef: (v) => ({ current: v }), useMemo: (f) => f(),
  }))
  const assets = [
    { path: '/s/current.png', usage: ['setting'], setting_group: 'scene_医院门口', title: '医院门口 场景主视角' },
    { path: '/s/old1.png', usage: ['setting'], setting_group: 'scene_医院门口', title: '医院门口 场景主视角' },
    { path: '/s/old2.png', usage: ['setting'], setting_group: 'scene_医院门口', title: '医院门口 场景主视角' },
    { path: '/s/role_patient_home.png', usage: ['setting'], setting_group: 'scene_患者家中', title: '患者家中 场景主视角' },
    { path: '/o/user.png', usage: ['original'], title: '用户关联原图' },
  ]
  const entity = { entity_id: 'e7_scene', type: 'scene', canonical_name: '医院门口', aliases: [],
    setting_image_paths: ['/s/current.png'], image_refs: ['/o/user.png'] }
  const refs = mod.entityImageRefs(entity, {}, assets)
  assert.equal(Array.from(refs.generated).join(','), '/s/current.png')
  assert.equal(Array.from(refs.originals).join(','), '/o/user.png', '历次重建图与同名场景图都不能进入原图区')
  const role = { entity_id: 'e1_role', type: 'role', canonical_name: '患者', aliases: [],
    setting_image_paths: ['/s/identity.png'], image_refs: [] }
  const roleRefs = mod.entityImageRefs(role, {}, assets)
  assert.equal(Array.from(roleRefs.originals).join(','), '', '「患者」卡片不得串台挂上「患者家中」的设定图')
})

function describeCtx(label, calls) {
  return {
    get: (name) => name === 'attachments' ? {
      admitPromptContent: async () => [{ type: 'image', attachment: { id: 'att-1' } }],
    } : null,
    agents: {
      create: async ({ setup }) => {
        calls.count += 1
        const tools = []
        let done
        const idle = new Promise((r) => { done = r })
        setup({ effect: (fn) => fn(), tools: { register: (t) => tools.push(t), guard: () => {} }, on: () => {} })
        return {
          agent: {
            followup() {
              setTimeout(async () => {
                await tools[0].execute({ title: label, description: `${label}，供患者按图完成操作`, kind: '界面截图' })
                done()
              }, 0)
            },
            whenIdle: () => idle,
          },
          dispose: async () => {},
        }
      },
    },
  }
}

async function assetWithImage(root, name) {
  const img = path.join(root, 'library', 'original', name)
  await fs.mkdir(path.dirname(img), { recursive: true })
  await fs.writeFile(img, 'fake-png')
  return registerAsset(root, { path: img, kind: 'original', usage: [] })
}

test('ensureImageDescriptions 跳过已有描述的图，不拉起视觉 agent、不覆盖人工编辑', async () => {
  const root = await tmpRoot()
  const a = await assetWithImage(root, 'a.png')
  const lib = await readLibrary(root)
  lib.assets.find((x) => x.asset_id === a.asset_id).description = '人工手写的描述'
  await writeLibrary(root, lib)
  const calls = { count: 0 }
  const out = await ensureImageDescriptions(describeCtx('自动', calls), root)
  assert.equal(out.skipped, true)
  assert.equal(calls.count, 0)
  assert.equal((await readLibrary(root)).assets[0].description, '人工手写的描述')
})

test('ensureImageDescriptions 自动补缺描述，补齐后幂等且人工改稿不被覆盖', async () => {
  const root = await tmpRoot()
  await assetWithImage(root, 'b.png')
  const calls = { count: 0 }
  const out = await ensureImageDescriptions(describeCtx('自动图注', calls), root)
  assert.equal(out.described, 1)
  assert.equal(calls.count, 1)
  assert.match((await readLibrary(root)).assets[0].description, /自动图注/)
  const lib = await readLibrary(root)
  lib.assets[0].description = '人工改过的描述'
  await writeLibrary(root, lib)
  const out2 = await ensureImageDescriptions(describeCtx('不该出现', calls), root)
  assert.equal(out2.skipped, true)
  assert.equal(calls.count, 1, '补齐后不应再次拉起视觉 agent')
  assert.equal((await readLibrary(root)).assets[0].description, '人工改过的描述')
})

test('describeProjectImages 默认只补缺，force 才强制重生成', async () => {
  const root = await tmpRoot()
  await assetWithImage(root, 'c.png')
  const lib = await readLibrary(root)
  lib.assets[0].description = '人工描述'
  await writeLibrary(root, lib)
  const calls = { count: 0 }
  const out1 = await describeProjectImages(describeCtx('新生成', calls), root)
  assert.equal(out1.described, 0)
  assert.equal(calls.count, 0)
  const out2 = await describeProjectImages(describeCtx('强制重生成', calls), root, { force: true })
  assert.equal(out2.described, 1)
  assert.equal(calls.count, 1)
  assert.match((await readLibrary(root)).assets[0].description, /强制重生成/)
})
