// rpc 封装 + 轮询 + 错误归类 + 媒体 URL
// 身份与工作区：/easy-workspace/api/list 只用于权限（owner/isAdmin）与工作区映射列表；
// 「当前工作区」由后端按当前会话 cwd / 活跃项目反推，前端默认不传 workspace（跟随 session）。
var nmCtxCache = null
var nmWorkspaceOverride = ''
function nmContext() {
  if (nmCtxCache) return nmCtxCache
  nmCtxCache = fetch('/easy-workspace/api/list', { credentials: 'same-origin' })
    .then(function (r) { return r.status === 200 ? r.json() : null })
    .then(function (d) {
      var owner = (d && d.me && d.me.username) || ''
      var isAdmin = !!(d && d.isAdmin) || !owner
      var list = (d && d.workspaces) || []
      // 一个用户可能有多个工作区：普通用户可见自己 owner 的工作区，管理员可见全部范围。
      var allowed = isAdmin ? list : list.filter(function (w) { return !w.ownerName || w.ownerName === owner })
      return { owner: owner, isAdmin: isAdmin, workspaces: allowed }
    })
    .catch(function () { return { owner: '', isAdmin: true, workspaces: [] } })
  return nmCtxCache
}
function nmCurrentWorkspace(ctx) {
  // 仅用户手动切换工作区时才传覆盖值；默认空 → 后端按会话 cwd / 活跃项目决定当前工作区。
  return nmWorkspaceOverride || ''
}
function nmSetWorkspace(path) { nmWorkspaceOverride = path || '' }
function nmWorkspaces() {
  return nmContext().then(function (id) {
    return { workspaces: id.workspaces || [], current: nmCurrentWorkspace(id), isAdmin: id.isAdmin, owner: id.owner }
  })
}

function rpc(method, args) {
  var rpcId = 'nm-' + method.replace(/[^a-zA-Z0-9]/g, '-') + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7)
  return nmContext().then(function (id) {
    var merged = Object.assign({}, args || {}, {
      owner: id.owner, isAdmin: id.isAdmin, workspace: nmCurrentWorkspace(id),
      workspaces: id.workspaces || [],
    })
    return fetch('/api/' + RPC_PREFIX + '/' + method, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        type: 'client-request',
        rpcId: rpcId,
        method: RPC_PREFIX + '/' + method,
        // 宿主网关 SRC descriptor 的 wire 字段名 = 方法签名参数名（本插件统一为 args），
        // 故 payload.args 下须再包一层 {args: 业务参数}；真正返回值在 result.value。
        payload: { args: { args: merged || {} } },
      }),
    })
  }).then(function (r) {
    return r.text().then(function (t) {
      var payload
      try { payload = JSON.parse(t) } catch (e) { throw new Error(r.status + ' ' + t.slice(0, 160)) }
      if (r.status !== 200 || !payload || payload.type !== 'server-response' || payload.error) {
        throw new Error((payload && payload.error && (payload.error.message || payload.error)) || (r.status + ' ' + t.slice(0, 160)))
      }
      var res = payload.result
      if (res && res.ok === false) throw new Error(errText(res.error))
      return res && res.value !== undefined ? res.value : (res !== undefined ? res : payload.data)
    })
  })
}

function mediaUrl(filePath) {
  if (!filePath) return ''
  // 官方 webServer exact 路由逐字匹配 /dsh-easy-newmedia/file，不能带 /api/ 前缀
  return '/' + MEDIA_PREFIX + '/file?path=' + encodeURIComponent(filePath)
}

function fmtTime(sec) {
  var n = Number(sec) || 0
  var m = Math.floor(n / 60)
  var s = Math.round(n % 60)
  return m + ':' + (s < 10 ? '0' : '') + s
}

function shortPath(p) {
  if (!p) return ''
  var parts = String(p).split('/')
  return parts.slice(-2).join('/')
}

function errText(e) { return String((e && e.message) || e || '未知错误') }

function useStatusPoll(ctx, params, intervalMs) {
  var state = useState(null)
  var data = state[0]
  var setData = state[1]
  var err = useState('')
  var setErr = err[1]
  var busy = useState(false)
  var setBusy = busy[1]
  var load = useEffect(function () {
    var alive = true
    var timer = null
    function once() {
      rpc('status', params || {}).then(function (out) {
        if (!alive) return
        setData(out)
        setErr(out && out.error ? errText(out.error) : '')
      }).catch(function (e) { if (alive) setErr(errText(e)) })
    }
    once()
    timer = setInterval(once, intervalMs || 4000)
    return function () { alive = false; if (timer) clearInterval(timer) }
  }, [JSON.stringify(params || {})])
  return { data: data, error: err[0], setError: setErr, busy: busy[0], setBusy: setBusy, reload: function () {
    setBusy(true)
    return rpc('status', params || {}).then(function (out) { setData(out); setErr('') })
      .catch(function (e) { setErr(errText(e)) }).finally(function () { setBusy(false) })
  } }
}
