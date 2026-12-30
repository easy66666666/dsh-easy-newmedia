// 通用液态玻璃组件：Btn / Badge / Field / Kv / Card / Modal / Lightbox / EmptyState / Segmented / Thumb / PromptCompareModal
// 同时支持两种调用形态：Btn(props, ...children) 与 h(Btn, { children })。
// 全代码大量以 (props, ...children) 调用，若只读 props.children 会丢字，
// 且 Badge(null, ...) 会因 props 为 null 抛错导致整个主面板白页。
function uiChildren(props, argv) {
  var extra = Array.prototype.slice.call(argv, 1)
  if (props.children !== undefined && props.children !== null) return [props.children].concat(extra)
  return extra
}

function Btn(props) {
  props = props || {}
  var cls = 'nm-btn' + (props.primary ? ' nm-btn--primary' : '') + (props.sm ? ' nm-btn--sm' : '')
  var kids = uiChildren(props, arguments)
  return h('button', {
    className: cls, type: 'button', disabled: props.disabled, title: props.title,
    onClick: props.onClick, 'data-lg-press': props.primary ? '' : undefined,
  }, props.icon ? h('span', null, props.icon) : null, kids)
}

function Badge(props) {
  props = props || {}
  var tone = props.tone || ''
  return h('span', { className: 'nm-badge' + (tone ? ' nm-badge--' + tone : '') }, uiChildren(props, arguments))
}

function Dot(props) {
  return h('span', { className: 'nm-dot' + (props.tone ? ' nm-dot--' + props.tone : ''), title: props.title || '' })
}

function Field(props) {
  return h('div', { className: 'nm-field' },
    h('div', { className: 'nm-field-k' }, props.label),
    h('div', { className: 'nm-field-v' }, props.value === undefined || props.value === null || props.value === '' ? '—' : props.value))
}

function Kv(props) {
  return h('div', { className: 'nm-kv' }, (props.items || []).map(function (it, i) {
    return h(Field, { key: i, label: it.label, value: it.value })
  }))
}

function Card(props) {
  return h('div', { className: 'nm-card' + (props.className ? ' ' + props.className : ''), style: props.style }, props.children)
}

function EmptyState(props) {
  return h('div', { className: 'nm-empty' }, props.children || '暂无数据')
}

function Segmented(props) {
  return h('div', { className: 'nm-seg' }, (props.items || []).map(function (it) {
    return h('button', {
      key: it.key, type: 'button', className: props.value === it.key ? 'on' : '',
      onClick: function () { props.onChange && props.onChange(it.key) },
    }, it.label)
  }))
}

function Thumb(props) {
  var src = mediaUrl(props.path)
  if (!src) return null
  var open = props.onClick || props.onLightbox
  return h('img', {
    className: 'nm-thumb' + (open ? ' nm-thumb--zoom' : ''), src: src, alt: props.alt || '缩略图',
    title: (props.title ? props.title + '\n' : '') + '点击放大',
    onClick: function (e) { e.stopPropagation(); open && open(props.path) },
  })
}

function Modal(props) {
  if (!props.open) return null
  return h('div', { className: 'nm-modal-mask', onClick: props.onClose },
    h('div', { className: 'nm-card nm-modal nm-lg-root', 'data-nm-theme': props.theme || 'light', onClick: function (e) { e.stopPropagation() } },
      h('div', { className: 'nm-row', style: { marginBottom: 10 } },
        h('div', { className: 'nm-title' }, props.title || ''),
        h('div', { className: 'nm-spacer' }),
        Btn({ sm: true, onClick: props.onClose }, '关闭')),
      props.children))
}

function Lightbox(props) {
  if (!props.path) return null
  return h('div', { className: 'nm-modal-mask', onClick: props.onClose },
    h('div', { style: { maxWidth: '92vw', maxHeight: '90vh', textAlign: 'center' }, onClick: function (e) { e.stopPropagation() } },
      h('img', { src: mediaUrl(props.path), style: { maxWidth: '90vw', maxHeight: '82vh', borderRadius: 14, boxShadow: '0 20px 60px rgba(0,0,0,.4)' } }),
      h('div', { style: { marginTop: 8, fontSize: 11, color: '#fff' } }, shortPath(props.path))))
}

function PromptCompareModal(props) {
  var rec = props.record || {}
  return h(Modal, { open: props.open, onClose: props.onClose, title: '提示词对照 · 第 ' + (rec.shot_no || '?') + ' 镜', theme: props.theme },
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, '模式：' + (rec.mode || 'ref2va')),
      Badge({ tone: 'ok' }, '台词：<d>[Chinese] ' + (rec.dialogue || '') + '</d>'),
      Btn({ sm: true, onClick: function () {
        try { navigator.clipboard.writeText(rec.prompt || ''); props.notify && props.notify('已复制官方提示词') } catch (e) { /* ignore */ }
      } }, '复制官方提示词')),
    h('div', { className: 'nm-grid', style: { gridTemplateColumns: '1fr 1fr' } },
      h('div', null, h('div', { className: 'nm-sub', style: { marginBottom: 6 } }, '原始输入 / 分镜结构化镜头'),
        h('pre', { className: 'nm-pre' }, rec.originalPrompt || '（无原始输入）')),
      h('div', null, h('div', { className: 'nm-sub', style: { marginBottom: 6 } }, '增强后 / 确定性官方编译（提交给 H3）'),
        h('pre', { className: 'nm-pre' }, rec.prompt || '（无编译结果）'))))
}

