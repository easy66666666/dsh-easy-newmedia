// 大屏主区：顶栏仅工作区切换 + 刷新；左侧「项目 → 讲什么 / 怎么拍」树 + 阶段工作区 + 底部翻页 + apply 注册
// 注意：本文件在 10-* ~ 70-* 块文件之前拼装，不能在顶层求值 Block 变量，
// 必须延迟到函数执行时（此时所有 var 已赋值）再查表。
function stageBlock(key) {
  var map = { L1: BlockStory, L2: BlockAssets, 'L1.5': BlockDirector, L4: BlockStoryboard, L5: BlockVisual, L6: BlockCompose }
  return map[key] || BlockAssets
}

function MainPanel(props) {
  var ctx = props.ctx
  var compact = Boolean(props.compact)
  var theme = injectPanelTheme()
  var state = useState('L2'), stage = state[0], setStage = state[1]
  var subState = useState('实体'), sub = subState[0], setSub = subState[1]
  var statusState = useState(null), status = statusState[0], setStatus = statusState[1]
  var detail = useState({}), layers = detail[0], setLayers = detail[1]
  var lbState = useState(''), lb = lbState[0], lbSet = lbState[1]
  var cmpState = useState(null), compare = cmpState[0], cmpSet = cmpState[1]
  var pvState = useState(null), preview = pvState[0], pvSet = pvState[1]
  var presetState = useState('standard768'), preset = presetState[0], setPreset = presetState[1]
  var previewShot = useState(1), pShot = previewShot[0], setPShot = previewShot[1]
  var selectedShot = useState(1), selShot = selectedShot[0], setSelShot = selectedShot[1]
  var projModal = useState(false), projOpen = projModal[0], setProjOpen = projModal[1]
  var editModal = useState(false), editOpen = editModal[0], setEditOpen = editModal[1]
  var editFocus = useState({}), focus = editFocus[0], setFocus = editFocus[1]
  var formState = useState(null), formCfg = formState[0], setFormCfg = formState[1]
  var jumpFilterState = useState(''), jumpFilter = jumpFilterState[0], setJumpFilter = jumpFilterState[1], uploadBusy = useState(false), upBusy = uploadBusy[0], setUpBusy = uploadBusy[1], describeBusyState = useState(false), describeBusy = describeBusyState[0], setDescribeBusy = describeBusyState[1]
  var toastState = useState(''), toast = toastState[0], setToast = toastState[1], errState = useState(''), err = errState[0], setErr = errState[1]
  var wsState = useState({ workspaces: [], current: '', isAdmin: false, owner: '' }), wsInfo = wsState[0], setWsInfo = wsState[1]
  var fileRef = useRef(null)

  function notify(msg) { setToast(msg); setTimeout(function () { setToast('') }, 3200) }
  function loadAll() {
    var params = {}
    return rpc('status', params).then(function (s) {
      setStatus(s)
      // 当前工作区 = 后端按会话 cwd / 活跃项目反推的工作区；手动切换值优先。
      setWsInfo(function (prev) {
        var cur = nmWorkspaceOverride || (s && s.workspace) || ''
        return Object.assign({}, prev, { current: cur })
      })
      setErr(s && s.error && !s.empty ? errText(s.error) : '')
      var jobs = [
        ['parse', 'L0', 'parse_job.json'],
        ['story', 'L1', 'story_script.json'],
        ['entities', 'L2', 'entities.json'],
        ['voices', 'L3', 'voice_bindings.json'],
        ['director', 'L1.5', 'director_plan.json'],
        ['storyboard', 'L4', 'storyboard.json'],
      ]
      return Promise.all(jobs.map(function (j) {
        return rpc('getLayer', { layer: j[1], base: j[2] })
          .then(function (r) { return [j[0], r && r.data] }).catch(function () { return [j[0], null] })
      })).then(function (pairs) {
        var next = {}
        for (var i = 0; i < pairs.length; i++) next[pairs[i][0]] = pairs[i][1]
        // 生成物：逐镜取当前选中 Take 的 meta，成片取当前选中版本，供既有块展示。
        var recs = {}
        var shotTakes = (s && s.shot_takes) || []
        for (var si = 0; si < shotTakes.length; si++) {
          var t = shotTakes[si].takes || []
          var chosen = t.find(function (x) { return x.selected }) || t[t.length - 1]
          recs[shotTakes[si].shot_no] = chosen || {}
        }
        next.visualRecords = recs
        var versions = (s && s.versions) || []
        next.compose = versions.find(function (v) { return v.selected }) || versions[versions.length - 1] || {}
        return next
      })
    }).then(function (next) {
      setLayers(next)
    }).catch(function (e) { setErr(errText(e)) })
  }
  // 不做定时轮询：打开工作台/右侧 tab 时读一次，其余靠聊天执行工具后点「刷新」或操作回填。
  useEffect(function () {
    nmWorkspaces().then(function (w) { setWsInfo(function (prev) { return Object.assign({}, w, { current: prev.current || w.current }) }) }).catch(function () {})
    loadAll()
  }, [])
  function goStage(key, subKey, filter) {
    setStage(key)
    if (filter !== undefined) setJumpFilter(filter || '')
    var firstSub = subKey || (key === 'L2' ? '实体' : (key === 'L1.5' ? '分场表' : (key === 'L5' ? '逐镜视频' : '')))
    var meta = STAGE_BY_KEY[key]
    setSub(firstSub || (meta && meta.sub && meta.sub[0] ? meta.sub[0] : ''))
  }
  function runAction(fn) {
    setErr('')
    return fn().then(function (res) { notify('已更新'); loadAll(); if (res && res.gaps) pvSet(res) })
      .catch(function (e) { setErr(errText(e)); notify(errText(e)) })
  }
  function onUpload(files) {
    if (!files || !files.length) return
    setUpBusy(true)
    setErr('')
    var tasks = Array.prototype.slice.call(files).map(function (f) {
      return new Promise(function (resolve, reject) {
        var rd = new FileReader()
        rd.onload = function () { resolve({ name: f.name, base64: String(rd.result || '') }) }
        rd.onerror = function () { reject(new Error('读取失败：' + f.name)) }
        rd.readAsDataURL(f)
      })
    })
    return Promise.all(tasks).then(function (payloads) {
      return rpc('uploadMaterial', { files: payloads })
    }).then(function (res) {
      if (res && res.ok === false) setErr(errText(res.error))
      else notify('上传并解析完成：' + (res.unit_count || 0) + ' 个 units')
      loadAll()
    }).catch(function (e) { setErr(errText(e)); notify(errText(e)) })
      .finally(function () { setUpBusy(false) })
  }
  function openEdit(focusObj) { setFocus(focusObj || {}); setEditOpen(true) }
  var idx = STAGES.findIndex(function (s) { return s.key === stage })
  var meta = STAGE_BY_KEY[stage] || STAGES[0]
  var sb = layers.storyboard || {}
  var Block = stageBlock(stage)
  var confirmed = (status && status.confirmations) || {}
  function stageReady(s) {
    var l = status && status.layers && status.layers[s.key]
    return Boolean(confirmed[s.key] || (l && l.ready))
  }
  var doneCount = STAGES.filter(stageReady).length
  var projects = (status && status.workspace_projects) || []
  var curProj = (status && status.project) || null
  var projTitle = curProj ? (curProj.title || '未命名项目') : ''
  var shotTakes = (status && status.shot_takes) || []
  var versions = (status && status.versions) || []
  var snapshots = (status && status.snapshots) || []
  var common = {
    status: status, library: (status && status.library) || {},
    parseItems: (layers.parse && layers.parse.items) || [],
    units: (layers.parse && layers.parse.units) || [],
    story: layers.story, entities: layers.entities, voices: layers.voices,
    director: layers.director, storyboard: layers.storyboard, compose: layers.compose,
    visualRecords: layers.visualRecords || {},
    shotTakes: shotTakes, versions: versions, snapshots: snapshots,
    sub: sub, setSub: setSub, onLightbox: lbSet, notify: notify,
    selectedShot: selShot, setSelectedShot: setSelShot,
    preset: preset, setPreset: setPreset,
    previewShot: pShot, setPreviewShot: setPShot, previewResult: preview,
    onUpload: onUpload, uploadBusy: upBusy, onPickFiles: function () { fileRef.current && fileRef.current.click() },
    onCompare: function (rec, s) { cmpSet({ ...(rec || {}), shot_no: (rec && rec.shot_no) || (s && s.shot_no) }) },
    onPreview: function (no) {
      runAction(function () { return rpc('preview', { shot_no: no, preset: preset }) })
    },
    onToggleUsage: function (assetId, usage) {
      runAction(function () { return rpc('markAssetUsage', { assetIds: [assetId], usage: [usage], mode: 'remove' }) })
    },
    onSelectTake: function (shotNo, take) {
      runAction(function () { return rpc('selectTake', { shot_no: shotNo, take: take }) })
    },
    onSelectVersion: function (version) {
      runAction(function () { return rpc('selectVersion', { version: version }) })
    },
    onEditObject: function (opts) {
      return runAction(function () { return rpc('editObject', opts) })
    },
    onOpenEdit: function (focusObj) { openEdit(focusObj) },
    // 可视化表单编辑入口：每个块传自己的字段定义与保存回调，不摊 JSON。
    onFormEdit: function (cfg) { setFormCfg(cfg || null) },
    onUpdateAsset: function (id, patch) { return runAction(function () { return rpc('updateAsset', { assetId: id, patch: patch }) }) },
    describeBusy: describeBusy, onDescribeAssets: function (ids, force) { return runDescribeAction({ setDescribeBusy: setDescribeBusy, setErr: setErr, notify: notify, loadAll: loadAll }, ids, force) },
    onAudioRef: function (patch) { return runAction(function () { return rpc('audioRef', patch || {}) }) },
    onReviewSettingImages: function (items) { return runAction(function () { return rpc('reviewSettingImages', { items: items }) }) },
    entityFilter: jumpFilter,
    onGoAssetSub: function (subKey) { goStage('L2', subKey || '实体') },
    onJump: function (subKey, entityId) { goStage('L2', subKey, entityId || '') },
  }

  function stageItem(s) {
    var info = status && status.layers && status.layers[s.key]
    var hint = s.scope === 'plan' ? (info && info.history_count ? '历史 ' + info.history_count : '生效版')
      : s.scope === 'shots' ? (info && info.version_count ? info.version_count + ' Take' : '')
      : s.scope === 'output' ? (info && info.version_count ? info.version_count + ' 版' : '') : ''
    return h('div', { key: s.key, className: 'nm-pipe-item' + (stage === s.key ? ' nm-pipe-item--active' : ''), onClick: function () { goStage(s.key) } },
      h('Dot', { tone: stageReady(s) ? 'ok' : (stage === s.key ? 'active' : '') }),
      h('span', {}, s.num + ' ' + s.label),
      h('div', { className: 'nm-spacer' }),
      hint ? h('span', { className: 'nm-sub' }, hint) : (stageReady(s) ? h('span', { className: 'nm-sub' }, '✓') : null))
  }

  function howChildren() {
    var out = []
    STAGES.filter(function (s) { return s.scope === 'plan' }).forEach(function (s) { out.push(stageItem(s)) })
    out.push(h('div', { key: 'grp-product', className: 'nm-tree-group', style: { marginTop: 6 } }, '生成物 · 多 Take / 多版本'))
    STAGES.filter(function (s) { return s.scope === 'shots' || s.scope === 'output' }).forEach(function (s) { out.push(stageItem(s)) })
    return out
  }
  // 左侧一棵树：项目（人起名） → 讲什么（固定资产 01~04）/ 怎么拍（决策稿 05~06 + 生成物 07~08）。
  var tree = h('div', { className: 'nm-card nm-pipe' },
    h('div', { className: 'nm-row', style: { margin: '8px 0 2px' } },
      h('span', { className: 'nm-pipe-group', style: { margin: 0, flex: 1, fontSize: 12 } }, projTitle ? '▾ ' + projTitle : '项目（当前工作区）'),
      Btn({ sm: true, title: '新建/重命名/归档项目、登记工作区路径', onClick: function () { setProjOpen(true) } }, '⋯')),
    h('div', { className: 'nm-tree-group' }, '讲什么 · 固定资产'),
    STAGES.filter(function (s) { return s.scope === 'project' }).map(stageItem),
    h('div', { className: 'nm-tree-group', style: { marginTop: 8 } }, '怎么拍 · 决策稿 / 生成物'),
    projects.length ? howChildren() : h('div', { className: 'nm-pipe-hint' }, '暂无项目'),
    h('div', { style: { marginTop: 10 } },
      h('div', { className: 'nm-sub' }, '全局进度 ' + doneCount + '/' + STAGES.length),
      h('div', { className: 'nm-bar', style: { marginTop: 5 } },
        h('i', { style: { width: (doneCount / STAGES.length * 100) + '%' } }))))
  var curLayer = (status && status.layers && status.layers[stage]) || {}
  var scopeLabel = meta.scope === 'project' ? '固定资产 · 全片复用'
    : meta.scope === 'plan' ? '决策稿当前生效版 · 可回退'
    : meta.scope === 'shots' ? '逐镜多 Take · 局部重拍'
    : '成片多版本 · 选一版交付'
  return h('div', { className: 'nm-lg-root', 'data-nm-theme': theme, 'data-nm-compact': compact ? '1' : undefined },
    h('div', { className: 'nm-card nm-topbar' },
      h('span', { className: 'nm-title' }, '◈ 新媒体工作台'),
      // 当前工作区跟随 session（后端反推），账号列表仅作权限/映射与快捷切换；右侧 compact 不显示下拉。
      !compact ? (function () {
        var opts = (wsInfo.workspaces || []).slice()
        var cur = status && status.workspace
        if (cur && !opts.some(function (w) { return w.path === cur })) {
          opts.unshift({ id: 'session', path: cur, name: '当前会话工作区' })
        }
        if (opts.length > 1) return h('select', {
          className: 'nm-select', value: wsInfo.current || '', title: '当前工作区（跟随当前会话，项目产物落在此目录）',
          onChange: function (e) {
            nmSetWorkspace(e.target.value)
            setWsInfo(Object.assign({}, wsInfo, { current: e.target.value }))
            runAction(loadAll)
          },
        }, opts.map(function (w) {
          return h('option', { key: w.id, value: w.path }, (w.ownerName || w.name || '工作区') + (w.name ? ' · ' + w.name : ''))
        }))
        return h('span', { className: 'nm-sub', title: '当前会话工作区' }, shortPath(cur || wsInfo.current))
      })() : null,
      h('div', { className: 'nm-spacer' }),
      Btn({ sm: true, onClick: loadAll }, '刷新')),
    err ? h('div', { className: 'nm-card' }, Badge({ tone: 'err' }, '错误'), h('span', { style: { marginLeft: 8, fontSize: 12 } }, err)) : null,
    status && status.empty ? h('div', { className: 'nm-card nm-row' },
      Badge({ tone: 'accent' }, '当前工作区还没有项目'),
      h('span', { className: 'nm-sub' }, status.workspace || '选择工作区'),
      h('div', { className: 'nm-spacer' }),
      Btn({ primary: true, sm: true, onClick: function () { setProjOpen(true) } }, '新建项目')) : null,

    h('div', { className: 'nm-body' },
      tree,
      h('div', { className: 'nm-card nm-work' },
        h('div', { className: 'nm-row', style: { marginBottom: 12 } },
          h('span', { className: 'nm-title', style: { fontSize: 15 } }, meta.num + ' ' + meta.title),
          h('div', { className: 'nm-spacer' }),
          curLayer.stale ? Badge({ tone: 'warn' }, '下游待复核') : null,
          Badge({ tone: meta.scope === 'project' ? 'accent' : '' }, scopeLabel),
          Btn({ sm: true, title: '历史快照回退（字段编辑请用各阶段页内的中文表单）', onClick: function () { openEdit({}) } }, '⟳ 历史版本')),
        h(Block, common))),

    h('div', { className: 'nm-card nm-stepbar' },
      Btn({ sm: true, disabled: idx <= 0, onClick: function () { goStage(STAGES[Math.max(0, idx - 1)].key) } },
        '← 上一步' + (idx > 0 ? '（' + STAGES[idx - 1].label + '）' : '')),
      h('span', { className: 'nm-sub' }, meta.num + ' / ' + String(STAGES.length).padStart(2, '0') + ' · ' + meta.label),
      Btn({ sm: true, disabled: idx >= STAGES.length - 1, onClick: function () { goStage(STAGES[Math.min(STAGES.length - 1, idx + 1)].key) } },
        '下一步 →' + (idx < STAGES.length - 1 ? '（' + STAGES[idx + 1].label + '）' : ''))),

    h('input', { ref: fileRef, type: 'file', multiple: true,
      accept: '.pdf,.png,.jpg,.jpeg,.webp,.gif,.bmp,.heic,.txt,.md,.markdown,.json',
      style: { display: 'none' },
      onChange: function (e) { onUpload(e.target.files); e.target.value = '' } }),
    h(Lightbox, Array.isArray(lb) ? { paths: lb, onClose: function () { lbSet('') } } : { path: lb, onClose: function () { lbSet('') } }),
    h(PromptCompareModal, { open: Boolean(compare), record: compare, theme: theme, notify: notify, onClose: function () { cmpSet(null) } }),
    h(ProjectModal, { open: projOpen, theme: theme, notify: notify, onClose: function () { setProjOpen(false) }, onChanged: loadAll }),
    h(ObjectEditModal, { open: editOpen, stage: stage, status: status, focus: focus, stageTitle: meta.num + ' ' + meta.title, theme: theme, notify: notify, onClose: function () { setEditOpen(false) }, onChanged: loadAll }),
    h(FormModal, Object.assign({ open: Boolean(formCfg), theme: theme, onClose: function () { setFormCfg(null) } }, formCfg || {})),
    toast ? h('div', { className: 'nm-card nm-toast nm-lg-root', 'data-nm-theme': theme }, toast) : null
  )
}

