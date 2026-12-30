import test from 'node:test'
import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
import { apply, name, inject } from '../lib/index.js'

test('apply 注册 16 个独立 easy_* 工具 + webServer 路由 + 远程方法', () => {
  const root = new Context()
  const tools = []
  const routes = []
  root.provide('tools', { register: (t) => tools.push(t) })
  root.provide('agents', {})
  root.provide('webServer', { register: (r) => { routes.push(r.path); return () => {} } })
  root.provide('skills', { register: () => () => {} })
  root.provide('logger', () => ({ info() {}, warn() {}, error() {} }))
  const ctx = root.extend({ label: 'test-newmedia' })

  assert.equal(name, 'dsh-easy-newmedia')
  assert.ok(inject.includes('tools') && inject.includes('agents') && inject.includes('webServer'))
  apply(ctx)
  const names = tools.map((t) => t.name).sort()
  assert.deepEqual(names, [
    'easy_assets_extract', 'easy_assets_fill_images', 'easy_assets_review', 'easy_compose',
    'easy_describe_assets', 'easy_director_plan', 'easy_edit', 'easy_project_status', 'easy_source_parse',
    'easy_story_build', 'easy_storyboard_build', 'easy_version', 'easy_visual_generate',
    'easy_visual_preview', 'easy_voice_assign', 'easy_workspace_register',
  ])
  for (const t of tools) {
    assert.equal(t.host, 'independent')
    assert.equal(typeof t.execute, 'function')
    assert.equal(typeof t.description, 'string')
    assert.ok(t.output && t.output.schema)
  }
  assert.ok(routes.includes('/dsh-easy-newmedia/file'))
  assert.ok(ctx.get(name, false), 'NewMediaService 应注册为 cordis 服务')

  const fill = tools.find((t) => t.name === 'easy_assets_fill_images')
  const rendered = fill.output.render({}, {
    ok: true, filled: 1,
    review_required: true,
    review_hint: '请逐张打开 review_checklist[].path 看图验收',
    review_checklist: [{ index: 1, kind: 'identity', label: '护士 身份设定图', path: '/tmp/nurse.png', checks: ['核对五官', '无水印'] }],
    warnings: [{ warning: '服装丢弃了未识别字段 color_hex' }],
  })[0].text
  assert.match(rendered, /请逐张打开 review_checklist\[\]\.path 看图验收/)
  assert.match(rendered, /1\. \[identity\] 护士 身份设定图 -> \/tmp\/nurse\.png/)
  assert.match(rendered, /核对五官；无水印/)
  assert.match(rendered, /服装丢弃了未识别字段 color_hex/)
  assert.match(tools.find((t) => t.name === 'easy_assets_extract').description, /禁止直接写 entities\.json/)
  assert.match(tools.find((t) => t.name === 'easy_edit').description, /禁止直接写 entities\.json/)
})
