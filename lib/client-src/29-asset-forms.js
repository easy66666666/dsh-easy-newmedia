// 资产块的所有人工编辑表单：实体 / 原图关联 / 服装 turnaround / 音色 / 背景音效参考。
// 引用型字段一律从已有对象里选，内部标识与绝对路径不交给用户手填。
var OUTFIT_VIEW_OPTIONS = ['正面', '侧面', '背面', '3/4'].map(function (v) { return { value: v, label: v } })

function assetForms(props, env) {
  var opts = env.opts, audioRef = env.audioRef, voiceOf = env.voiceOf
  function editEntity(e) {
    var fields = [
      { key: 'canonical_name', label: '名称' },
      { key: 'type', label: '实体类型', type: 'select', optionsFrom: function (o) { return o.entityTypes } },
      { key: 'facts', label: '设定文 · 剧本明确事实', type: 'textarea', rows: 2 },
      { key: 'proposals', label: '美术补足提案（待确认）', type: 'textarea', rows: 2 },
      { key: 'setting_shots', label: '设定图清单（每行一项）', type: 'tags', hint: '只列插件实际会生成的图：身份设定图 / 病号服 穿好整套多角度 turnaround / 场景主视角 / 道具单图 / 特效参考图 / 原始嵌入图' },
      { key: 'setting_image_paths', label: '身份设定图（衍生图）', type: 'multiselect', visual: true, optionsFrom: function (o) { return o.settingImages } },
      { key: 'image_refs', label: '关联原图', type: 'multiselect', visual: true, optionsFrom: function (o) { return o.originalImages } },
      { key: 'voice', label: '绑定音色', type: 'select', allowEmpty: true, optionsFrom: function (o) { return o.voiceOptions } },
    ]
    if (e.type === 'ui') fields.push({ key: 'overlay_refs', label: '关联浮层原图（原始图）', type: 'multiselect', visual: true,
      optionsFrom: function (o) { return o.overlayImages } })
    props.onFormEdit && props.onFormEdit({
      title: '编辑实体 · ' + (e.canonical_name || ''),
      options: opts,
      fields: fields,
      value: {
        canonical_name: e.canonical_name, type: e.type,
        facts: (e.appearance_text && e.appearance_text.facts) || '',
        proposals: (e.appearance_text && e.appearance_text.proposals) || '',
        setting_shots: (e.setting_shots || []).join('\n'),
        setting_image_paths: e.setting_image_paths || [], image_refs: e.image_refs || [],
        overlay_refs: e.overlay_refs || [],
        voice: (voiceOf(e.entity_id) || {}).voice || '',
      },
      onSave: function (patch) {
        var payload = {
          canonical_name: patch.canonical_name, type: patch.type,
          appearance_text: { facts: patch.facts, proposals: patch.proposals },
          setting_shots: patch.setting_shots, setting_image_paths: patch.setting_image_paths,
          image_refs: patch.image_refs, overlay_refs: patch.overlay_refs || [],
        }
        var p = props.onEditObject && props.onEditObject({ layer: 'L2', object: 'entities', id: e.entity_id, patch: payload })
        if (patch.voice && voiceOf(e.entity_id) && voiceOf(e.entity_id).voice !== patch.voice) {
          return Promise.resolve(p).then(function () {
            return props.onEditObject({ layer: 'L3', object: 'bindings', id: e.entity_id, patch: { voice: patch.voice } })
          })
        }
        return p
      },
    })
  }
  function addImageRef(e) {
    var choices = opts.originalImages || []
    if (!choices.length) { props.notify && props.notify('没有可关联的原图'); return }
    props.onFormEdit && props.onFormEdit({
      title: '关联原图到 · ' + e.canonical_name,
      options: opts,
      fields: [{ key: 'path', label: '选择原图', type: 'select', visual: true, optionsFrom: function (o) { return o.originalImages } }],
      value: { path: choices[0].value },
      onSave: function (patch) {
        var refs = (e.image_refs || []).slice()
        if (refs.indexOf(patch.path) < 0) refs.push(patch.path)
        return props.onEditObject && props.onEditObject({ layer: 'L2', object: 'entities', id: e.entity_id, patch: { image_refs: refs } })
      },
    })
  }
  function removeImageRef(e, path) {
    var refs = (e.image_refs || []).filter(function (p) { return p !== path })
    return props.onEditObject && props.onEditObject({ layer: 'L2', object: 'entities', id: e.entity_id, patch: { image_refs: refs } })
  }
  function editOverlayRefs(e) {
    props.onFormEdit && props.onFormEdit({
      title: '关联浮层原图 · ' + (e.canonical_name || ''),
      options: opts,
      fields: [{ key: 'overlay_refs', label: '勾选该界面使用的浮层原图', type: 'multiselect', visual: true,
        optionsFrom: function (o) { return o.overlayImages },
        emptyHint: '先在「素材 → 原图」登记浮层原图' }],
      value: { overlay_refs: e.overlay_refs || [] },
      onSave: function (patch) {
        return props.onEditObject && props.onEditObject({ layer: 'L2', object: 'entities', id: e.entity_id, patch: { overlay_refs: patch.overlay_refs } })
      },
    })
  }
  function editOutfit(e, o) {
    var anchors = Array.isArray(o.anchors) ? o.anchors.join('\n')
      : [o.makeup, o.hair, o.top, o.main, o.shoes, o.accessories].filter(Boolean).map(function (v, i) {
        return ['妆容', '发型', '内搭', '主服', '鞋', '配饰'][i] + '：' + v
      }).join('\n')
    props.onFormEdit && props.onFormEdit({
      title: '编辑服装 · ' + e.canonical_name + ' / ' + (o.label || ''),
      options: opts,
      fields: [
        { key: 'label', label: '服装名称' },
        { key: 'anchors', label: '整套外观锚点（3–5 行，从头到脚只写这一套）', type: 'textarea', rows: 5,
          hint: '写可观测几何与配色特征，用来锁死这套衣服；不要拆成六张图分别描述' },
        { key: 'invariant', label: '换装不变项（身份锚点）', hint: '脸型/五官/体型/发型锚点，换装不改脸' },
        { key: 'views', label: '设定图角度', type: 'multiselect', options: OUTFIT_VIEW_OPTIONS,
          hint: '同一时刻同一造型的正面/侧面/背面/3/4，等高并排、中性灰底、无文字水印' },
        { key: 'setting_image_path', label: '这套的 turnaround 设定图（衍生图）', type: 'select', allowEmpty: true, visual: true,
          optionsFrom: function (x) { return x.settingImages } },
      ],
      value: {
        label: o.label, anchors: anchors,
        invariant: o.invariant || '脸型/五官/体型/发型锚点不变',
        views: Array.isArray(o.views) && o.views.length ? o.views : ['正面', '侧面', '背面', '3/4'],
        setting_image_path: o.setting_image_path || '',
      },
      onSave: function (patch) {
        var anchors = String(patch.anchors || '').split('\n').map(function (s) { return s.trim() }).filter(Boolean)
        if (anchors.length > 5) throw new Error('外观锚点最多 5 条，请合并精简')
        if (!anchors.length) throw new Error('至少写 1 条整套外观锚点')
        patch.anchors = anchors
        var next = (e.outfits || []).map(function (x) { return x === o || x.outfit_id === o.outfit_id ? Object.assign({}, x, patch) : x })
        return props.onEditObject && props.onEditObject({ layer: 'L2', object: 'entities', id: e.entity_id, patch: { outfits: next } })
      },
    })
  }
  function bindVoice(e) {
    props.onFormEdit && props.onFormEdit({
      title: '绑定音色 · ' + (e.canonical_name || ''),
      options: opts,
      fields: [{ key: 'voice', label: '选择音色', type: 'select', optionsFrom: function (o) { return o.voiceOptions } }],
      value: voiceOf(e.entity_id) || { entity_id: e.entity_id, name: e.canonical_name, voice: '' },
      onSave: function (patch) {
        if (voiceOf(e.entity_id)) {
          return props.onEditObject && props.onEditObject({ layer: 'L3', object: 'bindings', id: e.entity_id, patch: patch })
        }
        return props.notify && props.notify('请先在「资产 → 声音」完成音色分配，再在此改绑定')
      },
    })
  }
  function editVoice(v) {
    props.onFormEdit && props.onFormEdit({
      title: '编辑音色 · ' + (v.name || ''),
      options: opts,
      fields: [
        { key: 'voice', label: '音色', type: 'select', optionsFrom: function (o) { return o.voiceOptions } },
        { key: 'text', label: '试听文本', type: 'textarea', rows: 2 },
      ],
      value: v,
      onSave: function (patch) {
        return props.onEditObject && props.onEditObject({ layer: 'L3', object: 'bindings', id: v.entity_id, patch: patch })
      },
    })
  }
  function editAsset(a, isDerived) {
    props.onFormEdit && props.onFormEdit({
      title: '编辑' + (isDerived ? '衍生图' : '原图') + ' · ' + (a.title || shortPath(a.path)),
      options: opts,
      fields: [
        { key: 'title', label: '短标题' },
        { key: 'description', label: '图描述', type: 'textarea', rows: 2 },
        { key: 'setting_group', label: '所属实体', type: 'select', allowEmpty: true, emptyLabel: '不指定实体',
          optionsFrom: function (o) {
            return (o.entities || []).map(function (e) {
              var name = (o.entityName || {})[e.value] || e.value
              return { value: e.type + '_' + name, label: e.label }
            })
          } },
      ],
      value: { title: a.title, description: a.description, setting_group: a.setting_group },
      onSave: function (patch) { return props.onUpdateAsset && props.onUpdateAsset(a.asset_id, patch) },
    })
  }
  function editBackgroundAudio() {
    props.onFormEdit && props.onFormEdit({
      title: '设置背景音效参考',
      options: opts,
      fields: [
        { key: 'source_mode', label: '参考来源', type: 'select', options: [
          { value: 'provided', label: '材料/用户已给参考（优先采用）' },
          { value: 'auto', label: '没给参考，生成阶段按分镜描述自动生成' },
        ] },
        { key: 'description', label: '环境音 / 背景音效参考（物理拟声）', type: 'textarea', rows: 3,
          placeholder: '如：安静的病房室内底噪，远处走廊偶有推车经过与轻声交谈',
          hint: '写声源与音质，不写「悲伤的音乐」这类抽象词；采用后写进 H3 六段 overall_soundscape' },
        { key: 'bgm', label: '配乐风格参考（可选）', placeholder: '如：低音量钢琴与弦乐铺底，不抢人声', hint: '不要写具体曲名或艺人' },
        { key: 'path', label: '参考音频文件（可选）', type: 'select', allowEmpty: true, optionsFrom: function (o) { return o.audioRefs } },
      ],
      value: {
        source_mode: audioRef.source === 'provided' ? 'provided' : 'auto',
        description: audioRef.description || '', bgm: audioRef.bgm || '', path: audioRef.path || '',
      },
      onSave: function (patch) {
        if (patch.source_mode === 'auto') return props.onAudioRef && props.onAudioRef({ description: '', bgm: '', path: '', source: 'auto' })
        return props.onAudioRef && props.onAudioRef({ description: patch.description, bgm: patch.bgm, path: patch.path, source: 'provided' })
      },
    })
  }
  return {
    editEntity: editEntity, addImageRef: addImageRef, removeImageRef: removeImageRef,
    editOverlayRefs: editOverlayRefs, editOutfit: editOutfit, bindVoice: bindVoice, editVoice: editVoice,
    editAsset: editAsset, editBackgroundAudio: editBackgroundAudio,
  }
}
