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
  return h('img', {
    className: 'nm-thumb', src: src, alt: props.alt || '缩略图',
    title: props.title || props.path || '',
    onClick: function (e) { e.stopPropagation(); props.onClick && props.onClick(props.path) },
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
