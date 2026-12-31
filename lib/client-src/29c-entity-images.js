// 实体图片引用的纯函数：主体图与多角度衍生图分开，绝不把 AI 生成图当「复用原图」。

// 实体图片引用严格分两类，互不混用：
// - generated = 当前生效的主体图与衍生图路径（setting_image_paths / setting_derived / outfits），不混进原图区；
// - originals = 显式关联的真实原图（image_refs / matched_existing / ui overlay_refs），
//   绝不把 usage:setting 的 AI 生成图或同名历史重建图当「复用原图」挂到卡片上。
function entityImageRefs(e, entitiesData, assets) {
  var generated = []
  var originals = []
  function add(list, p) {
    if (typeof p !== 'string' || !p.trim()) return
    if (list.indexOf(p) < 0) list.push(p)
  }
  function isSettingAsset(a) { return (a && (a.usage || []).indexOf('setting') >= 0) }
  (e.setting_image_paths || []).forEach(function (p) { add(generated, p) })
  ;(e.setting_derived || []).forEach(function (d) { if (d && d.path) add(generated, d.path) })
  ;(e.outfits || []).forEach(function (o) { if (o && o.setting_image_path) add(generated, o.setting_image_path) })
  ;(e.image_refs || []).forEach(function (p) { add(originals, p) })
  ;((entitiesData && entitiesData.matched_existing) || []).forEach(function (m) {
    if (m && m.entity_id === e.entity_id) add(originals, m.path)
  })
  if (e.type === 'ui') {
    (e.overlay_refs || []).forEach(function (p) { add(originals, p) })
  } else {
    ;(assets || []).forEach(function (a) {
      if (isSettingAsset(a)) return
      if ((a.entity_refs || []).indexOf(e.entity_id) >= 0) add(originals, a.path)
    })
  }
  generated.forEach(function (p) { var i = originals.indexOf(p); if (i >= 0) originals.splice(i, 1) })
  return { generated: generated, originals: originals }
}

var MAIN_SHOT_LABEL = /身份主图|身份设定图|角色设定板|正面头肩|场景主视角|道具主图|道具单图|特效参考图|原始嵌入图|浮层原图|overlay/
var DERIVED_SHOT_LABEL = /场景反打视角|场景俯视视角|道具背面图|turnaround|三视图/

// 设定图清单与生成路径一一对应：返回对应已生成文件的路径，没有则 ''（待补）。
// 主体图只认 setting_image_paths / overlay_refs；多角度与三视图只认 setting_derived / outfits，绝不互相顶替。
function settingShotImage(label, e, refs) {
  var s = String(label || '')
  if (/原始嵌入图|浮层原图|overlay/.test(s)) return (e.overlay_refs && e.overlay_refs[0]) || refs.originals[0] || ''
  if (/turnaround|三视图/.test(s)) {
    var o = (e.outfits || []).find(function (x) { return x.label && s.indexOf(x.label) >= 0 })
      || (e.outfits || []).find(function (x) { return x.setting_image_path })
    return (o && o.setting_image_path) || ''
  }
  if (DERIVED_SHOT_LABEL.test(s)) {
    var d = (e.setting_derived || []).find(function (x) { return x && x.label && s.indexOf(x.label) >= 0 })
    return (d && d.path) || ''
  }
  if (MAIN_SHOT_LABEL.test(s)) return (e.setting_image_paths && e.setting_image_paths[0]) || ''
  return ''
}
