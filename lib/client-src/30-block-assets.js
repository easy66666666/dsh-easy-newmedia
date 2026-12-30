// 大屏资产块（L2+L3）：实体 / 设定图 / 服装 / 音色
var ENTITY_TYPE_LABEL = { role: '人物', scene: '场景', prop: '道具', ui: '界面' }

// 实体缩略图 = 已生成设定图 + 盘点复用的原图（不重新生图，直接引用原图路径）。
function entityImageRefs(e, entities, assets) {
  var generated = []
  var originals = []
  function add(list, p) {
    if (typeof p !== 'string' || !p.trim()) return
    if (list.indexOf(p) < 0) list.push(p)
  }
  (e.setting_image_paths || []).forEach(function (p) { add(generated, p) })
  var matched = (entities && entities.matched_existing) || []
  matched.forEach(function (m) { if (m && m.entity_id === e.entity_id) add(originals, m.path) })
  var group = e.type + '_' + e.canonical_name
  var names = [e.canonical_name].concat(e.aliases || []).map(function (s) {
    return String(s || '').toLowerCase()
  }).filter(Boolean)
  assets.forEach(function (a) {
    var usage = a.usage || []
    var hay = ((a.title || '') + ' ' + (a.setting_group || '') + ' ' + (a.caption || '')).toLowerCase()
    if (usage.includes('setting') && (a.setting_group === group || names.some(function (n) { return hay.includes(n) }))) {
      add(originals, a.path)
    } else if (e.type === 'ui' && usage.includes('overlay')) {
      // ui 实体走原始嵌入图（浮层原图），直接展示原路径缩略图。
      add(originals, a.path)
    }
  })
  generated.forEach(function (p) { var i = originals.indexOf(p); if (i >= 0) originals.splice(i, 1) })
  return { generated: generated, originals: originals }
}

function BlockAssets(props) {
  var sub = props.sub || '实体'
  var entities = (props.entities && props.entities.entities) || []
  var voices = (props.voices && props.voices.bindings) || []
  var assets = (props.library && props.library.assets) || []
  var settings = assets.filter(function (a) { return (a.usage || []).includes('setting') })
  var onLightbox = props.onLightbox
  var items = [
    { key: '实体', label: '实体 ' + entities.length },
    { key: '设定图', label: '设定图 ' + settings.length },
    { key: '服装', label: '服装 ' + entities.reduce(function (n, e) { return n + (e.outfits || []).length }, 0) },
    { key: '音色', label: '音色 ' + voices.length },
  ]

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, entities.length, ' 实体'),
      h('div', { className: 'nm-spacer' }),
      Segmented({ value: sub, onChange: props.setSub, items: items })),
    (sub === '实体' ? h('div', { className: 'nm-grid nm-grid--cards' }, entities.length ? entities.map(function (e) {
      var refs = entityImageRefs(e, props.entities, assets)
      var ready = refs.generated.length > 0 || refs.originals.length > 0
      return h('div', { className: 'nm-card' },
        h('div', { className: 'nm-row' },
          Badge({ tone: ready ? 'ok' : 'warn' }, refs.generated.length ? '已生成' : (refs.originals.length ? '复用原图' : '待生成')),
          Badge({ tone: 'accent' }, ENTITY_TYPE_LABEL[e.type] || e.type),
          h('div', { className: 'nm-spacer' }),
          h('span', { className: 'nm-sub' }, e.entity_id)),
        h('div', { style: { margin: '7px 0', fontSize: 13, fontWeight: 700 } }, e.canonical_name),
        refs.generated.map(function (p, i) { return Thumb({ key: 'g' + i, path: p, onLightbox: onLightbox }) }),
        refs.originals.map(function (p, i) { return h('div', { key: 'o' + i },
          Thumb({ path: p, onLightbox: onLightbox }),
          h('div', { className: 'nm-sub', style: { fontSize: 10 } }, '原图引用')) }),
        h('div', { className: 'nm-field', style: { marginTop: 6 } },
          h('div', { className: 'nm-field-k' }, '设定文 · 事实'),
          h('div', { className: 'nm-field-v' }, (e.appearance_text && e.appearance_text.facts) || '—')),
        (e.appearance_text && e.appearance_text.proposals) ? h('div', { className: 'nm-field', style: { marginTop: 4 } },
          h('div', { className: 'nm-field-k' }, '提案（待确认）'),
          h('div', { className: 'nm-field-v' }, e.appearance_text.proposals)) : null,
        h('div', { className: 'nm-sub', style: { marginTop: 6 } }, '设定图清单：' + ((e.setting_shots || []).join(' / ') || '—')))
    }) : EmptyState({ children: '尚无实体' }))
      : sub === '设定图' ? h('div', { className: 'nm-grid nm-grid--cards' }, settings.length ? settings.map(function (a) {
        return h('div', { className: 'nm-card' },
          Thumb({ path: a.path, title: a.title, onLightbox: onLightbox }),
          h('div', { style: { marginTop: 6, fontSize: 12, fontWeight: 600 } }, a.title || shortPath(a.path)),
          h('div', { className: 'nm-row', style: { marginTop: 4 } },
            Badge(null, a.kind || 'original'),
            Badge({ tone: 'accent' }, a.setting_group || '未分组')),
          h('div', { className: 'nm-row', style: { marginTop: 6 } },
            Btn({ sm: true, onClick: function () { props.onToggleUsage && props.onToggleUsage(a.asset_id, 'setting') } }, '取消设定图标签')))
      }) : EmptyState({ children: '尚无设定图' }))
      : sub === '服装' ? h('div', { className: 'nm-grid nm-grid--cards' }, entities.filter(function (e) { return (e.outfits || []).length }).map(function (e) {
        return h('div', { className: 'nm-card' },
          h('div', { className: 'nm-row' }, Badge({ tone: 'accent' }, e.canonical_name), Badge(null, '换装不改脸')),
          (e.outfits || []).map(function (o, i) {
            return h('div', { className: 'nm-field', key: i, style: { marginTop: 6 } },
              h('div', { className: 'nm-field-k' }, o.outfit_id + ' · ' + (o.label || '')),
              h('div', { className: 'nm-field-v' }, [o.makeup, o.hair, o.top, o.main, o.shoes, o.accessories].filter(Boolean).join(' / ') || '—'))
          }))
      }))
      : h('div', { className: 'nm-list' }, voices.length ? voices.map(function (v) {
        return h('div', { className: 'nm-card' },
          h('div', { className: 'nm-row' },
            Badge({ tone: 'ok' }, v.voice),
            h('span', { style: { fontWeight: 600 } }, v.name || v.entity_id),
            h('div', { className: 'nm-spacer' }),
            h('span', { className: 'nm-sub' }, v.duration_sec ? fmtTime(v.duration_sec) : '')),
          h('div', { className: 'nm-row', style: { marginTop: 6 } },
            v.sample_path ? h('audio', { controls: true, src: mediaUrl(v.sample_path), style: { height: 30, maxWidth: 320 } }) : null,
            h('span', { className: 'nm-sub' }, shortPath(v.sample_path))))
      }) : EmptyState({ children: '尚无音色绑定' })))
  )
}
