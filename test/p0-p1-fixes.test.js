import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Context } from '@deepseek-ai/cordis'
import { apply } from '../lib/index.js'
import { admitImagesDetailed } from '../lib/core/image-describe.js'
import { parseSource } from '../lib/core/source.js'
import { buildStoryScriptLayer } from '../lib/core/story.js'
import { ensureProject, libSubDir, readLayer, writeLayer, writeLibrary } from '../lib/core/store.js'

async function tmpRoot() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-p0p1-'))
  return path.join(dir, 'workspace', 'dsh-easy-newmedia')
}

test('P0: admitImagesDetailed 按官方契约传 mediaType，非法格式明确报错', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-media-'))
  const png = path.join(dir, 'a.png')
  const bmp = path.join(dir, 'b.bmp')
  await fs.writeFile(png, 'fake-png')
  await fs.writeFile(bmp, 'fake-bmp')
  const seen = []
  const ctx = {
    get: (name) => name === 'attachments' ? {
      admitPromptContent: async (parts) => { seen.push(...parts); return [{ type: 'image', attachment: { attachmentId: 'sha256:x' } }] },
    } : null,
  }
  const ok = await admitImagesDetailed(ctx, [png])
  assert.equal(ok.parts.length, 1)
  assert.equal(ok.errors.length, 0)
  assert.equal(seen[0].type, 'image')
  assert.equal(seen[0].mediaType, 'image/png')
  assert.equal(seen[0].mimeType, undefined, '官方契约是 mediaType，不能写 mimeType')

  const bad = await admitImagesDetailed(ctx, [bmp])
  assert.equal(bad.parts.length, 0)
  assert.match(bad.errors.join(';'), /不支持的图片格式 \.bmp/)
  await fs.rm(dir, { recursive: true, force: true })
})

test('P1: 同一文件重跑按绝对路径与 sha256 复用 units，不翻倍、不重复编号', async () => {
  const root = await tmpRoot()
  await ensureProject(root)
  const dir = libSubDir(root, 'materials')
  await fs.mkdir(dir, { recursive: true })
  const first = path.join(dir, 'first.txt')
  const second = path.join(dir, 'second.txt')
  await fs.writeFile(first, '第一段正文。', 'utf8')
  await fs.writeFile(second, '第二段正文。', 'utf8')

  const r1 = await parseSource({}, root, [{ index: 0, file: first }], {})
  assert.equal(r1.unit_count, 1)
  assert.equal(r1.reused_count, 0)
  const r2 = await parseSource({}, root, [{ index: 0, file: second }], {})
  assert.equal(r2.unit_count, 2)
  assert.deepEqual(r2.units.map((u) => u.unit_id), ['u0_p1', 'u1_p1'])

  // 同路径重跑：复用全部 units，不新增
  const r3 = await parseSource({}, root, [{ index: 0, file: first }, { index: 1, file: second }], {})
  assert.equal(r3.unit_count, 2)
  assert.equal(r3.reused_count, 2)
  assert.deepEqual(r3.units.map((u) => u.unit_id), ['u0_p1', 'u1_p1'])
  const job = await readLayer(root, 'L0', '', 'parse_job.json')
  assert.equal(job.items.length, 2, 'job.items 不应因重跑无限膨胀')
  assert.equal(job.last_batch.reused_count, 2)

  // 同内容不同路径：按 sha256 复用
  const copy = path.join(dir, 'renamed_copy.txt')
  await fs.writeFile(copy, '第一段正文。', 'utf8')
  const r4 = await parseSource({}, root, [{ index: 0, file: copy }], {})
  assert.equal(r4.unit_count, 2)
  assert.equal(r4.reused_count, 1)
})

test('P1: L0 图描述有缺口时 easy_story_build 硬拦，并指明 easy_describe_assets 补救', async () => {
  const root = await tmpRoot()
  await ensureProject(root)
  await writeLayer(root, 'L0', [{ unit_id: 'u0_p1', title: '入院必看.pdf · 第1页', text: '入院流程' }],
    { base: 'units.json', history: false })
  await writeLibrary(root, {
    assets: [{ asset_id: 'a1', path: '/lib/original/a.png', kind: 'original', title: '第1页', description: '' }],
  })
  await assert.rejects(
    () => buildStoryScriptLayer({}, root, {}),
    (err) => err.gate === 'image_descriptions' && /easy_describe_assets/.test(err.message),
  )
  // 补齐描述与标题后门禁放行（此处仅验证门禁判定，不实际拉起故事 agent）
  await writeLibrary(root, {
    assets: [{ asset_id: 'a1', path: '/lib/original/a.png', kind: 'original', title: '入院流程', description: '入院办理入口截图' }],
  })
  await writeLayer(root, 'L0', [{ unit_id: 'u0_p1', title: '入院流程', text: '入院流程' }],
    { base: 'units.json', history: false })
  const { detectImageDescriptions } = await import('../lib/core/selfcheck.js')
  const { readLibrary } = await import('../lib/core/store.js')
  const units = await readLayer(root, 'L0', '', 'units.json')
  assert.equal(detectImageDescriptions((await readLibrary(root)).assets || [], units).has_gap, false)
})

test('P1: easy_describe_assets 作为独立 easy_* 工具注册，带 force 与 asset_ids 参数', () => {
  const root = new Context()
  const tools = []
  root.provide('tools', { register: (t) => tools.push(t) })
  root.provide('agents', {})
  root.provide('webServer', { register: () => () => {} })
  root.provide('skills', { register: () => () => {} })
  root.provide('logger', () => ({ info() {}, warn() {}, error() {} }))
  root.provide('attachments', { admitPromptContent: async () => [] })
  apply(root.extend({ label: 'test-describe-tool' }))
  const tool = tools.find((t) => t.name === 'easy_describe_assets')
  assert.ok(tool, '图描述补救必须有 easy_* 工具')
  assert.equal(tool.host, 'independent')
  assert.equal(tool.parameters.properties.force.type, 'boolean')
  assert.equal(tool.parameters.properties.asset_ids.type, 'array')
  assert.match(tool.description, /图描述/)
})
