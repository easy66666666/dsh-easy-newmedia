// 大屏资产块（L2+L3）：实体为主记录，设定图 / 服装 / 音色均挂在实体下，全部可视化可编辑
var ENTITY_TYPE_LABEL = { role: '人物', scene: '场景', prop: '道具', ui: '界面' }
var OUTFIT_LABEL = { makeup: '妆容', hair: '发型', top: '内搭', main: '主服', shoes: '鞋', accessories: '配饰', invariant: '不变项（换装不改脸）', delta: '变化项' }
var VOICE_OPTIONS = [
  { value: 'zf_xiaoxiao', label: 'zf_xiaoxiao · 女声晓晓' },
  { value: 'zf_xiaoyi', label: 'zf_xiaoyi · 女声晓伊' },
  { value: 'zm_yunxi', label: 'zm_yunxi · 男声云希' },
]

// 名称 3 字滑窗交集：实体名与图描述用不同措辞时（如「微信小程序住院登记界面」vs「微信小程序住院登记入口截图」）也能对上，
// 但要求至少 2 个独特片段命中，避免把无关原图误挂到实体上。
function nameOverlapScore(name, hay) {
  var clean = String(name || '').replace(/(界面|截图|页面|二维码|图片|参考图|浮层原图|原始嵌入图)/g, '')
  var hits = 0
  for (var i = 0; i + 3 <= clean.length; i++) {
    if (hay.indexOf(clean.slice(i, i + 3)) >= 0) hits++
  }
  return hits
}

// 实体缩略图 = 生成设定图 + 显式关联/精确命中的原图。ui 实体不再无脑挂全部 overlay。
function entityImageRefs(e, entitiesData, assets) {
  var generated = []
  var originals = []
  function add(list, p) {
    if (typeof p !== 'string' || !p.trim()) return
    if (list.indexOf(p) < 0) list.push(p)
  }
  (e.setting_image_paths || []).forEach(function (p) { add(generated, p) })
  ;(e.image_refs || []).forEach(function (p) { add(originals, p) })
  ;((entitiesData && entitiesData.matched_existing) || []).forEach(function (m) {
    if (m && m.entity_id === e.entity_id) add(originals, m.path)
  })
  var group = e.type + '_' + e.canonical_name
  var names = [e.canonical_name].concat(e.aliases || []).map(function (s) {
    return String(s || '').toLowerCase()
  }).filter(function (s) { return s.length >= 2 })
  ;(assets || []).forEach(function (a) {
    var usage = a.usage || []
    var hay = ((a.title || '') + ' ' + (a.description || '') + ' ' + (a.setting_group || '')).toLowerCase()
    if ((a.entity_refs || []).indexOf(e.entity_id) >= 0 || a.setting_group === group || a.setting_group === e.entity_id) {
      add(originals, a.path)
    } else if (usage.indexOf('setting') >= 0 && names.some(function (n) { return hay.indexOf(n) >= 0 })) {
      add(originals, a.path)
    } else if (e.type === 'ui' && a.description && names.some(function (n) { return nameOverlapScore(n, a.description.toLowerCase()) >= 2 })) {
      // ui 实体按图描述关键词交集命中，不再把所有浮层原图都算作它的引用。
      add(originals, a.path)
    }
  })
  generated.forEach(function (p) { var i = originals.indexOf(p); if (i >= 0) originals.splice(i, 1) })
  return { generated: generated, originals: originals }
}

