// 大屏素材块（L0）：文件 / units / 原图
function BlockSource(props) {
  var st = props.status || {}
  var sub = props.sub || '文件'
  var setSub = props.setSub
  var lib = props.library || {}
  var assets = lib.assets || []
  var onLightbox = props.onLightbox
  var counts = st.counts || {}
  var units = props.units || []

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, counts.units || 0, ' 个 units'),
      Badge(null, assets.length, ' 项入库资产'),
      h('div', { className: 'nm-spacer' }),
      Btn({ primary: true, sm: true, disabled: props.uploadBusy, onClick: props.onPickFiles },
        props.uploadBusy ? '上传解析中…' : '⬆ 上传材料'),
      Segmented({ value: sub, onChange: setSub, items: [{ key: '文件', label: '文件' }, { key: 'units', label: 'units' }, { key: '原图', label: '原图' }] })),
    sub === '文件' ? h('div', null,
      h('div', { className: 'nm-grid nm-grid--cards' }, (props.parseItems || []).map(function (it, i) {
        return h('div', { className: 'nm-card' },
          h('div', { className: 'nm-row' },
            Badge({ tone: it.ok ? 'ok' : 'err' }, it.ok ? '已解析' : '失败'),
            h('span', { className: 'nm-sub' }, '#' + (it.index + 1))),
          h('div', { style: { margin: '8px 0', fontSize: 12, fontWeight: 600, wordBreak: 'break-all' } }, shortPath(it.file)),
          h('div', { className: 'nm-sub' }, (it.units ? it.units.length : 0) + ' 个单元' + (it.error ? ' · ' + it.error : '')))
      })),
      !(props.parseItems || []).length ? EmptyState({ children: '尚未上传材料，点右上「⬆ 上传材料」选 PDF / 图片 / 文本（上传即解析入库）' }) : null)
      : sub === 'units' ? h('div', { className: 'nm-list' }, units.length ? units.map(function (u) {
        return h('div', { className: 'nm-list-item' },
          h('div', { className: 'nm-row' },
            Badge({ tone: 'accent' }, u.unit_id),
            h('span', { style: { fontWeight: 600 } }, u.title || '')),
          h('div', { className: 'nm-sub', style: { margin: '5px 0' } }, String(u.text || '').slice(0, 220)),
          h('div', { className: 'nm-row' }, (u.images || []).map(function (im, i) {
            return h('div', { key: i, className: 'nm-row' },
              Thumb({ path: im.path || im, onLightbox: props.onLightbox }),
              h('span', { className: 'nm-sub' }, im.ref || ''))
          })))
      }) : EmptyState({ children: '尚无 units 数据' }))
      : h('div', { className: 'nm-grid nm-grid--cards' }, assets.filter(function (a) { return (a.kind === 'original') && /\.(png|jpe?g|webp|gif)$/i.test(a.path || '') }).map(function (a) {
        return h('div', { className: 'nm-card' },
          Thumb({ path: a.path, title: a.title, onLightbox: onLightbox }),
          h('div', { style: { marginTop: 6, fontSize: 12, fontWeight: 600 } }, a.title || shortPath(a.path)),
          h('div', { className: 'nm-row', style: { marginTop: 4 } },
            Badge(null, a.kind || 'original'),
            (a.usage || []).map(function (u) { return Badge({ tone: 'accent' }, u) })))
      }))
  )
}
