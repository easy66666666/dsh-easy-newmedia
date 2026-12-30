// 大屏分镜块（L4）：左镜头序列 + 右镜头详情 / 两份口播稿 / 四道自检 + L1.5 对账
function BlockStoryboard(props) {
  var sb = props.storyboard || {}
  var shots = sb.shots || []
  var sub = props.sub || '镜头列表'
  var sel = props.selectedShot || 1
  var setSel = props.setSelectedShot || function () {}
  var shot = shots.find(function (s) { return Number(s.shot_no) === Number(sel) }) || shots[0] || {}
  var gates = sb.gates || {}
  var gap = sb.field_gap || {}

  var seq = h('div', { className: 'nm-list' }, shots.map(function (s) {
    var hasOverlay = s.overlay_slot && s.overlay_slot !== 'none'
    return h('div', {
      key: s.shot_no, className: 'nm-list-item' + (shot.shot_no === s.shot_no ? ' nm-list-item--active' : ''),
      onClick: function () { setSel(s.shot_no); if (sub !== '镜头列表') props.setSub && props.setSub('镜头列表') },
    },
      h('div', { className: 'nm-row' },
        Badge({ tone: 'accent' }, '#' + String(s.shot_no).padStart(2, '0')),
        h('span', { className: 'nm-sub' }, s.shot_size || '未定景别'),
        h('span', { className: 'nm-sub' }, (s.entity_refs || []).length + ' 角色'),
        h('div', { className: 'nm-spacer' }),
        h('Dot', { tone: 'ok', title: '有画面' }),
        hasOverlay ? h('Badge', { tone: 'warn' }, '浮层') : null,
        h('span', { className: 'nm-sub' }, s.duration_sec + 's')),
      h('div', { style: { margin: '5px 0' } }, String(s.visual_action || '').slice(0, 80)),
      h('div', { className: 'nm-sub' }, (s.shot_narration || '') + (s.source_refs && s.source_refs.length ? ' · ' + s.source_refs.join(',') : '')))
  }))

  var detail = h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 8 } },
      h('span', { className: 'nm-sub', style: { fontWeight: 600 } }, '镜头 #' + String(shot.shot_no || '?').padStart(2, '0')),
      h('div', { className: 'nm-spacer' }),
      Badge({ tone: 'accent' }, shot.story_beat_id || ''),
      Badge(null, shot.duration_sec || 0, 's'),
      Btn({ sm: true, onClick: function () { props.onOpenEdit && props.onOpenEdit({ object: 'shots', id: shot.shot_no }) } }, '✎ 改此镜')),
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      (shot.identity_refs || []).map(function (p, i) { return Thumb({ key: i, path: p, onLightbox: props.onLightbox }) }),
      shot.overlay && shot.overlay.path ? Thumb({ path: shot.overlay.path, title: '浮层原图', onLightbox: props.onLightbox }) : null),
    h('div', { className: 'nm-kv' },
      Field({ label: '景别 / 机位 / 运镜', value: [shot.shot_size, shot.camera, shot.camera_move].filter(Boolean).join(' · ') || '—' }),
      Field({ label: '运镜理由', value: shot.move_reason || '—' }),
      Field({ label: '画面动作', value: shot.visual_action || '—' }),
      Field({ label: '逐字台词 <d>', value: shot.shot_narration || '—' }),
      Field({ label: '浮层留白', value: shot.overlay_slot || 'none' }),
      Field({ label: '身份引用（只编号）', value: (shot.entity_refs || []).map(function (r) { return r.entity_id + (r.outfit_id ? '/' + r.outfit_id : '') }).join(', ') || '—' }),
      Field({ label: '连续性', value: shot.continuity || '—' }),
      Field({ label: '依据 units', value: (shot.source_refs || []).join(', ') || '—' })))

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
          h('div', { className: 'nm-title', style: { marginBottom: 6 } }, 'tts_script · 路线 B 逐页讲故事长稿'),
          h('pre', { className: 'nm-pre' }, JSON.stringify(sb.tts_script || [], null, 2))),
        h('div', { className: 'nm-card' },
          h('div', { className: 'nm-title', style: { marginBottom: 6 } }, 'h3_script · 路线 A 逐镜口播稿'),
          h('pre', { className: 'nm-pre' }, JSON.stringify(sb.h3_script || [], null, 2))))
      : h('div', { className: 'nm-card' },
        GateStrip({ gates: gates }),
        h('div', { className: 'nm-sub', style: { margin: '10px 0 4px' } }, 'field_gap · 镜头语言字段缺口'),
        h('pre', { className: 'nm-pre' }, JSON.stringify(gap || {}, null, 2)),
        sb.needs_setting_backfill ? h('div', { style: { marginTop: 8 } },
          Badge({ tone: 'warn' }, '需回 L2 补设定图：' + (sb.missing_setting_refs || []).length + ' 镜')) : null)
  )
}
