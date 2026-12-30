// 大屏分镜块（L4）：左镜头序列 + 右镜头详情 / 两份口播稿卡片 / 自检缺口清单（全可视化）
function BlockStoryboard(props) {
  var sb = props.storyboard || {}
  var shots = sb.shots || []
  var sub = props.sub || '镜头列表'
  var sel = props.selectedShot || 1
  var setSel = props.setSelectedShot || function () {}
  var shot = shots.find(function (s) { return Number(s.shot_no) === Number(sel) }) || shots[0] || {}
  var gates = sb.gates || {}
  var gap = sb.field_gap || {}
  var tts = sb.tts_script || []
  var h3 = sb.h3_script || []
  var opts = nmOptions(props)
  function entityName(k) { return (opts.entityName || {})[k] || k }
  function refLabel(r) {
    var e = (opts.entities || []).find(function (x) { return x.value === r.entity_id })
    if (!e) return r.entity_id || ''
    if (!r.outfit_id) return e.label
    var o = (e.outfits || []).find(function (x) { return x.value === r.outfit_id })
    return o ? o.label : e.label
  }
  function unitLabel(id) {
    var u = (opts.units || []).find(function (x) { return String(x.value) === String(id) })
    return u ? u.label : String(id)
  }

  function editScriptRow(kind, row) {
    var isTts = kind === 'tts_script'
    props.onFormEdit && props.onFormEdit({
      title: '编辑' + (isTts ? 'TTS 长稿' : 'H3 逐镜口播') + ' · ' + (isTts ? (row.title || '口播段落') : ('第 ' + row.shot_no + ' 镜')),
      fields: isTts
        ? [
          { key: 'title', label: '段落标题' },
          { key: 'text', label: '口播正文', type: 'textarea', rows: 6 },
          { key: 'must_not_omit', label: '必须覆盖的要点（每行一项）', type: 'tags' },
        ]
        : [
          { key: 'text', label: '逐字台词', type: 'textarea', rows: 3, hint: '中文台词只进 <d> 通道，建议不超过 20 字' },
          { key: 'duration_sec', label: '时长（秒）', type: 'number' },
        ],
      value: isTts
        ? { title: row.title, text: row.text, must_not_omit: (row.must_not_omit || []).join('\n') }
        : { text: row.text, duration_sec: row.duration_sec },
      onSave: function (patch) {
        return props.onEditObject && props.onEditObject({ layer: 'L4', object: kind, id: isTts ? row.beat_id : row.shot_no, patch: patch })
      },
    })
  }
  function editShot(shotNo) {
    var target = shots.find(function (s) { return Number(s.shot_no) === Number(shotNo) }) || shot
    props.onFormEdit && props.onFormEdit(shotEditForm(target, props))
  }
  function fixGap(shotNo) {
    setSel(shotNo)
    editShot(shotNo)
  }

  var seq = h('div', { className: 'nm-list' }, shots.map(function (s) {
    var hasOverlay = s.overlay_slot && s.overlay_slot !== 'none'
    return h('div', {
      key: s.shot_no, className: 'nm-list-item' + (shot.shot_no === s.shot_no ? ' nm-list-item--active' : ''),
      onClick: function () { setSel(s.shot_no); if (sub !== '镜头列表') props.setSub && props.setSub('镜头列表') },
    },
      h('div', { className: 'nm-row' },
        Badge({ tone: 'accent' }, '#' + String(s.shot_no).padStart(2, '0')),
        h('span', { className: 'nm-sub' }, s.shot_size || '未定景别'),
        h('span', { className: 'nm-sub' }, (s.entity_refs || []).length + ' 实体'),
        h('div', { className: 'nm-spacer' }),
        h('Dot', { tone: 'ok', title: '有画面' }),
        hasOverlay ? Badge({ tone: 'warn' }, '浮层') : null,
        h('span', { className: 'nm-sub' }, s.duration_sec + 's')),
      h('div', { style: { margin: '5px 0' } }, String(s.visual_action || '').slice(0, 80)),
      h('div', { className: 'nm-sub' }, (s.shot_narration || '') + (s.source_refs && s.source_refs.length ? ' · ' + s.source_refs.map(unitLabel).join(' / ') : '')))
  }))

  var detail = h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 8 } },
      h('span', { className: 'nm-sub', style: { fontWeight: 600 } }, '镜头 #' + String(shot.shot_no || '?').padStart(2, '0')),
      h('div', { className: 'nm-spacer' }),
      (opts.beats || []).find(function (b) { return String(b.value) === String(shot.story_beat_id) })
        ? Badge({ tone: 'accent' }, (opts.beats || []).find(function (b) { return String(b.value) === String(shot.story_beat_id) }).label) : null,
      Badge(null, shot.duration_sec || 0, 's'),
      Btn({ sm: true, onClick: function () { editShot(shot.shot_no) } }, '✎ 改此镜')),
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      (shot.identity_refs || []).map(function (p, i) { return Thumb({ key: i, path: p, onLightbox: props.onLightbox }) }),
      shot.overlay && shot.overlay.path ? Thumb({ path: shot.overlay.path, title: '浮层原图', onLightbox: props.onLightbox }) : null),
    h('div', { className: 'nm-kv' },
      Field({ label: '景别 / 机位 / 运镜', value: [shot.shot_size, shot.camera, shot.camera_move].filter(Boolean).join(' · ') || '—' }),
      Field({ label: '运镜理由', value: shot.move_reason || '—' }),
      Field({ label: '画面动作', value: shot.visual_action || '—' }),
      Field({ label: '逐字台词 <d>', value: shot.shot_narration || '—' }),
      Field({ label: '浮层留白', value: shot.overlay_slot || 'none' }),
      Field({ label: '出场实体与服装', value: (shot.entity_refs || []).map(refLabel).join('、') || '—' }),
      Field({ label: '环境音与音效', value: shot.sfx || '按分镜描述自动生成' }),
      Field({ label: '连续性', value: shot.continuity || '—' }),
      Field({ label: '依据图文单元', value: (shot.source_refs || []).map(unitLabel).join('、') || '—' })))

  var ttsCard = h('div', { className: 'nm-list' }, tts.length ? tts.map(function (r, i) {
    return h('div', { className: 'nm-list-item' },
      h('div', { className: 'nm-row' },
        Badge({ tone: 'accent' }, r.title || ('#' + (i + 1))),
        h('span', { style: { fontWeight: 600 } }, r.title || ''),
        h('div', { className: 'nm-spacer' }),
        Btn({ sm: true, onClick: function () { editScriptRow('tts_script', r) } }, '✎ 改此段')),
      h('div', { style: { marginTop: 5, lineHeight: 1.6, whiteSpace: 'pre-wrap' } }, r.text || ''),
      h('div', { className: 'nm-row', style: { marginTop: 5, flexWrap: 'wrap' } },
        (r.must_not_omit || []).map(function (p, j) { return Badge({ key: j }, '要点：' + p) })))
  }) : EmptyState({ children: '尚无 TTS 长稿' }))

  var h3Card = h('div', { className: 'nm-list' }, h3.length ? h3.map(function (r, i) {
    return h('div', { className: 'nm-list-item' },
      h('div', { className: 'nm-row' },
        Badge({ tone: 'accent' }, '#' + String(r.shot_no || i + 1).padStart(2, '0')),
        h('span', { className: 'nm-sub' }, (r.duration_sec || 0) + 's'),
        h('div', { className: 'nm-spacer' }),
        Btn({ sm: true, onClick: function () { editScriptRow('h3_script', r) } }, '✎ 改此句')),
      h('div', { style: { marginTop: 5 } }, r.text || ''))
  }) : EmptyState({ children: '尚无 H3 逐镜口播稿' }))

  var gapShots = gap.shots || []
  var gapCard = h('div', null,
    GateStrip({ gates: gates }),
    h('div', { className: 'nm-row', style: { margin: '12px 0 6px' } },
      h('span', { style: { fontWeight: 600 } }, '镜头语言字段缺口'),
      Badge({ tone: gapShots.length ? 'warn' : 'ok' }, gapShots.length ? gapShots.length + ' 镜待补' : '无缺口')),
    gapShots.length ? h('div', { className: 'nm-list' }, gapShots.map(function (g) {
      return h('div', { className: 'nm-list-item' },
        h('div', { className: 'nm-row' },
          Badge({ tone: 'accent' }, '#' + String(g.shot_no).padStart(2, '0')),
          (g.fields || []).map(function (f, i) { return Badge({ key: i, tone: 'warn' }, f) }),
          h('div', { className: 'nm-spacer' }),
          Btn({ sm: true, primary: true, onClick: function () { fixGap(g.shot_no) } }, '补填此镜')))
    })) : h('div', { className: 'nm-sub' }, '全部镜头语言字段已填实。'),
    sb.needs_setting_backfill ? h('div', { style: { marginTop: 8 } },
      Badge({ tone: 'warn' }, '需回 L2 补设定图：' + (sb.missing_setting_refs || []).length + ' 镜')) : null)

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, shots.length, ' 镜头 · ' + fmtTime(sb.total_duration_sec || 0)),
      h('div', { className: 'nm-spacer' }),
      Segmented({ value: sub, onChange: props.setSub, items: [
        { key: '镜头列表', label: '镜头列表' }, { key: '两份口播稿', label: '两份口播稿' }, { key: '自检', label: '自检' },
      ] })),
    sub === '镜头列表' ? (shots.length
      ? h('div', { className: 'nm-split' }, seq, detail)
      : EmptyState({ children: '尚无分镜' }))
      : sub === '两份口播稿' ? h('div', { className: 'nm-grid', style: { gridTemplateColumns: '1fr 1fr' } },
        h('div', { className: 'nm-card' },
          h('div', { className: 'nm-title', style: { marginBottom: 6 } }, 'TTS 长稿 · 逐拍讲故事（路线 B）'),
          ttsCard),
        h('div', { className: 'nm-card' },
          h('div', { className: 'nm-title', style: { marginBottom: 6 } }, 'H3 口播稿 · 逐镜台词（路线 A）'),
          h3Card))
      : gapCard)
}
