import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const fakeIndex = path.join(os.tmpdir(), `nm-test-projects-${process.pid}.json`)
process.env.NM_INDEX_FILE = fakeIndex
const { resolveRoot } = await import('../lib/core/rpc.js')
const { readProject } = await import('../lib/core/store.js')

test('人类不填目录或误填工作区插件根时，项目自动落在 projects/<projId> 而非插件根', async () => {
  const ws = path.join(os.tmpdir(), `nm-ws-root-${process.pid}`)
  const pluginRoot = path.join(ws, 'dsh-easy-newmedia')
  await fs.rm(fakeIndex, { force: true })

  const r1 = await resolveRoot({}, { cwd: ws, noCreate: false })
  assert.match(r1, /\/dsh-easy-newmedia\/projects\/proj_/)
  assert.ok(await readProject(r1))

  // agent 常把 output_dir 填成工作区插件根；该目录没有 project.json，工作台扫不到，必须纠正。
  const r2 = await resolveRoot({}, { cwd: ws, output_dir: pluginRoot, noCreate: false })
  assert.equal(r2, r1)
  assert.equal(path.dirname(r2), path.join(pluginRoot, 'projects'))

  // 明确传入合法的项目绝对路径时仍尊重用户选择
  const custom = path.join(ws, 'custom-proj')
  const r3 = await resolveRoot({}, { cwd: ws, output_dir: custom, noCreate: false })
  assert.equal(r3, custom)
})
