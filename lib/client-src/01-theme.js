// 设计令牌 / 主题跟随 / 全局阶段元数据
var module = { exports: {} }
// 宿主按此声明授予 ctx 服务访问权，并作为 lazy-CJS 模块导出字段；
// 与 dsh-easy-genimage / dsh-easy-genvideo 等客户端插件保持一致。
var inject = ['slots', 'sidebarRightTabs', 'sidebarRight']
var React = require('react')
var h = React.createElement
var useEffect = React.useEffect
var useState = React.useState
var useRef = React.useRef
var useMemo = React.useMemo

var PLUGIN_ID = 'dsh-easy-newmedia'
var RPC_PREFIX = 'dsh-easy-newmedia'
var MEDIA_PREFIX = 'dsh-easy-newmedia'
var MAIN_KEY = 'dsh-easy-newmedia-main'
var RIGHT_TAB_ID = 'dsh-easy-newmedia-tab'
var RIGHT_ADDRESS = 'dsh-resource://dsh-easy-newmedia/panel'
// 右侧只保留 1 个「新媒体工作台」pane tab，与左侧入口同名；内部复用左侧阶段 UI。
var RIGHT_TAB = { id: 'workbench', label: '新媒体工作台', icon: '◈' }
// 素材与资产并轨：左侧 6 步，资产页按「资产大类（实体/声音）+ 素材来源（原始图/衍生图/上传材料/文本与图文单元）」排 6 个一级页签，
// 底层 L0/L1/L2 目录编号与工具名不变，不迁移业务数据。
var STAGES = [
  { key: 'L2', num: '01', label: '资产', title: '资产库', scope: 'project', sub: ['实体', '声音', '原始图', '衍生图', '上传材料', '文本与图文单元'] },
  { key: 'L1', num: '02', label: '故事', title: '故事剧本', scope: 'project', sub: ['故事拍', '覆盖自检'] },
  { key: 'L1.5', num: '03', label: '导演规划', title: '导演规划', scope: 'plan', sub: ['分场表', '时长核算'] },
  { key: 'L4', num: '04', label: '分镜', title: '分镜脚本', scope: 'plan', sub: ['镜头列表', '两份口播稿', '自检'] },
  { key: 'L5', num: '05', label: '画面', title: '画面生成', scope: 'shots', sub: ['试演', '首帧', '逐镜视频'] },
  { key: 'L6', num: '06', label: '成片', title: '合成导出', scope: 'output', sub: ['合成预览', '镜头概览'] },
]
var STAGE_BY_KEY = {}
for (var _si = 0; _si < STAGES.length; _si++) STAGE_BY_KEY[STAGES[_si].key] = STAGES[_si]
var TOOL_STAGE_MAP = {
  easy_source_parse: 'L2', easy_story_build: 'L1', easy_assets_extract: 'L2',
  easy_assets_fill_images: 'L2', easy_assets_review: 'L2', easy_voice_assign: 'L2', easy_director_plan: 'L1.5',
  easy_storyboard_build: 'L4', easy_visual_preview: 'L5', easy_visual_generate: 'L5',
  easy_compose: 'L6', easy_project_status: 'L2', easy_edit: 'L4', easy_version: 'L4',
}
var THEME_KEY = 'nm-lg-theme'
var THEME_STYLE_ID = 'nm-lg-panel-styles'

