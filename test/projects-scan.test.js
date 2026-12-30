// v1.2 文件夹单一真相 + 工作区路径清单 + 工作区级权限的真实磁盘端到端测试。
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {
  readIndex, discoverProjects, projectsInWorkspace,
  findProjectRoot, visibleWorkspaces,
} from '../lib/core/projects.js'

function makeWorkspace(base, name) {
  return path.join(base, '.dsh', 'workspaces', name, 'main')
}

test('v1 旧登记表自动迁移为 v2 工作区路径清单，幽灵项目（无文件夹）不再出现', async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-v12-'))
  const idxPath = path.join(tmp, 'projects.json')
  const wsA = makeWorkspace(tmp, 'alice')
  const wsB = makeWorkspace(tmp, 'bob')
  // 造旧 v1 索引：3 条项目，其中 2 条文件夹根本不存在（幽灵项目），1 条真实存在
  const realRoot = path.join(wsA, 'dsh-easy-newmedia', 'projects', 'proj_real')
  await fs.mkdir(realRoot, { recursive: true })
  await fs.writeFile(path.join(realRoot, 'project.json'), JSON.stringify({
    id: 'proj_real', title: '真实项目', cwd: wsA, owner: 'alice', createdAt: 1, updatedAt: 2,
  }))
  await fs.writeFile(idxPath, JSON.stringify({
    version: 1, activeProjectId: 'proj_real',
    projects: [
      { id: 'proj_real', title: '真实项目', workspace: wsA, root: realRoot, owner: 'alice' },
      { id: 'proj_ghost1', title: '未命名项目 1', workspace: wsB, root: path.join(wsB, 'dsh-easy-newmedia', 'projects', 'proj_ghost1') },
      { id: 'proj_ghost2', title: '未命名项目 2', workspace: wsA, root: path.join(wsA, 'dsh-easy-newmedia', 'projects', 'proj_ghost2') },
    ],
  }))
  const idx = await readIndex(idxPath)
  assert.ok(idx.version === 2 && Array.isArray(idx.workspaces))
  assert.deepEqual(idx.workspaces, [wsA, wsB], '迁移只保留去重工作区路径')
  assert.equal(idx.projects, undefined, '不再保留任何项目条目')
  const migrated = JSON.parse(await fs.readFile(idxPath, 'utf8'))
  assert.equal(migrated.version, 2)
  assert.equal(migrated.projects, undefined)
  const found = await discoverProjects(wsA)
  assert.equal(found.length, 1, '只有文件夹真实存在的项目才被扫出')
  assert.equal(found[0].id, 'proj_real')
  assert.equal(found[0].title, '真实项目')
  assert.equal(found[0].counts.units, 0)
  await fs.rm(tmp, { recursive: true, force: true })
})

test('文件夹在就是有项目、删掉文件夹就没有；统计从项目自身 json 读', async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-v12-'))
  const ws = makeWorkspace(tmp, 'alice')
  const root = path.join(ws, 'dsh-easy-newmedia', 'projects', 'proj_x')
  await fs.mkdir(path.join(root, 'library', 'source'), { recursive: true })
  await fs.mkdir(path.join(root, 'plan'), { recursive: true })
  await fs.writeFile(path.join(root, 'project.json'), JSON.stringify({
    id: 'proj_x', title: '从文件夹读来的标题', cwd: ws, owner: 'alice', createdAt: 1, updatedAt: 9,
  }))
  await fs.writeFile(path.join(root, 'library', 'source', 'units.json'), JSON.stringify([{ unit_id: 'u1' }, { unit_id: 'u2' }, { unit_id: 'u3' }]))
  await fs.writeFile(path.join(root, 'plan', 'storyboard.json'), JSON.stringify({ shots: [{ shot_no: 1 }, { shot_no: 2 }] }))
  await fs.mkdir(path.join(root, 'shots', 'shot_001'), { recursive: true })
  await fs.writeFile(path.join(root, 'shots', 'shot_001', 'take_001.meta.json'), JSON.stringify({ shot_no: 1, take: 'take_001' }))
  await fs.mkdir(path.join(root, 'output'), { recursive: true })
  await fs.writeFile(path.join(root, 'output', 'version_001.meta.json'), JSON.stringify({ version: 'version_001' }))
  const found = await discoverProjects(ws)
  assert.equal(found.length, 1)
  assert.equal(found[0].title, '从文件夹读来的标题')
  assert.equal(found[0].counts.units, 3)
  assert.equal(found[0].counts.shots, 2)
  assert.equal(found[0].counts.takes, 1)
  assert.equal(found[0].counts.versions, 1)
  await fs.rm(root, { recursive: true, force: true })
  assert.equal((await discoverProjects(ws)).length, 0, '文件夹不在即无项目')
  await fs.rm(tmp, { recursive: true, force: true })
})

