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
var PRODUCT_FIELD_HINTS = {
  L5: ['status', 'dialogue', 'prompt', 'job_id', 'mp4', 'first_frame'],
  L6: ['filename', 'ok', 'degraded', 'path', 'subtitle'],
}
var PRODUCT_STAGES = { L5: true, L6: true }

// L5/L6 没有整层 JSON，编辑对象是逐镜当前 Take 与成片各版本的 meta 文件。
function productTargets(stage, status) {
  var out = []
  if (stage === 'L5') {
    ((status && status.shot_takes) || []).forEach(function (g) {
      var list = g.takes || []
      var chosen = list.find(function (x) { return x.selected }) || list[list.length - 1] || {}
      var no = String(g.shot_no).padStart(3, '0')
      out.push({
        key: 'shot_' + no, label: '第 ' + no + ' 镜 · ' + (chosen.take || '无 Take'),
        base: 'shot_' + no + '.json', data: chosen,
      })
    })
  } else if (stage === 'L6') {
    ((status && status.versions) || []).forEach(function (v) {
      out.push({
        key: v.version, label: v.version + (v.selected ? ' · 当前选版' : ''),
        base: v.version + '.meta.json', data: v,
      })
    })
  }
  return out
}

// 收集可编辑对象集合：顶层数组 + 一层包裹对象里的数组（如 L1.5 的 director_plan.scenes）。
function collectObjectKeys(data) {
  var out = []
  if (!data || typeof data !== 'object') return out
  function add(key, label, get, isArray) { out.push({ key: key, label: label, get: get, isArray: isArray }) }
  Object.keys(data).forEach(function (k) {
    var v = data[k]
    if (Array.isArray(v) && v.length && v[0] && typeof v[0] === 'object') {
      add(k, k, function (d) { return d[k] }, true)
    } else if (v && typeof v === 'object' && !Array.isArray(v)) {
      add(k, k, function (d) { return d[k] }, false)
      Object.keys(v).forEach(function (ck) {
        var cv = v[ck]
        if (Array.isArray(cv) && cv.length && cv[0] && typeof cv[0] === 'object') {
          var fullKey = out.some(function (o) { return o.key === ck }) ? k + '.' + ck : ck
          add(fullKey, k + ' · ' + ck, function (d) { return d[k][ck] }, true)
        }
      })
    }
  })
  return out.sort(function (a, b) { return Number(b.isArray) - Number(a.isArray) })
}