function BlockAssets(props) {
  var sub = props.sub || '实体'
  var entitiesData = props.entities || {}
  var entities = entitiesData.entities || []
  var voices = (props.voices && props.voices.bindings) || []
  var assets = (props.library && props.library.assets) || []
  var onLightbox = props.onLightbox
  var settings = assets.filter(function (a) { return (a.usage || []).indexOf('setting') >= 0 })
  var outfitCount = entities.reduce(function (n, e) { return n + (e.outfits || []).length }, 0)
  var filterState = useState(''), entityFilter = filterState[0], setEntityFilter = filterState[1]
  var items = [
    { key: '实体', label: '实体 ' + entities.length },
    { key: '设定图', label: '设定图 ' + settings.length },
    { key: '服装', label: '服装 ' + outfitCount },
    { key: '音色', label: '音色 ' + voices.length },
  ]
  var assetByPath = {}
  assets.forEach(function (a) { if (a.path) assetByPath[a.path] = a })
  function voiceOf(entityId) {
    return voices.find(function (v) { return v.entity_id === entityId })
  }
  function entityOptions() {
    return [{ value: '', label: '全部实体' }].concat(entities.map(function (e) {
      return { value: e.entity_id, label: (e.canonical_name || e.entity_id) + '（' + (ENTITY_TYPE_LABEL[e.type] || e.type) + '）' }
    }))
  }
  function filterBar() {
    return h('div', { className: 'nm-row', style: { marginBottom: 8 } },
      h('span', { className: 'nm-sub' }, '按实体筛选'),
      h('select', { className: 'nm-select', value: entityFilter, onChange: function (e) { setEntityFilter(e.target.value) } },
        entityOptions().map(function (o) { return h('option', { key: o.value, value: o.value }, o.label) })))
  }
  function editEntity(e) {
    props.onFormEdit && props.onFormEdit({
      title: '编辑实体 · ' + (e.canonical_name || e.entity_id),
      fields: [
        { key: 'canonical_name', label: '名称' },
        { key: 'facts', label: '设定文 · 剧本明确事实', type: 'textarea', rows: 2 },
        { key: 'proposals', label: '美术补足提案（待确认）', type: 'textarea', rows: 2 },
        { key: 'setting_shots', label: '设定图清单（每行一项）', type: 'tags', hint: '如：面部近景 / 正侧背三视图 / 住院病号服' },
      ],
      value: {
        canonical_name: e.canonical_name,
        facts: (e.appearance_text && e.appearance_text.facts) || '',
        proposals: (e.appearance_text && e.appearance_text.proposals) || '',
        setting_shots: (e.setting_shots || []).join('\n'),
      },
      onSave: function (patch) {
        var payload = { canonical_name: patch.canonical_name, appearance_text: { facts: patch.facts, proposals: patch.proposals }, setting_shots: patch.setting_shots }
        return props.onEditObject && props.onEditObject({ layer: 'L2', object: 'entities', id: e.entity_id, patch: payload })
      },
    })
  }
  function addImageRef(e) {
    var candidates = assets.filter(function (a) { return a.kind === 'original' && /\.(png|jpe?g|webp|gif)$/i.test(a.path || '') })
    if (!candidates.length) { props.notify && props.notify('没有可关联的原图'); return }
    props.onFormEdit && props.onFormEdit({
      title: '关联原图到 · ' + e.canonical_name,
      fields: [
        { key: 'path', label: '选择原图', type: 'select', options: candidates.map(function (a) {
          return { value: a.path, label: (a.title || shortPath(a.path)) + (a.description ? ' · ' + a.description.slice(0, 36) : '') }
        }) },
      ],
      value: { path: candidates[0].path },
      onSave: function (patch) {
        var refs = (e.image_refs || []).slice()
        if (refs.indexOf(patch.path) < 0) refs.push(patch.path)
        return props.onEditObject && props.onEditObject({ layer: 'L2', object: 'entities', id: e.entity_id, patch: { image_refs: refs } })
      },
    })
  }
  function removeImageRef(e, path) {
    var refs = (e.image_refs || []).filter(function (p) { return p !== path })
    return props.onEditObject && props.onEditObject({ layer: 'L2', object: 'entities', id: e.entity_id, patch: { image_refs: refs } })
  }
  function editOutfit(e, o) {
    props.onFormEdit && props.onFormEdit({
      title: '编辑服装 · ' + e.canonical_name + ' / ' + (o.label || o.outfit_id),
      fields: [
        { key: 'label', label: '服装名称' },
        { key: 'makeup', label: OUTFIT_LABEL.makeup },
        { key: 'hair', label: OUTFIT_LABEL.hair },
        { key: 'top', label: OUTFIT_LABEL.top },
        { key: 'main', label: OUTFIT_LABEL.main },
        { key: 'shoes', label: OUTFIT_LABEL.shoes },
        { key: 'accessories', label: OUTFIT_LABEL.accessories },
        { key: 'invariant', label: OUTFIT_LABEL.invariant, hint: '换装时保持不变的脸型/五官/体型/发型锚点' },
        { key: 'delta', label: OUTFIT_LABEL.delta, hint: '相对基础形象只变化的部分' },
      ],
      value: o,
      onSave: function (patch) {
        var next = (e.outfits || []).map(function (x) { return x === o || x.outfit_id === o.outfit_id ? Object.assign({}, x, patch) : x })
        return props.onEditObject && props.onEditObject({ layer: 'L2', object: 'entities', id: e.entity_id, patch: { outfits: next } })
      },
    })
  }
  function editVoice(v) {
    props.onFormEdit && props.onFormEdit({
      title: '编辑音色 · ' + (v.name || v.entity_id),
      fields: [
        { key: 'voice', label: '音色 ID', type: 'select', options: VOICE_OPTIONS },
        { key: 'text', label: '试听文本', type: 'textarea', rows: 2 },
      ],
      value: v,
      onSave: function (patch) {
        return props.onEditObject && props.onEditObject({ layer: 'L3', object: 'bindings', id: v.entity_id, patch: patch })
      },
    })
  }
  function editAsset(a) {
    props.onFormEdit && props.onFormEdit({
      title: '编辑设定图 · ' + (a.title || shortPath(a.path)),
      fields: [
        { key: 'title', label: '短标题' },
        { key: 'description', label: '图描述', type: 'textarea', rows: 2 },
        { key: 'setting_group', label: '所属实体分组', hint: '如 role_patient / ui_qrcode_video' },
      ],
      value: { title: a.title, description: a.description, setting_group: a.setting_group },
      onSave: function (patch) { return props.onUpdateAsset && props.onUpdateAsset(a.asset_id, patch) },
    })
  }
  function outfitCard(e, o, key) {
    var fields = ['makeup', 'hair', 'top', 'main', 'shoes', 'accessories']
    var filled = fields.filter(function (k) { return o[k] })
    return h('div', { className: 'nm-card', key: key },
      h('div', { className: 'nm-row' },
        Badge({ tone: 'accent' }, e.canonical_name || e.entity_id),
        Badge({ tone: filled.length ? 'ok' : 'warn' }, filled.length ? '已填 ' + filled.length + '/6' : '待补描述'),
        h('div', { className: 'nm-spacer' }),
        Btn({ sm: true, onClick: function () { editOutfit(e, o) } }, '✎ 编辑此套')),
      h('div', { style: { margin: '6px 0', fontSize: 13, fontWeight: 700 } }, o.label || o.outfit_id),
      o.setting_image_path ? Thumb({ path: o.setting_image_path, title: o.label, onLightbox: onLightbox }) : h('div', { className: 'nm-sub' }, '服装设定图：待补'),
      h('div', { className: 'nm-kv' }, fields.map(function (k) {
        return h('div', { key: k, className: 'nm-field' },
          h('div', { className: 'nm-field-k' }, OUTFIT_LABEL[k]),
          h('div', { className: 'nm-field-v' }, o[k] || '待补充'))
      })),
      h('div', { className: 'nm-sub', style: { marginTop: 6 } }, OUTFIT_LABEL.invariant + '：' + (o.invariant || '—') + ' · ' + OUTFIT_LABEL.delta + '：' + (o.delta || '待补充')))
  }

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, entities.length, ' 实体'),
      h('div', { className: 'nm-spacer' }),
      Segmented({ value: sub, onChange: props.setSub, items: items })),
    sub === '实体' ? h('div', { className: 'nm-grid nm-grid--cards' }, entities.length ? entities.map(function (e) {
      var refs = entityImageRefs(e, entitiesData, assets)
      var ready = refs.generated.length > 0 || refs.originals.length > 0
      var v = voiceOf(e.entity_id)
      var outfits = e.outfits || []
      return h('div', { className: 'nm-card' },
        h('div', { className: 'nm-row' },
          Badge({ tone: ready ? 'ok' : 'warn' }, refs.generated.length ? '已生成' : (refs.originals.length ? '复用原图' : '待补图')),
          Badge({ tone: 'accent' }, ENTITY_TYPE_LABEL[e.type] || e.type),
          h('div', { className: 'nm-spacer' }),
          Btn({ sm: true, onClick: function () { editEntity(e) } }, '✎ 编辑实体')),
        h('div', { style: { margin: '7px 0', fontSize: 13, fontWeight: 700 } }, e.canonical_name + ' · ' + e.entity_id),
        h('div', { className: 'nm-row', style: { flexWrap: 'wrap' } },
          refs.generated.map(function (p, i) { return Thumb({ key: 'g' + i, path: p, title: '生成设定图', onLightbox: onLightbox }) }),
          refs.originals.map(function (p, i) {
            var a = assetByPath[p]
            return h('div', { key: 'o' + i, className: 'nm-row', style: { alignItems: 'flex-start', gap: 4 } },
              Thumb({ path: p, title: (a && a.description) || (a && a.title) || '复用原图', onLightbox: onLightbox }),
              (e.image_refs || []).indexOf(p) >= 0 ? Btn({ sm: true, title: '移除此引用', onClick: function () { removeImageRef(e, p) } }, '×') : null)
          }),
          Btn({ sm: true, onClick: function () { addImageRef(e) } }, '+ 关联原图')),
        h('div', { className: 'nm-field', style: { marginTop: 6 } },
          h('div', { className: 'nm-field-k' }, '设定文 · 事实'),
          h('div', { className: 'nm-field-v' }, (e.appearance_text && e.appearance_text.facts) || '—')),
        (e.appearance_text && e.appearance_text.proposals) ? h('div', { className: 'nm-field', style: { marginTop: 4 } },
          h('div', { className: 'nm-field-k' }, '提案（待确认）'),
          h('div', { className: 'nm-field-v' }, e.appearance_text.proposals)) : null,
        h('div', { className: 'nm-row', style: { marginTop: 6, flexWrap: 'wrap' } },
          h('span', { className: 'nm-sub' }, '设定图清单：'),
          (e.setting_shots || []).map(function (s, i) { return Badge({ key: i, tone: 'accent' }, String(s)) })),
        h('div', { className: 'nm-row', style: { marginTop: 6, flexWrap: 'wrap' } },
          h('span', { className: 'nm-sub' }, '服装：'),
          outfits.length ? outfits.map(function (o, i) {
            return Badge({ key: i, tone: 'ok' }, o.label || o.outfit_id)
          }) : h('span', { className: 'nm-sub' }, '无（仅人物有服装）'),
          outfits.length ? Btn({ sm: true, onClick: function () { editOutfit(e, outfits[0]) } }, '✎ 改服装') : null),
        h('div', { className: 'nm-row', style: { marginTop: 4, flexWrap: 'wrap' } },
          h('span', { className: 'nm-sub' }, '音色：'),
          v ? [Badge({ tone: 'ok' }, v.voice),
            v.sample_path ? h('audio', { controls: true, src: mediaUrl(v.sample_path), style: { height: 26, maxWidth: 180 } }) : null,
            Btn({ sm: true, onClick: function () { editVoice(v) } }, '✎ 改音色')]
            : h('span', { className: 'nm-sub' }, '未绑定')))
    }) : EmptyState({ children: '尚无实体' }))
      : sub === '设定图' ? h('div', null,
        filterBar(),
        h('div', { className: 'nm-grid nm-grid--cards' }, settings.filter(function (a) {
          return !entityFilter || (a.setting_group || '').indexOf(entityFilter) >= 0 || (a.description || '').indexOf(entityFilter) >= 0
        }).map(function (a) {
          return h('div', { className: 'nm-card' },
            Thumb({ path: a.path, title: a.description || a.title, onLightbox: onLightbox }),
            h('div', { style: { marginTop: 6, fontSize: 12, fontWeight: 600 } }, a.title || shortPath(a.path)),
            h('div', { style: { marginTop: 4, fontSize: 12 } }, a.description || '（暂无图描述）'),
            h('div', { className: 'nm-row', style: { marginTop: 4 } },
              Badge(null, a.kind || 'original'),
              Badge({ tone: 'accent' }, a.setting_group || '未分组')),
            h('div', { className: 'nm-row', style: { marginTop: 6 } },
              Btn({ sm: true, onClick: function () { editAsset(a) } }, '✎ 改描述'),
              Btn({ sm: true, onClick: function () { props.onToggleUsage && props.onToggleUsage(a.asset_id, 'setting') } }, '取消设定图标签')))
        })))
      : sub === '服装' ? h('div', null,
        filterBar(),
        entities.filter(function (e) { return (!entityFilter || e.entity_id === entityFilter) && (e.outfits || []).length }).length
          ? h('div', { className: 'nm-grid nm-grid--cards' }, entities.filter(function (e) {
            return (!entityFilter || e.entity_id === entityFilter) && (e.outfits || []).length
          }).flatMap(function (e) {
            return (e.outfits || []).map(function (o, i) { return outfitCard(e, o, e.entity_id + '_' + i) })
          }))
          : EmptyState({ children: '尚无服装（服装挂在人物实体下，点「实体 → ✎ 编辑实体」添加）' }))
      : h('div', null,
        filterBar(),
        (props.voices && props.voices.errors && props.voices.errors.length)
          ? h('div', { className: 'nm-card', style: { marginBottom: 8 } }, Badge({ tone: 'warn' }, '音色失败'),
            props.voices.errors.map(function (er, i) { return h('div', { key: i, className: 'nm-sub' }, er.entity_id + '：' + er.error) }))
          : null,
        h('div', { className: 'nm-list' }, voices.filter(function (v) { return !entityFilter || v.entity_id === entityFilter }).length
          ? voices.filter(function (v) { return !entityFilter || v.entity_id === entityFilter }).map(function (v) {
            return h('div', { className: 'nm-card' },
              h('div', { className: 'nm-row' },
                Badge({ tone: 'ok' }, v.voice),
                h('span', { style: { fontWeight: 600 } }, v.name || v.entity_id),
                h('div', { className: 'nm-spacer' }),
                v.duration_sec ? h('span', { className: 'nm-sub' }, fmtTime(v.duration_sec)) : null,
                Btn({ sm: true, onClick: function () { editVoice(v) } }, '✎ 改音色')),
              h('div', { className: 'nm-row', style: { marginTop: 6 } },
                v.sample_path ? h('audio', { controls: true, src: mediaUrl(v.sample_path), style: { height: 30, maxWidth: 320 } }) : null,
                h('span', { className: 'nm-sub' }, v.text || '')))
          }) : EmptyState({ children: '尚无音色绑定' })))
  )
}
