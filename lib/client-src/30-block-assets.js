// 大屏资产块（L2+L3）：业界两层模型（实体层 人物/动物·生物/场景/道具/界面/特效 + 素材层 原始图/衍生图），
// 声音统一属「声音」大类（人物/动物音色 + 背景音/特效音）；人物主体独立 1 张身份主图，每套服装独立 1 张正/侧/背三视图 + 3–5 条锚点。

// 实体缩略图 = 生成设定图 + 显式关联/精确命中的原图。
// ui 实体只认 overlay_refs / image_refs，不做名称模糊匹配，避免把整页和相邻页截图重复挂到同一界面卡片。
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
  if (e.type === 'ui') {
    (e.overlay_refs || []).forEach(function (p) { add(originals, p) })
    generated.forEach(function (p) { var i = originals.indexOf(p); if (i >= 0) originals.splice(i, 1) })
    return { generated: generated, originals: originals }
  }
  var group = e.type + '_' + e.canonical_name
  var names = [e.canonical_name].concat(e.aliases || []).map(function (s) {
    return String(s || '').toLowerCase()
  }).filter(function (s) { return s.length >= 2 })
  ;(assets || []).forEach(function (a) {
    var usage = a.usage || []
    var hay = ((a.title || '') + ' ' + (a.setting_group || '')).toLowerCase()
    if ((a.entity_refs || []).indexOf(e.entity_id) >= 0 || a.setting_group === group || a.setting_group === e.entity_id) {
      add(originals, a.path)
    } else if (usage.indexOf('setting') >= 0 && names.some(function (n) { return hay.indexOf(n) >= 0 })) {
      add(originals, a.path)
    }
  })
  generated.forEach(function (p) { var i = originals.indexOf(p); if (i >= 0) originals.splice(i, 1) })
  return { generated: generated, originals: originals }
}

// 设定图清单与生成路径一一对应：返回对应已生成文件的路径，没有则 ''（待补）。
// 旧清单「面部近景/正侧背三视图/时段变体」按身份主图兼容展示，不写回旧数据。
function settingShotImage(label, e, refs) {
  var s = String(label || '')
  if (/原始嵌入图|浮层原图|overlay/.test(s)) return (e.overlay_refs && e.overlay_refs[0]) || refs.originals[0] || ''
  if (/turnaround|三视图/.test(s)) {
    var o = (e.outfits || []).find(function (x) { return x.label && s.indexOf(x.label) >= 0 })
      || (e.outfits || []).find(function (x) { return x.setting_image_path })
    return (o && o.setting_image_path) || ''
  }
  if (/身份主图|身份设定图|角色设定板|正面头肩/.test(s)) return (e.setting_image_paths && e.setting_image_paths[0]) || refs.generated[0] || ''
  return refs.generated[0] || ''
}

