import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('客户端 bundle 单入口、vendor 单份、左右同名工作台入口', async () => {
  const client = await fs.readFile(path.join(root, 'lib', 'client.js'), 'utf8')
  assert.equal((client.match(/window\.__ModuleLoader__\.load\(/g) || []).length, 1)
  assert.match(client, /id: 'dsh-easy-newmedia'/)
  assert.equal((client.match(/__NM_LG_READY__/g) || []).length, 2) // 赋值 + 判断，仅一份 vendor 块
  assert.match(client, /name: 'main', key: MAIN_KEY/)
  assert.match(client, /label: function \(\) \{ return '新媒体工作台' \}/)
  assert.match(client, /name: 'sidebar.right.pane.tab', key: RIGHT_TAB_ID/)
  assert.match(client, /新媒体工作台 · 当前工作区项目/)
  assert.match(client, /原始 \/ 增强提示词/)
  assert.match(client, /nm-lg-root/)
})

test('客户端 factory 可执行且导出 apply/inject（防未声明变量导致整包不加载）', async () => {
  const vm = await import('node:vm')
  const client = await fs.readFile(path.join(root, 'lib', 'client.js'), 'utf8')
  const fakeEl = () => ({ id: '', textContent: '', style: {}, appendChild() {}, setAttribute() {} })
  const sandbox = {
    window: { __ModuleLoader__: { load() {} } },
    document: {
      documentElement: { dataset: {} },
      head: fakeEl(),
      getElementById: () => null,
      createElement: fakeEl,
      querySelector: () => null,
      querySelectorAll: () => [],
    },
    localStorage: { getItem: () => null, setItem() {} },
    navigator: {},
    console,
    setTimeout, clearTimeout, setInterval, clearInterval,
  }
  let captured = null
  sandbox.window.__ModuleLoader__.load = (m) => { captured = m }
  vm.runInNewContext(client, sandbox, { filename: 'client.js' })
  assert.ok(captured, '未调用 __ModuleLoader__.load')
  assert.equal(captured.id, 'dsh-easy-newmedia')
  const mod = captured.factory((name) => {
    if (name === 'react') {
      return {
        createElement: () => null, Fragment: 'Fragment',
        useEffect() {}, useState: (v) => [v, () => {}], useRef: (v) => ({ current: v }), useMemo: (f) => f(),
      }
    }
    throw new Error('unexpected require: ' + name)
  })
  assert.equal(typeof mod.apply, 'function')
  assert.deepEqual(Array.from(mod.inject), ['slots', 'sidebarRightTabs', 'sidebarRight'])
})

test('全部阶段块与主/右面板可真实渲染且无未定义变量（防白页）', async () => {
  const vm = await import('node:vm')
  let client = (await fs.readFile(path.join(root, 'lib', 'client.js'), 'utf8'))
    .replace('module.exports = { apply: apply, inject: inject }',
      'module.exports = { apply: apply, inject: inject, stageBlock: stageBlock, MainPanel: MainPanel, applyRightTabs: applyRightTabs }')
  const fakeEl = () => ({ id: '', textContent: '', style: {}, appendChild() {}, setAttribute() {} })
  const sandbox = {
    window: { __ModuleLoader__: { load() {} } },
    document: { documentElement: { dataset: {} }, head: fakeEl(), getElementById: () => null, createElement: fakeEl, querySelector: () => null, querySelectorAll: () => [] },
    localStorage: { getItem: () => null, setItem() {} }, navigator: {}, console,
    setTimeout, clearTimeout, setInterval, clearInterval,
    fetch: () => Promise.resolve({ status: 200, text: () => Promise.resolve('{"type":"server-response","result":{}}') }),
  }
  let captured = null
  sandbox.window.__ModuleLoader__.load = (m) => { captured = m }
  vm.runInNewContext(client, sandbox, { filename: 'client.js' })
  // 模拟 React 对 children 的类型校验：函数/数组(含函数)/普通对象作子节点会触发 React error #31
  function assertValidChild(node, loc) {
    if (node === null || node === undefined || typeof node === 'boolean' || typeof node === 'string' || typeof node === 'number') return
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) assertValidChild(node[i], loc + '[' + i + ']')
      return
    }
    if (node && typeof node === 'object' && 't' in node && 'p' in node && 'c' in node) {
      for (let i = 0; i < node.c.length; i++) assertValidChild(node.c[i], loc + '.c[' + i + ']')
      if (node.p && node.p.children !== undefined) assertValidChild(node.p.children, loc + '.props.children')
      return
    }
    throw new Error('非法 React child（会触发 React error #31）: ' + loc + ' -> ' + Object.prototype.toString.call(node))
  }
  const mod = captured.factory((name) => {
    if (name === 'react') return {
      createElement: (t, p, ...c) => {
        for (let i = 0; i < c.length; i++) assertValidChild(c[i], String(t || '?') + '#' + i)
        if (p && p.children !== undefined) assertValidChild(p.children, String(t || '?') + '.props.children')
        return { t, p, c }
      },
      Fragment: 'F', useEffect() {},
      useState: (v) => [v, () => {}], useRef: (v) => ({ current: v }), useMemo: (f) => f(),
    }
    throw new Error('unexpected require: ' + name)
  })
  const common = {
    status: { library: {}, counts: {}, runs: [] }, library: {}, parseItems: [], units: [],
    story: null, entities: null, voices: null, director: null, storyboard: { shots: [] },
    compose: null, visualRecords: {}, sub: '', setSub() {}, onLightbox() {}, notify() {},
    selectedShot: 1, setSelectedShot() {}, preset: 'standard768', setPreset() {},
    previewShot: 1, setPreviewShot() {}, previewResult: null, onCompare() {}, onPreview() {}, onToggleUsage() {},
  }
  for (const key of ['L0', 'L1', 'L2', 'L1.5', 'L4', 'L5', 'L6']) {
    assert.doesNotThrow(() => mod.stageBlock(key)(common), `阶段 ${key} 渲染抛错`)
  }
  assert.doesNotThrow(() => mod.MainPanel({ ctx: {} }), 'MainPanel 渲染抛错')
  assert.doesNotThrow(() => mod.MainPanel({ ctx: {}, compact: true }), '右侧 compact MainPanel 渲染抛错')
  // 右侧只注册 1 个 pane tab
  const registered = []
  mod.applyRightTabs({
    effect: (fn) => fn(),
    sidebarRightTabs: { register: (def) => registered.push(def) },
    slots: { inject: () => (fn) => fn(), register: (d) => d },
  })
  assert.equal(registered.length, 1, '右侧应只注册 1 个 pane tab')
})

