// 对象级人工编辑弹层（v1.5）：结构化字段编辑 + 历史快照回退 + 整层 JSON 兜底。
// 对象级人工编辑口子（v1.5）：结构化字段级编辑为主 + 历史快照回退 + 整层 JSON 兜底。
// 保存走 editObject / revertSnapshot（留历史 + 标下游待复核），既有 agent 生成链路不变。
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
var EDIT_FIELD_HINTS = ['shot_narration', 'subtitle', 'visual_action', 'camera', 'camera_move', 'move_reason', 'story_text', 'notes', 'strategy_summary', 'title', 'canonical_name', 'emotion', 'transition', 'appearance_text']

function itemKeyOf(x, i) {
  if (!x || typeof x !== 'object') return String(i)
  return String(x.id ?? x.entity_id ?? x.beat_id ?? x.shot_no ?? x.asset_id ?? x.scene_no ?? i)
}

function parseEditValue(raw) {
  var s = String(raw || '').trim()
  if (/^[-+]?\d+(\.\d+)?$/.test(s)) return Number(s)
  if (s === 'true') return true
  if (s === 'false') return false
  if (s === 'null') return null
  if (s.startsWith('{') || s.startsWith('[')) return JSON.parse(s)
  return String(raw === undefined || raw === null ? '' : raw)
}