// 资产页唯一入口：固定 6 个一级页签 = 资产大类（实体/声音）+ 素材来源（原始图/衍生图/上传材料/文本与图文单元）。
// 声音作为统一资产大类独立成页签，不再塞在实体页底部；上传材料/文本与图文单元/原始图以 embedded 模式复用 BlockSource 内容视图。
// 不再有独立的「素材」阶段，也不存在二级页签；底层 L0 units / library.json 完全不动。
function BlockAssets(props) {
  var sub = props.sub || '实体'
  var entitiesData = props.entities || {}
  var entities = entitiesData.entities || []
  var voices = (props.voices && props.voices.bindings) || []
  var assets = (props.library && props.library.assets) || []
  var opts = nmOptions(props)
  var onLightbox = props.onLightbox
  var audioRef = (props.status && props.status.audio_ref) || {}
  var typeLabel = function (t) { return (opts.entityTypes || []).find(function (x) { return x.value === t })?.label || t }
  var voiceLabel = function (v) { return (opts.voiceOptions || []).find(function (x) { return x.value === v })?.label || v }
  var originals = assets.filter(function (a) { return (opts.originalImages || []).some(function (o) { return o.value === a.path }) })
  var derived = assets.filter(function (a) { return (opts.derivedImages || []).some(function (o) { return o.value === a.path }) })
  var outfitCount = entities.reduce(function (n, e) { return n + (e.outfits || []).length }, 0)
  var filterState = useState(props.entityFilter || ''), entityFilter = filterState[0], setEntityFilter = filterState[1]
  var typeState = useState(''), typeFilter = typeState[0], setTypeFilter = typeState[1]
  useEffect(function () { setEntityFilter(props.entityFilter || '') }, [props.entityFilter || ''])
  var groups = (opts.entityTypes || []).map(function (t) {
    return { value: t.value, label: t.label, items: entities.filter(function (e) { return e.type === t.value }) }
  })
  var legacy = entities.filter(function (e) { return !groups.some(function (g) { return g.value === e.type }) })
  if (legacy.length) groups.push({ value: '__other', label: '其他', items: legacy })
  var items = [
    { key: '实体', label: '实体 ' + entities.length },
    { key: '声音', label: '声音 ' + voices.length },
    { key: '原始图', label: '原始图 ' + originals.length },
    { key: '衍生图', label: '衍生图 ' + derived.length },
    { key: '上传材料', label: '上传材料 ' + (props.parseItems || []).length },
    { key: '文本与图文单元', label: '文本与图文单元 ' + (props.units || []).length },
  ]
  var assetByPath = {}
  assets.forEach(function (a) { if (a.path) assetByPath[a.path] = a })
  function voiceOf(entityId) { return voices.find(function (v) { return v.entity_id === entityId }) }
  function jump(subKey, entityId) { props.onJump && props.onJump(subKey, entityId || '') }
  var forms = assetForms(props, { opts: opts, audioRef: audioRef, voiceOf: voiceOf })
  function filterBar(label) {
    return h('div', { className: 'nm-row', style: { marginBottom: 8 } },
      h('span', { className: 'nm-sub' }, label || '按实体筛选'),
      h('select', { className: 'nm-select', value: entityFilter, onChange: function (e) { setEntityFilter(e.target.value) } },
        [{ value: '', label: '全部实体' }].concat(opts.entities || []).map(function (o) {
          return h('option', { key: o.value, value: o.value }, o.label)
        })))
  }
  function groupLabel(g) {
    var name = String(g || '').replace(/^(role|creature|scene|prop|ui|vfx)_/, '')
    var hit = (opts.entities || []).find(function (e) {
      return (opts.entityName || {})[e.value] === name || e.value === g
    })
    return hit ? hit.label : name
  }
  function sourceLabel(a) {
    var p = String(a.path || '')
    if (/\/setting\//.test(p)) return 'AI 生成'
    if (/\/materials\//.test(p)) return '用户上传'
    if (/\/original\/|\/overlay\/|\/extracted\//.test(p)) return 'PDF 解析'
    return '原始图'
  }
  function assetCard(a, isDerived) {
    var reviews = (props.status && props.status.setting_reviews) || {}
    var rv = reviews[a.path]
    var isSetting = (a.usage || []).indexOf('setting') >= 0
    function doReview(verdict) {
      props.onReviewSettingImages && props.onReviewSettingImages([{ path: a.path, verdict: verdict }])
    }
    return h('div', { className: 'nm-card' },
      Thumb({ path: a.path, title: a.description || a.title, onLightbox: onLightbox }),
      h('div', { style: { marginTop: 6, fontSize: 12, fontWeight: 600 } }, a.title || shortPath(a.path)),
      h('div', { style: { marginTop: 4, fontSize: 12 } }, a.description || '（暂无图描述）'),
      h('div', { className: 'nm-row', style: { marginTop: 4, flexWrap: 'wrap' } },
        Badge(null, isDerived ? '衍生图' : '原始图'),
        Badge({ tone: 'accent' }, sourceLabel(a)),
        a.setting_group ? Badge({ tone: 'accent' }, groupLabel(a.setting_group)) : null,
        (a.usage || []).map(function (u, i) { return Badge({ key: 'u' + i }, usageLabel(opts, u)) }),
        rv ? Badge({ tone: rv.verdict === '通过' ? 'ok' : 'warn' }, '验收：' + rv.verdict) : null),
      h('div', { className: 'nm-row', style: { marginTop: 6, flexWrap: 'wrap' } },
        Btn({ sm: true, onClick: function () { forms.editAsset(a, isDerived) } }, '✎ 改描述'),
        isSetting ? h('div', { className: 'nm-row', style: { gap: 4 } },
          h('span', { className: 'nm-sub' }, '看图验收：'),
          Btn({ sm: true, onClick: function () { doReview('通过') } }, '✓ 通过'),
          Btn({ sm: true, onClick: function () { doReview('改词') } }, '✎ 改词'),
          Btn({ sm: true, onClick: function () { doReview('重建') } }, '↻ 重建')) : null))
  }
  function entityCard(e) {
    var refs = entityImageRefs(e, entitiesData, assets)
    var v = voiceOf(e.entity_id)
    var outfits = e.outfits || []
    // 设定图清单里会展示的缩略图，顶部引用区不再重复渲染同一张图
    var shotRows = (e.setting_shots || []).map(function (s) {
      var ready = settingShotImage(s, e, refs)
      return { label: String(s), ready: ready, asset: assetByPath[ready] }
    })
    var inShotList = {}
    shotRows.forEach(function (r) { if (r.ready) inShotList[r.ready] = true })
    var topGenerated = refs.generated.filter(function (p) { return !inShotList[p] })
    var topOriginals = refs.originals.filter(function (p) { return !inShotList[p] })
    return h('div', { className: 'nm-card' },
      h('div', { className: 'nm-row' },
        Badge({ tone: refs.generated.length ? 'ok' : (refs.originals.length ? 'accent' : 'warn') },
          refs.generated.length ? '已有设定图' : (refs.originals.length ? '复用原图' : '待补图')),
        Badge({ tone: 'accent' }, typeLabel(e.type)),
        e.review_status ? Badge({ tone: e.review_status === '已采用' ? 'ok' : 'warn' }, e.review_status) : null,
        h('div', { className: 'nm-spacer' }),
        Btn({ sm: true, onClick: function () { forms.editEntity(e) } }, '✎ 编辑实体')),
      h('div', { style: { margin: '7px 0', fontSize: 13, fontWeight: 700 } }, e.canonical_name),
      h('div', { className: 'nm-row', style: { flexWrap: 'wrap' } },
        topGenerated.map(function (p, i) { return Thumb({ key: 'g' + i, path: p, title: '身份主图', onLightbox: onLightbox }) }),
        topOriginals.map(function (p, i) {
          var a = assetByPath[p]
          return h('div', { key: 'o' + i, className: 'nm-row', style: { alignItems: 'flex-start', gap: 4 } },
            Thumb({ path: p, title: (a && a.description) || (a && a.title) || '复用原图', onLightbox: onLightbox }),
            (e.image_refs || []).indexOf(p) >= 0 ? Btn({ sm: true, title: '移除此引用', onClick: function () { forms.removeImageRef(e, p) } }, '×') : null)
        }),
        Btn({ sm: true, onClick: function () { forms.addImageRef(e) } }, '+ 关联原图')),
      h('div', { className: 'nm-field', style: { marginTop: 6 } },
        h('div', { className: 'nm-field-k' }, '设定文 · 事实'),
        h('div', { className: 'nm-field-v' }, (e.appearance_text && e.appearance_text.facts) || '—')),
      (e.appearance_text && e.appearance_text.proposals) ? h('div', { className: 'nm-field', style: { marginTop: 4 } },
        h('div', { className: 'nm-field-k' }, '提案（待确认）'),
        h('div', { className: 'nm-field-v' }, e.appearance_text.proposals)) : null,
      h('div', { className: 'nm-field', style: { marginTop: 6 } },
        h('div', { className: 'nm-field-k' }, '设定图清单（已有配缩略图；待补不会当成已有图）'),
        h('div', { className: 'nm-field-v' }, shotRows.length ? shotRows.map(function (r, i) {
          return h('div', { key: i, className: 'nm-row', style: { marginBottom: 4, gap: 6 } },
            Badge({ tone: r.ready ? 'ok' : 'warn' }, r.ready ? '已有' : '待补'),
            r.ready ? Thumb({ path: r.ready, title: (r.asset && r.asset.title) || r.label, onLightbox: onLightbox }) : null,
            h('span', null, (r.asset && r.asset.title) || r.label))
        }) : '—')),
      e.type === 'ui' ? h('div', { className: 'nm-field', style: { marginTop: 6 } },
        h('div', { className: 'nm-row' },
          h('div', { className: 'nm-field-k' }, '关联浮层原图（原始图，不生设定图；缩略图见上方清单）'),
          h('div', { className: 'nm-spacer' }),
          Btn({ sm: true, onClick: function () { forms.editOverlayRefs(e) } }, '✎ 改关联原图')),
        h('div', { className: 'nm-sub', style: { marginTop: 4 } },
          (e.overlay_refs || []).length ? '已关联 ' + e.overlay_refs.length + ' 张浮层原图' : '未关联（点「改关联原图」从浮层原图勾选）')) : null,
      refs.generated.length
        ? h('div', { className: 'nm-row', style: { marginTop: 6 } },
          OptionChip({ label: '在衍生图中查看全部设定图', onJump: function () { jump('衍生图', e.entity_id) } }))
        : null,
      h('div', { className: 'nm-row', style: { marginTop: 6, flexWrap: 'wrap' } },
        h('span', { className: 'nm-sub' }, '服装：'),
        outfits.length ? outfits.map(function (o, i) {
          return h('span', { key: i }, OptionChip({ label: o.label || '', onJump: function () { jump('实体', e.entity_id) } }))
        }) : h('span', { className: 'nm-sub' }, '无（仅人物有服装）'),
        outfits.length ? Btn({ sm: true, onClick: function () { forms.editOutfit(e, outfits[0]) } }, '✎ 改服装') : null),
      (e.type === 'role' || e.type === 'creature') ? h('div', { className: 'nm-row', style: { marginTop: 4, flexWrap: 'wrap' } },
        h('span', { className: 'nm-sub' }, '音色：'),
        v ? [OptionChip({ label: voiceLabel(v.voice), onJump: function () { jump('实体', e.entity_id) } }),
          v.sample_path ? h('audio', { controls: true, src: mediaUrl(v.sample_path), style: { height: 26, maxWidth: 180 } }) : null,
          Btn({ sm: true, onClick: function () { forms.editVoice(v) } }, '✎ 改音色')]
          : [h('span', { className: 'nm-sub' }, '未绑定'), Btn({ sm: true, onClick: function () { forms.bindVoice(e) } }, '✎ 绑定音色')]) : null)
  }
  var sectionCtx = {
    props: props, opts: opts, audioRef: audioRef, voiceLabel: voiceLabel,
    entityFilter: entityFilter, filterBar: filterBar, forms: forms, jump: jump,
    voices: voices, entities: entities,
  }
  var outfitEntities = entities.filter(function (e) {
    return (!entityFilter || e.entity_id === entityFilter) && (e.outfits || []).length
  })
  return h('div', { className: 'nm-asset-body' },
    h('div', { className: 'nm-row', style: { marginBottom: 10, flex: 'none' } },
      Btn({ primary: true, sm: true, disabled: props.uploadBusy, onClick: props.onPickFiles },
        props.uploadBusy ? '上传解析中…' : '⬆ 上传材料'),
      sub === '原始图' ? Btn({ sm: true, disabled: props.describeBusy, title: '按图片内容与页上下文重生成内容标题和用途描述；失败会显示具体原因', onClick: function () { props.onDescribeAssets && props.onDescribeAssets(null, true) } }, props.describeBusy ? '生成中…' : '⟳ 重生成图描述') : null,
      // 计数只由右侧页签展示，避免与页签重复一遍
      h('div', { className: 'nm-spacer' }),
      Segmented({ value: sub, onChange: props.setSub, items: items })),
    h('div', { className: 'nm-asset-content' },
    sub === '实体' ? h('div', null,
      h('div', { className: 'nm-row', style: { marginBottom: 10, flexWrap: 'wrap' } },
        h('span', { className: 'nm-sub', style: { marginRight: 4 } }, '按实体类型筛选：'),
        [{ value: '', label: '全部 ' + entities.length }].concat(groups.map(function (g) {
          return { value: g.value, label: g.label + ' ' + g.items.length }
        })).map(function (t) {
          return Btn({ key: t.value, sm: true, primary: typeFilter === t.value,
            onClick: function () { setTypeFilter(t.value) } }, t.label)
        })),
      groups.filter(function (g) { return (!typeFilter || typeFilter === g.value) && g.items.length }).map(function (g) {
        return h('div', { key: g.value, style: { marginBottom: 12 } },
          h('div', { className: 'nm-row', style: { marginBottom: 6 } },
            h('span', { className: 'nm-title', style: { fontSize: 13 } }, g.label + ' · ' + g.items.length)),
          h('div', { className: 'nm-grid nm-grid--cards' }, g.items.map(function (e) { return entityCard(e) })))
      }),
      h('div', { style: { marginTop: 14 } },
        h('div', { className: 'nm-row', style: { marginBottom: 6 } },
          h('span', { className: 'nm-title', style: { fontSize: 14 } }, '服装 · ' + outfitCount + ' 套'),
          h('span', { className: 'nm-sub' }, '每套 = 正/侧/背三视图 + 3–5 条锚点')),
        outfitEntities.length
          ? h('div', { className: 'nm-grid nm-grid--cards' }, outfitEntities.flatMap(function (e) {
            return (e.outfits || []).map(function (o, i) { return assetOutfitCard(sectionCtx, e, o, e.entity_id + '_' + i) })
          }))
          : EmptyState({ children: '尚无服装（每套 = 正/侧/背三视图 + 3–5 条文字锚点）' })))
      : sub === '声音' ? assetSoundBlock(sectionCtx)
      : sub === '衍生图' ? h('div', null,
        filterBar(),
        h('div', { className: 'nm-grid nm-grid--cards' }, derived.filter(function (a) {
          if (!entityFilter) return true
          var e = (opts.entityName || {})[entityFilter]
          return (a.setting_group || '').indexOf(entityFilter) >= 0 || (a.setting_group || '').indexOf(e || '') >= 0
            || (a.description || '').indexOf(e || '') >= 0
        }).map(function (a) { return assetCard(a, true) })))
      : BlockSource(Object.assign({}, props, { embedded: true }))
    ))
}