// 通用可视化表单弹层：每个可编辑对象都用自己的中文字段表单，不把 JSON 摊给用户。
function FormModal(props) {
  if (!props.open) return null
  var fields = props.fields || []
  var initial = props.value || {}
  var state = useState({}), form = state[0], setForm = state[1]
  var errState = useState(''), err = errState[0], setErr = errState[1]
  var busyState = useState(false), busy = busyState[0], setBusy = busyState[1]
  useEffect(function () {
    var next = {}
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i]
      var v = initial[f.key]
      next[f.key] = v === undefined || v === null ? '' : (Array.isArray(v) ? v.join('\n') : (typeof v === 'object' ? JSON.stringify(v, null, 2) : String(v)))
    }
    setForm(next)
    setErr('')
  }, [props.open, props.title, JSON.stringify(initial)])
  function toPatch() {
    var patch = {}
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i]
      var raw = form[f.key] === undefined ? '' : String(form[f.key])
      if (f.type === 'number') patch[f.key] = raw === '' ? 0 : Number(raw)
      else if (f.type === 'boolean') patch[f.key] = raw === 'true'
      else if (f.type === 'tags') patch[f.key] = raw.split(/[\n,，]+/).map(function (s) { return s.trim() }).filter(Boolean)
      else if (f.type === 'json') {
        try { patch[f.key] = JSON.parse(raw) } catch (e) { throw new Error(f.label + ' 不是合法 JSON：' + e.message) }
      } else patch[f.key] = raw.trim()
    }
    return patch
  }
  function save() {
    setErr('')
    var patch
    try { patch = toPatch() } catch (e) { setErr(e.message); return }
    setBusy(true)
    return Promise.resolve(props.onSave && props.onSave(patch)).then(function () {
      setBusy(false)
      props.onClose && props.onClose()
    }).catch(function (e) { setBusy(false); setErr(errText(e)) })
  }
  return h(Modal, { open: props.open, title: props.title, theme: props.theme, onClose: props.onClose },
    h('div', { className: 'nm-form' }, fields.map(function (f) {
      return h('div', { key: f.key, className: 'nm-field', style: { marginBottom: 10 } },
        h('div', { className: 'nm-field-k' }, f.label + (f.required ? ' *' : '')),
        f.type === 'textarea' || f.type === 'json'
          ? h('textarea', { className: 'nm-input', rows: f.rows || 3, value: form[f.key] || '', placeholder: f.placeholder || '', onChange: function (e) { setForm(Object.assign({}, form, { [f.key]: e.target.value })) } })
          : f.type === 'select'
            ? h('select', { className: 'nm-select', value: form[f.key] || '', onChange: function (e) { setForm(Object.assign({}, form, { [f.key]: e.target.value })) } },
              (f.options || []).map(function (o) { return h('option', { key: o.value, value: o.value }, o.label) }))
            : f.type === 'boolean'
              ? h('select', { className: 'nm-select', value: form[f.key] === 'true' ? 'true' : 'false', onChange: function (e) { setForm(Object.assign({}, form, { [f.key]: e.target.value })) } },
                h('option', { value: 'true' }, '是'), h('option', { value: 'false' }, '否'))
              : h('input', { className: 'nm-input', type: f.type === 'number' ? 'number' : 'text', value: form[f.key] || '', placeholder: f.placeholder || '', onChange: function (e) { setForm(Object.assign({}, form, { [f.key]: e.target.value })) } }),
        f.hint ? h('div', { className: 'nm-sub', style: { marginTop: 3, fontSize: 11 } }, f.hint) : null)
    })),
    err ? h('div', { className: 'nm-sub', style: { color: '#e05555', marginBottom: 8 } }, err) : null,
    h('div', { className: 'nm-row', style: { justifyContent: 'flex-end', marginTop: 12 } },
      Btn({ sm: true, onClick: props.onClose }, '取消'),
      Btn({ sm: true, primary: true, disabled: busy, onClick: save }, busy ? '保存中…' : '保存')))
}

function GateStrip(props) {
  var gates = props.gates || {}
  var keys = [
    ['coverage', '故事覆盖'], ['unit_coverage', 'units 覆盖'],
    ['story_coverage', '要点覆盖'], ['field_gap', '镜头字段'],
  ]
  if (gates.director_reconcile) keys.push(['director_reconcile', 'L1.5 对账'])
  return h('div', { className: 'nm-row' }, keys.map(function (pair) {
    var g = gates[pair[0]]
    var ok = g ? (g.ok !== false && g.has_gap !== true) : false
    return Badge({ tone: g ? (ok ? 'ok' : 'warn') : '' }, (ok ? '✓ ' : '⚠ ') + pair[1])
  }))
}
