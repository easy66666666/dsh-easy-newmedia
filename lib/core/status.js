// dsh-easy-newmedia — 横切状态工具：一次读回项目固定资产、决策稿当前生效版、逐镜 Take、成片版本、历史快照与待复核标记。
import {
  readProject, readLibrary, readLayer, LAYER_CATEGORY, ASSET_LAYERS,
  STAGES, LAYER_LABEL,
} from './store.js'
import {
  listSnapshots, listTakes, listVersions, readStale,
} from './objects.js'
import { confirmationState, nextUnconfirmedStage, summarizeGates } from './selfcheck.js'
import { listProjects, projectsInWorkspace, workspaceOfRoot } from './projects.js'

async function shotTakeSummary(root, shotNo) {
  return { shot_no: Number(shotNo), takes: await listTakes(root, shotNo) }
}

export async function projectStatus(root, opts = {}) {
  const visibility = {
    owner: opts.owner || '', isAdmin: opts.isAdmin === true,
    workspaceOwners: opts.workspaceOwners, workspaces: opts.workspaces,
  }
  const projectList = await listProjects(visibility)
  if (!root || !(await readProject(root))) {
    return {
      ok: false, empty: true, schema_version: 3,
      error: '当前工作区还没有项目，请点「新建项目」或「登记工作区到工作台」',
      root: root || '', workspace: opts.workspace || '',
      projects: projectList.projects, activeProjectId: projectList.activeProjectId,
      owner: visibility.owner, isAdmin: visibility.isAdmin,
    }
  }
  const project = await readProject(root)
  // 当前工作区 = 当前项目所在工作区（由会话 cwd 决定），绝不取账号默认区。
  const workspace = workspaceOfRoot(root)
  const workspaceProjects = workspace ? await projectsInWorkspace(workspace, visibility) : []
  const lib = await readLibrary(root)
  const units = (await readLayer(root, 'L0', '', 'units.json')) || []
  const story = await readLayer(root, 'L1', '', 'story_script.json')
  const entities = await readLayer(root, 'L2', '', 'entities.json')
  const voices = await readLayer(root, 'L3', '', 'voice_bindings.json')
  const director = await readLayer(root, 'L1.5')
  const storyboard = await readLayer(root, 'L4')
  const versions = await listVersions(root)
  const selectedVersion = versions.find((v) => v.selected) || versions[versions.length - 1]
  const snapshots = await listSnapshots(root)
  const stale = await readStale(root)
  const gates = storyboard?.gates || {}
  const shotNos = (storyboard?.shots || []).map((s) => Number(s.shot_no))
  const shotTakes = await Promise.all(shotNos.map((no) => shotTakeSummary(root, no)))
  const totalTakes = shotTakes.reduce((n, s) => n + s.takes.length, 0)
  const layers = {}
  for (const s of STAGES) {
    const ready = s === 'L0' ? units.length > 0
      : s === 'L1' ? Boolean(story?.story_script)
      : s === 'L2' ? Boolean(entities?.entities?.length)
      : s === 'L3' ? Boolean(voices?.bindings?.length)
      : s === 'L1.5' ? Boolean(director?.director_plan)
      : s === 'L4' ? Boolean(storyboard?.shots?.length)
      : s === 'L5' ? totalTakes > 0
      : versions.length > 0
    const history_count = snapshots.filter((h) => h.layer === s).length
    layers[s] = {
      label: LAYER_LABEL[s], category: LAYER_CATEGORY[s],
      scope: ASSET_LAYERS.has(s) ? 'project' : (s === 'L1.5' || s === 'L4') ? 'plan' : s === 'L5' ? 'shots' : 'output',
      ready, ok: ready ? (s === 'L4' ? storyboard?.ok !== false : true) : false,
      stale: Boolean(stale[s]), history_count,
      version_count: (s === 'L1.5' || s === 'L4') ? history_count + (ready ? 1 : 0)
        : s === 'L5' ? totalTakes : s === 'L6' ? versions.length : 0,
    }
  }
  return {
    ok: true, schema_version: 3, root, project,
    workspace, owner: project.owner || 'default', isAdmin: visibility.isAdmin,
    projects: projectList.projects, activeProjectId: projectList.activeProjectId,
    workspace_projects: workspaceProjects,
    library: {
      path: `${root}/library/library.json`,
      assets: lib.assets || [],
      asset_count: (lib.assets || []).length,
      setting_count: (lib.assets || []).filter((a) => (a.usage || []).includes('setting')).length,
      overlay_count: (lib.assets || []).filter((a) => (a.usage || []).includes('overlay')).length,
    },
    counts: {
      units: units.length, beats: story?.story_script?.beats?.length || 0,
      entities: entities?.entities?.length || 0, voices: voices?.bindings?.length || 0,
      scenes: director?.director_plan?.scenes?.length || 0,
      shots: storyboard?.shots?.length || 0,
      duration_sec: storyboard?.total_duration_sec || 0,
      takes: totalTakes, versions: versions.length,
    },
    gates, gate_summary: summarizeGates(gates),
    confirmations: confirmationState({ project, run: {} }),
    next_unconfirmed: nextUnconfirmedStage({ project, run: {} }),
    artifacts: {
      story_script: story?.path || '', entities: entities?.path || '',
      voice_bindings: voices?.path || '', director_plan: director?.path || '',
      storyboard: storyboard?.path || '', final_video: selectedVersion?.path || '',
    },
    snapshots, shot_takes: shotTakes, versions, stale,
    layers,
  }
}
