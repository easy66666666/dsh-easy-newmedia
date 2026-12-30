// 项目管理弹层：新建 / 切换 / 重命名 / 归档（移出 projects/ 到 .trash/）/ 恢复 / 登记工作区路径。
function ProjectModal(props) {
  var open = props.open
  var theme = props.theme
  var notify = props.notify
  var onChanged = props.onChanged
  var st = useState(null), data = st[0], setData = st[1]
  var titleState = useState(''), newTitle = titleState[0], setNewTitle = titleState[1]
  var wsState = useState(''), wsPath = wsState[0], setWsPath = wsState[1]
  var editState = useState(null), edit = editState[0], setEdit = editState[1]
  var errState = useState(''), err = errState[0], setErr = errState[1]
  var trashState = useState(false), showTrash = trashState[0], setShowTrash = trashState[1]

  function load() {
    rpc('listProjects', { includeDeleted: showTrash }).then(function (d) { setData(d); setErr('') })
      .catch(function (e) { setErr(errText(e)) })
  }
  useEffect(function () { if (open) load() }, [open, showTrash])

  function act(fn) {
    setErr('')
    return fn().then(function (r) {
      if (r && r.ok === false) { setErr(errText(r.error)); return }
      load()
      if (onChanged) onChanged(r)
      notify && notify('已更新')
    }).catch(function (e) { setErr(errText(e)) })
  }

  var projects = ((data && data.projects) || []).filter(function (p) { return showTrash ? Boolean(p.deletedAt) : !p.deletedAt })

  return h(Modal, { open: open, onClose: props.onClose, title: '项目管理', theme: theme },
    h('div', { className: 'nm-card', style: { marginBottom: 10, fontSize: 12, lineHeight: 1.6 } },
      h('div', { style: { fontWeight: 600, marginBottom: 4 } }, '项目 = 工作区目录里的文件夹，文件夹在就有、不在就没有'),
      h('div', { className: 'nm-sub' }, '每个项目存 <工作区>/dsh-easy-newmedia/projects/<项目>/（含 project.json 与各层 json），标题/统计都从项目自己的 json 读。宿主列出的工作区切换时会自动扫描目录、无需登记；若某个工作区不在宿主列表里（历史工作区/无账号系统/管理员手动指定），在下方填绝对路径「登记工作区」补进 ~/.dsh/dsh-easy-newmedia/projects.json 即可。权限绑在工作区，管理员看全部。')),
    err ? h('div', { className: 'nm-card', style: { marginBottom: 10 } }, Badge({ tone: 'err' }, err)) : null,
    h('div', { className: 'nm-row', style: { marginBottom: 12 } },
      h('input', {
        className: 'nm-input', style: { flex: 1, minWidth: 180 },
        placeholder: '新项目名称（如：入院必看宣教片）',
        value: newTitle, onChange: function (e) { setNewTitle(e.target.value) },
      }),
      Btn({ primary: true, onClick: function () {
        return act(function () { return rpc('createProject', { title: newTitle }) })
          .then(function () { setNewTitle('') })
      } }, '+ 新建项目'),
      h('div', { className: 'nm-spacer' }),
      Btn({ sm: true, onClick: function () { setShowTrash(!showTrash) } }, showTrash ? '返回项目列表' : '回收站')),
    h('div', { className: 'nm-row', style: { marginBottom: 12 } },
      h('input', {
        className: 'nm-input', style: { flex: 1, minWidth: 220 },
        placeholder: '工作区绝对路径（补宿主列表之外的工作区，留空则登记当前工作区）',
        value: wsPath, onChange: function (e) { setWsPath(e.target.value) },
      }),
      Btn({ sm: true, title: '把工作区路径补进登记表，目录下的项目自动扫出', onClick: function () {
        return act(function () { return rpc('scanProjects', wsPath.trim() ? { targetWorkspace: wsPath.trim() } : {}) })
          .then(function () { setWsPath('') })
      } }, '登记工作区')),

    h('div', { className: 'nm-list' }, projects.length ? projects.map(function (p) {
      var c = p.counts || {}
      return h('div', { key: p.id, className: 'nm-card', style: { marginBottom: 8 } },
        h('div', { className: 'nm-row' },
          p.active && !showTrash ? Badge({ tone: 'accent' }, '当前') : null,
          edit && edit.id === p.id
            ? h('input', {
              className: 'nm-input', style: { flex: 1 },
              value: edit.title || '', onChange: function (e) { setEdit({ id: p.id, title: e.target.value }) },
            })
            : h('span', { style: { fontWeight: 600, fontSize: 13 } }, p.title || '未命名项目'),
          h('div', { className: 'nm-spacer' }),
          !showTrash ? Btn({ sm: true, primary: !p.active, onClick: function () {
            return act(function () { return rpc('switchProject', { projectId: p.id }) })
          } }, p.active ? '已打开' : '打开') : null,
          !showTrash ? Btn({ sm: true, onClick: function () { setEdit({ id: p.id, title: p.title }) } }, '重命名') : null,
          !showTrash ? Btn({ sm: true, onClick: function () {
            return act(function () { return rpc('archiveProject', { projectId: p.id }) })
          } }, '归档') : Btn({ sm: true, onClick: function () {
            return act(function () { return rpc('restoreProject', { projectId: p.id }) })
          } }, '恢复')),
        edit && edit.id === p.id ? h('div', { className: 'nm-row', style: { marginTop: 8 } },
          Btn({ sm: true, primary: true, onClick: function () {
            return act(function () { return rpc('renameProject', { projectId: p.id, title: edit.title }) })
              .then(function () { setEdit(null) })
          } }, '保存名称'),
          Btn({ sm: true, onClick: function () { setEdit(null) } }, '取消')) : null,
        h('div', { className: 'nm-sub', style: { marginTop: 6 } },
          (c.units || 0) + ' units · ' + (c.entities || 0) + ' 实体 · ' + (c.shots || 0) + ' 镜 · ' + (c.takes || 0) + ' Take · ' + (c.versions || 0) + ' 成片版本'
          + '　·　工作区: ' + (p.workspace || '')
          + '　·　更新于 ' + new Date(p.updatedAt || Date.now()).toLocaleString('zh-CN')),
        h('div', { className: 'nm-sub', style: { marginTop: 3, wordBreak: 'break-all' } }, p.root))
    }) : EmptyState({ children: showTrash ? '回收站为空' : '尚无项目，点上方新建' }))
  )
}