function ObjectEditModal(props) {
  var open = Boolean(props.open)
  var stage = props.stage || 'L0'
  var meta = LAYER_EDIT_META[stage] || LAYER_EDIT_META.L0
  var focus = props.focus || {}
  var dataState = useState(null), data = dataState[0], setData = dataState[1]
  var tabState = useState('结构化'), tab = tabState[0], setTab = tabState[1]
  var objState = useState(''), objKey = objState[0], setObjKey = objState[1]
  var idState = useState(''), itemId = idState[0], setItemId = idState[1]
  var fieldState = useState(''), field = fieldState[0], setField = fieldState[1]
  var valState = useState(''), val = valState[0], setVal = valState[1]
  var textState = useState(''), text = textState[0], setText = textState[1]
  var snapState = useState([]), snaps = snapState[0], setSnaps = snapState[1]
  var errState = useState(''), err = errState[0], setErr = errState[1]
  var busyState = useState(false), busy = busyState[0], setBusy = busyState[1]

  var objectKeys = []
  if (data && typeof data === 'object') {
    for (var k in data) {
      if (!Object.prototype.hasOwnProperty.call(data, k)) continue
      var v = data[k]
      if (Array.isArray(v) && v.length && v[0] && typeof v[0] === 'object') objectKeys.push(k)
      else if (v && typeof v === 'object' && !Array.isArray(v)) objectKeys.push(k)
    }
  }
  var items = objKey && data ? (Array.isArray(data[objKey])
    ? data[objKey].map(function (x, i) { return { key: itemKeyOf(x, i), label: (x.title || x.canonical_name || x.entity_id || x.beat_id || x.shot_no || x.scene_no || ('#' + (i + 1))) + ' · ' + itemKeyOf(x, i), data: x } })
    : Object.keys(data[objKey] || {}).map(function (k) { return { key: k, label: k, data: data[objKey][k] } })) : []
  var curItem = items.find(function (it) { return it.key === itemId }) || items[0] || null

  function load() {
    setErr('')
    var jobs = [
      rpc('getLayer', { layer: stage, base: meta.base }),
      rpc('snapshots', { layer: stage }),
    ]
    return Promise.all(jobs).then(function (res) {
      var d = res[0] && res[0].data
      setData(d)
      setText(d !== null && d !== undefined ? JSON.stringify(d, null, 2) : '')
      setSnaps((res[1] && res[1].snapshots) || [])
      var keys = []
      if (d && typeof d === 'object') {
        for (var kk in d) {
          if (!Object.prototype.hasOwnProperty.call(d, kk)) continue
          var vv = d[kk]
          if (Array.isArray(vv) && vv.length && vv[0] && typeof vv[0] === 'object') keys.push(kk)
          else if (vv && typeof vv === 'object' && !Array.isArray(vv)) keys.push(kk)
        }
      }
      var preferred = focus.object && keys.includes(focus.object) ? focus.object : (keys[0] || '')
      setObjKey(preferred)
      var list = preferred && Array.isArray(d[preferred]) ? d[preferred] : []
      var preferredId = focus.id !== undefined && focus.id !== null && focus.id !== '' ? String(focus.id) : itemKeyOf(list[0], 0)
      setItemId(list.length ? preferredId : '')
      setField(EDIT_FIELD_HINTS[0] || '')
      setVal('')
    }).catch(function (e) { setErr(errText(e)) })
  }
  useEffect(function () {
    if (open) { setTab('结构化'); setErr(''); load() }
  }, [open, stage, String(focus.object || ''), String(focus.id || '')])

  function pickField(f) {
    setField(f)
    if (curItem && curItem.data && curItem.data[f] !== undefined) {
      var v = curItem.data[f]
      setVal(typeof v === 'string' ? v : JSON.stringify(v, null, 2))
    } else setVal('')
  }
  function applyResult(res, successMsg) {
    setBusy(false)
    if (res && res.ok === false) { setErr(res.error || '保存失败'); return }
    props.notify && props.notify(successMsg)
    props.onChanged && props.onChanged()
    load()
  }
  function doPatch() {
    if (!objKey || !field) { setErr('请选择对象与字段'); return }
    var parsed
    try { parsed = parseEditValue(val) } catch (e) { setErr('新值格式错误：' + e.message); return }
    var patch = {}
    patch[field] = parsed
    setBusy(true); setErr('')
    return rpc('editObject', {
      layer: stage, object: objKey,
      id: Array.isArray(data && data[objKey]) ? (curItem ? curItem.key : '') : '',
      patch: patch,
    }).then(function (res) { applyResult(res, '已保存字段编辑，下游待复核') })
      .catch(function (e) { setBusy(false); setErr(errText(e)) })
  }
  function doContent() {
    var parsed
    try { parsed = JSON.parse(text) } catch (e) { setErr('JSON 格式错误：' + e.message); return }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) { setErr('顶层必须是 JSON 对象'); return }
    setBusy(true); setErr('')
    return rpc('editObject', { layer: stage, content: parsed })
      .then(function (res) { applyResult(res, '已保存整层编辑，下游待复核') })
      .catch(function (e) { setBusy(false); setErr(errText(e)) })
  }
  function doRevert(name) {
    setBusy(true); setErr('')
    return rpc('revertSnapshot', { layer: stage, name: name })
      .then(function (res) { applyResult(res, '已回退到历史版本') })
      .catch(function (e) { setBusy(false); setErr(errText(e)) })
  }

  if (!open) return null
  var scopeLabel = meta.scope === 'project' ? '固定资产 · 全片复用'
    : meta.scope === 'plan' ? '决策稿当前生效版 · 可回退'
    : meta.scope === 'shots' ? '逐镜多 Take'
    : '成片多版本'
  return h(Modal, { open: true, onClose: props.onClose, theme: props.theme, title: '✎ 编辑与版本 · ' + (props.stageTitle || stage) },
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, scopeLabel),
      h('div', { className: 'nm-spacer' }),
      Segmented({ value: tab, onChange: setTab, items: [
        { key: '结构化', label: '结构化字段' }, { key: '历史版本', label: '历史 ' + snaps.length }, { key: 'JSON 兜底', label: 'JSON 兜底' },
      ] })),
    err ? h('div', { className: 'nm-sub', style: { color: 'var(--nm-err)', marginBottom: 8 } }, err) : null,
    tab === '结构化' ? h('div', null,
      h('div', { className: 'nm-row', style: { marginBottom: 8 } },
        h('span', { className: 'nm-sub' }, '对象集合'),
        h('select', { className: 'nm-select', value: objKey, onChange: function (e) {
          setObjKey(e.target.value)
          var list = Array.isArray(data && data[e.target.value]) ? data[e.target.value] : []
          setItemId(list.length ? itemKeyOf(list[0], 0) : '')
        } }, objectKeys.map(function (k) { return h('option', { key: k, value: k }, k) })),
        items.length ? [
          h('span', { key: 'lbl', className: 'nm-sub' }, '对象'),
          h('select', { key: 'sel', className: 'nm-select', value: curItem ? curItem.key : '', onChange: function (e) { setItemId(e.target.value) } },
            items.map(function (it) { return h('option', { key: it.key, value: it.key }, it.label) })),
        ] : null),
      curItem ? h('div', null,
        h('div', { className: 'nm-row', style: { marginBottom: 6 } },
          h('span', { className: 'nm-sub' }, '字段'),
          h('input', { className: 'nm-input', value: field, placeholder: '如 shot_narration', onChange: function (e) { setField(e.target.value) }, style: { width: 200 } }),
          h('div', { className: 'nm-row' }, EDIT_FIELD_HINTS.slice(0, 6).map(function (f) {
            return h('button', { key: f, type: 'button', className: 'nm-take-chip' + (field === f ? ' nm-take-chip--on' : ''), onClick: function () { pickField(f) } }, f)
          }))),
        h('textarea', {
          className: 'nm-input', value: val, onChange: function (e) { setVal(e.target.value) },
          style: { width: '100%', height: '32vh', fontFamily: 'ui-monospace,SFMono-Regular,Menlo,monospace', fontSize: 12, lineHeight: 1.5, resize: 'vertical' },
          spellCheck: false,
        }),
        h('div', { className: 'nm-row', style: { marginTop: 10 } },
          h('span', { className: 'nm-sub' }, '字符串直接填文本；对象/数组/数字/布尔填 JSON。保存留快照并标下游待复核'),
          h('div', { className: 'nm-spacer' }),
          Btn({ sm: true, disabled: busy || !field, primary: true, onClick: doPatch }, '保存字段'))) : EmptyState({ children: '当前层尚无结构化对象，可用「JSON 兜底」编辑' }))
    : tab === '历史版本' ? h('div', null,
      h('div', { className: 'nm-sub', style: { marginBottom: 8 } }, '每次生成或编辑都会留一份快照；回退只改当前生效版，旧快照仍保留'),
      snaps.length ? h('div', { className: 'nm-list' }, snaps.map(function (s) {
        return h('div', { className: 'nm-version-item', key: s.name },
          Badge({ tone: 'accent' }, s.layer),
          h('span', { className: 'nm-sub', style: { flex: 1 } }, s.name),
          h('span', { className: 'nm-sub' }, s.at ? new Date(s.at).toLocaleString() : ''),
          Btn({ sm: true, disabled: busy, onClick: function () { doRevert(s.name) } }, '回退到此版'))
      })) : EmptyState({ children: '尚无历史快照' }))
    : h('div', null,
      h('div', { className: 'nm-sub', style: { marginBottom: 6 } }, '高阶兜底：直接编辑整层 JSON（保存自动留历史快照）'),
      h('textarea', {
        className: 'nm-input', value: text, onChange: function (e) { setText(e.target.value) },
        style: { width: '100%', height: '46vh', fontFamily: 'ui-monospace,SFMono-Regular,Menlo,monospace', fontSize: 12, lineHeight: 1.5, resize: 'vertical' },
        spellCheck: false,
      }),
      h('div', { className: 'nm-row', style: { marginTop: 10 } },
        h('div', { className: 'nm-spacer' }),
        Btn({ sm: true, onClick: load }, '重新载入'),
        Btn({ sm: true, disabled: busy, primary: true, onClick: doContent }, '保存编辑')))
  )
}