function apply(ctx) {
  ctx.effect(function () {
    return ctx.slots.inject('main', function () {
      return ctx.slots.register({ name: 'main', key: MAIN_KEY }, function () { return h(MainPanel, { ctx: ctx }) })
    })
  }, 'newmedia: main panel')
  ctx.effect(function () {
    return ctx.slots.inject('sidebar.panellist', function () {
      return ctx.slots.register(
        { name: 'sidebar.panellist', id: MAIN_KEY, order: -30, label: function () { return '新媒体工作台' } },
        function WorkbenchIcon() { return h('span', { title: '新媒体工作台', style: { fontSize: 16 } }, '◈') }
      )
    })
  }, 'newmedia: sidebar entry')
  if (typeof applyRightTabs === 'function') applyRightTabs(ctx)
  ctx.effect(function () {
    return ctx.slots.inject('tool.call.toolview', function* () {
      for (var k in TOOL_STAGE_MAP) {
        if (!Object.prototype.hasOwnProperty.call(TOOL_STAGE_MAP, k)) continue
        yield ctx.slots.register({ name: 'tool.call.toolview', key: k, inject: function () {
          return { openStage: function () {
            try { if (ctx.sidebarRight && ctx.sidebarRight.openResource) ctx.sidebarRight.openResource(RIGHT_ADDRESS) } catch (e) { /* ignore */ }
          } }
        } }, function ToolView() {
          return h('span', { className: 'nm-badge nm-badge--accent', style: { fontSize: 11, padding: '4px 10px' } }, '◈ 新媒体工作台已更新')
        })
      }
    })
  }, 'newmedia: tool call reveals right tab')
}
