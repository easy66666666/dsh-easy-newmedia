// 大屏资产块（L2+L3）：业界两层模型（实体层 人物/动物·生物/场景/道具/界面/特效 + 素材层 原始图/衍生图），
// 声音统一属「声音」大类（人物/动物音色 + 背景音/特效音）；服装 = 穿好整套的 turnaround + 3–5 条锚点。

// 名称 3 字滑窗交集：实体名与图描述用不同措辞时也能对上，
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
      add(originals, a.path)
    }
  })
  generated.forEach(function (p) { var i = originals.indexOf(p); if (i >= 0) originals.splice(i, 1) })
  return { generated: generated, originals: originals }
}

// 设定图清单与生成路径一一对应：返回对应已生成文件的路径，没有则 ''（待补）。
// 旧清单「面部近景/正侧背三视图/时段变体」按身份设定图兼容展示，不写回旧数据。
function settingShotImage(label, e, refs) {
  var s = String(label || '')
  if (/原始嵌入图/.test(s)) return (e.overlay_refs && e.overlay_refs[0]) || refs.originals[0] || ''
  if (/turnaround/.test(s)) {
    var o = (e.outfits || []).find(function (x) { return x.label && s.indexOf(x.label) >= 0 })
      || (e.outfits || []).find(function (x) { return x.setting_image_path })
    return (o && o.setting_image_path) || ''
  }
  return refs.generated[0] || ''
}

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
    { key: '原始图', label: '原始图 ' + originals.length },
    { key: '衍生图', label: '衍生图 ' + derived.length },
    { key: '服装', label: '服装 ' + outfitCount },
    { key: '声音', label: '声音 ' + (voices.length + (audioRef.source === 'provided' ? 1 : 0)) },
  ]
  var assetByPath = {}
  assets.forEach(function (a) { if (a.path) assetByPath[a.path] = a })
  function voiceOf(entityId) { return voices.find(function (v) { return v.entity_id === entityId }) }
  function jump(subKey, entityId) { props.onJump && props.onJump(subKey, entityId || '') }
  var forms = assetForms(props, { opts: opts, audioRef: audioRef, voiceOf: voiceOf })
  function filterBar() {
    return h('div', { className: 'nm-row', style: { marginBottom: 8 } },
      h('span', { className: 'nm-sub' }, '按实体筛选'),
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
  function assetCard(a, isDerived) {
    return h('div', { className: 'nm-card' },
      Thumb({ path: a.path, title: a.description || a.title, onLightbox: onLightbox }),
      h('div', { style: { marginTop: 6, fontSize: 12, fontWeight: 600 } }, a.title || shortPath(a.path)),
      h('div', { style: { marginTop: 4, fontSize: 12 } }, a.description || '（暂无图描述）'),
      h('div', { className: 'nm-row', style: { marginTop: 4 } },
        Badge(null, isDerived ? '衍生图' : '原始图'),
        a.setting_group ? Badge({ tone: 'accent' }, groupLabel(a.setting_group)) : null,
        (a.usage || []).map(function (u, i) { return Badge({ key: 'u' + i }, u) })),
      h('div', { className: 'nm-row', style: { marginTop: 6 } },
        Btn({ sm: true, onClick: function () { forms.editAsset(a, isDerived) } }, '✎ 改描述')))
  }
  function outfitCard(e, o, key) {
    var anchors = Array.isArray(o.anchors) && o.anchors.length ? o.anchors
      : [o.makeup, o.hair, o.top, o.main, o.shoes, o.accessories].filter(Boolean).map(function (v) { return String(v) })
    var views = Array.isArray(o.views) && o.views.length ? o.views : ['正面', '侧面', '背面', '3/4']
    return h('div', { className: 'nm-card', key: key },
      h('div', { className: 'nm-row' },
        OptionChip({ label: e.canonical_name, onJump: function () { jump('实体', e.entity_id) } }),
        Badge({ tone: anchors.length >= 3 ? 'ok' : 'warn' }, anchors.length ? '锚点 ' + anchors.length + '/5' : '待补锚点'),
        h('div', { className: 'nm-spacer' }),
        Btn({ sm: true, onClick: function () { forms.editOutfit(e, o) } }, '✎ 编辑此套')),
      h('div', { style: { margin: '6px 0', fontSize: 13, fontWeight: 700 } }, o.label || '整套造型'),
      o.setting_image_path ? Thumb({ path: o.setting_image_path, title: (o.label || '') + ' 多角度 turnaround', onLightbox: onLightbox })
        : h('div', { className: 'nm-sub' }, '整套多角度 turnaround：待补（在「编辑此套」里从衍生图选择或由 L2 补图生成）'),
      h('div', { className: 'nm-row', style: { marginTop: 6 } },
        h('span', { className: 'nm-sub' }, '角度：'),
        views.map(function (v, i) { return Badge({ key: i, tone: 'accent' }, String(v)) })),
      h('div', { className: 'nm-field', style: { marginTop: 6 } },
        h('div', { className: 'nm-field-k' }, '整套外观锚点（3–5 条）'),
        h('div', { className: 'nm-field-v' }, anchors.length ? anchors.map(function (a, i) { return (i + 1) + '. ' + a }).join('\n') : '待补充')),
      h('div', { className: 'nm-sub', style: { marginTop: 6 } }, '换装不变项：' + (o.invariant || '脸型/五官/体型/发型锚点不变')))
  }
  function entityCard(e) {
    var refs = entityImageRefs(e, entitiesData, assets)
    var v = voiceOf(e.entity_id)
    var outfits = e.outfits || []
    return h('div', { className: 'nm-card' },
      h('div', { className: 'nm-row' },
        Badge({ tone: refs.generated.length ? 'ok' : (refs.originals.length ? 'accent' : 'warn') },
          refs.generated.length ? '已有设定图' : (refs.originals.length ? '复用原图' : '待补图')),
        Badge({ tone: 'accent' }, typeLabel(e.type)),
        h('div', { className: 'nm-spacer' }),
        Btn({ sm: true, onClick: function () { forms.editEntity(e) } }, '✎ 编辑实体')),
      h('div', { style: { margin: '7px 0', fontSize: 13, fontWeight: 700 } }, e.canonical_name),
      h('div', { className: 'nm-row', style: { flexWrap: 'wrap' } },
        refs.generated.map(function (p, i) { return Thumb({ key: 'g' + i, path: p, title: '身份设定图', onLightbox: onLightbox }) }),
        refs.originals.map(function (p, i) {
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
        h('div', { className: 'nm-field-k' }, '设定图清单（计划项 · 待补图不会当成已有图）'),
        h('div', { className: 'nm-field-v' }, (e.setting_shots || []).length ? (e.setting_shots || []).map(function (s, i) {
          var ready = settingShotImage(s, e, refs)
          return h('div', { key: i, className: 'nm-row', style: { marginBottom: 3, gap: 6 } },
            Badge({ tone: ready ? 'ok' : 'warn' }, ready ? '已有' : '待补'),
            h('span', null, String(s)))
        }) : '—')),
      e.type === 'ui' ? h('div', { className: 'nm-field', style: { marginTop: 6 } },
        h('div', { className: 'nm-row' },
          h('div', { className: 'nm-field-k' }, '关联浮层原图（原始图，不生设定图）'),
          h('div', { className: 'nm-spacer' }),
          Btn({ sm: true, onClick: function () { forms.editOverlayRefs(e) } }, '✎ 改关联原图')),
        h('div', { className: 'nm-row', style: { marginTop: 4, flexWrap: 'wrap' } },
          (e.overlay_refs || []).length ? (e.overlay_refs || []).map(function (p, i) {
            var a = assetByPath[p]
            return Thumb({ key: 'ov' + i, path: p, title: (a && (a.description || a.title)) || '浮层原图', onLightbox: onLightbox })
          }) : h('span', { className: 'nm-sub' }, '未关联（点「改关联原图」从浮层原图勾选）'))) : null,
      h('div', { className: 'nm-row', style: { marginTop: 6, flexWrap: 'wrap' } },
        h('span', { className: 'nm-sub' }, '已生成设定图：'),
        refs.generated.length
          ? refs.generated.map(function (p, i) {
            return Thumb({ key: 's' + i, path: p, title: '身份设定图 · 点击放大', onLightbox: onLightbox })
          })
          : h('span', { className: 'nm-sub' }, '暂无'),
        refs.generated.length
          ? OptionChip({ label: '在衍生图中查看', onJump: function () { jump('衍生图', e.entity_id) } })
          : null),
      h('div', { className: 'nm-row', style: { marginTop: 6, flexWrap: 'wrap' } },
        h('span', { className: 'nm-sub' }, '服装：'),
        outfits.length ? outfits.map(function (o, i) {
          return h('span', { key: i }, OptionChip({ label: o.label || '', onJump: function () { jump('服装', e.entity_id) } }))
        }) : h('span', { className: 'nm-sub' }, '无（仅人物有服装）'),
        outfits.length ? Btn({ sm: true, onClick: function () { forms.editOutfit(e, outfits[0]) } }, '✎ 改服装') : null),
      (e.type === 'role' || e.type === 'creature') ? h('div', { className: 'nm-row', style: { marginTop: 4, flexWrap: 'wrap' } },
        h('span', { className: 'nm-sub' }, '音色：'),
        v ? [OptionChip({ label: voiceLabel(v.voice), onJump: function () { jump('声音', e.entity_id) } }),
          v.sample_path ? h('audio', { controls: true, src: mediaUrl(v.sample_path), style: { height: 26, maxWidth: 180 } }) : null,
          Btn({ sm: true, onClick: function () { forms.editVoice(v) } }, '✎ 改音色')]
          : [h('span', { className: 'nm-sub' }, '未绑定'), Btn({ sm: true, onClick: function () { forms.bindVoice(e) } }, '✎ 绑定音色')]) : null)
  }
  function soundBlock() {
    return h('div', null,
      h('div', { className: 'nm-card', style: { marginBottom: 10 } },
        h('div', { className: 'nm-row' },
          h('span', { className: 'nm-title', style: { fontSize: 14 } }, '声音'),
          h('span', { className: 'nm-sub' }, '统一资产大类，内部分「人物/动物音色」与「背景音/特效音」两类')),
        h('div', { className: 'nm-sub', style: { marginTop: 6 } },
          '说话/发声的角色音色绑到实体，环境音、动作音效与 BGM 不绑角色、走声景参考。')),
      h('div', { className: 'nm-title', style: { fontSize: 13, marginBottom: 6 } }, '① 人物/动物音色'),
      filterBar(),
      (props.voices && props.voices.errors && props.voices.errors.length)
        ? h('div', { className: 'nm-card', style: { marginBottom: 8 } }, Badge({ tone: 'warn' }, '音色失败'),
          props.voices.errors.map(function (er, i) { return h('div', { key: i, className: 'nm-sub' }, er.entity_id + '：' + er.error) }))
        : null,
      h('div', { className: 'nm-list', style: { marginBottom: 12 } }, voices.filter(function (v) { return !entityFilter || v.entity_id === entityFilter }).length
        ? voices.filter(function (v) { return !entityFilter || v.entity_id === entityFilter }).map(function (v) {
          return h('div', { className: 'nm-card' },
            h('div', { className: 'nm-row' },
              Badge({ tone: 'ok' }, voiceLabel(v.voice)),
              h('span', { style: { fontWeight: 600 } }, v.name || ''),
              h('div', { className: 'nm-spacer' }),
              v.duration_sec ? h('span', { className: 'nm-sub' }, fmtTime(v.duration_sec)) : null,
              Btn({ sm: true, onClick: function () { forms.editVoice(v) } }, '✎ 改音色')),
            h('div', { className: 'nm-row', style: { marginTop: 6 } },
              v.sample_path ? h('audio', { controls: true, src: mediaUrl(v.sample_path), style: { height: 30, maxWidth: 320 } }) : null,
              h('span', { className: 'nm-sub' }, v.text || '')))
        }) : EmptyState({ children: '尚无音色绑定' })),
      h('div', { className: 'nm-title', style: { fontSize: 13, marginBottom: 6 } }, '② 背景音/特效音'),
      h('div', { className: 'nm-card' },
        h('div', { className: 'nm-row' },
          h('span', { className: 'nm-title', style: { fontSize: 14 } }, '背景音效参考'),
          Badge({ tone: audioRef.source === 'provided' ? 'ok' : 'accent' },
            audioRef.source === 'provided' ? '按参考生成' : '按分镜描述生成'),
          h('div', { className: 'nm-spacer' }),
          Btn({ sm: true, primary: true, onClick: forms.editBackgroundAudio }, '✎ 设置参考')),
        h('div', { className: 'nm-sub', style: { marginTop: 8, lineHeight: 1.7 } },
          '材料/用户给了背景音效、环境音、特效音或 BGM 参考时优先参考；没给则在 L5 生成阶段按分镜画面与音效描述自动铺环境音与低音量配乐，对白始终最清楚。'),
        audioRef.source === 'provided' ? h('div', { className: 'nm-kv', style: { marginTop: 8 } },
          audioRef.description ? h('div', { className: 'nm-field' },
            h('div', { className: 'nm-field-k' }, '环境音参考'),
            h('div', { className: 'nm-field-v' }, audioRef.description)) : null,
          audioRef.bgm ? h('div', { className: 'nm-field' },
            h('div', { className: 'nm-field-k' }, '配乐风格参考'),
            h('div', { className: 'nm-field-v' }, audioRef.bgm)) : null,
          audioRef.path ? h('div', { className: 'nm-field' },
            h('div', { className: 'nm-field-k' }, '参考音频'),
            h('audio', { controls: true, src: mediaUrl(audioRef.path), style: { height: 30, maxWidth: 320 } })) : null) : null))
  }

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, entities.length, ' 实体'),
      Badge(null, originals.length, ' 原始图 · ', derived.length, ' 衍生图'),
      h('div', { className: 'nm-spacer' }),
      Segmented({ value: sub, onChange: props.setSub, items: items })),
    sub === '实体' ? h('div', null,
      h('div', { className: 'nm-row', style: { marginBottom: 10, flexWrap: 'wrap' } },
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
      }))
      : sub === '原始图' || sub === '衍生图' ? h('div', null,
        filterBar(),
        h('div', { className: 'nm-grid nm-grid--cards' }, (sub === '原始图' ? originals : derived).filter(function (a) {
          if (!entityFilter) return true
          var e = (opts.entityName || {})[entityFilter]
          return (a.setting_group || '').indexOf(entityFilter) >= 0 || (a.setting_group || '').indexOf(e || '') >= 0
            || (a.description || '').indexOf(e || '') >= 0
        }).map(function (a) { return assetCard(a, sub === '衍生图') })))
      : sub === '服装' ? h('div', null,
        filterBar(),
        entities.filter(function (e) { return (!entityFilter || e.entity_id === entityFilter) && (e.outfits || []).length }).length
          ? h('div', { className: 'nm-grid nm-grid--cards' }, entities.filter(function (e) {
            return (!entityFilter || e.entity_id === entityFilter) && (e.outfits || []).length
          }).flatMap(function (e) {
            return (e.outfits || []).map(function (o, i) { return outfitCard(e, o, e.entity_id + '_' + i) })
          }))
          : EmptyState({ children: '尚无服装（每套 = 穿好整套的多角度 turnaround + 3–5 条文字锚点）' }))
      : soundBlock()
  )
}
