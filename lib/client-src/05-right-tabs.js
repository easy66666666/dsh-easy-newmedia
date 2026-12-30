// 右侧只保留 1 个「新媒体工作台」pane tab，与左侧入口同名；
// 内部直接复用左侧 MainPanel 的 compact 模式（同一套阶段导航、块、项目下拉、登记到工作台）。
function applyRightTabs(ctx) {
  var tab = RIGHT_TAB
  var addr = RIGHT_ADDRESS
  ctx.effect(function () {
    return ctx.sidebarRightTabs.register({
      id: RIGHT_TAB_ID, kind: RIGHT_TAB_ID,
      patterns: [addr + '**'], priority: 'builtin',
      canOpen: function (address) { return typeof address === 'string' && address.indexOf(addr) === 0 },
      title: function () { return tab.label },
      guide: [{
        id: PLUGIN_ID + '-workbench', order: 60,
        title: function () { return tab.icon + ' ' + tab.label },
        description: function () { return '新媒体工作台 · 当前工作区项目' },
      }],
    })
  }, 'newmedia: right tab type')
  ctx.effect(function () {
    return ctx.slots.inject('sidebar.right.pane.tab', function () {
      return ctx.slots.register(
        { name: 'sidebar.right.pane.tab', key: RIGHT_TAB_ID },
        function RightWorkbench() { return h(MainPanel, { ctx: ctx, compact: true }) }
      )
    })
  }, 'newmedia: right tab body')
}
