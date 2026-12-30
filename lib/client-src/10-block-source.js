// 资产库内解析视图：上传材料 / 文本与图文单元 / 原始图（底层仍是 L0 units 与 library.json，不迁移数据）
function BlockSource(props) {
  var st = props.status || {}
  var sub = props.sub || '上传材料'
  var setSub = props.setSub
  var lib = props.library || {}
  var assets = lib.assets || []
  var onLightbox = props.onLightbox
  var counts = st.counts || {}
  var units = props.units || []
  var entities = (props.entities && props.entities.entities) || []
  var opts = nmOptions(props)
  var unitByPath = {}
  ;(props.units || []).forEach(function (u) { (u.images || []).forEach(function (im) { if (im.path) unitByPath[im.path] = u }) })
  var assetByPath = {}
  assets.forEach(function (a) { if (a.path) assetByPath[a.path] = a })

  function editAsset(a) { props.onFormEdit && props.onFormEdit(assetEditForm(a, props)) }
  function sourceLabel(a) {
    var p = String(a.path || '')
    if (/\/materials\//.test(p)) return '用户上传'
    if (/\/original\/|\/overlay\/|\/extracted\//.test(p)) return 'PDF 解析'
    return '原始图'
  }
  function linkEntity(a) {
    var opts = nmOptions(props)
    if (!entities.length) { props.notify && props.notify('先跑资产提取再关联实体'); return }
    props.onFormEdit && props.onFormEdit({
      title: '把这张原图关联到实体',
      options: opts,
      fields: [
        { key: 'entity_id', label: '目标实体', type: 'select', optionsFrom: function (o) { return o.entities } },
      ],
      value: { entity_id: entities[0].entity_id },
      onSave: function (patch) {
        var e = entities.find(function (x) { return x.entity_id === patch.entity_id })
        var refs = (e && e.image_refs || []).slice()
        if (refs.indexOf(a.path) < 0) refs.push(a.path)
        return props.onEditObject && props.onEditObject({ layer: 'L2', object: 'entities', id: patch.entity_id, patch: { image_refs: refs } })
      },
    })
  }
  // 正文中的 [[IMG:]] 标记渲染成「查看关联图」胶囊，图文对应关系一眼可见。
  function renderUnitText(text, u) {
    var parts = String(text || '').split(/(\[\[IMG:[^\]]+\]\])/g)
    return parts.map(function (part, i) {
      var m = part.match(/^\[\[IMG:([^\]]+)\]\]$/)
      if (!m) return h('span', { key: i }, part)
      var ref = m[1]
      var im = (u.images || []).find(function (x) { return x.ref && x.ref.indexOf(ref) >= 0 })
      var path = im && (im.path || (assetByPath[im.asset_id] || {}).path)
      return h('button', {
        key: i, type: 'button', className: 'nm-take-chip',
        title: path ? '点击查看这张关联原图' : '关联原图',
        onClick: function () { if (path) onLightbox && onLightbox(path) },
      }, '🖼 查看关联图')
    })
  }
  function editUnit(u) {
    var imgChoices = (u.images || []).map(function (im) {
      var p = im.path || (assetByPath[im.asset_id] || {}).path
      var a = assetByPath[p]
      return { value: im.ref || '', label: (a && a.title) || (a && a.description) || im.caption || shortPath(p), thumb: p }
    })
    props.onFormEdit && props.onFormEdit({
      title: '编辑图文单元 · ' + (u.title || u.unit_id),
      fields: [
        { key: 'title', label: '单元标题' },
        { key: 'text', label: '正文', type: 'textarea', rows: 8 },
        { key: 'insert_image', label: '插入已有关联原图（可选）', type: 'select', allowEmpty: true, emptyLabel: '不插入', visual: true, options: imgChoices },
      ],
      value: { title: u.title, text: u.text, insert_image: '' },
      onSave: function (patch) {
        var ref = patch.insert_image
        delete patch.insert_image
        if (ref) patch.text = String(patch.text || '') + '\n[[IMG:' + ref + ']]'
        return props.onEditObject && props.onEditObject({ layer: 'L0', base: 'units.json', object: 'units', id: u.unit_id, patch: patch })
      },
    })
  }
  var originals = assets.filter(function (a) { return (a.kind === 'original') && /\.(png|jpe?g|webp|gif)$/i.test(a.path || '') })

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, counts.units || 0, ' 个图文单元'),
      Badge(null, assets.length, ' 项入库资产'),
      h('div', { className: 'nm-spacer' }),
      Btn({ primary: true, sm: true, disabled: props.uploadBusy, onClick: props.onPickFiles },
        props.uploadBusy ? '上传解析中…' : '⬆ 上传材料'),
      sub === '原始图' ? Btn({ sm: true, disabled: props.describeBusy, title: '按图片内容与页上下文重生成内容标题和用途描述；失败会显示具体原因', onClick: function () { props.onDescribeAssets && props.onDescribeAssets(null, true) } }, props.describeBusy ? '生成中…' : '⟳ 重生成图描述') : null,
      Segmented({ value: sub, onChange: setSub, items: [{ key: '上传材料', label: '上传材料' }, { key: '文本与图文单元', label: '文本与图文单元' }, { key: '原始图', label: '原始图' }] })),
    sub === '上传材料' ? h('div', null,
      h('div', { className: 'nm-grid nm-grid--cards' }, (props.parseItems || []).map(function (it, i) {
        return h('div', { className: 'nm-card' },
          h('div', { className: 'nm-row' },
            Badge({ tone: it.ok ? 'ok' : 'err' }, it.ok ? '已解析' : '失败'),
            h('span', { className: 'nm-sub' }, '#' + (it.index + 1))),
          h('div', { style: { margin: '8px 0', fontSize: 12, fontWeight: 600, wordBreak: 'break-all' } }, shortPath(it.file)),
          h('div', { className: 'nm-sub' }, (it.units ? it.units.length : 0) + ' 个单元' + (it.error ? ' · ' + it.error : '')))
      })),
      !(props.parseItems || []).length ? EmptyState({ children: '尚未上传材料，点右上「⬆ 上传材料」选 PDF / 图片 / 文本（上传即解析入库并出现在「原始图」与「文本与图文单元」）' }) : null)
      : sub === '文本与图文单元' ? h('div', { className: 'nm-list' }, units.length ? units.map(function (u) {
        return h('div', { className: 'nm-list-item' },
          h('div', { className: 'nm-row' },
            Badge({ tone: 'accent', title: u.unit_id }, '图文单元'),
            h('span', { style: { fontWeight: 600 } }, u.title || shortPath(u.image_ref || '')),
            h('div', { className: 'nm-spacer' }),
            h('span', { className: 'nm-sub' }, (u.word_count || 0) + ' 字'),
            Btn({ sm: true, onClick: function () { editUnit(u) } }, '✎ 改正文')),
          h('div', { className: 'nm-sub', style: { margin: '5px 0', whiteSpace: 'pre-wrap', lineHeight: 1.6 } }, renderUnitText(u.text, u)),
          h('div', { className: 'nm-row' }, (u.images || []).map(function (im, i) {
            var p = im.path || im
            var a = assetByPath[p] || (im.asset_id ? assets.find(function (x) { return x.asset_id === im.asset_id }) : null)
            return h('div', { key: i, className: 'nm-row', style: { alignItems: 'flex-start', gap: 8, marginRight: 12 } },
              Thumb({ path: p, title: (a && a.description) || im.caption || '', onLightbox: onLightbox }),
              h('div', { style: { maxWidth: 260 } },
                h('div', { className: 'nm-sub' }, (a && a.title) || im.caption || ''),
                h('div', { style: { fontSize: 12 } }, (a && a.description) || '（暂无图描述）')))
          })))
      }) : EmptyState({ children: '尚无图文单元，请先上传材料' }))
      : h('div', { className: 'nm-grid nm-grid--cards' }, originals.length ? originals.map(function (a) {
        return h('div', { className: 'nm-card' },
          Thumb({ path: a.path, title: a.description || a.title, onLightbox: onLightbox }),
          h('div', { style: { marginTop: 6, fontSize: 12, fontWeight: 600 } }, a.title || shortPath(a.path)),
          h('div', { style: { marginTop: 4, fontSize: 12, lineHeight: 1.5 } }, a.description || '（等待 agent 在流程中自动补全，或点上方「重生成图描述」）'),
          h('div', { className: 'nm-row', style: { marginTop: 4, flexWrap: 'wrap' } },
            Badge({ tone: 'accent' }, sourceLabel(a)),
            Badge(null, a.image_kind || '原图'),
            (a.usage || []).map(function (u, i) { return Badge({ key: 'u' + i, tone: 'accent' }, usageLabel(opts, u)) }),
            a.unit_id ? Badge({ tone: 'ok', title: a.unit_id }, '图文单元') : null),
          h('div', { className: 'nm-row', style: { marginTop: 8 } },
            Btn({ sm: true, onClick: function () { editAsset(a) } }, '✎ 改描述'),
            Btn({ sm: true, onClick: function () { linkEntity(a) } }, '关联到实体')))
      }) : EmptyState({ children: '尚无原图' }))
  )
}