function detectHostTheme() {
  try {
    var ds = document.documentElement.dataset.dsThemeSource || document.documentElement.dataset.dsTheme || document.documentElement.dataset.theme
    if (ds === 'dark' || ds === 'light') return ds
    var cs = window.getComputedStyle(document.documentElement).colorScheme
    if (cs === 'dark' || cs === 'light') return cs
  } catch (e) { /* ignore */ }
  try { return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light' } catch (e) { return 'light' }
}

var PANEL_CSS = [
  '.nm-lg-root{--nm-glass:rgba(255,255,255,.62);--nm-glass-strong:rgba(255,255,255,.82);--nm-border:rgba(255,255,255,.65);--nm-ink:#182235;--nm-sub:#5a6b85;--nm-accent:#3b6ef6;--nm-ok:#0f9d6e;--nm-warn:#d97706;--nm-err:#dc2626;color:var(--nm-ink);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}',
  '.nm-lg-root[data-nm-theme="dark"]{--nm-glass:rgba(28,36,54,.62);--nm-glass-strong:rgba(34,44,66,.86);--nm-border:rgba(255,255,255,.14);--nm-ink:#eaf0fb;--nm-sub:#9fb0cc;--nm-accent:#7aa2ff;--nm-ok:#34d399;--nm-warn:#fbbf24;--nm-err:#fb7185}',
  '.nm-lg-root{display:flex;flex-direction:column;gap:12px;padding:14px;height:100%;min-height:0;box-sizing:border-box;overflow:hidden}',
  '.nm-card{background:var(--nm-glass);backdrop-filter:blur(22px) saturate(185%);-webkit-backdrop-filter:blur(22px) saturate(185%);border:1px solid var(--nm-border);border-radius:18px;box-shadow:0 10px 30px rgba(15,23,42,.09);padding:14px 16px}',
  '.nm-topbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
  '.nm-title{font-size:17px;font-weight:700;letter-spacing:.2px}',
  '.nm-sub{font-size:12px;color:var(--nm-sub)}',
  '.nm-spacer{flex:1}',
  '.nm-btn{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--nm-border);background:var(--nm-glass-strong);color:var(--nm-ink);border-radius:10px;padding:6px 12px;font-size:12px;cursor:pointer;transition:transform .15s,box-shadow .15s}',
  '.nm-btn:hover{transform:translateY(-1px);box-shadow:0 6px 14px rgba(15,23,42,.12)}',
  '.nm-btn:disabled{opacity:.45;cursor:not-allowed;transform:none}',
  '.nm-btn--primary{background:linear-gradient(135deg,var(--nm-accent),#6a8dff);color:#fff;border-color:transparent}',
  '.nm-btn--sm{padding:4px 9px;font-size:11px}',
  '.nm-input,.nm-select{border:1px solid var(--nm-border);background:var(--nm-glass-strong);color:var(--nm-ink);border-radius:9px;padding:5px 9px;font-size:12px;outline:none}',
  '.nm-badge{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:600;background:var(--nm-glass-strong);border:1px solid var(--nm-border)}',
  '.nm-badge--ok{color:var(--nm-ok)}.nm-badge--warn{color:var(--nm-warn)}.nm-badge--err{color:var(--nm-err)}.nm-badge--accent{color:var(--nm-accent)}',
  '.nm-grid{display:grid;gap:10px}',
  '.nm-grid--cards{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}',
  '.nm-split{display:grid;grid-template-columns:minmax(240px,320px) 1fr;gap:12px;align-items:start}',
  '.nm-body{display:grid;grid-template-columns:220px 1fr;gap:12px;align-items:stretch;flex:1;min-height:0;overflow:hidden}',
  '.nm-pipe{display:flex;flex-direction:column;gap:5px;min-height:0;overflow:auto}',
  '.nm-work{display:flex;flex-direction:column;min-height:0;overflow:auto}',
  '.nm-pipe-group{font-size:11px;color:var(--nm-sub);font-weight:700;margin:8px 0 2px;padding-left:6px}',
  '.nm-tree-group{font-size:11px;color:var(--nm-sub);font-weight:700;margin:8px 0 3px;padding-left:6px}',
  '.nm-pipe-item{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:11px;border:1px solid transparent;cursor:pointer;font-size:12px}',
  '.nm-pipe-item:hover{background:var(--nm-glass)}',
  '.nm-pipe-item--active{background:var(--nm-glass-strong);border-color:var(--nm-border);box-shadow:0 4px 12px rgba(15,23,42,.08);font-weight:600}',
  '.nm-tree-item{display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:10px;cursor:pointer;font-size:12px;font-weight:600}',
  '.nm-tree-item:hover{background:var(--nm-glass)}',
  '.nm-tree-item--open{background:var(--nm-glass-strong)}',
  '.nm-tree-caret{font-size:10px;color:var(--nm-sub);width:10px;flex:none}',
  '.nm-tree-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  '.nm-tree-children{padding:2px 0 4px 18px;display:flex;flex-direction:column;gap:2px}',
  '.nm-tree-run{display:flex;align-items:center;gap:6px;padding:4px 8px;border-radius:9px;cursor:pointer;font-size:11px;color:var(--nm-sub)}',
  '.nm-tree-run:hover{background:var(--nm-glass)}',
  '.nm-tree-run--active{color:var(--nm-ink);font-weight:600;background:var(--nm-glass)}',
  '.nm-version-item{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:10px;border:1px solid var(--nm-border);background:var(--nm-glass);font-size:12px}',
  '.nm-version-item--active{border-color:var(--nm-accent);background:var(--nm-glass-strong)}',
  '.nm-take-chip{display:inline-flex;align-items:center;gap:4px;border-radius:8px;padding:3px 8px;font-size:11px;border:1px solid var(--nm-border);background:var(--nm-glass);cursor:pointer}',
  '.nm-take-chip--on{border-color:var(--nm-accent);background:var(--nm-glass-strong);font-weight:600}',
  '.nm-ref-chip{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:3px 9px;font-size:11px;border:1px solid var(--nm-border);background:var(--nm-glass-strong);color:var(--nm-accent);cursor:pointer;font-weight:600}',
  '.nm-ref-chip:hover{border-color:var(--nm-accent)}',
  '.nm-check-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:6px;max-height:220px;overflow:auto}',
  '.nm-check-grid label{display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:9px;border:1px solid var(--nm-border);background:var(--nm-glass);font-size:12px;cursor:pointer}',
  '.nm-link-btn{border:0;background:none;padding:0;color:var(--nm-accent);cursor:pointer;font:inherit;font-weight:600}',
  '.nm-link-btn:hover{text-decoration:underline}',
  '.nm-edit-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}',
  '.nm-pipe-hint{font-size:11px;color:var(--nm-sub);padding:6px 8px}',
  '.nm-dot{width:8px;height:8px;border-radius:999px;background:var(--nm-sub);flex:none}',
  '.nm-dot--ok{background:var(--nm-ok)}.nm-dot--warn{background:var(--nm-warn)}.nm-dot--err{background:var(--nm-err)}.nm-dot--active{background:var(--nm-accent);box-shadow:0 0 0 3px rgba(59,110,246,.2)}',
  '.nm-stepbar{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;flex:none}',
  '.nm-stepdot{width:22px;height:22px;border-radius:999px;border:1px solid var(--nm-border);background:var(--nm-glass);display:inline-flex;align-items:center;justify-content:center;font-size:10px;cursor:pointer}',
  '.nm-stepdot--active{background:var(--nm-accent);color:#fff;border-color:transparent}',
  '.nm-stepdot--ok{border-color:var(--nm-ok);color:var(--nm-ok)}',
  '.nm-seg{display:inline-flex;gap:3px;padding:3px;border-radius:11px;background:var(--nm-glass);border:1px solid var(--nm-border)}',
  '.nm-seg button{border:0;background:transparent;color:var(--nm-sub);border-radius:8px;padding:5px 10px;font-size:11px;cursor:pointer}',
  '.nm-seg button.on{background:var(--nm-glass-strong);color:var(--nm-ink);font-weight:600;box-shadow:0 2px 6px rgba(15,23,42,.1)}',
  '.nm-kv{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}',
  '.nm-field{display:flex;flex-direction:column;gap:3px;background:var(--nm-glass);border:1px solid var(--nm-border);border-radius:10px;padding:7px 9px}',
  '.nm-field-k{font-size:10px;color:var(--nm-sub);font-weight:600}',
  '.nm-field-v{font-size:12px;word-break:break-word;white-space:pre-wrap}',
  '.nm-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
  '.nm-asset-body{display:flex;flex-direction:column;flex:1;min-height:0}',
  '.nm-asset-content{display:flex;flex-direction:column;flex:1;min-height:0;overflow:auto}',
  '.nm-unit-wrap{display:flex;flex-direction:column;flex:1;min-height:0}',
  '.nm-unit-list{display:flex;flex-direction:column;flex:1;min-height:0;overflow:auto}',
  '.nm-unit-item{padding:12px 14px;border-bottom:1px solid var(--nm-border)}',
  '.nm-unit-item:first-child{border-top:1px solid var(--nm-border)}',
  '.nm-unit-item:hover{background:var(--nm-glass)}',
  '.nm-list{display:flex;flex-direction:column;gap:6px;max-height:520px;overflow:auto}',
  '.nm-list-item{padding:8px 10px;border-radius:11px;border:1px solid var(--nm-border);background:var(--nm-glass);cursor:pointer;font-size:12px}',
  '.nm-list-item--active{border-color:var(--nm-accent);background:var(--nm-glass-strong)}',
  '.nm-thumb{width:74px;height:54px;object-fit:cover;border-radius:9px;border:1px solid var(--nm-border);background:var(--nm-glass);cursor:pointer;flex:none}',
  '.nm-picker-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;max-height:320px;overflow:auto;padding:2px}',
  '.nm-picker-item{display:flex;flex-direction:column;align-items:flex-start;gap:5px;padding:6px;border-radius:10px;border:1px solid var(--nm-border);background:var(--nm-glass);color:inherit;text-align:left;font-size:11px;cursor:pointer}',
  '.nm-picker-item--on{border-color:var(--nm-accent);background:var(--nm-glass-strong);box-shadow:0 0 0 2px rgba(59,110,246,.18)}',
  '.nm-picker-item .nm-thumb{width:100%;height:76px;object-fit:cover}',
  '.nm-picker-label{line-height:1.35;word-break:break-word;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
  '.nm-empty{padding:26px 16px;text-align:center;color:var(--nm-sub);font-size:12px;border:1px dashed var(--nm-border);border-radius:14px}',
  '.nm-pre{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.5;white-space:pre-wrap;word-break:break-word;background:var(--nm-glass);border:1px solid var(--nm-border);border-radius:10px;padding:10px;max-height:320px;overflow:auto}',
  '.nm-bar{height:6px;border-radius:999px;background:var(--nm-glass);overflow:hidden;border:1px solid var(--nm-border)}',
  '.nm-bar>i{display:block;height:100%;background:linear-gradient(90deg,var(--nm-accent),var(--nm-ok));transition:width .3s}',
  '.nm-modal-mask{position:fixed;inset:0;background:rgba(10,14,24,.55);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:9999}',
  '.nm-modal{max-width:880px;max-height:82vh;overflow:auto;width:90%}',
  '.nm-toast{position:fixed;right:20px;bottom:20px;z-index:9998;padding:10px 14px;border-radius:12px;font-size:12px;max-width:420px}',
  '.nm-lg-root[data-nm-compact="1"]{padding:8px;gap:8px}',
  '.nm-lg-root[data-nm-compact="1"] .nm-body{grid-template-columns:126px 1fr;gap:8px}',
  '.nm-lg-root[data-nm-compact="1"] .nm-pipe{flex-direction:column;flex-wrap:nowrap;overflow:auto;padding:6px;gap:3px}',
  '.nm-lg-root[data-nm-compact="1"] .nm-pipe-group{font-size:10px;margin:6px 0 2px;padding-left:5px}',
  '.nm-lg-root[data-nm-compact="1"] .nm-tree-group{font-size:10px;margin:6px 0 2px;padding-left:5px}',
  '.nm-lg-root[data-nm-compact="1"] .nm-pipe-item{white-space:nowrap;padding:5px 7px;font-size:11px}',
  '.nm-lg-root[data-nm-compact="1"] .nm-tree-item{padding:4px 6px;font-size:11px}',
  '.nm-lg-root[data-nm-compact="1"] .nm-tree-children{padding-left:10px}',
  '.nm-lg-root[data-nm-compact="1"] .nm-topbar{gap:6px}',
  '.nm-lg-root[data-nm-compact="1"] .nm-title{font-size:14px}',
  '.nm-lg-root[data-nm-compact="1"] .nm-work{padding:10px}',
  '@media(max-width:900px){.nm-body,.nm-split{grid-template-columns:1fr}}',
].join('\n')

function injectPanelTheme() {
  if (!document.getElementById(THEME_STYLE_ID)) {
    var st = document.createElement('style')
    st.id = THEME_STYLE_ID
    st.textContent = PANEL_CSS
    document.head.appendChild(st)
  }
  var theme = detectHostTheme()
  try { theme = localStorage.getItem(THEME_KEY) || theme } catch (e) { /* ignore */ }
  return theme
}
