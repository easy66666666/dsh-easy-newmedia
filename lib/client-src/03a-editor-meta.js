// 对象级编辑器的中文标签、引用字段识别与对象集合提取（与 03b 同作用域）。
var FIELD_LABELS = {
  title: '标题', canonical_name: '名称', label: '名称', story_text: '故事口播母本',
  why: '为什么讲这一拍', prerequisite: '前提条件', must_not_omit: '必保留要点',
  shot_narration: '逐字台词', subtitle: '字幕', visual_action: '画面动作',
  camera: '机位', camera_move: '运镜', move_reason: '运镜理由', shot_size: '景别',
  continuity: '连续性', overlay_slot: '浮层留白', dialogue: '台词', prompt: '提示词',
  status: '状态', duration_sec: '时长（秒）', strategy_summary: '导演策略摘要',
  notes: '备注', emotion: '情绪', transition: '转场', filename: '文件名',
  path: '文件路径', mp4: '视频路径', first_frame: '首帧路径', sample_path: '试听样本',
  entity_id: '所属实体', entity_type: '实体类型', type: '实体类型', outfit_id: '所属服装',
  entity_refs: '出场人物与服装', identity_refs: '身份设定图', source_refs: '依据图文单元',
  unit_ids: '引用图文单元', beat_ids: '依据故事拍', setting_image_path: '整套 turnaround 设定图',
  setting_shots: '设定图清单', setting_group: '所属实体分组', anchors: '文字锚点（每行一条）',
  views: '设定图角度', invariant: '换装不变项', sfx: '环境音与动作音效', sfx_en: '英文音效描述',
  audio_ref: '背景音效参考', voice: '音色', voice_binding: '音色', usage: '用途标签',
  image_kind: '图片类型', character: '出场人物', characters: '出场人物',
  locations: '场景地点', duration: '时长', start_sec: '起始秒', end_sec: '结束秒',
  est_shots: '预估镜数', est_seconds: '预估秒数', scene_no: '场次', shot_no: '镜号',
}
function fieldLabel(k) { return FIELD_LABELS[k] || k }

// 内部主键与系统路径只读展示，绝不让人手填 id / 绝对路径。
var INTERNAL_ID_KEYS = {
  entity_id: 1, outfit_id: 1, asset_id: 1, unit_id: 1, beat_id: 1, story_beat_id: 1,
  sample_asset_id: 1, job_id: 1, root: 1, dir: 1, file: 1, path: 1, mp4: 1,
  first_frame: 1, tail_frame: 1, prev_tail_frame: 1, sample_path: 1,
  createdAt: 1, updatedAt: 1, at: 1, selected: 1, ok: 1, degraded: 1, layer: 1,
  originalPrompt: 1, materials: 1, parameters: 1, key: 1,
}
var REF_ARRAY_KEYS = {
  unit_ids: 'units', source_refs: 'units', beat_ids: 'beats',
  identity_refs: 'settingImages', anchors: 'anchors',
}
function refOptionsFor(k, opts) {
  opts = opts || {}
  var map = {
    type: opts.entityTypes, entity_type: opts.entityTypes,
    shot_size: opts.shotSizes, camera_move: opts.cameraMoves, overlay_slot: opts.overlaySlots,
    voice: opts.voiceOptions, voice_binding: opts.voiceOptions,
    usage: opts.usageOptions, image_kind: (opts.imageKinds || []).map(function (v) { return { value: v, label: v } }),
    setting_image_path: opts.settingImages,
  }
  if (map[k]) return map[k] || []
  var arrKey = REF_ARRAY_KEYS[k]
  if (!arrKey || arrKey === 'anchors') return []
  return opts[arrKey] || []
}
function refDisplayOf(k, v, opts) {
  var found = (refOptionsFor(k, opts) || []).find(function (o) { return String(o.value) === String(v) })
  if (found) return found.label
  return v === '' || v === null || v === undefined ? '—' : String(v)
}

// L5/L6 没有整层 JSON，编辑对象是逐镜当前 Take 与成片各版本的 meta 文件。
function productTargets(stage, status) {
  var out = []
  if (stage === 'L5') {
    ((status && status.shot_takes) || []).forEach(function (g) {
      var list = g.takes || []
      var chosen = list.find(function (x) { return x.selected }) || list[list.length - 1] || {}
      var no = String(g.shot_no).padStart(3, '0')
      out.push({ key: 'shot_' + no, label: '第 ' + no + ' 镜 · ' + (chosen.take || '无 Take'), base: 'shot_' + no + '.json', data: chosen })
    })
  } else if (stage === 'L6') {
    ((status && status.versions) || []).forEach(function (v) {
      out.push({ key: v.version, label: v.version + (v.selected ? ' · 当前选版' : ''), base: v.version + '.meta.json', data: v })
    })
  }
  return out
}

// 收集可编辑对象集合：顶层数组 + 一层包裹对象里的数组（如 L1.5 的 director_plan.scenes）。
var OBJECT_LABELS = {
  units: '图文单元', beats: '故事拍', entities: '实体', bindings: '音色绑定',
  scenes: '分场', shots: '镜头', tts_script: 'TTS 长稿', h3_script: 'H3 逐镜口播',
  editTargets: 'Take / 成片版本',
}
function collectObjectKeys(data) {
  var out = []
  if (!data || typeof data !== 'object') return out
  function add(key, label, get, isArray) { out.push({ key: key, label: label, get: get, isArray: isArray }) }
  Object.keys(data).forEach(function (k) {
    var v = data[k]
    if (Array.isArray(v) && v.length && v[0] && typeof v[0] === 'object') {
      add(k, OBJECT_LABELS[k] || k, function (d) { return d[k] }, true)
    } else if (v && typeof v === 'object' && !Array.isArray(v)) {
      add(k, OBJECT_LABELS[k] || k, function (d) { return d[k] }, false)
      Object.keys(v).forEach(function (ck) {
        var cv = v[ck]
        if (Array.isArray(cv) && cv.length && cv[0] && typeof cv[0] === 'object') {
          var fullKey = out.some(function (o) { return o.key === ck }) ? k + '.' + ck : ck
          add(fullKey, k + ' · ' + ck, function (d) { return d[k][ck] }, true)
        }
      })
    }
  })
  return out.sort(function (a, b) { return Number(b.isArray) - Number(a.isArray) })
}

function itemKeyOf(x, i) {
  if (!x || typeof x !== 'object') return String(i)
  return String(x.key ?? x.id ?? x.entity_id ?? x.beat_id ?? x.shot_no ?? x.asset_id ?? x.scene_no ?? x.take ?? x.version ?? i)
}
