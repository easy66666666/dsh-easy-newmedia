// 各阶段「改此对象」的人类友好表单：引用一律从已有对象勾选/下拉，不填内部 id 或路径。
function nmOptions(props) {
  return (props && props.status && props.status.options) || {}
}
function nmEntityRefChoices(opts) {
  var out = []
  ;(opts.entities || []).forEach(function (e) {
    out.push({ value: e.value + '::', label: e.label + '（本体）' })
    ;(e.outfits || []).forEach(function (o) { out.push({ value: e.value + '::' + o.value, label: o.label }) })
  })
  return out
}
function nmEntityNameChoices(opts, type) {
  return (opts.entities || []).filter(function (e) {
    return !type || (Array.isArray(type) ? type.indexOf(e.type) >= 0 : e.type === type)
  }).map(function (e) { return { value: (opts.entityName || {})[e.value] || e.value, label: e.label } })
}

function shotEditForm(shot, props) {
  var opts = nmOptions(props)
  return {
    title: '编辑第 ' + shot.shot_no + ' 镜',
    options: opts,
    fields: [
      { key: 'shot_size', label: '景别', type: 'select', optionsFrom: function (o) { return o.shotSizes } },
      { key: 'camera', label: '机位' },
      { key: 'camera_move', label: '运镜', type: 'select', optionsFrom: function (o) { return o.cameraMoves } },
      { key: 'move_reason', label: '运镜理由' },
      { key: 'visual_action', label: '画面动作', type: 'textarea', rows: 2 },
      { key: 'shot_narration', label: '逐字台词', type: 'textarea', rows: 2, hint: '中文台词只进 <d> 通道，建议不超过 20 字' },
      { key: 'subtitle', label: '字幕' },
      { key: 'duration_sec', label: '时长（秒）', type: 'number' },
      { key: 'story_beat_id', label: '依据故事拍', type: 'select', allowEmpty: true, optionsFrom: function (o) { return o.beats } },
      { key: 'entity_refs', label: '出场实体与服装', type: 'multiselect', optionsFrom: nmEntityRefChoices, emptyHint: '先完成 L2 资产提取' },
      { key: 'identity_refs', label: '身份设定图', type: 'multiselect', visual: true, optionsFrom: function (o) { return o.settingImages }, emptyHint: '先完成 L2 设定图补缺' },
      { key: 'overlay_slot', label: '浮层留白', type: 'select', optionsFrom: function (o) { return o.overlaySlots } },
      { key: 'overlay_path', label: '浮层原图', type: 'select', allowEmpty: true, visual: true, optionsFrom: function (o) { return o.overlayImages } },
      { key: 'source_refs', label: '依据图文单元', type: 'multiselect', optionsFrom: function (o) { return o.units } },
      { key: 'sfx', label: '环境音与动作音效', placeholder: '物理拟声，如：室内底噪+远处走廊脚步；留空则按分镜描述自动生成' },
      { key: 'transition', label: '转场' },
      { key: 'continuity', label: '连续性' },
    ],
    value: {
      shot_size: shot.shot_size, camera: shot.camera, camera_move: shot.camera_move,
      move_reason: shot.move_reason, visual_action: shot.visual_action,
      shot_narration: shot.shot_narration, subtitle: shot.subtitle,
      duration_sec: shot.duration_sec, story_beat_id: shot.story_beat_id,
      entity_refs: (shot.entity_refs || []).map(function (r) { return `${r.entity_id || ''}::${r.outfit_id || ''}` }),
      identity_refs: shot.identity_refs || [],
      overlay_slot: shot.overlay_slot || 'none',
      overlay_path: (shot.overlay && shot.overlay.path) || '',
      source_refs: shot.source_refs || [],
      sfx: shot.sfx || '', transition: shot.transition || '', continuity: shot.continuity || '',
    },
    onSave: function (patch) {
      var body = Object.assign({}, patch)
      var hasOverlay = Object.prototype.hasOwnProperty.call(body, 'overlay_path')
      delete body.overlay_path
      if (hasOverlay) {
        body.overlay = patch.overlay_path
          ? Object.assign({}, shot.overlay || {}, { path: patch.overlay_path, position: shot.overlay?.position || patch.overlay_slot || 'right-third' })
          : null
      }
      if (Array.isArray(body.entity_refs)) {
        body.entity_refs = body.entity_refs.map(function (s) {
          var p = String(s).split('::')
          return { entity_id: p[0] || '', outfit_id: p[1] || '' }
        })
      }
      return props.onEditObject && props.onEditObject({ layer: 'L4', object: 'shots', id: shot.shot_no, patch: body })
    },
  }
}