test('客户端 rpc 遵守宿主网关 SRC 契约（payload.args.args 包一层、解包 result.value、错误字符串化）', async () => {
  const api = await fs.readFile(path.join(root, 'lib', 'client-src', '02-api.js'), 'utf8')
  assert.match(api, /payload:\s*\{\s*args:\s*\{\s*args:\s*merged \|\| \{\}\s*\}\s*\}/)
  assert.match(api, /nmContext\(\)/)
  assert.match(api, /\/easy-workspace\/api\/list/)
  assert.match(api, /isAdmin: id\.isAdmin, workspace: nmCurrentWorkspace\(id\)/)
  assert.match(api, /res\.value !== undefined \? res\.value/)
  assert.match(api, /if \(res && res\.ok === false\) throw new Error\(errText\(res\.error\)\)/)
})

test('主区导航收敛为一处：无重复 1-8 阶段排、高度铺满且内部滚动', async () => {
  const shell = await fs.readFile(path.join(root, 'lib', 'client-src', '04-shell.js'), 'utf8')
  const theme = await fs.readFile(path.join(root, 'lib', 'client-src', '01-theme.js'), 'utf8')
  assert.match(shell, /nm-pipe-item/) // 左侧唯一 1-8 pipeline
  assert.doesNotMatch(shell, /nm-stepdot/) // 不再有底部 8 个圆点
  assert.equal((shell.match(/STAGES\.map\(/g) || []).length, 0, '主区不应再重复铺 STAGES.map 阶段按钮')
  assert.match(shell, /onPickFiles/) // 上传入口
  assert.match(shell, /ProjectModal/) // 项目管理弹层
  assert.match(theme, /\.nm-lg-root\{[^}]*height:100%[^}]*overflow:hidden/)
  assert.match(theme, /\.nm-body\{[^}]*flex:1[^}]*min-height:0[^}]*overflow:hidden/)
  assert.match(theme, /\.nm-work\{display:flex;flex-direction:column;min-height:0;overflow:auto\}/)
})

