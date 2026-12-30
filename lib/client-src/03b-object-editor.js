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
var PRODUCT_STAGES = { L5: true, L6: true }

function ObjectEditModal(props) {
  var open = Boolean(props.open)
  var stage = props.stage || 'L0'
  var meta = LAYER_EDIT_META[stage] || LAYER_EDIT_META.L0
  var focus = props.focus || {}
  var dataState = useState(null), data = dataState[0], setData = dataState[1]
  var tabState = useState('结构化'), tab = tabState[0], setTab = tabState[1]
  var objState = useState(''), objKey = objState[0], setObjKey = objState[1]
  var idState = useState(''), itemId = idState[0], setItemId = idState[1]
  var formState = useState({}), formVals = formState[0], setFormVals = formState[1]
  var textState = useState(''), text = textState[0], setText = textState[1]
  var snapState = useState([]), snaps = snapState[0], setSnaps = snapState[1]
  var errState = useState(''), err = errState[0], setErr = errState[1]
  var busyState = useState(false), busy = busyState[0], setBusy = busyState[1]

  var objectEntries = collectObjectKeys(data)
  var activeEntry = objectEntries.find(function (e) { return e.key === objKey }) || null
  var rawList = activeEntry && data ? activeEntry.get(data) : null
  var items = objKey && data ? (Array.isArray(rawList)
    ? rawList.map(function (x, i) {
      var name = x.title || x.canonical_name || x.label || x.name || ''
      var prefix = objKey === 'shots' ? '第 ' + (x.shot_no || i + 1) + ' 镜'
        : objKey === 'scenes' ? '第 ' + (x.scene_no || i + 1) + ' 场'
        : objKey === 'beats' ? (x.beat_id || ('第 ' + (i + 1) + ' 拍'))
        : ''
      return { key: itemKeyOf(x, i), label: [prefix, name].filter(Boolean).join(' · ') || (prefix || ('#' + (i + 1))), data: x }
    })
    : Object.keys(rawList || {}).map(function (k) { return { key: k, label: (rawList[k] && (rawList[k].title || rawList[k].name)) || k, data: rawList[k] } })) : []
  var curItem = items.find(function (it) { return it.key === itemId }) || items[0] || null
  var isProduct = Boolean(PRODUCT_STAGES[stage])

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
    }).catch(function (e) { setErr(errText(e)) })
  }
  useEffect(function () {
    if (open) { setTab('结构化'); setErr(''); load() }
  }, [open, stage, String(focus.object || ''), String(focus.id || '')])

  var opts = (props.status && props.status.options) || {}
  var scalarFields = curItem && curItem.data ? Object.keys(curItem.data).filter(function (k) {
    var v = curItem.data[k]
    return v === null || typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean'
  }) : []
  var refArrayFields = curItem && curItem.data ? Object.keys(curItem.data).filter(function (k) {
    return Array.isArray(curItem.data[k]) && Boolean(REF_ARRAY_KEYS[k])
  }) : []
  var editableCount = scalarFields.filter(function (k) { return !INTERNAL_ID_KEYS[k] }).length
    + refArrayFields.length + (curItem && Array.isArray(curItem.data.entity_refs) ? 1 : 0)
  useEffect(function () {
    var next = {}
    for (var i = 0; i < scalarFields.length; i++) {
      var k = scalarFields[i]
      var v = curItem && curItem.data ? curItem.data[k] : ''
      next[k] = v === null || v === undefined ? '' : String(v)
    }
    for (var j = 0; j < refArrayFields.length; j++) {
      var ak = refArrayFields[j]
      next[ak] = (curItem.data[ak] || []).map(String)
    }
    if (curItem && Array.isArray(curItem.data.entity_refs)) {
      next.entity_refs = curItem.data.entity_refs.map(function (r) { return `${r.entity_id || ''}::${r.outfit_id || ''}` })
    }
    setFormVals(next)
    setErr('')
  }, [open, stage, objKey, curItem ? curItem.key : ''])

  function editorMultiToggle(k, val) {
    var cur = Array.isArray(formVals[k]) ? formVals[k] : []
    var next = cur.indexOf(String(val)) >= 0 ? cur.filter(function (x) { return x !== String(val) }) : cur.concat(String(val))
    setFormVals(Object.assign({}, formVals, { [k]: next }))
  }
  function doSaveForm() {
    var patch = {}
    for (var i = 0; i < scalarFields.length; i++) {
      var k = scalarFields[i]
      if (INTERNAL_ID_KEYS[k]) continue
      var oldV = curItem.data[k]
      var raw = formVals[k] === undefined ? '' : String(formVals[k])
      var parsed
      if (typeof oldV === 'number') parsed = raw === '' ? 0 : Number(raw)
      else if (typeof oldV === 'boolean') parsed = raw === 'true'
      else parsed = raw
      if (String(oldV ?? '') !== String(parsed)) patch[k] = parsed
    }
    for (var j = 0; j < refArrayFields.length; j++) {
      var ak = refArrayFields[j]
      var oldArr = (curItem.data[ak] || []).map(String)
      var newArr = Array.isArray(formVals[ak]) ? formVals[ak] : []
      if (oldArr.join('\n') !== newArr.join('\n')) patch[ak] = newArr
    }
    if (Array.isArray(curItem.data.entity_refs)) {
      var oldRefs = curItem.data.entity_refs.map(function (r) { return `${r.entity_id || ''}::${r.outfit_id || ''}` })
      var newRefs = Array.isArray(formVals.entity_refs) ? formVals.entity_refs : []
      if (oldRefs.join('\n') !== newRefs.join('\n')) {
        patch.entity_refs = newRefs.map(function (s) {
          var p = String(s).split('::')
          return { entity_id: p[0] || '', outfit_id: p[1] || '' }
        })
      }
    }
    if (!Object.keys(patch).length) { setErr('没有修改任何字段'); return }
    setBusy(true); setErr('')
    if (isProduct) {
      if (!curItem || !curItem.data || !curItem.base) { setErr('请选择要编辑的 Take 或成片版本'); setBusy(false); return }
      return rpc('editObject', { layer: stage, base: curItem.base, content: Object.assign({}, curItem.data, patch) })
        .then(function (res) { applyResult(res, '已保存 ' + (stage === 'L5' ? 'Take' : '成片版本') + ' 字段') })
        .catch(function (e) { setBusy(false); setErr(errText(e)) })
    }
    return rpc('editObject', {
      layer: stage, object: objKey,
      id: Array.isArray(rawList) ? (curItem ? curItem.key : '') : '',
      patch: patch,
    }).then(function (res) { applyResult(res, '已保存字段编辑，下游待复核') })
      .catch(function (e) { setBusy(false); setErr(errText(e)) })
  }
  function applyResult(res, successMsg) {
    setBusy(false)
    if (res && res.ok === false) { setErr(res.error || '保存失败'); return }
    props.notify && props.notify(successMsg)
    props.onChanged && props.onChanged()
    load()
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
  function entityRefOptions() {
    var out = []
    ;(opts.entities || []).forEach(function (e) {
      out.push({ value: e.value + '::', label: e.label + '（本体）' })
      ;(e.outfits || []).forEach(function (o) { out.push({ value: e.value + '::' + o.value, label: o.label }) })
    })
    return out
  }
  function renderMultiField(k, choices) {
    var cur = Array.isArray(formVals[k]) ? formVals[k] : []
    return choices.length
      ? h('div', { className: 'nm-check-grid' }, choices.map(function (o) {
        var checked = cur.indexOf(String(o.value)) >= 0
        return h('label', { key: String(o.value) },
          h('input', { type: 'checkbox', checked: checked, onChange: function () { editorMultiToggle(k, o.value) } }),
          h('span', null, o.label))
      }))
      : h('div', { className: 'nm-sub' }, '暂无可选项，请先完成上游步骤')
  }
  function renderEditorField(k) {
    var oldV = curItem.data[k]
    var choices = refOptionsFor(k, opts)
    if (INTERNAL_ID_KEYS[k]) {
      return h('div', { key: k, className: 'nm-field', style: { marginBottom: 8 } },
        h('div', { className: 'nm-field-k' }, fieldLabel(k) + '（内部标识，只读）'),
        h('div', { className: 'nm-field-v' }, refDisplayOf(k, oldV, opts)),
        h('div', { className: 'nm-sub', style: { fontSize: 10 } }, String(oldV ?? '')))
    }
    if (refArrayFields.indexOf(k) >= 0 || (choices.length && Array.isArray(oldV))) {
      return h('div', { key: k, className: 'nm-field', style: { marginBottom: 8 } },
        h('div', { className: 'nm-field-k' }, fieldLabel(k) + '（可多选）'),
        renderMultiField(k, choices))
    }
    if (choices.length) {
      return h('div', { key: k, className: 'nm-field', style: { marginBottom: 8 } },
        h('div', { className: 'nm-field-k' }, fieldLabel(k)),
        h('select', { className: 'nm-select', value: formVals[k] || '', onChange: function (e) { setFormVals(Object.assign({}, formVals, { [k]: e.target.value })) } },
          [h('option', { key: '__none', value: '' }, '不指定')].concat(choices.map(function (o) {
            return h('option', { key: String(o.value), value: String(o.value) }, o.label)
          }))))
    }
    var long = typeof oldV === 'string' && (oldV.length > 60 || k === 'anchors' || k === 'setting_shots' || k === 'must_not_omit')
    return h('div', { key: k, className: 'nm-field', style: { marginBottom: 8 } },
      h('div', { className: 'nm-field-k' }, fieldLabel(k)),
      typeof oldV === 'boolean'
        ? h('select', { className: 'nm-select', value: formVals[k] === 'true' ? 'true' : 'false', onChange: function (e) { setFormVals(Object.assign({}, formVals, { [k]: e.target.value })) } },
          h('option', { value: 'true' }, '是'), h('option', { value: 'false' }, '否'))
        : long
          ? h('textarea', { className: 'nm-input', rows: 3, value: formVals[k] || '', onChange: function (e) { setFormVals(Object.assign({}, formVals, { [k]: e.target.value })) } })
          : h('input', { className: 'nm-input', type: typeof oldV === 'number' ? 'number' : 'text', value: formVals[k] || '', onChange: function (e) { setFormVals(Object.assign({}, formVals, { [k]: e.target.value })) } }))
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
        { key: '结构化', label: '可视化表单' }, { key: '历史版本', label: '历史 ' + snaps.length }, { key: 'JSON 兜底', label: 'JSON 高阶' },
      ] })),
    err ? h('div', { className: 'nm-sub', style: { color: 'var(--nm-err)', marginBottom: 8 } }, err) : null,
    tab === '结构化' ? h('div', null,
      h('div', { className: 'nm-row', style: { marginBottom: 10 } },
        h('span', { className: 'nm-sub' }, isProduct ? '编辑目标' : '对象集合'),
        isProduct ? null : h('select', { className: 'nm-select', value: objKey, onChange: function (e) {
          setObjKey(e.target.value)
          var entry = collectObjectKeys(data).find(function (o) { return o.key === e.target.value })
          var list = entry ? entry.get(data) : []
          setItemId(list.length ? itemKeyOf(list[0], 0) : '')
        } }, objectEntries.map(function (e) { return h('option', { key: e.key, value: e.key }, e.label) })),
        items.length ? [
          h('span', { key: 'lbl', className: 'nm-sub' }, isProduct ? 'Take / 版本' : '对象'),
          h('select', { key: 'sel', className: 'nm-select', value: curItem ? curItem.key : '', onChange: function (e) { setItemId(e.target.value) } },
            items.map(function (it) { return h('option', { key: it.key, value: it.key }, it.label) })),
        ] : null),
      curItem ? h('div', null,
        h('div', { className: 'nm-sub', style: { marginBottom: 8 } }, '按中文字段名直接修改；引用一律从已有对象里勾选，内部标识只读；保存留快照并标下游待复核'),
        (scalarFields.length || refArrayFields.length)
          ? h('div', null,
            scalarFields.map(renderEditorField),
            Array.isArray(curItem.data.entity_refs)
              ? h('div', { className: 'nm-field', style: { marginBottom: 8 } },
                h('div', { className: 'nm-field-k' }, fieldLabel('entity_refs') + '（可多选）'),
                renderMultiField('entity_refs', entityRefOptions()))
              : null)
          : EmptyState({ children: '该对象没有可直接编辑的文本字段' }),
        h('div', { className: 'nm-row', style: { marginTop: 10 } },
          h('div', { className: 'nm-spacer' }),
          Btn({ sm: true, disabled: busy || !editableCount, primary: true, onClick: doSaveForm }, busy ? '保存中…' : '保存修改'))) : EmptyState({ children: isProduct ? '当前还没有 Take / 成片版本可编辑' : '当前层尚无结构化对象' }))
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
