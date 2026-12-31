import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Context } from '@deepseek-ai/cordis'
import { apply, inject } from '../lib/index.js'
import { detectImageDescriptions } from '../lib/core/selfcheck.js'
import { admitImagesDetailed } from '../lib/core/image-describe.js'
import { ensureProject, writeLayer, writeLibrary } from '../lib/core/store.js'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function registerTools() {
  const root = new Context()
  const tools = []
  root.provide('tools', { register: (t) => tools.push(t) })
  root.provide('agents', {})
  root.provide('webServer', { register: () => () => {} })
  root.provide('skills', { register: () => () => {} })
  root.provide('logger', () => ({ info() {}, warn() {}, error() {} }))
  root.provide('attachments', { admitPromptContent: async () => [] })
  apply(root.extend({ label: 'test-failure-visibility' }))
  return tools
}

test('包根 inject 声明宿主 attachments，SKILL.md 写明 L0 图注硬门禁', async () => {
  assert.ok(inject.includes('attachments'), '看图图注必需的宿主服务必须进包根 inject')
  const skill = await fs.readFile(path.join(rootDir, 'SKILL.md'), 'utf8')
  assert.match(skill, /L0 图描述有缺口必须补齐/)
  assert.match(skill, /image_descriptions/)
  assert.match(skill, /easy_describe_assets/)
  assert.match(skill, /回填到占位|placeholder_unit_title_count/)
  const tools = registerTools()
  assert.ok(tools.some((t) => t.name === 'easy_describe_assets'), 'L0 图描述补救必须有 easy_* 工具入口，不能只挂在 RPC')
})

test('detectImageDescriptions 检出缺描述、占位图名与占位 unit 标题', () => {
  const assets = [
    { path: '/lib/original/a.png', kind: 'original', title: '第1页', description: '' },
    { path: '/lib/original/b.png', kind: 'original', title: '入院流程', description: '入院办理流程截图' },
    { path: '/lib/overlay/c.png', kind: 'original', usage: ['overlay'], title: '第1页 · 嵌入图1', description: '' },
    { path: '/lib/setting/d.png', kind: 'derived', usage: ['setting'], title: '', description: '' },
  ]
  const units = [
    { unit_id: 'u1', title: '入院必看.pdf · 第1页' },
    { unit_id: 'u2', title: '探视要求' },
  ]
  const g = detectImageDescriptions(assets, units)
  assert.equal(g.ok, false)
  assert.equal(g.has_gap, true)
  assert.equal(g.original_image_count, 3)
  assert.equal(g.missing_description_count, 2)
  assert.equal(g.placeholder_title_count, 2)
  assert.deepEqual(g.placeholder_unit_title, ['u1'])
  assert.ok(!g.missing_description.includes('/lib/setting/d.png'))

  const clean = detectImageDescriptions(
    [{ path: '/lib/original/b.png', kind: 'original', title: '入院流程', description: '入院办理流程截图' }],
    [{ unit_id: 'u2', title: '探视要求' }],
  )
  assert.equal(clean.ok, true)
  assert.equal(clean.has_gap, false)
})

test('easy_source_parse 输出把图描述成功/失败与原因直接交给模型', () => {
  const tools = registerTools()
  const parse = tools.find((t) => t.name === 'easy_source_parse')
  const failed = parse.output.render({}, {
    ok: true, path: '/tmp/parse_job.json', root: '/tmp/proj',
    image_descriptions: {
      described: 0, failed: 16,
      errors: ['视觉附件准入失败：附件服务不可用', 'agent 分析超时（90000ms）'],
    },
  })[0].text
  assert.match(failed, /图描述：成功 0 张 \/ 失败 16 张/)
  assert.match(failed, /视觉附件准入失败：附件服务不可用/)
  assert.match(failed, /agent 分析超时/)
  assert.match(failed, /easy_describe_assets\(force:true\)/)

  const clean = parse.output.render({}, {
    ok: true, path: '/tmp/parse_job.json', root: '/tmp/proj',
    image_descriptions: { described: 16, failed: 0 },
  })[0].text
  assert.match(clean, /图描述：成功 16 张 \/ 失败 0 张/)
  assert.doesNotMatch(clean, /图描述有缺口/)
})

test('admitImagesDetailed 在附件服务缺失时返回明确原因，不静默吞掉', async () => {
  const noService = await admitImagesDetailed({ get: () => null }, ['/tmp/x.png'])
  assert.equal(noService.parts.length, 0)
  assert.match(noService.errors.join(';'), /inject 是否声明 attachments/)

  const throwing = await admitImagesDetailed({
    get: () => { throw new Error('cannot get property "attachments" without inject') },
  }, ['/tmp/x.png'])
  assert.match(throwing.errors.join(';'), /without inject/)
})

test('projectStatus 的 gate_summary 纳入 L0 图描述缺口', async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-fail-visible-'))
  try {
    await ensureProject(tmp, { cwd: tmp })
    await writeLayer(tmp, 'L0', [
      { unit_id: 'u1', title: '入院必看.pdf · 第1页', text: '入院流程' },
    ], { base: 'units.json', history: false })
    await writeLibrary(tmp, {
      assets: [{ asset_id: 'a1', path: '/lib/original/a.png', kind: 'original', title: '第1页', description: '' }],
    })
    const { projectStatus } = await import('../lib/core/status.js')
    const st = await projectStatus(tmp, {})
    assert.ok(st.gate_summary.failed.includes('image_descriptions'))
    assert.equal(st.gates.image_descriptions.missing_description_count, 1)
  } finally {
    await fs.rm(tmp, { recursive: true, force: true })
  }
})
