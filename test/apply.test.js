import test from 'node:test'
import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
import { apply, name, inject } from '../lib/index.js'

test('apply 注册 14 个独立 easy_* 工具 + webServer 路由 + 远程方法', () => {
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
    'easy_assets_extract', 'easy_assets_fill_images', 'easy_compose',
    'easy_director_plan', 'easy_edit', 'easy_project_status', 'easy_source_parse',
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
})
