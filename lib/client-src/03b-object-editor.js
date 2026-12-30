// 历史版本与回退弹层：字段编辑统一走各阶段页内的中文表单，此处只保留快照回退。
// 保存/回退均走 revertSnapshot，保留旧快照不覆盖；L5/L6 多 Take / 多版本在各阶段卡片选版。
var LAYER_EDIT_META = {
  L0: { base: 'units.json', scope: 'project' },
  L1: { base: 'story_script.json', scope: 'project' },
  L2: { base: 'entities.json', scope: 'project' },
  L3: { base: 'voice_bindings.json', scope: 'project' },
  'L1.5': { base: 'director_plan.json', scope: 'plan' },
  L4: { base: 'storyboard.json', scope: 'plan' },
  L5: { base: '', scope: 'shots' },
  L6: { base: '', scope: 'output' },
}
var PRODUCT_STAGES = { L5: true, L6: true }

function ObjectEditModal(props) {
  var open = Boolean(props.open)
  var stage = props.stage || 'L0'
  var meta = LAYER_EDIT_META[stage] || LAYER_EDIT_META.L0
  var isProduct = Boolean(PRODUCT_STAGES[stage])
  var snapState = useState([]), snaps = snapState[0], setSnaps = snapState[1]
  var errState = useState(''), err = errState[0], setErr = errState[1]
  var busyState = useState(false), busy = busyState[0], setBusy = busyState[1]

  function load() {
    setErr('')
    if (isProduct) { setSnaps([]); return Promise.resolve() }
    return rpc('snapshots', { layer: stage })
      .then(function (res) { setSnaps((res && res.snapshots) || []) })
      .catch(function (e) { setErr(errText(e)) })
  }
  useEffect(function () { if (open) load() }, [open, stage])

  function doRevert(name) {
    setBusy(true); setErr('')
    return rpc('revertSnapshot', { layer: stage, name: name })
      .then(function (res) {
        setBusy(false)
        if (res && res.ok === false) { setErr(res.error || '回退失败'); return }
        props.notify && props.notify('已回退到历史版本')
        props.onChanged && props.onChanged()
        load()
      })
      .catch(function (e) { setBusy(false); setErr(errText(e)) })
  }

  if (!open) return null
  var scopeLabel = meta.scope === 'project' ? '固定资产 · 全片复用'
    : meta.scope === 'plan' ? '决策稿当前生效版 · 可回退'
    : meta.scope === 'shots' ? '逐镜多 Take'
    : '成片多版本'
  return h(Modal, { open: true, onClose: props.onClose, theme: props.theme, title: '⟳ 历史版本与回退 · ' + (props.stageTitle || stage) },
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, scopeLabel),
      h('div', { className: 'nm-spacer' }),
      h('span', { className: 'nm-sub' }, '字段修改请用各页内的中文表单')),
    err ? h('div', { className: 'nm-sub', style: { color: 'var(--nm-err)', marginBottom: 8 } }, err) : null,
    isProduct
      ? EmptyState({ children: '逐镜 Take / 成片版本在本阶段卡片里选版，不在此处回退' })
      : h('div', null,
        h('div', { className: 'nm-sub', style: { marginBottom: 8 } }, '每次生成或编辑都会留一份快照；回退只改当前生效版，旧快照仍保留'),
        snaps.length ? h('div', { className: 'nm-list' }, snaps.map(function (s) {
          return h('div', { className: 'nm-version-item', key: s.name },
            Badge({ tone: 'accent' }, s.layer),
            h('span', { className: 'nm-sub', style: { flex: 1 } }, s.name),
            h('span', { className: 'nm-sub' }, s.at ? new Date(s.at).toLocaleString() : ''),
            Btn({ sm: true, disabled: busy, onClick: function () { doRevert(s.name) } }, '回退到此版'))
        })) : EmptyState({ children: '尚无历史快照' })))
}
