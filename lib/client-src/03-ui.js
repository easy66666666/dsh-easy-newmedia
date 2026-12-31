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
    style: props.style,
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

// 多图预览：传 paths 数组可翻页（PDF 全页版面），传单个 path 兼容所有既有缩略图调用。
function Lightbox(props) {
  var list = (Array.isArray(props.paths) ? props.paths : [props.path]).filter(Boolean)
  var listKey = Array.isArray(props.paths) ? props.paths.join('|') : String(props.path || '')
  var idxState = useState(0), idx = idxState[0], setIdx = idxState[1]
  useEffect(function () { setIdx(0) }, [listKey])
  useEffect(function () {
    if (list.length < 2) return
    function onKey(e) {
      if (e.key === 'ArrowLeft') setIdx(function (i) { return (i - 1 + list.length) % list.length })
      else if (e.key === 'ArrowRight') setIdx(function (i) { return (i + 1) % list.length })
      else if (e.key === 'Escape') props.onClose && props.onClose()
    }
    window.addEventListener('keydown', onKey)
    return function () { window.removeEventListener('keydown', onKey) }
  }, [list.length, props.onClose])
  if (!list.length) return null
  var cur = list[Math.min(idx, list.length - 1)]
  return h('div', { className: 'nm-modal-mask', onClick: props.onClose },
    h('div', { style: { maxWidth: '92vw', maxHeight: '90vh', textAlign: 'center' }, onClick: function (e) { e.stopPropagation() } },
      h('img', { src: mediaUrl(cur), style: { maxWidth: '90vw', maxHeight: '78vh', borderRadius: 14, boxShadow: '0 20px 60px rgba(0,0,0,.4)' } }),
      list.length > 1 ? h('div', { className: 'nm-row', style: { marginTop: 8, justifyContent: 'center', gap: 10 } },
        Btn({ sm: true, onClick: function () { setIdx(function (i) { return (i - 1 + list.length) % list.length }) } }, '← 上一页'),
        h('span', { style: { fontSize: 12, color: '#fff' } }, '第 ' + (idx + 1) + ' / ' + list.length + ' 页'),
        Btn({ sm: true, onClick: function () { setIdx(function (i) { return (i + 1) % list.length }) } }, '下一页 →')) : null,
      h('div', { style: { marginTop: 8, fontSize: 11, color: '#fff' } }, shortPath(cur))))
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

// 引用字段一律从已有对象里勾选/下拉，不让人手填内部 id 或绝对路径。
function usageLabel(opts, u) {
  return ((opts || {}).usageOptions || []).find(function (x) { return x.value === u })?.label || String(u || '')
}
function formOptions(f, opts) {
  if (typeof f.optionsFrom === 'function') return f.optionsFrom(opts || {}) || []
  return f.options || []
}
function OptionChip(props) {
  if (!props.onJump) return Badge({ tone: props.tone || 'accent' }, props.label)
  return h('button', {
    type: 'button', className: 'nm-ref-chip', title: props.title || ('点击跳转到' + props.label),
    onClick: function () { props.onJump(props.target) },
  }, props.label)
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
      if (f.type === 'multiselect' || f.type === 'checklist') {
        next[f.key] = Array.isArray(v) ? v.map(String) : []
      } else {
        next[f.key] = v === undefined || v === null ? '' : (Array.isArray(v) ? v.join('\n') : (typeof v === 'object' ? JSON.stringify(v, null, 2) : String(v)))
      }
    }
    setForm(next)
    setErr('')
  }, [props.open, props.title, JSON.stringify(initial)])
  function toPatch() {
    var patch = {}
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i]
      if (f.type === 'readonly') continue
      if (f.type === 'multiselect' || f.type === 'checklist') {
        patch[f.key] = (Array.isArray(form[f.key]) ? form[f.key] : []).map(String)
        continue
      }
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
  function toggleMulti(f, val) {
    var cur = Array.isArray(form[f.key]) ? form[f.key] : []
    var next = cur.indexOf(String(val)) >= 0 ? cur.filter(function (x) { return x !== String(val) }) : cur.concat(String(val))
    setForm(Object.assign({}, form, { [f.key]: next }))
  }
  // 选图字段：缩略图 + 中文图名，单选/多选都点卡片，不让人对着路径或英文标识猜。
  function imagePicker(f, opts, cur, multi) {
    if (!opts.length) return h('div', { className: 'nm-sub' }, f.emptyHint || '暂无可选图片，请先完成上游步骤')
    var list = !multi && f.allowEmpty ? [{ value: '', label: f.emptyLabel || '不指定', thumb: '' }].concat(opts) : opts
    return h('div', { className: 'nm-picker-grid' }, list.map(function (o) {
      var checked = multi ? (Array.isArray(cur) ? cur : []).indexOf(String(o.value)) >= 0 : String(cur || '') === String(o.value)
      return h('button', {
        key: String(o.value), type: 'button',
        className: 'nm-picker-item' + (checked ? ' nm-picker-item--on' : ''),
        onClick: function () {
          if (multi) toggleMulti(f, o.value)
          else setForm(Object.assign({}, form, { [f.key]: String(o.value) }))
        },
      },
        o.thumb ? Thumb({ path: o.thumb, title: o.label }) : h('div', { style: { height: 76 } }),
        h('div', { className: 'nm-picker-label' }, o.label || o.name || String(o.value)),
        checked ? Badge({ tone: 'ok' }, '已选') : null)
    }))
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
      var opts = formOptions(f, props.options || {})
      var cur = form[f.key]
      return h('div', { key: f.key, className: 'nm-field', style: { marginBottom: 10 } },
        h('div', { className: 'nm-field-k' }, f.label + (f.required ? ' *' : '')),
        f.type === 'readonly'
          ? h('div', { className: 'nm-field-v' }, f.display || cur || '—')
          : f.type === 'multiselect' || f.type === 'checklist'
            ? (f.visual ? imagePicker(f, opts, cur, true) : (opts.length
              ? h('div', { className: 'nm-check-grid' }, opts.map(function (o) {
                var checked = (Array.isArray(cur) ? cur : []).indexOf(String(o.value)) >= 0
                return h('label', { key: String(o.value) },
                  h('input', { type: 'checkbox', checked: checked, onChange: function () { toggleMulti(f, o.value) } }),
                  h('span', null, o.label))
              }))
              : h('div', { className: 'nm-sub' }, f.emptyHint || '暂无可选项，请先完成上游步骤')))
            : f.type === 'textarea' || f.type === 'json'
              ? h('textarea', { className: 'nm-input', rows: f.rows || 3, value: cur || '', placeholder: f.placeholder || '', onChange: function (e) { setForm(Object.assign({}, form, { [f.key]: e.target.value })) } })
              : f.type === 'select'
                ? (f.visual ? imagePicker(f, opts, cur, false)
                  : h('select', { className: 'nm-select', value: cur || '', onChange: function (e) { setForm(Object.assign({}, form, { [f.key]: e.target.value })) } },
                    (f.allowEmpty ? [h('option', { key: '__empty', value: '' }, f.emptyLabel || '不指定')] : []).concat(opts.map(function (o) { return h('option', { key: String(o.value), value: String(o.value) }, o.label) }))))
                : f.type === 'boolean'
                  ? h('select', { className: 'nm-select', value: cur === 'true' ? 'true' : 'false', onChange: function (e) { setForm(Object.assign({}, form, { [f.key]: e.target.value })) } },
                    h('option', { value: 'true' }, '是'), h('option', { value: 'false' }, '否'))
                  : h('input', { className: 'nm-input', type: f.type === 'number' ? 'number' : 'text', value: cur || '', placeholder: f.placeholder || '', onChange: function (e) { setForm(Object.assign({}, form, { [f.key]: e.target.value })) } }),
        f.hint ? h('div', { className: 'nm-sub', style: { marginTop: 3, fontSize: 11 } }, f.hint) : null)
    })),
    err ? h('div', { className: 'nm-sub', style: { color: 'var(--nm-err)', marginBottom: 8 } }, err) : null,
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