test('权限绑在工作区：按 workspaceOwners 映射过滤，管理员看全部', async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-v12-'))
  const wsA = makeWorkspace(tmp, 'alice')
  const wsB = makeWorkspace(tmp, 'bob')
  const owners = { [wsA]: 'alice', [wsB]: 'bob' }
  assert.deepEqual(visibleWorkspaces([wsA, wsB], { owner: 'alice', isAdmin: false, workspaceOwners: owners }), [wsA])
  assert.deepEqual(visibleWorkspaces([wsA, wsB], { owner: 'admin', isAdmin: true, workspaceOwners: owners }), [wsA, wsB])
  assert.deepEqual(visibleWorkspaces([wsA, wsB], { owner: '', isAdmin: false, workspaceOwners: owners }), [wsA, wsB])
  assert.deepEqual(await projectsInWorkspace(wsB, { owner: 'alice', isAdmin: false, workspaceOwners: owners }), [])
  await fs.rm(tmp, { recursive: true, force: true })
})

test('归档移出 projects/ 到 .trash/，恢复移回；文件夹即真相无 deletedAt', async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-v12-'))
  const ws = makeWorkspace(tmp, 'alice')
  // 直接用底层 store 建一个真实项目文件夹，验证归档/恢复对目录的搬移语义
  const { ensureProject } = await import('../lib/core/store.js')
  const root = path.join(ws, 'dsh-easy-newmedia', 'projects', 'proj_arc')
  await ensureProject(root, { id: 'proj_arc', title: '待归档', cwd: ws, owner: 'alice' })
  assert.equal((await discoverProjects(ws)).length, 1)
  const dir = path.join(ws, 'dsh-easy-newmedia', '.trash', 'proj_arc')
  await fs.mkdir(path.dirname(dir), { recursive: true })
  await fs.rename(root, dir)
  assert.equal((await discoverProjects(ws)).length, 0, '移出 projects/ 后即无项目')
  assert.ok(await findProjectRoot('proj_arc', { workspace: ws }) === '', 'findProjectRoot 不再找到归档项目')
  await fs.rename(dir, root)
  assert.equal((await discoverProjects(ws)).length, 1, '移回后项目恢复')
  await fs.rm(tmp, { recursive: true, force: true })
})

test('registerWorkspace 只登记工作区路径、createProject 建文件夹、listProjects 从目录扫出（子进程隔离索引）', async () => {
  const { execFileSync } = await import('node:child_process')
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-v12-e2e-'))
  const idxFile = path.join(tmp, 'registry', 'projects.json')
  const ws = makeWorkspace(tmp, 'alice')
  const mod = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'lib', 'core', 'projects.js')
  const script = `
    import { readFile } from 'node:fs/promises'
    import { registerWorkspace, createProject, listProjects, readIndex } from ${JSON.stringify('file://' + mod)}
    const ws = ${JSON.stringify(ws)}
    const r = await registerWorkspace(ws)
    const idx = JSON.parse(await readFile(${JSON.stringify(idxFile)}, 'utf8'))
    if (idx.version !== 2 || idx.projects !== undefined) throw new Error('索引应只存工作区路径')
    if (!idx.workspaces.includes(ws)) throw new Error('工作区未登记')
    if (r.projects.length !== 0) throw new Error('只登记工作区时不应凭空造出项目')
    const c = await createProject({ cwd: ws, title: '入院必看宣教片', owner: 'alice' })
    if (!c.ok) throw new Error('建项目失败')
    const l = await listProjects({ owner: 'alice', isAdmin: false })
    if (l.projects.length !== 1 || l.projects[0].title !== '入院必看宣教片') throw new Error('listProjects 未从目录扫出项目')
    console.log('OK', l.projects[0].root)
  `
  const out = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
    env: { ...process.env, NM_REGISTRY_DIR: path.dirname(idxFile), NM_INDEX_FILE: idxFile },
    encoding: 'utf8',
  })
  assert.match(out, /OK .*dsh-easy-newmedia\/projects\/proj_/)
  await fs.rm(tmp, { recursive: true, force: true })
})
