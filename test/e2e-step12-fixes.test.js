import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import { apply } from '../lib/index.js'
import { describeProjectImages } from '../lib/core/image-describe.js'
import { isBlankPdfPage } from '../lib/core/source.js'
import { resolveRoot } from '../lib/core/rpc.js'
import { projectStatus } from '../lib/core/status.js'
import { detectImageDescriptions } from '../lib/core/selfcheck.js'
import { editObject } from '../lib/core/objects.js'
import { ensureProject, readLayer, readLibrary, writeLayer, writeLibrary } from '../lib/core/store.js'

async function tmpRoot() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-e2e-fix-'))
  return path.join(dir, 'workspace', 'dsh-easy-newmedia')
}

test('图片页占位 unit.title 从绑定图内容标题一次回填，消除 image_descriptions 死结', async () => {
  const root = await tmpRoot()
  await ensureProject(root)
  const img = path.join(root, 'library', 'original', 'p008.png')
  await fs.mkdir(path.dirname(img), { recursive: true })
  await fs.writeFile(img, 'fake-png')
  await writeLibrary(root, {
    assets: [{
      asset_id: 'a8', path: img, kind: 'original', usage: ['narrative'],
      title: '探视预约二维码', description: '家属扫码预约探视的入口二维码',
    }],
  })
  await writeLayer(root, 'L0', [
    { unit_id: 'u0_p8', title: '整页图', text: '[[IMG:p008_i01]]', image_ref: img, images: [{ path: img, ref: '[[IMG:p008_i01]]' }] },
  ], { base: 'units.json', history: false })
  // 图注已全成功，不传 force：补齐入口仍应回填 unit.title 并让门禁通过
  const out = await describeProjectImages({}, root, {})
  assert.equal(out.skipped, true)
  assert.equal(out.unit_titles_updated, 1)
  const units = await readLayer(root, 'L0', '', 'units.json')
  assert.equal(units[0].title, '探视预约二维码')
  const lib = await readLibrary(root)
  assert.equal(detectImageDescriptions(lib.assets || [], units).ok, true)
})

test('PDF 空白页判定：仅页眉页码或全空算空白，含正文或嵌入图必须保留', () => {
  assert.equal(isBlankPdfPage({ text: '', images: [] }), true)
  assert.equal(isBlankPdfPage({ text: '   ', images: [] }), true)
  assert.equal(isBlankPdfPage({ text: '探视要求：每日 1 名家属', images: [] }), false)
  assert.equal(isBlankPdfPage({ text: '', images: [{ path: 'extracted/p008_i01.png' }] }), false)
})

test('新工作区规范下 resolveRoot 与 projectStatus 从 cwd 推断 owner，不漏掉本人工作区', async () => {
  const ws = path.join(os.tmpdir(), 'nm-ws-' + Date.now(), '.dsh', 'workspaces', 'admin', 'main', 'ws')
  const root = path.join(ws, 'dsh-easy-newmedia', 'projects', 'proj_test1')
  await ensureProject(root, { cwd: ws, owner: 'admin', title: '测试项目' })
  const found = await resolveRoot({}, { cwd: ws, noCreate: true })
  assert.equal(found, root)
  const st = await projectStatus(root, {})
  assert.equal(st.ok, true)
  assert.equal(st.workspace_projects.length, 1)
  assert.equal(st.workspace_projects[0].root, root)
})

test('easy_edit 支持 L0 units 按 unit_id 字段级编辑并返回 root', async () => {
  const root = await tmpRoot()
  await ensureProject(root)
  await writeLayer(root, 'L0', [
    { unit_id: 'u0_p8', title: '整页图', text: '[[IMG:p008_i01]]' },
    { unit_id: 'u0_p9', title: '入院流程', text: '办理入院' },
  ], { base: 'units.json', history: false })
  const out = await editObject(root, { layer: 'L0', object: 'units', id: 'u0_p8', patch: { title: '探视预约二维码' } })
  assert.equal(out.ok, true)
  assert.equal(out.mode, 'patch')
  const units = await readLayer(root, 'L0', '', 'units.json')
  assert.equal(units[0].title, '探视预约二维码')
  assert.equal(units[1].title, '入院流程')

  const cordis = new Context()
  const tools = []
  cordis.provide('tools', { register: (t) => tools.push(t) })
  cordis.provide('agents', {})
  cordis.provide('webServer', { register: () => () => {} })
  cordis.provide('skills', { register: () => () => {} })
  cordis.provide('logger', () => ({ info() {}, warn() {}, error() {} }))
  apply(cordis.extend({ label: 'test-e2e-fixes' }))
  const easyEdit = tools.find((t) => t.name === 'easy_edit')
  const text = easyEdit.output.render({}, { ok: true, layer: 'L0', mode: 'patch', root }).map((x) => x.text).join('\n')
  assert.match(text, new RegExp(`root: ${root.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`))
})