function itemKeyOf(x, i) {
  if (!x || typeof x !== 'object') return String(i)
  return String(x.key ?? x.id ?? x.entity_id ?? x.beat_id ?? x.shot_no ?? x.asset_id ?? x.scene_no ?? x.take ?? x.version ?? i)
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

  var objectEntries = collectObjectKeys(data)
  var activeEntry = objectEntries.find(function (e) { return e.key === objKey }) || null
  var rawList = activeEntry && data ? activeEntry.get(data) : null
  var items = objKey && data ? (Array.isArray(rawList)
    ? rawList.map(function (x, i) { return { key: itemKeyOf(x, i), label: x.label || ((x.title || x.canonical_name || x.entity_id || x.beat_id || x.shot_no || x.scene_no || ('#' + (i + 1))) + ' · ' + itemKeyOf(x, i)), data: x } })
    : Object.keys(rawList || {}).map(function (k) { return { key: k, label: k, data: rawList[k] } })) : []
  var curItem = items.find(function (it) { return it.key === itemId }) || items[0] || null
  var isProduct = Boolean(PRODUCT_STAGES[stage])
  var fieldHints = PRODUCT_FIELD_HINTS[stage] || EDIT_FIELD_HINTS.slice(0, 6)

  function load() {
    setErr('')
    if (isProduct) {
      var targets = productTargets(stage, props.status)
      var first = targets[0] || null
      setData({ editTargets: targets })
      setText(first ? JSON.stringify(first.data, null, 2) : '')
      setSnaps([])
      setObjKey('editTargets')
      setItemId(first ? first.key : '')
      setField(fieldHints[0] || '')
      setVal('')
      return Promise.resolve()
    }
    var jobs = [
      rpc('getLayer', { layer: stage, base: meta.base }),
      rpc('snapshots', { layer: stage }),
    ]
    return Promise.all(jobs).then(function (res) {
      var d = res[0] && res[0].data
      setData(d)
      setText(d !== null && d !== undefined ? JSON.stringify(d, null, 2) : '')
      setSnaps((res[1] && res[1].snapshots) || [])
      var entries = collectObjectKeys(d)
      var keys = entries.map(function (e) { return e.key })
      var preferred = focus.object && keys.includes(focus.object) ? focus.object : (keys[0] || '')
      setObjKey(preferred)
      var entry = entries.find(function (e) { return e.key === preferred })
      var list = entry ? entry.get(d) : []
      var preferredId = focus.id !== undefined && focus.id !== null && focus.id !== '' ? String(focus.id) : itemKeyOf(list[0], 0)
      setItemId(list.length ? preferredId : '')
      setField(fieldHints[0] || '')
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
    setBusy(true); setErr('')
    if (isProduct) {
      if (!curItem || !curItem.data || !curItem.base) { setErr('请选择要编辑的 Take 或成片版本'); setBusy(false); return }
      var merged = Object.assign({}, curItem.data)
      merged[field] = parsed
      return rpc('editObject', { layer: stage, base: curItem.base, content: merged })
        .then(function (res) { applyResult(res, '已保存 ' + (stage === 'L5' ? 'Take' : '成片版本') + ' 字段') })
        .catch(function (e) { setBusy(false); setErr(errText(e)) })
    }
    var patch = {}
    patch[field] = parsed
    return rpc('editObject', {
      layer: stage, object: objKey,
      id: Array.isArray(rawList) ? (curItem ? curItem.key : '') : '',
      patch: patch,
    }).then(function (res) { applyResult(res, '已保存字段编辑，下游待复核') })
      .catch(function (e) { setBusy(false); setErr(errText(e)) })
  }
  function doContent() {
    var parsed
    try { parsed = JSON.parse(text) } catch (e) { setErr('JSON 格式错误：' + e.message); return }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) { setErr('顶层必须是 JSON 对象'); return }
    setBusy(true); setErr('')
    return rpc('editObject', { layer: stage, base: isProduct && curItem ? curItem.base : meta.base, content: parsed })
      .then(function (res) { applyResult(res, isProduct ? '已保存 ' + (stage === 'L5' ? 'Take' : '成片版本') : '已保存整层编辑，下游待复核') })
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
          h('span', { className: 'nm-sub' }, isProduct ? '编辑目标' : '对象集合'),
          isProduct ? null : h('select', { className: 'nm-select', value: objKey, onChange: function (e) {
          setObjKey(e.target.value)
          var entry = collectObjectKeys(data).find(function (o) { return o.key === e.target.value })
          var list = entry ? entry.get(data) : []
          setItemId(list.length ? itemKeyOf(list[0], 0) : '')
          } }, objectEntries.map(function (e) { return h('option', { key: e.key, value: e.key }, e.label) })),
        items.length ? [
          h('span', { key: 'lbl', className: 'nm-sub' }, isProduct ? 'Take / 版本' : '对象'),
          h('select', { key: 'sel', className: 'nm-select', value: curItem ? curItem.key : '', onChange: function (e) {
            setItemId(e.target.value)
            var it = items.find(function (x) { return x.key === e.target.value })
            setText(it && it.data ? JSON.stringify(it.data, null, 2) : '')
          } },
            items.map(function (it) { return h('option', { key: it.key, value: it.key }, it.label) })),
        ] : null),
      curItem ? h('div', null,
        h('div', { className: 'nm-row', style: { marginBottom: 6 } },
          h('span', { className: 'nm-sub' }, '字段'),
          h('input', { className: 'nm-input', value: field, placeholder: '如 shot_narration', onChange: function (e) { setField(e.target.value) }, style: { width: 200 } }),
          h('div', { className: 'nm-row' }, fieldHints.map(function (f) {
            return h('button', { key: f, type: 'button', className: 'nm-take-chip' + (field === f ? ' nm-take-chip--on' : ''), onClick: function () { pickField(f) } }, f)
          }))),
        h('textarea', {
          className: 'nm-input', value: val, onChange: function (e) { setVal(e.target.value) },
          style: { width: '100%', height: '32vh', fontFamily: 'ui-monospace,SFMono-Regular,Menlo,monospace', fontSize: 12, lineHeight: 1.5, resize: 'vertical' },
          spellCheck: false,
        }),
        h('div', { className: 'nm-row', style: { marginTop: 10 } },
          h('span', { className: 'nm-sub' }, isProduct ? '字符串直接填文本；对象/数组/数字/布尔填 JSON。保存直接写回当前 Take / 版本 meta'
            : '字符串直接填文本；对象/数组/数字/布尔填 JSON。保存留快照并标下游待复核'),
          h('div', { className: 'nm-spacer' }),
          Btn({ sm: true, disabled: busy || !field, primary: true, onClick: doPatch }, '保存字段'))) : EmptyState({ children: isProduct ? '当前还没有 Take / 成片版本可编辑' : '当前层尚无结构化对象，可用「JSON 兜底」编辑' }))
    : tab === '历史版本' ? h('div', null,
      isProduct ? EmptyState({ children: '逐镜 Take / 成片版本通过选版切换，不在此处回退' }) : h('div', null,
      h('div', { className: 'nm-sub', style: { marginBottom: 8 } }, '每次生成或编辑都会留一份快照；回退只改当前生效版，旧快照仍保留'),
      snaps.length ? h('div', { className: 'nm-list' }, snaps.map(function (s) {
        return h('div', { className: 'nm-version-item', key: s.name },
          Badge({ tone: 'accent' }, s.layer),
          h('span', { className: 'nm-sub', style: { flex: 1 } }, s.name),
          h('span', { className: 'nm-sub' }, s.at ? new Date(s.at).toLocaleString() : ''),
          Btn({ sm: true, disabled: busy, onClick: function () { doRevert(s.name) } }, '回退到此版'))
      })) : EmptyState({ children: '尚无历史快照' })))
    : h('div', null,
      h('div', { className: 'nm-sub', style: { marginBottom: 6 } }, isProduct ? '高阶兜底：直接编辑当前 Take / 版本 meta JSON' : '高阶兜底：直接编辑整层 JSON（保存自动留历史快照）'),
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
