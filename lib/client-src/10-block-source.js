// 大屏素材块（L0）：文件 / units / 原图 —— 图文结构可读、图描述可视化、全部可编辑
function BlockSource(props) {
  var st = props.status || {}
  var sub = props.sub || '文件'
  var setSub = props.setSub
  var lib = props.library || {}
  var assets = lib.assets || []
  var onLightbox = props.onLightbox
  var counts = st.counts || {}
  var units = props.units || []
  var entities = (props.entities && props.entities.entities) || []
  var assetByPath = {}
  assets.forEach(function (a) { if (a.path) assetByPath[a.path] = a })

  function editAsset(a) {
    props.onFormEdit && props.onFormEdit({
      title: '编辑原图 · ' + (a.title || shortPath(a.path)),
      fields: [
        { key: 'title', label: '短标题', placeholder: '如：住院登记小程序首页' },
        { key: 'description', label: '图描述（这张图是干嘛的）', type: 'textarea', rows: 2, hint: '结合图片与材料上下文说明用途，供分镜决定何时弹出原图' },
        { key: 'image_kind', label: '图片类型', placeholder: '二维码 / 界面截图 / 单据表格 / 流程示意' },
        { key: 'usage', label: '用途标签', type: 'tags', hint: '逗号或换行分隔，如 setting, overlay' },
      ],
      value: { title: a.title, description: a.description, image_kind: a.image_kind, usage: (a.usage || []).join(', ') },
      onSave: function (patch) { return props.onUpdateAsset && props.onUpdateAsset(a.asset_id, patch) },
    })
  }
  function linkEntity(a) {
    if (!entities.length) { props.notify && props.notify('先跑 L2 资产提取再关联实体'); return }
    props.onFormEdit && props.onFormEdit({
      title: '把这张原图关联到实体',
      fields: [
        { key: 'entity_id', label: '目标实体', type: 'select', options: entities.map(function (e) {
          return { value: e.entity_id, label: (e.canonical_name || e.entity_id) + '（' + (ENTITY_TYPE_LABEL[e.type] || e.type) + '）' }
        }) },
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
      }, '🖼 ' + ref.replace(/^\[\[IMG:/, '').replace(/\]\]$/, '') + ' 关联图')
    })
  }
  function editUnit(u) {
    props.onFormEdit && props.onFormEdit({
      title: '编辑素材单元 · ' + u.unit_id,
      fields: [
        { key: 'title', label: '单元标题' },
        { key: 'text', label: '正文（保留 [[IMG:]] 引用标记）', type: 'textarea', rows: 8 },
      ],
      value: { title: u.title, text: u.text },
      onSave: function (patch) {
        return props.onEditObject && props.onEditObject({ layer: 'L0', base: 'units.json', object: 'units', id: u.unit_id, patch: patch })
      },
    })
  }
  var originals = assets.filter(function (a) { return (a.kind === 'original') && /\.(png|jpe?g|webp|gif)$/i.test(a.path || '') })

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, counts.units || 0, ' 个 units'),
      Badge(null, assets.length, ' 项入库资产'),
      h('div', { className: 'nm-spacer' }),
      Btn({ primary: true, sm: true, disabled: props.uploadBusy, onClick: props.onPickFiles },
        props.uploadBusy ? '上传解析中…' : '⬆ 上传材料'),
      sub === '原图' ? Btn({ sm: true, title: 'agent 在流程中会自动补缺描述；这里用于人工强制重生成全部图描述', onClick: function () { props.onDescribeAssets && props.onDescribeAssets(null, true) } }, '⟳ 重生成图描述') : null,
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
            h('span', { style: { fontWeight: 600 } }, u.title || ''),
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
                h('div', { className: 'nm-sub' }, im.ref || ''),
                h('div', { style: { fontSize: 12 } }, (a && a.description) || '（暂无图描述）')))
          })))
      }) : EmptyState({ children: '尚无 units 数据' }))
      : h('div', { className: 'nm-grid nm-grid--cards' }, originals.length ? originals.map(function (a) {
        return h('div', { className: 'nm-card' },
          Thumb({ path: a.path, title: a.description || a.title, onLightbox: onLightbox }),
          h('div', { style: { marginTop: 6, fontSize: 12, fontWeight: 600 } }, a.title || shortPath(a.path)),
          h('div', { style: { marginTop: 4, fontSize: 12, lineHeight: 1.5 } }, a.description || '（等待 agent 在流程中自动补全，或点上方「重生成图描述」）'),
          h('div', { className: 'nm-row', style: { marginTop: 4, flexWrap: 'wrap' } },
            Badge(null, a.image_kind || '原图'),
            (a.usage || []).map(function (u, i) { return Badge({ key: 'u' + i, tone: 'accent' }, u) }),
            a.unit_id ? Badge({ tone: 'ok' }, a.unit_id) : null),
          h('div', { className: 'nm-row', style: { marginTop: 8 } },
            Btn({ sm: true, onClick: function () { editAsset(a) } }, '✎ 改描述'),
            Btn({ sm: true, onClick: function () { linkEntity(a) } }, '关联到实体')))
      }) : EmptyState({ children: '尚无原图' }))
  )
}
