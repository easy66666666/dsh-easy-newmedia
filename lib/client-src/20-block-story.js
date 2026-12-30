// 大屏故事块（L1）：beats 卡片 + 覆盖自检
function BlockStory(props) {
  var st = props.status || {}
  var sub = props.sub || 'beats'
  var script = (props.story && props.story.story_script) || {}
  var beats = script.beats || []
  var coverage = (props.story && props.story.coverage) || st.gates?.coverage || {}
  var confirmed = (st.confirmations || {}).L1
  function editBeat(b) {
    props.onFormEdit && props.onFormEdit(beatEditForm(b, props))
  }

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: coverage.ok ? 'ok' : 'warn' }, '覆盖 ' + (coverage.covered_unit_count || 0) + '/' + (coverage.input_unit_count || 0)),
      confirmed ? Badge({ tone: 'ok' }, '已确认') : Badge({ tone: 'accent' }, '待确认'),
      h('div', { className: 'nm-spacer' }),
      Segmented({ value: sub, onChange: props.setSub, items: [{ key: 'beats', label: 'beats' }, { key: '覆盖自检', label: '覆盖自检' }] })),
    sub === 'beats' ? (beats.length ? h('div', { className: 'nm-list' }, beats.map(function (b) {
      return h('div', { className: 'nm-card' },
        h('div', { className: 'nm-row' },
          Badge({ tone: 'accent' }, b.beat_id),
          h('span', { style: { fontWeight: 600 } }, b.title || ''),
          h('div', { className: 'nm-spacer' }),
          Btn({ sm: true, onClick: function () { editBeat(b) } }, '✎ 改此拍')),
        h('div', { className: 'nm-sub', style: { margin: '6px 0' } }, b.why || ''),
        h('div', { className: 'nm-field', style: { marginBottom: 6 } },
          h('div', { className: 'nm-field-k' }, 'story_text · 故事化口播母本'),
          h('div', { className: 'nm-field-v' }, b.story_text || '')),
        h('div', { className: 'nm-row' },
          h('span', { className: 'nm-sub' }, '前提：' + (b.prerequisite || '—')),
          h('span', { className: 'nm-sub' }, '要点：' + (b.must_not_omit || []).join(' / '))),
        h('div', { className: 'nm-row', style: { marginTop: 6 } },
          (b.unit_ids || []).map(function (id) { return Badge(null, id) }),
          (b.source_images || []).map(function (p, i) { return Thumb({ path: p, key: i, onLightbox: props.onLightbox }) })))
    })) : EmptyState({ children: '故事脚本尚未生成' }))
      : h('div', null,
        h('div', { className: 'nm-card' },
          h('div', { className: 'nm-title', style: { marginBottom: 8 } }, '全量覆盖自检'),
          Kv({ items: [
            { label: '输入 units', value: coverage.input_unit_count || 0 },
            { label: '已覆盖 units', value: coverage.covered_unit_count || 0 },
            { label: '拍数', value: coverage.beat_count || beats.length },
            { label: '结果', value: coverage.ok ? '✓ 通过' : '⚠ 有缺口' },
          ] }),
          coverage.missing_unit_ids && coverage.missing_unit_ids.length ? h('div', { style: { marginTop: 10 } },
            h('div', { className: 'nm-sub' }, '漏覆盖 unit：'),
            h('div', { className: 'nm-row', style: { marginTop: 4 } }, coverage.missing_unit_ids.map(function (id) { return Badge({ tone: 'err' }, id) }))) : null,
          coverage.thin_beats && coverage.thin_beats.length ? h('div', { style: { marginTop: 8 } },
            h('div', { className: 'nm-sub' }, '单薄拍（缺 story_text / must_not_omit）：'),
            h('div', { className: 'nm-row', style: { marginTop: 4 } }, coverage.thin_beats.map(function (id) { return Badge({ tone: 'warn' }, id) }))) : null))
  )
}
