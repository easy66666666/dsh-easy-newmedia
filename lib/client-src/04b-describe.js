// 原图内容标题/描述重生成：带进度状态与明确结果反馈，失败原因直接展示，不再静默。
function runDescribeAction(cb, ids, force) {
  cb.setDescribeBusy(true)
  cb.setErr('')
  return rpc('describeAssets', Object.assign({ force: force === true }, ids && ids.length ? { assetIds: ids } : {}))
    .then(function (res) {
      var d = (res && res.described) || 0
      var f = (res && res.failed) || 0
      var u = (res && res.unit_titles_updated) || 0
      cb.notify('图描述完成：更新 ' + d + ' 张' + (u ? '、单元改名 ' + u + ' 页' : '') + (f ? '，失败 ' + f + ' 张' : ''))
      if (f && res && res.errors && res.errors.length) cb.setErr(res.errors.slice(0, 3).join('；'))
      cb.loadAll()
    })
    .catch(function (e) { cb.setErr(errText(e)); cb.notify(errText(e)) })
    .finally(function () { cb.setDescribeBusy(false) })
}
