// 大屏画面块（L5）：试演 / 首帧 / 逐镜视频 + 原始/增强 prompt 对照
function BlockVisual(props) {
  var sub = props.sub || '逐镜视频'
  var shots = (props.storyboard && props.storyboard.shots) || []
  var records = props.visualRecords || {}
  var preset = props.preset || 'standard768'
  var onCompare = props.onCompare || function () {}
  var onLightbox = props.onLightbox
  var onPreview = props.onPreview || function () {}

  function renderPreview() {
    var pr = props.previewResult
    if (!pr) return EmptyState({ children: '点击「试演」核对六段正文、逐字台词、参考素材与生效参数。' })
    return h('div', { className: 'nm-card' },
      h('div', { className: 'nm-row', style: { marginBottom: 8 } },
        Badge({ tone: pr.ok ? 'ok' : 'warn' }, pr.ok ? '无缺口' : '有缺口'),
        Badge({ tone: 'accent' }, '台词：<d>[Chinese] ' + (pr.dialogue || '') + '</d>')),
      (pr.gaps || []).length ? h('div', { className: 'nm-sub', style: { marginBottom: 8 } }, '缺口：' + pr.gaps.join('；')) : null,
      h('pre', { className: 'nm-pre' }, pr.prompt || ''))
  }

  function renderShot(s) {
    var group = (props.shotTakes || []).find(function (x) { return Number(x.shot_no) === Number(s.shot_no) })
    var takes = (group && group.takes) || []
    var chosen = takes.find(function (t) { return t.selected }) || takes[takes.length - 1] || null
    var rec = chosen || records[s.shot_no] || {}
    var media = sub === '首帧' ? rec.first_frame : rec.mp4
    return h('div', { className: 'nm-card', key: s.shot_no },
      h('div', { className: 'nm-row' },
        Badge({ tone: media ? 'ok' : 'warn' }, media ? (sub === '首帧' ? '首帧已出' : '视频已出') : '待生成'),
        h('span', { style: { fontWeight: 600 } }, '#' + String(s.shot_no).padStart(2, '0')),
        h('div', { className: 'nm-spacer' }),
        takes.length ? Badge({ tone: 'accent' }, takes.length + ' Take') : null,
        Badge(null, s.duration_sec + 's')),
      h('div', { style: { margin: '7px 0' } }, String(s.visual_action || '').slice(0, 90)),
      sub === '首帧'
        ? (rec.first_frame ? Thumb({ path: rec.first_frame, onLightbox: onLightbox }) : null)
        : (media && /\.mp4$/i.test(media)
          ? h('video', { src: mediaUrl(media), controls: true, style: { width: '100%', borderRadius: 10, maxHeight: 150 } })
          : (rec.first_frame ? Thumb({ path: rec.first_frame, onLightbox: onLightbox }) : null)),
      takes.length > 1 ? h('div', { className: 'nm-row', style: { marginTop: 7 } },
        h('span', { className: 'nm-sub' }, '选版'),
        takes.map(function (t) {
          return h('button', {
            key: t.take, type: 'button',
            className: 'nm-take-chip' + (chosen && chosen.take === t.take ? ' nm-take-chip--on' : ''),
            onClick: function () { props.onSelectTake && props.onSelectTake(s.shot_no, t.take) },
          }, t.take + (t.selected ? ' ✓' : ''))
        })) : null,
      h('div', { className: 'nm-row', style: { marginTop: 7 } },
        Btn({ sm: true, onClick: function () { onCompare(rec, s) } }, '原始 / 增强提示词'),
        rec.tail_frame ? Badge({ tone: 'accent' }, '尾帧接力') : null,
        rec.prev_tail_frame ? Badge(null, '承接上镜尾帧') : null))
  }

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, '多图参考 + 首帧 + 尾帧接力 + 音色样本'),
      h('div', { className: 'nm-spacer' }),
      h('span', { className: 'nm-sub' }, '档位'),
      h('select', { className: 'nm-select', value: preset, onChange: function (e) { props.setPreset && props.setPreset(e.target.value) } },
        ['turbo480', 'turbo768', 'standard768', 'quality480', 'quality768'].map(function (p) {
          return h('option', { key: p, value: p }, p + (p === 'standard768' ? '（默认）' : ''))
        })),
      Segmented({ value: sub, onChange: props.setSub, items: [
        { key: '试演', label: '试演' }, { key: '首帧', label: '首帧' }, { key: '逐镜视频', label: '逐镜视频' },
      ] })),
    sub === '试演'
      ? h('div', null,
        h('div', { className: 'nm-row', style: { marginBottom: 8 } },
          h('span', { className: 'nm-sub' }, '选镜号试演：只编译官方六段 + <d> 台词，不调模型、不建任务'),
          h('input', { className: 'nm-input', type: 'number', min: 1, max: shots.length || 999,
            value: props.previewShot || 1,
            onChange: function (e) { props.setPreviewShot && props.setPreviewShot(Number(e.target.value)) }, style: { width: 72 } }),
          Btn({ primary: true, sm: true, onClick: function () { onPreview(props.previewShot || 1) } }, '试演')),
        renderPreview())
      : (shots.length
        ? h('div', { className: 'nm-grid nm-grid--cards' }, shots.map(renderShot))
        : EmptyState({ children: '尚无逐镜画面' }))
  )
}