test('正文块不铺裸命令，且已移除无用的指令弹层死代码', async () => {
  const dir = path.join(root, 'lib', 'client-src')
  for (const f of await fs.readdir(dir)) {
    if (!f.endsWith('.js') || f === '00-vendor.js' || !/^\d\d-block-/.test(f)) continue
    const src = await fs.readFile(path.join(dir, f), 'utf8')
    assert.doesNotMatch(src, /ToolHint|交给助手执行：/, `${f} 不应在正文铺命令条`)
  }
  const ui = await fs.readFile(path.join(dir, '03-ui.js'), 'utf8')
  const theme = await fs.readFile(path.join(dir, '01-theme.js'), 'utf8')
  assert.doesNotMatch(ui, /StageCmdModal/)
  assert.doesNotMatch(theme, /var STAGE_CMD/)
})

test('顶栏精简：仅工作区切换(所有用户可见，按 owner 过滤) + 刷新；人工确认门已移除', async () => {
  const shell = await fs.readFile(path.join(root, 'lib', 'client-src', '04-shell.js'), 'utf8')
  assert.match(shell, /var projects = \(status && status\.workspace_projects\) \|\| \[\]/)
  assert.match(shell, /!compact \? \(function \(\)/)
  assert.doesNotMatch(shell, /wsInfo\.isAdmin && \(wsInfo\.workspaces/)
  // 顶栏不再有项目下拉 / 项目… / 登记到工作台 / run 下拉 / 新建 run / 进度徽章 / 本阶段指令 / 确认本阶段
  assert.doesNotMatch(shell, /'项目…'/)
  assert.doesNotMatch(shell, /'登记到工作台'/)
  assert.doesNotMatch(shell, /'\+ 新建 run'/)
  assert.doesNotMatch(shell, /'⌘ 本阶段指令'/)
  assert.doesNotMatch(shell, /'进度 ' \+ doneCount/)
  assert.doesNotMatch(shell, /'确认本阶段'/)
  assert.doesNotMatch(shell, /rpc\('confirm'/)
  const api = await fs.readFile(path.join(root, 'lib', 'client-src', '02-api.js'), 'utf8')
  assert.match(api, /isAdmin \? list : list\.filter/)
  assert.match(api, /w\.ownerName === owner/)
  const status = await fs.readFile(path.join(root, 'lib', 'core', 'status.js'), 'utf8')
  assert.match(status, /workspaceProjects = workspace \? await projectsInWorkspace\(workspace, visibility\) : \[\]/)
})

test('当前工作区跟随 session 活跃项目，不取 /easy-workspace/api/list 的账号默认区', async () => {
  const api = await fs.readFile(path.join(root, 'lib', 'client-src', '02-api.js'), 'utf8')
  const shell = await fs.readFile(path.join(root, 'lib', 'client-src', '04-shell.js'), 'utf8')
  const st = await fs.readFile(path.join(root, 'lib', 'core', 'status.js'), 'utf8')
  const rpc = await fs.readFile(path.join(root, 'lib', 'core', 'rpc.js'), 'utf8')
  // 前端：仅手动覆盖才传 workspace，默认空（跟随 session）；/easy-workspace/api/list 只出 owner/isAdmin/workspaces
  assert.doesNotMatch(api, /defaultWorkspace/)
  assert.match(api, /function nmCurrentWorkspace\(ctx\) \{\s*\/\/.*\n\s*return nmWorkspaceOverride \|\| ''/)
  assert.match(shell, /nmWorkspaceOverride \|\| \(s && s\.workspace\) \|\| ''/)
  assert.match(shell, /当前会话工作区/)
  // 后端：当前工作区 = 活跃项目所在工作区；只读无 workspace 时沿用 activeProjectRoot
  assert.match(st, /const workspace = workspaceOfRoot\(root\)/)
  assert.match(rpc, /const active = await activeProjectRoot\(vis\)/)
})

test('左侧树=项目 → 讲什么(固定资产 01~04) / 怎么拍(决策稿 05~06 + 生成物 07~08)，无 run 层', async () => {
  const shell = await fs.readFile(path.join(root, 'lib', 'client-src', '04-shell.js'), 'utf8')
  const theme = await fs.readFile(path.join(root, 'lib', 'client-src', '01-theme.js'), 'utf8')
  assert.match(shell, /projTitle \? '▾ ' \+ projTitle/)
  assert.match(shell, /'讲什么 · 固定资产'/)
  assert.match(shell, /'怎么拍 · 决策稿 \/ 生成物'/)
  assert.match(shell, /'生成物 · 多 Take \/ 多版本'/)
  assert.match(shell, /STAGES\.filter\(function \(s\) \{ return s\.scope === 'project' \}\)\.map\(stageItem\)/)
  assert.match(shell, /function howChildren\(\)/)
  assert.match(shell, /'决策稿当前生效版 · 可回退'/)
  assert.match(shell, /'逐镜多 Take · 局部重拍'/)
  assert.match(shell, /'成片多版本 · 选一版交付'/)
  assert.doesNotMatch(shell, /runTimeLabel|nm-tree-run|setActiveRun|status\.runs|easy_run_start/)
  assert.match(theme, /\.nm-tree-group\{/)
  assert.match(theme, /easy_edit: 'L4', easy_version: 'L4'/)
})

test('项目弹层说明文件夹即真相、可登记任意工作区路径、权限绑工作区、不做定时轮询', async () => {
  const src = await fs.readFile(path.join(root, 'lib', 'client-src', '06-project-modal.js'), 'utf8')
  assert.match(src, /项目 = 工作区目录里的文件夹/)
  assert.match(src, /登记工作区/)
  assert.match(src, /targetWorkspace/)
  assert.match(src, /工作区: ' \+ \(p\.workspace/)
  assert.match(src, /权限绑在工作区/)
  const svc = await fs.readFile(path.join(root, 'lib', 'core', 'service.js'), 'utf8')
  assert.match(svc, /args\.targetWorkspace/)
  const shell = await fs.readFile(path.join(root, 'lib', 'client-src', '04-shell.js'), 'utf8')
  assert.doesNotMatch(shell, /setInterval\(loadAll/)
  const api = await fs.readFile(path.join(root, 'lib', 'client-src', '02-api.js'), 'utf8')
  assert.match(api, /workspaces: id\.workspaces \|\| \[\]/)
})

test('后端入口无未导入即使用的标识符（防 Host 插件加载失败 404）', async () => {
  for (const file of ['lib/index.js', 'lib/core/service.js', 'lib/core/rpc.js']) {
    const src = await fs.readFile(path.join(root, file), 'utf8')
    const imports = [...src.matchAll(/import\s+\{([^}]+)\}\s+from/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(/\s+as\s+/).pop()))
    const needs = file === 'lib/index.js'
      ? ['resolveRoot', 'registerMediaRoute', 'registerWorkbenchSkill', 'NewMediaService', 'markRemoteMethods', 'registerProjectPoint', 'projectStatus', 'registerWorkspace', 'listProjects']
      : file === 'lib/core/service.js'
        ? ['resolveRoot', 'resolveCwd', 'projectStatus', 'listProjects', 'createProject', 'switchProject', 'renameProject', 'archiveProject', 'restoreProject', 'registerWorkspace', 'uploadMaterials', 'identityOf']
        : ['resolveProjectRoot', 'activeProjectRoot', 'registerWorkspace', 'workspaceRoot', 'workspaceOfRoot', 'projectRootInWorkspace', 'activeProjectForWorkspace', 'createProject', 'DEFAULT_OWNER']
    for (const fn of needs) assert.ok(imports.includes(fn), `${fn} 未导入却在 ${file} 使用`)
  }
})

test('项目与登记 RPC 已注册且遵守签名约束', async () => {
  const src = await fs.readFile(path.join(root, 'lib', 'core', 'service.js'), 'utf8')
  for (const m of ['listProjects', 'createProject', 'switchProject', 'renameProject', 'archiveProject', 'restoreProject', 'scanProjects', 'uploadMaterial']) {
    assert.match(src, new RegExp(`async ${m}\\(args\\)`), `远程方法 ${m} 签名不符网关约束`)
  }
})

test('远程方法签名符合宿主网关约束（禁止解构/默认值/rest，防 status 被拒返回 error 对象）', async () => {
  const src = await fs.readFile(path.join(root, 'lib', 'core', 'service.js'), 'utf8')
  const block = src.match(/class NewMediaService extends TypertRemoteService \{([\s\S]*?)\n\}/)
  assert.ok(block, '未找到 NewMediaService')
  const methods = [...block[1].matchAll(/^\s*async\s+(\w+)\s*\(([^)]*)\)\s*\{/gm)]
  assert.ok(methods.length >= 11, '远程方法数量不足')
  for (const [, name, params] of methods) {
    assert.ok(/^\s*args\s*$/.test(params), `${name} 参数须为唯一标识符 args，实际：(${params})`)
  }
})

test('文件夹即单一真相、登记表只存工作区路径(v2)、权限绑工作区', async () => {
  const projects = await fs.readFile(path.join(root, 'lib', 'core', 'projects.js'), 'utf8')
  assert.match(projects, /defaultRootDir\(cwd\)/)
  assert.match(projects, /projectRootInWorkspace/)
  assert.match(projects, /workspaceProjectsRoot/)
  assert.match(projects, /export async function discoverProjects/)
  assert.match(projects, /export async function registerWorkspace/)
  assert.match(projects, /export function visibleWorkspaces/)
  assert.match(projects, /export function workspaceOwnerOf/)
  assert.match(projects, /version: 2, workspaces: \[\]/)
  assert.doesNotMatch(projects, /PROJECTS_HOME/)
  assert.doesNotMatch(projects, /adoptProject/)
  const status = await fs.readFile(path.join(root, 'lib', 'core', 'status.js'), 'utf8')
  assert.doesNotMatch(status, /项目尚未初始化：请先执行 easy_source_parse/)
  assert.match(status, /workspace_projects/)
  assert.match(status, /workspaceOwners/)
  const owner = await fs.readFile(path.join(root, 'lib', 'core', 'owner.js'), 'utf8')
  assert.match(owner, /dsh-easy-newmedia\.projects/)
  assert.match(owner, /registerPoints/)
  assert.match(owner, /workspaceOwnersOf/)
})

test('client-src 业务文件均 ≤300 行', async () => {
  const dir = path.join(root, 'lib', 'client-src')
  for (const f of await fs.readdir(dir)) {
    if (!f.endsWith('.js') || f === '00-vendor.js') continue
    const lines = (await fs.readFile(path.join(dir, f), 'utf8')).split('\n').length
    assert.ok(lines <= 300, `${f} 有 ${lines} 行，超过 300 行上限`)
  }
})

test('core 后端文件均 ≤300 行', async () => {
  const dir = path.join(root, 'lib', 'core')
  for (const f of await fs.readdir(dir)) {
    if (!f.endsWith('.js')) continue
    const lines = (await fs.readFile(path.join(dir, f), 'utf8')).split('\n').length
    assert.ok(lines <= 300, `${f} 有 ${lines} 行，超过 300 行上限`)
  }
})

test('块内不重复阶段标题、不铺「请让助手执行」命令提示、compact 侧栏保持竖排', async () => {
  const dir = path.join(root, 'lib', 'client-src')
  const stageTitles = ['01 原始材料', '02 故事剧本', '03 资产设定', '05 导演规划', '06 分镜列表', '07 画面生成', '08 合成导出']
  for (const f of await fs.readdir(dir)) {
    if (!/^\d\d-block-/.test(f)) continue
    const src = await fs.readFile(path.join(dir, f), 'utf8')
    assert.doesNotMatch(src, /请让助手执行|让助手执行|或让助手执行/, `${f} 不应铺给助手看的命令提示`)
    for (const t of stageTitles) assert.doesNotMatch(src, new RegExp(`nm-title['"], '${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`), `${f} 不应重复顶栏阶段标题`)
  }
  const theme = await fs.readFile(path.join(dir, '01-theme.js'), 'utf8')
  assert.match(theme, /data-nm-compact="1"\] \.nm-body\{grid-template-columns:126px 1fr/)
  assert.match(theme, /data-nm-compact="1"\] \.nm-pipe\{flex-direction:column/)
})

test('只读 RPC 默认不凭空建项目（文件夹在就是有项目，没有就是没有），仅工具执行显式建', async () => {
  const rpcSrc = await fs.readFile(path.join(root, 'lib', 'core', 'rpc.js'), 'utf8')
  assert.match(rpcSrc, /if \(opts\.noCreate !== false\) return ''/)
  const idx = await fs.readFile(path.join(root, 'lib', 'index.js'), 'utf8')
  assert.match(idx, /noCreate: false/)
  const st = await fs.readFile(path.join(root, 'lib', 'core', 'status.js'), 'utf8')
  assert.match(st, /if \(!root \|\| !\(await readProject\(root\)\)\)/)
})

test('历史版本回退独立保留，字段编辑统一走各阶段中文表单，editObject 遵守网关签名', async () => {
  const ui = await fs.readFile(path.join(root, 'lib', 'client-src', '03b-object-editor.js'), 'utf8')
  const shell = await fs.readFile(path.join(root, 'lib', 'client-src', '04-shell.js'), 'utf8')
  const svc = await fs.readFile(path.join(root, 'lib', 'core', 'service.js'), 'utf8')
  const idx = await fs.readFile(path.join(root, 'lib', 'index.js'), 'utf8')
  const skill = await fs.readFile(path.join(root, 'SKILL.md'), 'utf8')
  assert.match(ui, /function ObjectEditModal/)
  for (const key of ['L0', 'L1', 'L2', 'L3', "'L1.5'", 'L4', 'L5', 'L6']) {
    assert.ok(ui.includes(key + ': { base:'), `${key} 缺少层元数据`)
  }
  assert.match(ui, /rpc\('snapshots'/)
  assert.match(ui, /rpc\('revertSnapshot'/)
  assert.doesNotMatch(ui, /对象集合/)
  assert.doesNotMatch(ui, /JSON 高阶/)
  assert.doesNotMatch(ui, /rpc\('editObject'/)
  assert.match(shell, /'⟳ 历史版本'/)
  assert.match(shell, /h\(ObjectEditModal/)
  assert.match(svc, /async editObject\(args\)/)
  assert.match(svc, /async snapshots\(args\)/)
  assert.match(svc, /async revertSnapshot\(args\)/)
  assert.match(idx, /name: 'easy_edit'/)
  assert.match(skill, /easy_edit/)
  assert.doesNotMatch(skill, /baseRunId|easy_run_start/)
})

test('v1.5 对象级版本模型：去 runs/run 全量版本，library/plan/shots/output + easy_version', async () => {
  const paths = await fs.readFile(path.join(root, 'lib', 'core', 'paths.js'), 'utf8')
  const store = await fs.readFile(path.join(root, 'lib', 'core', 'store.js'), 'utf8')
  const objects = await fs.readFile(path.join(root, 'lib', 'core', 'objects.js'), 'utf8')
  const st = await fs.readFile(path.join(root, 'lib', 'core', 'status.js'), 'utf8')
  const idx = await fs.readFile(path.join(root, 'lib', 'index.js'), 'utf8')
  const design = await fs.readFile(path.join(root, 'DESIGN.md'), 'utf8')
  assert.match(paths, /ASSET_LAYERS = new Set\(\['L0', 'L1', 'L2', 'L3'\]\)/)
  assert.match(paths, /DECISION_LAYERS = new Set\(\['L1\.5', 'L4'\]\)/)
  assert.match(paths, /export function planDir/)
  assert.match(paths, /export function shotDir/)
  assert.match(paths, /export function outputDir/)
  assert.match(store, /migrateLegacyRuns/)
  assert.match(objects, /export async function appendTake/)
  assert.match(objects, /export async function appendVersion/)
  assert.match(objects, /export async function revertSnapshot/)
  assert.match(objects, /export async function versionAction/)
  assert.match(st, /schema_version: 3/)
  assert.match(st, /shot_takes: shotTakes, versions, stale/)
  assert.match(idx, /name: 'easy_version'/)
  assert.doesNotMatch(idx, /easy_run_start|easy_layer_edit|paramRunId/)
  assert.doesNotMatch(store, /baseRunId|runJsonPath|listRuns/)
  assert.match(design, /附录：v1\.5 终版重构/)
})
