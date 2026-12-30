// 大屏成片块（L6）：左播放器 + 时长核对 + 下载，右镜头概览状态点
function BlockCompose(props) {
  var composed = props.compose || {}
  var sb = props.storyboard || {}
  var shots = sb.shots || []
  var versions = props.versions || []
  var dc = composed.duration_check || {}

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      composed.path ? Badge({ tone: 'ok' }, '拼接完成') : Badge({ tone: 'warn' }, '待合成'),
      dc.actual_seconds ? Badge({ tone: dc.ok ? 'ok' : 'err' }, '成片 ' + fmtTime(dc.actual_seconds)
        + (dc.target_seconds ? ' / 目标 ' + fmtTime(dc.target_seconds) : '')) : null,
      Badge({ tone: 'accent' }, versions.length, ' 个版本'),
      h('div', { className: 'nm-spacer' })),
    h('div', { className: 'nm-split' },
      h('div', null,
        h('div', { className: 'nm-card' },
          composed.path ? h('video', { src: mediaUrl(composed.path), controls: true, style: { width: '100%', borderRadius: 12, maxHeight: 340 } })
            : EmptyState({ children: '尚无成片' }),
          composed.path ? h('div', { className: 'nm-row', style: { marginTop: 10 } },
            h('a', { className: 'nm-btn nm-btn--primary', href: mediaUrl(composed.path), download: '' }, '下载成片'),
            Badge({ tone: dc.ok ? 'ok' : 'warn' }, dc.ok ? '时长核对通过' : '时长有偏差'),
            h('span', { className: 'nm-sub' }, '预期 ' + fmtTime(dc.expected_seconds) + ' · 实际 ' + fmtTime(dc.actual_seconds))) : null,
          dc.target_seconds ? h('div', { style: { marginTop: 8 } },
            h('div', { className: 'nm-sub' }, '目标时长达标度'),
            h('div', { className: 'nm-bar', style: { marginTop: 5 } },
              h('i', { style: { width: Math.min(100, Math.round(dc.actual_seconds / dc.target_seconds * 100)) + '%' } }))) : null),
        versions.length ? h('div', { className: 'nm-card', style: { marginTop: 10 } },
          h('div', { className: 'nm-title', style: { marginBottom: 8 } }, '成片多版本'),
          h('div', { className: 'nm-list' }, versions.slice().reverse().map(function (v) {
            return h('div', { key: v.version, className: 'nm-version-item' + (v.selected ? ' nm-version-item--active' : '') },
              Badge({ tone: v.selected ? 'ok' : '' }, v.version + (v.selected ? ' · 当前' : '')),
              h('span', { className: 'nm-sub', style: { flex: 1 } }, v.filename || shortPath(v.path)),
              v.createdAt ? h('span', { className: 'nm-sub' }, new Date(v.createdAt).toLocaleString()) : null,
              !v.selected ? Btn({ sm: true, onClick: function () { props.onSelectVersion && props.onSelectVersion(v.version) } }, '选此版') : null)
          }))) : null),
      h('div', { className: 'nm-card' },
        h('div', { className: 'nm-title', style: { marginBottom: 8 } }, '镜头概览 · ' + shots.length + ' 镜'),
        h('div', { className: 'nm-list' }, shots.map(function (s) {
          return h('div', { key: s.shot_no, className: 'nm-row' },
            h('Dot', { tone: 'ok' }),
            h('span', { style: { fontSize: 11, fontWeight: 600 } }, '#' + String(s.shot_no).padStart(2, '0')),
            h('span', { className: 'nm-sub', style: { flex: 1 } }, String(s.visual_action || '').slice(0, 42)),
            h('span', { className: 'nm-sub' }, s.duration_sec + 's'))
        }))))
  )
}