function sceneEditForm(scene, props) {
  var opts = nmOptions(props)
  return {
    title: '编辑第 ' + scene.scene_no + ' 场',
    options: opts,
    fields: [
      { key: 'locations', label: '场景地点', type: 'multiselect', optionsFrom: function (o) { return nmEntityNameChoices(o, 'scene') } },
      { key: 'characters', label: '出场人物/动物', type: 'multiselect', optionsFrom: function (o) { return nmEntityNameChoices(o, ['role', 'creature']) } },
      { key: 'beat_ids', label: '依据故事拍', type: 'multiselect', optionsFrom: function (o) { return o.beats } },
      { key: 'emotion', label: '情绪节奏' },
      { key: 'transition', label: '转场' },
      { key: 'est_shots', label: '预估镜数', type: 'number' },
      { key: 'est_seconds', label: '预估秒数', type: 'number' },
      { key: 'notes', label: '导演备注', type: 'textarea', rows: 2 },
    ],
    value: scene,
    onSave: function (patch) {
      return props.onEditObject && props.onEditObject({ layer: 'L1.5', object: 'scenes', id: scene.scene_no, patch: patch })
    },
  }
}

function beatEditForm(b, props) {
  var opts = nmOptions(props)
  return {
    title: '编辑故事拍 · ' + (b.title || '口播母本'),
    options: opts,
    fields: [
      { key: 'title', label: '拍标题' },
      { key: 'why', label: '为什么讲这一拍', type: 'textarea', rows: 2 },
      { key: 'prerequisite', label: '前提条件' },
      { key: 'story_text', label: '故事化口播母本', type: 'textarea', rows: 5 },
      { key: 'must_not_omit', label: '必须保留的要点（每行一项）', type: 'tags' },
      { key: 'unit_ids', label: '引用图文单元', type: 'multiselect', optionsFrom: function (o) { return o.units } },
    ],
    value: {
      title: b.title, why: b.why, prerequisite: b.prerequisite, story_text: b.story_text,
      must_not_omit: (b.must_not_omit || []).join('\n'), unit_ids: b.unit_ids || [],
    },
    onSave: function (patch) {
      return props.onEditObject && props.onEditObject({ layer: 'L1', object: 'beats', id: b.beat_id, patch: patch })
    },
  }
}

function assetEditForm(a, props) {
  var opts = nmOptions(props)
  return {
    title: '编辑原图 · ' + (a.title || shortPath(a.path)),
    options: opts,
    fields: [
      { key: 'title', label: '短标题', placeholder: '如：住院登记小程序首页' },
      { key: 'description', label: '图描述（这张图是干嘛的）', type: 'textarea', rows: 2, hint: '结合图片与材料上下文说明用途，供分镜决定何时弹出原图' },
      { key: 'image_kind', label: '图片类型', type: 'select', allowEmpty: true, optionsFrom: function (o) { return o.imageKinds.map(function (v) { return { value: v, label: v } }) } },
      { key: 'usage', label: '用途标签', type: 'multiselect', optionsFrom: function (o) { return o.usageOptions } },
    ],
    value: { title: a.title, description: a.description, image_kind: a.image_kind, usage: a.usage || [] },
    onSave: function (patch) { return props.onUpdateAsset && props.onUpdateAsset(a.asset_id, patch) },
  }
}
