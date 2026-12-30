// 大屏导演规划块（L1.5）：分场表 + 时长核算（不拆镜）
function BlockDirector(props) {
  var data = props.director || {}
  var plan = data.director_plan || {}
  var checks = data.checks || {}
  var scenes = plan.scenes || []
  var target = checks.target_seconds || 0
  var est = checks.est_total_seconds || plan.est_total_seconds || 0
  var ratio = target > 0 ? Math.min(100, Math.round(est / target * 100)) : 0
  var opts = nmOptions(props)
  function entityName(k) { return (opts.entityName || {})[k] || k }
  function beatName(id) {
    var b = (opts.beats || []).find(function (x) { return String(x.value) === String(id) })
    return b ? b.label : String(id || '')
  }
  function editScene(s) { props.onFormEdit && props.onFormEdit(sceneEditForm(s, props)) }

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: checks.duration_ok ? 'ok' : 'warn' }, '预估 ' + fmtTime(est) + (target ? ' / 目标 ' + fmtTime(target) : '')),
      Badge(null, scenes.length, ' 场'),
      h('div', { className: 'nm-spacer' }),
      Badge({ tone: 'accent' }, '不拆镜 · 场次级蓝图')),
    target > 0 ? h('div', { className: 'nm-card', style: { marginBottom: 10 } },
      h('div', { className: 'nm-row' },
        h('span', { className: 'nm-sub' }, '时长达标度'),
        h('div', { className: 'nm-spacer' }),
        h('span', { className: 'nm-sub' }, ratio + '%')),
      h('div', { className: 'nm-bar', style: { marginTop: 6 } }, h('i', { style: { width: ratio + '%' } }))) : null,
    scenes.length ? h('div', { className: 'nm-list' }, scenes.map(function (s) {
      return h('div', { className: 'nm-card' },
        h('div', { className: 'nm-row' },
          Badge({ tone: 'accent' }, '场 ' + s.scene_no),
          h('span', { style: { fontWeight: 600 } }, (s.locations || []).map(entityName).join(' / ') || '未指定场景'),
          h('div', { className: 'nm-spacer' }),
          Badge({ tone: 'ok' }, (s.est_shots || 0) + ' 镜 · ' + fmtTime(s.est_seconds)),
          Btn({ sm: true, onClick: function () { editScene(s) } }, '✎ 改此场')),
        h('div', { className: 'nm-row', style: { marginTop: 6 } },
          h('span', { className: 'nm-sub' }, '出场：' + ((s.characters || []).map(entityName).join('、') || '—')),
          h('span', { className: 'nm-sub' }, '情绪：' + (s.emotion || '—')),
          h('span', { className: 'nm-sub' }, '过渡：' + (s.transition || '—'))),
        h('div', { className: 'nm-sub', style: { marginTop: 4 } }, '依据故事拍：' + ((s.beat_ids || []).map(beatName).join('、') || '—')),
        s.notes ? h('div', { className: 'nm-sub', style: { marginTop: 4 } }, '注意：' + s.notes) : null)
    })) : EmptyState({ children: '尚无导演规划' }))
}
