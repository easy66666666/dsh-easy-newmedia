/* 【生成物，勿手改】由 scripts/build-client.cjs 拼装 lib/client-src/*.js 生成 */
window.__ModuleLoader__.load({
  id: 'dsh-easy-newmedia',
  factory: require => {

/* ===== 00-vendor.js ===== */
// 【生成物，勿手改】由 scripts/build-vendor.mjs 从 vendor/liquid-glass 生成
(function () {
  if (window.__NM_LG_READY__) return
  window.__NM_LG_READY__ = true
  if (!document.getElementById('nm-lg-styles')) {
    var style = document.createElement('style')
    style.id = 'nm-lg-styles'
    style.textContent = "/* ============================================================\n * liquid-glass-ui v1.1.2 — CSS\n * iOS 液态玻璃动效 UI 组件库（构建产物，由 build.mjs 生成）\n * ============================================================ */\n\n/**\n * liquid-glass-ui 设计令牌\n * 所有令牌以 --lg- 前缀命名，组件层只消费令牌，不写死数值。\n * 分类：玻璃材质 / 圆角 / 间距 / 字号 / 动效曲线 / 时长 / 触控目标。\n */\n\n:root {\n  /* ===== 玻璃材质令牌 ===== */\n  /* 背景模糊半径：标准玻璃与厚玻璃（弹窗、抽屉等浮层用） */\n  --lg-glass-blur: 22px;\n  --lg-glass-blur-thick: 44px;\n  /* 背景饱和度与亮度：液态玻璃的\"透色\"关键，饱和度让背后色彩渗入玻璃 */\n  --lg-glass-saturate: 185%;\n  --lg-glass-brightness: 1.06;\n  /* 玻璃表面白色薄染浓度（浅色主题偏亮，深色主题在 02-themes.css 中覆盖） */\n  --lg-glass-tint: 0.1;\n  /* 边缘高光线强度：模拟玻璃切边的受光 */\n  --lg-edge-light: 0.4;\n  /* 顶部内高光强度：模拟玻璃上缘的镜面反射 */\n  --lg-inner-highlight: 0.55;\n  /* 镜面光斑强度：跟随光源的高光团浓度 */\n  --lg-specular-strength: 0.4;\n  /* 外阴影颜色（RGB 分量，供 rgba() 拼接） */\n  --lg-shadow-color: 15, 23, 42;\n\n  /* ===== 圆角令牌 ===== */\n  --lg-radius-xs: 8px;\n  --lg-radius-sm: 12px;\n  --lg-radius-md: 18px;\n  --lg-radius-lg: 26px;\n  --lg-radius-full: 999px;\n\n  /* ===== 间距令牌 ===== */\n  --lg-space-1: 4px;\n  --lg-space-2: 8px;\n  --lg-space-3: 12px;\n  --lg-space-4: 16px;\n  --lg-space-5: 24px;\n  --lg-space-6: 32px;\n\n  /* ===== 字号令牌 ===== */\n  --lg-font-size-xs: 12px;\n  --lg-font-size-sm: 13px;\n  --lg-font-size-md: 15px;\n  --lg-font-size-lg: 18px;\n  --lg-font-size-xl: 22px;\n\n  /* ===== 动效曲线令牌 ===== */\n  /* 弹簧曲线：iOS 风格过冲回弹，用于按压、开关、指示器滑动 */\n  --lg-spring-fast: cubic-bezier(0.34, 1.56, 0.64, 1);\n  --lg-spring-base: cubic-bezier(0.22, 1.4, 0.36, 1);\n  --lg-spring-slow: cubic-bezier(0.16, 1.28, 0.3, 1);\n  /* 缓动曲线：入场、退场、形变过渡 */\n  --lg-ease-out: cubic-bezier(0.16, 1, 0.3, 1);\n  --lg-ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);\n  --lg-ease-standard: cubic-bezier(0.4, 0, 0.2, 1);\n\n  /* ===== 时长令牌 ===== */\n  --lg-duration-instant: 90ms;\n  --lg-duration-fast: 180ms;\n  --lg-duration-base: 340ms;\n  --lg-duration-slow: 580ms;\n\n  /* ===== 触控与光源 ===== */\n  /* 移动端最小触控目标（iOS 人机指南 44px） */\n  --lg-touch-target: 44px;\n  /* 光源默认坐标：镜面高光初始位置（百分比，由光源跟随模块动态更新） */\n  --lg-light-x: 30%;\n  --lg-light-y: -10%;\n}\n\n/**\n * 主题层：浅色 / 深色双主题与强调色预设\n * 通过根元素 data-theme=\"light|dark\" 切换，JS 主题模块负责持久化与跟随系统。\n * 组件层只消费 --lg-color-* 与材质令牌，切换主题无需改动组件样式。\n */\n\n:root,\n[data-theme=\"light\"] {\n  color-scheme: light;\n\n  /* 页面与表面 */\n  --lg-color-bg: #edf0f5;\n  --lg-color-surface: #ffffff;\n  --lg-color-text: #17181c;\n  --lg-color-text-secondary: rgba(28, 30, 38, 0.62);\n\n  /* 强调色与反色文字 */\n  --lg-color-accent: #0a84ff;\n  --lg-color-accent-soft: rgba(10, 132, 255, 0.16);\n  --lg-color-accent-contrast: #ffffff;\n\n  /* 语义色 */\n  --lg-color-danger: #e5484d;\n  --lg-color-success: #2fb358;\n  --lg-color-warning: #f5a524;\n\n  /* 凹槽控件填充与骨架屏：浅色用墨色薄染在白卡面上形成边界 */\n  --lg-field-fill: rgba(15, 23, 42, 0.055);\n  --lg-skeleton-base: rgba(51, 65, 85, 0.16);\n  --lg-skeleton-shine: rgba(51, 65, 85, 0.05);\n\n  /* 玻璃色调：浅色主题玻璃更亮、边缘更锐利 */\n  --lg-glass-tint: 0.12;\n  --lg-edge-light: 0.55;\n  --lg-inner-highlight: 0.6;\n  --lg-specular-strength: 0.42;\n  --lg-shadow-color: 30, 41, 59;\n  --lg-shadow-strength: 0.18;\n}\n\n[data-theme=\"dark\"] {\n  color-scheme: dark;\n\n  --lg-color-bg: #0c0e13;\n  --lg-color-surface: #161a22;\n  --lg-color-text: #f4f5f7;\n  --lg-color-text-secondary: rgba(228, 232, 240, 0.6);\n\n  --lg-color-accent: #409cff;\n  --lg-color-accent-soft: rgba(64, 156, 255, 0.2);\n  --lg-color-accent-contrast: #ffffff;\n\n  --lg-color-danger: #ff6369;\n  --lg-color-success: #3dd68c;\n  --lg-color-warning: #ffb224;\n\n  /* 深色凹槽与骨架屏：用白色微染在暗卡面上提亮 */\n  --lg-field-fill: rgba(255, 255, 255, 0.06);\n  --lg-skeleton-base: rgba(255, 255, 255, 0.09);\n  --lg-skeleton-shine: rgba(255, 255, 255, 0.18);\n\n  /* 深色玻璃：薄染更低、边缘收敛、阴影更深 */\n  --lg-glass-tint: 0.07;\n  --lg-edge-light: 0.24;\n  --lg-inner-highlight: 0.3;\n  --lg-specular-strength: 0.34;\n  --lg-shadow-color: 0, 0, 0;\n  --lg-shadow-strength: 0.45;\n}\n\n/* ===== 强调色预设（根元素 data-accent 切换） ===== */\n[data-accent=\"violet\"] {\n  --lg-color-accent: #7c5cff;\n  --lg-color-accent-soft: rgba(124, 92, 255, 0.18);\n}\n[data-accent=\"teal\"] {\n  --lg-color-accent: #0fb5a7;\n  --lg-color-accent-soft: rgba(15, 181, 167, 0.18);\n}\n[data-accent=\"rose\"] {\n  --lg-color-accent: #f0508c;\n  --lg-color-accent-soft: rgba(240, 80, 140, 0.18);\n}\n\n/* ===== 基础排版 ===== */\n.nm-lg-root, .nm-lg-root *, .nm-lg-root *::before, .nm-lg-root *::after {\n  box-sizing: border-box;\n}\n\n\n.nm-lg-root {\n  font-family: -apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"Segoe UI\",\n    \"PingFang SC\", \"HarmonyOS Sans SC\", \"Microsoft YaHei\", sans-serif;\n  font-size: var(--lg-font-size-md);\n  line-height: 1.5;\n  color: var(--lg-color-text);\n}\n\n.nm-lg-root h1, .nm-lg-root h2, .nm-lg-root h3, .nm-lg-root h4, .nm-lg-root p {\n  margin: 0;\n}\n\n/**\n * 液态玻璃核心材质\n * 三层结构模拟 iOS 液态玻璃：\n *  1. 基体：backdrop-filter 模糊 + 饱和 + 亮度，叠加白色薄染渐变（透光染色）\n *  2. ::before 镜面高光：随光源坐标（--lg-light-x / --lg-light-y）移动的径向光斑\n *  3. ::after 边缘折射：沿边框绘制的渐变光带，模拟玻璃切口的受光棱边\n * 变体：--thick 厚玻璃（浮层）、--thin 薄玻璃（小件）、--tinted 强调色玻璃、--flat 静态无光斑\n */\n\n.lg-glass {\n  position: relative;\n  isolation: isolate;\n  background: linear-gradient(\n    135deg,\n    rgba(255, 255, 255, calc(var(--lg-glass-tint) * 1.7)) 0%,\n    rgba(255, 255, 255, var(--lg-glass-tint)) 38%,\n    rgba(255, 255, 255, calc(var(--lg-glass-tint) * 0.35)) 100%\n  );\n  -webkit-backdrop-filter: blur(var(--lg-glass-blur)) saturate(var(--lg-glass-saturate)) brightness(var(--lg-glass-brightness));\n  backdrop-filter: blur(var(--lg-glass-blur)) saturate(var(--lg-glass-saturate)) brightness(var(--lg-glass-brightness));\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, var(--lg-inner-highlight)),\n    inset 0 -1px 2px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.22)),\n    0 10px 34px -10px rgba(var(--lg-shadow-color), var(--lg-shadow-strength)),\n    0 2px 8px -2px rgba(var(--lg-shadow-color), calc(var(--lg-shadow-strength) * 0.6));\n}\n\n/* 镜面高光：跟随光源坐标的径向光斑 */\n.lg-glass::before {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  z-index: 1;\n  border-radius: inherit;\n  background: radial-gradient(\n    480px circle at var(--lg-light-x, 30%) var(--lg-light-y, -10%),\n    rgba(255, 255, 255, var(--lg-specular-strength)) 0%,\n    rgba(255, 255, 255, calc(var(--lg-specular-strength) * 0.35)) 28%,\n    rgba(255, 255, 255, 0) 58%\n  );\n  pointer-events: none;\n}\n\n/* 边缘折射光带：借 mask 挖空只保留边框一圈 */\n.lg-glass::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  z-index: 2;\n  border-radius: inherit;\n  padding: 1.2px;\n  background: linear-gradient(\n    135deg,\n    rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.9)) 0%,\n    rgba(255, 255, 255, 0.05) 26%,\n    rgba(255, 255, 255, 0) 48%,\n    rgba(255, 255, 255, 0.08) 74%,\n    rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.3)) 100%\n  );\n  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);\n  -webkit-mask-composite: xor;\n  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);\n  mask-composite: exclude;\n  pointer-events: none;\n}\n\n/* ===== 材质变体 ===== */\n\n/* 厚玻璃：弹窗、底部抽屉等浮层，模糊更深、染色更足 */\n.lg-glass--thick {\n  -webkit-backdrop-filter: blur(var(--lg-glass-blur-thick)) saturate(var(--lg-glass-saturate)) brightness(var(--lg-glass-brightness));\n  backdrop-filter: blur(var(--lg-glass-blur-thick)) saturate(var(--lg-glass-saturate)) brightness(var(--lg-glass-brightness));\n  background: linear-gradient(\n    135deg,\n    rgba(255, 255, 255, calc(var(--lg-glass-tint) * 2.1)) 0%,\n    rgba(255, 255, 255, calc(var(--lg-glass-tint) * 1.25)) 45%,\n    rgba(255, 255, 255, calc(var(--lg-glass-tint) * 0.5)) 100%\n  );\n}\n\n/* 薄玻璃：徽章、小标签等轻量件 */\n.lg-glass--thin {\n  -webkit-backdrop-filter: blur(10px) saturate(160%) brightness(1.04);\n  backdrop-filter: blur(10px) saturate(160%) brightness(1.04);\n  background: linear-gradient(\n    135deg,\n    rgba(255, 255, 255, calc(var(--lg-glass-tint) * 1.2)) 0%,\n    rgba(255, 255, 255, calc(var(--lg-glass-tint) * 0.5)) 100%\n  );\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.7)),\n    0 4px 14px -6px rgba(var(--lg-shadow-color), var(--lg-shadow-strength));\n}\n\n/* 强调色玻璃：半透明主题色染色，用于选中态与主操作 */\n.lg-glass--tinted {\n  background: linear-gradient(\n    135deg,\n    color-mix(in srgb, var(--lg-color-accent) 30%, transparent) 0%,\n    color-mix(in srgb, var(--lg-color-accent) 14%, transparent) 100%\n  );\n}\n\n/* 静态玻璃：不跟随光源（装饰性背景件） */\n.lg-glass--flat::before {\n  display: none;\n}\n\n/* 交互玻璃：悬停上浮并增强光斑 */\n.lg-glass--interactive {\n  transition:\n    transform var(--lg-duration-fast) var(--lg-spring-fast),\n    box-shadow var(--lg-duration-base) var(--lg-ease-out),\n    --lg-specular-strength var(--lg-duration-base) var(--lg-ease-out);\n}\n.lg-glass--interactive:hover {\n  transform: translateY(-2px);\n  --lg-specular-strength: 0.55;\n}\n\n/* ===== 演示环境背景：极光渐变，为玻璃提供 rich 透色 ===== */\n.lg-wallpaper {\n  position: fixed;\n  inset: 0;\n  z-index: -2;\n  pointer-events: none;\n  background:\n    radial-gradient(42% 38% at 18% 22%, rgba(94, 129, 255, 0.5), transparent 70%),\n    radial-gradient(36% 42% at 82% 16%, rgba(255, 121, 198, 0.42), transparent 70%),\n    radial-gradient(48% 44% at 72% 84%, rgba(64, 224, 208, 0.36), transparent 72%),\n    radial-gradient(40% 40% at 20% 86%, rgba(255, 179, 71, 0.34), transparent 70%),\n    var(--lg-color-bg);\n  transition: background var(--lg-duration-slow) var(--lg-ease-standard);\n}\n[data-theme=\"dark\"] .lg-wallpaper {\n  background:\n    radial-gradient(42% 38% at 18% 22%, rgba(64, 92, 200, 0.4), transparent 70%),\n    radial-gradient(36% 42% at 82% 16%, rgba(190, 84, 150, 0.3), transparent 70%),\n    radial-gradient(48% 44% at 72% 84%, rgba(38, 160, 150, 0.28), transparent 72%),\n    radial-gradient(40% 40% at 20% 86%, rgba(190, 128, 50, 0.26), transparent 70%),\n    var(--lg-color-bg);\n}\n\n/**\n * 动效层：关键帧、入场退场工具类、液态形变与高光扫过\n * 所有动画消费 01-tokens.css 的曲线与时长令牌；\n * 减动效降级在 05-a11y.css 中统一处理。\n */\n\n/* ===== 液态形变：边框半径有机 morph，用于装饰团与头像光环 ===== */\n@keyframes lg-liquid-morph {\n  0%   { border-radius: 58% 42% 55% 45% / 52% 48% 52% 48%; }\n  25%  { border-radius: 45% 55% 48% 52% / 58% 42% 60% 40%; }\n  50%  { border-radius: 52% 48% 60% 40% / 45% 55% 45% 55%; }\n  75%  { border-radius: 48% 52% 42% 58% / 55% 45% 52% 48%; }\n  100% { border-radius: 58% 42% 55% 45% / 52% 48% 52% 48%; }\n}\n.lg-blob {\n  animation: lg-liquid-morph 9s var(--lg-ease-in-out) infinite;\n}\n\n/* ===== 高光扫过：入场或悬停时一道镜面光带掠过玻璃表面 ===== */\n@keyframes lg-specular-sweep {\n  0%   { transform: translateX(-130%) skewX(-18deg); opacity: 0; }\n  16%  { opacity: 0.9; }\n  100% { transform: translateX(240%) skewX(-18deg); opacity: 0; }\n}\n.lg-sweep {\n  position: relative;\n  overflow: hidden;\n}\n.lg-sweep::after {\n  content: \"\";\n  position: absolute;\n  inset: -24%;\n  z-index: 3;\n  background: linear-gradient(\n    105deg,\n    transparent 42%,\n    rgba(255, 255, 255, 0.55) 50%,\n    transparent 58%\n  );\n  transform: translateX(-130%) skewX(-18deg);\n  pointer-events: none;\n}\n.lg-sweep.lg-sweep--run::after {\n  animation: lg-specular-sweep var(--lg-duration-slow) var(--lg-ease-out);\n}\n\n/* ===== 玻璃入场：上浮 + 缩放缓动 + 去模糊，模拟液态凝聚成形 ===== */\n@keyframes lg-entrance {\n  from {\n    opacity: 0;\n    transform: translateY(16px) scale(0.94);\n    filter: blur(8px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0) scale(1);\n    filter: blur(0);\n  }\n}\n.lg-enter {\n  animation: lg-entrance var(--lg-duration-slow) var(--lg-spring-slow) both;\n}\n\n/* 交错入场：子元素依次凝聚，最多 8 项 */\n.lg-enter-stagger > * {\n  animation: lg-entrance var(--lg-duration-slow) var(--lg-spring-slow) both;\n}\n.lg-enter-stagger > *:nth-child(1) { animation-delay: 0ms; }\n.lg-enter-stagger > *:nth-child(2) { animation-delay: 60ms; }\n.lg-enter-stagger > *:nth-child(3) { animation-delay: 120ms; }\n.lg-enter-stagger > *:nth-child(4) { animation-delay: 180ms; }\n.lg-enter-stagger > *:nth-child(5) { animation-delay: 240ms; }\n.lg-enter-stagger > *:nth-child(6) { animation-delay: 300ms; }\n.lg-enter-stagger > *:nth-child(7) { animation-delay: 360ms; }\n.lg-enter-stagger > *:nth-child(8) { animation-delay: 420ms; }\n\n/* ===== 悬浮漂移：装饰性玻璃件的缓慢浮动 ===== */\n@keyframes lg-float {\n  0%, 100% { transform: translateY(0); }\n  50%      { transform: translateY(-9px); }\n}\n.lg-float {\n  animation: lg-float 6s var(--lg-ease-in-out) infinite;\n}\n\n/* ===== 微光 shimmer：进度条与骨架的高光流动 ===== */\n@keyframes lg-shimmer {\n  from { background-position: -200% 0; }\n  to   { background-position: 200% 0; }\n}\n\n/**\n * 可访问性层：键盘焦点环、减动效降级、读屏工具类、触控目标\n * 减动效双通道：系统偏好 prefers-reduced-motion 与 JS 标记 [data-lg-reduced=\"true\"]，\n * 任一生效即关闭全部过渡与动画（含装饰动画），JS 弹簧引擎同样读取该状态。\n */\n\n/* ===== 键盘焦点环：玻璃面上的高对比焦点指示 ===== */\n.nm-lg-root :where(a, button, input, select, textarea, summary, [tabindex]):focus-visible {\n  outline: 2.5px solid var(--lg-color-accent);\n  outline-offset: 2px;\n}\n\n/* 仅读屏可见 */\n.lg-sr-only {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  padding: 0;\n  margin: -1px;\n  overflow: hidden;\n  clip-path: inset(50%);\n  white-space: nowrap;\n  border: 0;\n}\n\n/* ===== 减动效：系统偏好通道 ===== */\n@media (prefers-reduced-motion: reduce) {\n  .nm-lg-root *, .nm-lg-root *::before, .nm-lg-root *::after {\n    animation-duration: 0.01ms !important;\n    animation-iteration-count: 1 !important;\n    transition-duration: 0.01ms !important;\n    scroll-behavior: auto !important;\n  }\n}\n\n/* ===== 减动效：JS 标记通道（与系统偏好等效，供应用内开关） ===== */\n[data-lg-reduced=\"true\"] *,\n[data-lg-reduced=\"true\"] *::before,\n[data-lg-reduced=\"true\"] *::after {\n  animation-duration: 0.01ms !important;\n  animation-iteration-count: 1 !important;\n  transition-duration: 0.01ms !important;\n  scroll-behavior: auto !important;\n}\n\n/* ===== 触控目标：粗指针设备（手机、平板）最小 44px ===== */\n@media (pointer: coarse) {\n  .lg-button,\n  .lg-tabs__item,\n  .lg-segmented__option,\n  .lg-tabbar__item,\n  .lg-switch,\n  .lg-navbar__link,\n  .lg-input {\n    min-height: var(--lg-touch-target);\n  }\n  .lg-button--sm {\n    min-height: 38px;\n  }\n  /* 固定尺寸图标按钮（圆形关闭钮、方形菜单钮）：\n     不用 min-height 撑高以免视觉变形，改由 ::after 伪元素向外扩出 44px 热区 */\n  .lg-navbar__toggle,\n  .lg-modal__close {\n    min-height: 0;\n    position: relative;\n  }\n  .lg-navbar__toggle::after,\n  .lg-modal__close::after {\n    content: '';\n    position: absolute;\n    top: 50%;\n    left: 50%;\n    width: var(--lg-touch-target);\n    height: var(--lg-touch-target);\n    transform: translate(-50%, -50%);\n  }\n}\n\n/**\n * 按钮组件\n * 变体：solid 实色 / tinted 染色玻璃 / ghost 纯玻璃 / danger 危险\n * 尺寸：sm / md（默认）/ lg\n * 状态：悬停增亮并扫过光带、按压压缩回弹（弹簧）、加载旋转环、禁用置灰\n * 用法：<button class=\"lg-button lg-button--solid\"><span class=\"lg-button__label\">文字</span><span class=\"lg-button__spinner\"></span></button>\n */\n\n.lg-button {\n  position: relative;\n  isolation: isolate;\n  overflow: hidden;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: var(--lg-space-2);\n  padding: 10px 20px;\n  min-height: 40px;\n  border: 1px solid transparent;\n  border-radius: var(--lg-radius-full);\n  font: inherit;\n  font-size: var(--lg-font-size-md);\n  font-weight: 600;\n  line-height: 1;\n  color: var(--lg-color-text);\n  background: transparent;\n  cursor: pointer;\n  user-select: none;\n  -webkit-tap-highlight-color: transparent;\n  text-decoration: none;\n  white-space: nowrap;\n  transition:\n    transform var(--lg-duration-fast) var(--lg-spring-fast),\n    box-shadow var(--lg-duration-base) var(--lg-ease-out),\n    background-color var(--lg-duration-fast) var(--lg-ease-standard),\n    border-color var(--lg-duration-fast) var(--lg-ease-standard),\n    filter var(--lg-duration-fast) var(--lg-ease-standard);\n}\n\n/* ===== 变体 ===== */\n\n/* 实色：强调色填充，顶部玻璃高光模拟液面反光 */\n.lg-button--solid {\n  color: var(--lg-color-accent-contrast);\n  background:\n    linear-gradient(160deg, rgba(255, 255, 255, 0.34) 0%, rgba(255, 255, 255, 0.05) 46%, rgba(255, 255, 255, 0.16) 100%),\n    var(--lg-color-accent);\n  border-color: rgba(255, 255, 255, 0.35);\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, 0.5),\n    0 6px 18px -6px color-mix(in srgb, var(--lg-color-accent) 65%, transparent);\n}\n\n/* 染色玻璃：半透明强调色玻璃底，透色明显 */\n.lg-button--tinted {\n  color: var(--lg-color-accent);\n  background: color-mix(in srgb, var(--lg-color-accent) 15%, transparent);\n  -webkit-backdrop-filter: blur(14px) saturate(170%);\n  backdrop-filter: blur(14px) saturate(170%);\n  border-color: color-mix(in srgb, var(--lg-color-accent) 32%, transparent);\n  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.4);\n}\n\n/* 纯玻璃：无色玻璃底，适合次要操作 */\n.lg-button--ghost {\n  color: var(--lg-color-text);\n  background: color-mix(in srgb, var(--lg-color-surface) 38%, transparent);\n  -webkit-backdrop-filter: blur(16px) saturate(170%);\n  backdrop-filter: blur(16px) saturate(170%);\n  border-color: rgba(255, 255, 255, var(--lg-edge-light));\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.8)),\n    0 4px 14px -8px rgba(var(--lg-shadow-color), var(--lg-shadow-strength));\n}\n\n/* 危险操作 */\n.lg-button--danger {\n  color: #fff;\n  background:\n    linear-gradient(160deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.04) 50%, rgba(255, 255, 255, 0.14) 100%),\n    var(--lg-color-danger);\n  border-color: rgba(255, 255, 255, 0.3);\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, 0.45),\n    0 6px 18px -6px color-mix(in srgb, var(--lg-color-danger) 60%, transparent);\n}\n\n/* ===== 尺寸 ===== */\n.lg-button--sm {\n  padding: 6px 14px;\n  min-height: 32px;\n  font-size: var(--lg-font-size-sm);\n}\n.lg-button--lg {\n  padding: 13px 26px;\n  min-height: 48px;\n  font-size: var(--lg-font-size-lg);\n}\n\n/* ===== 交互状态 ===== */\n.lg-button:hover {\n  filter: brightness(1.06);\n}\n.lg-button--solid:hover,\n.lg-button--danger:hover {\n  transform: translateY(-1px);\n}\n.lg-button:active {\n  transform: scale(0.96);\n}\n\n/* 悬停光带扫过 */\n.lg-button::after {\n  content: \"\";\n  position: absolute;\n  inset: -30%;\n  z-index: 3;\n  background: linear-gradient(\n    105deg,\n    transparent 44%,\n    rgba(255, 255, 255, 0.45) 50%,\n    transparent 56%\n  );\n  transform: translateX(-130%) skewX(-18deg);\n  opacity: 0;\n  pointer-events: none;\n}\n.lg-button:hover::after {\n  animation: lg-specular-sweep var(--lg-duration-slow) var(--lg-ease-out);\n}\n\n/* 禁用 */\n.lg-button:disabled,\n.lg-button[aria-disabled=\"true\"] {\n  opacity: 0.45;\n  cursor: not-allowed;\n  filter: grayscale(0.35);\n}\n.lg-button:disabled:active {\n  transform: none;\n}\n\n/* ===== 加载态：文字隐去，中心旋转环 ===== */\n.lg-button--loading {\n  pointer-events: none;\n}\n.lg-button--loading .lg-button__label {\n  opacity: 0;\n}\n.lg-button__spinner {\n  display: none;\n  position: absolute;\n  inset: 0;\n  margin: auto;\n  width: 18px;\n  height: 18px;\n  border-radius: 50%;\n  border: 2px solid color-mix(in srgb, currentColor 30%, transparent);\n  border-top-color: currentColor;\n  animation: lg-spin 0.75s linear infinite;\n}\n.lg-button--loading .lg-button__spinner {\n  display: block;\n}\n\n@keyframes lg-spin {\n  to { transform: rotate(360deg); }\n}\n\n/**\n * 卡片组件\n * 玻璃基体由叠加 .lg-glass 提供，卡片类负责布局、层级与专属修饰。\n * 交互卡片叠加 .lg-glass--interactive 获得悬停上浮；\n * 3D 倾斜由 JS tilt 模块写入 transform。\n */\n\n.lg-card {\n  border-radius: var(--lg-radius-lg);\n  padding: var(--lg-space-5);\n  color: var(--lg-color-text);\n}\n\n/* 主打卡片：更大内边距与标题层级 */\n.lg-card--hero {\n  padding: var(--lg-space-6);\n}\n\n.lg-card__title {\n  font-size: var(--lg-font-size-lg);\n  font-weight: 700;\n  letter-spacing: 0.2px;\n}\n\n.lg-card__subtitle {\n  margin-top: var(--lg-space-1);\n  font-size: var(--lg-font-size-sm);\n  color: var(--lg-color-text-secondary);\n}\n\n.lg-card__body {\n  margin-top: var(--lg-space-3);\n}\n\n.lg-card__footer {\n  display: flex;\n  align-items: center;\n  gap: var(--lg-space-2);\n  margin-top: var(--lg-space-4);\n}\n\n/* 统计卡片：数字突出 */\n.lg-card__stat {\n  font-size: var(--lg-font-size-xl);\n  font-weight: 800;\n  font-variant-numeric: tabular-nums;\n  letter-spacing: -0.5px;\n}\n\n.lg-card__stat-label {\n  font-size: var(--lg-font-size-xs);\n  color: var(--lg-color-text-secondary);\n  text-transform: uppercase;\n  letter-spacing: 0.8px;\n}\n\n/* 3D 倾斜：transform 由 JS 写入，此处声明合成层提示 */\n.lg-card--tilt {\n  transform-style: preserve-3d;\n  will-change: transform;\n}\n\n/* 列表项式卡片 */\n.lg-card--list-item {\n  display: flex;\n  align-items: center;\n  gap: var(--lg-space-3);\n  padding: var(--lg-space-3) var(--lg-space-4);\n  border-radius: var(--lg-radius-md);\n}\n\n/**\n * 导航栏组件（含移动端底部标签栏）\n * 常态为轻量玻璃，滚动后 JS 添加 .lg-navbar--scrolled 加浓模糊，\n * 模拟 iOS 导航栏随内容滚动的材质渐变。\n * 窄视口（≤768px）下链接收起为菜单按钮，点击展开玻璃下拉。\n */\n\n.lg-navbar {\n  position: sticky;\n  top: 0;\n  z-index: 50;\n  display: flex;\n  align-items: center;\n  gap: var(--lg-space-3);\n  padding: 10px var(--lg-space-5);\n  background: color-mix(in srgb, var(--lg-color-surface) 30%, transparent);\n  -webkit-backdrop-filter: blur(14px) saturate(160%);\n  backdrop-filter: blur(14px) saturate(160%);\n  border-bottom: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  transition:\n    background var(--lg-duration-base) var(--lg-ease-out),\n    box-shadow var(--lg-duration-base) var(--lg-ease-out);\n}\n\n/* 滚动加浓态 */\n.lg-navbar--scrolled {\n  background: color-mix(in srgb, var(--lg-color-surface) 58%, transparent);\n  -webkit-backdrop-filter: blur(28px) saturate(190%);\n  backdrop-filter: blur(28px) saturate(190%);\n  box-shadow: 0 10px 34px -14px rgba(var(--lg-shadow-color), var(--lg-shadow-strength));\n}\n\n.lg-navbar__brand {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  font-size: var(--lg-font-size-lg);\n  font-weight: 800;\n  letter-spacing: 0.3px;\n  color: var(--lg-color-text);\n  text-decoration: none;\n}\n\n.lg-navbar__logo {\n  width: 28px;\n  height: 28px;\n  border-radius: 9px;\n  background: linear-gradient(\n    135deg,\n    var(--lg-color-accent),\n    color-mix(in srgb, var(--lg-color-accent) 35%, #ff7ac6)\n  );\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, 0.6),\n    0 4px 12px -4px color-mix(in srgb, var(--lg-color-accent) 70%, transparent);\n}\n\n.lg-navbar__links {\n  display: flex;\n  gap: var(--lg-space-1);\n  margin-left: auto;\n}\n\n.lg-navbar__link {\n  padding: 8px 14px;\n  border-radius: var(--lg-radius-full);\n  font-size: var(--lg-font-size-sm);\n  font-weight: 600;\n  color: var(--lg-color-text-secondary);\n  text-decoration: none;\n  transition:\n    color var(--lg-duration-fast) var(--lg-ease-standard),\n    background-color var(--lg-duration-fast) var(--lg-ease-standard);\n}\n.lg-navbar__link:hover {\n  color: var(--lg-color-text);\n  background: color-mix(in srgb, var(--lg-color-surface) 42%, transparent);\n}\n.lg-navbar__link--active {\n  color: var(--lg-color-accent);\n  background: var(--lg-color-accent-soft);\n}\n\n.lg-navbar__actions {\n  display: flex;\n  align-items: center;\n  gap: var(--lg-space-2);\n  margin-left: var(--lg-space-3);\n}\n\n/* 窄视口菜单按钮：默认隐藏 */\n.lg-navbar__toggle {\n  display: none;\n  align-items: center;\n  justify-content: center;\n  width: 40px;\n  height: 40px;\n  margin-left: auto;\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  border-radius: var(--lg-radius-sm);\n  background: color-mix(in srgb, var(--lg-color-surface) 40%, transparent);\n  color: var(--lg-color-text);\n  font-size: 18px;\n  cursor: pointer;\n  -webkit-backdrop-filter: blur(12px);\n  backdrop-filter: blur(12px);\n}\n\n@media (max-width: 768px) {\n  .lg-navbar__links {\n    display: none;\n  }\n  .lg-navbar__toggle {\n    display: inline-flex;\n  }\n  /* 展开态：玻璃下拉面板 */\n  .lg-navbar--menu-open .lg-navbar__links {\n    display: flex;\n    position: absolute;\n    top: calc(100% + var(--lg-space-2));\n    left: var(--lg-space-3);\n    right: var(--lg-space-3);\n    flex-direction: column;\n    padding: var(--lg-space-2);\n    border-radius: var(--lg-radius-md);\n    background: color-mix(in srgb, var(--lg-color-surface) 62%, transparent);\n    -webkit-backdrop-filter: blur(30px) saturate(190%);\n    backdrop-filter: blur(30px) saturate(190%);\n    border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n    box-shadow:\n      inset 0 1px 1px rgba(255, 255, 255, var(--lg-inner-highlight)),\n      0 18px 44px -16px rgba(var(--lg-shadow-color), var(--lg-shadow-strength));\n    animation: lg-entrance var(--lg-duration-base) var(--lg-spring-base) both;\n  }\n  .lg-navbar--menu-open .lg-navbar__link {\n    padding: var(--lg-space-3);\n  }\n}\n\n/* ===== 移动端底部标签栏：厚玻璃悬浮岛 ===== */\n.lg-tabbar {\n  position: fixed;\n  left: var(--lg-space-3);\n  right: var(--lg-space-3);\n  bottom: var(--lg-space-3);\n  bottom: calc(var(--lg-space-3) + env(safe-area-inset-bottom, 0px));\n  z-index: 60;\n  display: flex;\n  padding: 6px;\n  border-radius: var(--lg-radius-lg);\n  background: color-mix(in srgb, var(--lg-color-surface) 46%, transparent);\n  -webkit-backdrop-filter: blur(30px) saturate(190%);\n  backdrop-filter: blur(30px) saturate(190%);\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, var(--lg-inner-highlight)),\n    0 16px 40px -14px rgba(var(--lg-shadow-color), var(--lg-shadow-strength));\n}\n\n.lg-tabbar__item {\n  position: relative;\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 3px;\n  padding: 8px 4px;\n  border: 0;\n  border-radius: var(--lg-radius-md);\n  background: transparent;\n  color: var(--lg-color-text-secondary);\n  font: inherit;\n  font-size: 10px;\n  font-weight: 600;\n  cursor: pointer;\n  -webkit-tap-highlight-color: transparent;\n  transition:\n    color var(--lg-duration-fast) var(--lg-ease-standard),\n    transform var(--lg-duration-fast) var(--lg-spring-fast);\n}\n.lg-tabbar__item:active {\n  transform: scale(0.92);\n}\n.lg-tabbar__icon {\n  font-size: 20px;\n  line-height: 1;\n  transition: transform var(--lg-duration-base) var(--lg-spring-base);\n}\n.lg-tabbar__item--active {\n  color: var(--lg-color-accent);\n}\n.lg-tabbar__item--active .lg-tabbar__icon {\n  transform: translateY(-1px) scale(1.12);\n}\n/* 激活项底部液滴指示 */\n.lg-tabbar__item--active::after {\n  content: \"\";\n  position: absolute;\n  bottom: 2px;\n  left: 50%;\n  width: 16px;\n  height: 3px;\n  border-radius: var(--lg-radius-full);\n  background: var(--lg-color-accent);\n  transform: translateX(-50%);\n  animation: lg-tabbar-drop var(--lg-duration-base) var(--lg-spring-base) both;\n}\n\n@keyframes lg-tabbar-drop {\n  from { width: 4px; opacity: 0; }\n  to   { width: 16px; opacity: 1; }\n}\n\n/**\n * 弹窗组件\n * 结构：.lg-modal（根，data-open 控制显隐）> .lg-modal__backdrop（遮罩）+ .lg-modal__panel（玻璃面板）\n * 动效：遮罩淡入 + 面板液态凝聚入场（缩放 + 去模糊 + 弹簧），由 JS 弹簧引擎驱动\n */\n\n.lg-modal {\n  position: fixed;\n  inset: 0;\n  z-index: 100;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: var(--lg-space-4);\n  visibility: hidden;\n  pointer-events: none;\n}\n.lg-modal[data-open=\"true\"] {\n  visibility: visible;\n  pointer-events: auto;\n}\n\n.lg-modal__backdrop {\n  position: absolute;\n  inset: 0;\n  background: rgba(10, 12, 18, 0.32);\n  -webkit-backdrop-filter: blur(6px);\n  backdrop-filter: blur(6px);\n  opacity: 0;\n  transition: opacity var(--lg-duration-base) var(--lg-ease-out);\n}\n.lg-modal[data-open=\"true\"] .lg-modal__backdrop {\n  opacity: 1;\n}\n\n.lg-modal__panel {\n  position: relative;\n  z-index: 1;\n  width: min(480px, 100%);\n  max-height: min(78vh, 640px);\n  overflow-y: auto;\n  padding: var(--lg-space-5);\n  border-radius: var(--lg-radius-lg);\n  opacity: 0;\n  transform: scale(0.86) translateY(24px);\n  transition:\n    opacity var(--lg-duration-base) var(--lg-ease-out),\n    transform var(--lg-duration-base) var(--lg-spring-base);\n}\n.lg-modal[data-open=\"true\"] .lg-modal__panel {\n  opacity: 1;\n  transform: scale(1) translateY(0);\n}\n\n.lg-modal__header {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: var(--lg-space-3);\n}\n\n.lg-modal__title {\n  font-size: var(--lg-font-size-lg);\n  font-weight: 700;\n}\n\n.lg-modal__close {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 32px;\n  height: 32px;\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  border-radius: var(--lg-radius-full);\n  background: color-mix(in srgb, var(--lg-color-surface) 40%, transparent);\n  color: var(--lg-color-text-secondary);\n  font-size: 15px;\n  cursor: pointer;\n  transition:\n    color var(--lg-duration-fast) var(--lg-ease-standard),\n    transform var(--lg-duration-fast) var(--lg-spring-fast);\n}\n.lg-modal__close:hover {\n  color: var(--lg-color-text);\n}\n.lg-modal__close:active {\n  transform: scale(0.9);\n}\n\n.lg-modal__body {\n  margin-top: var(--lg-space-3);\n  color: var(--lg-color-text-secondary);\n  font-size: var(--lg-font-size-md);\n}\n\n.lg-modal__footer {\n  display: flex;\n  justify-content: flex-end;\n  gap: var(--lg-space-2);\n  margin-top: var(--lg-space-5);\n}\n\n/* 移动端弹窗贴底变为抽屉形态 */\n@media (max-width: 600px) {\n  .lg-modal {\n    align-items: flex-end;\n    padding: 0;\n  }\n  .lg-modal__panel {\n    width: 100%;\n    max-height: 86vh;\n    border-radius: var(--lg-radius-lg) var(--lg-radius-lg) 0 0;\n    padding-bottom: calc(var(--lg-space-5) + env(safe-area-inset-bottom, 0px));\n    transform: scale(1) translateY(100%);\n  }\n  .lg-modal[data-open=\"true\"] .lg-modal__panel {\n    transform: scale(1) translateY(0);\n  }\n}\n\n/**\n * 底部抽屉组件（移动端核心交互）\n * 结构：.lg-sheet（根，data-open 控制）> .lg-sheet__backdrop + .lg-sheet__panel\n * 动效：面板自底部滑入带弹簧过冲，顶部带玻璃拖拽指示条\n */\n\n.lg-sheet {\n  position: fixed;\n  inset: 0;\n  z-index: 100;\n  display: flex;\n  align-items: flex-end;\n  visibility: hidden;\n  pointer-events: none;\n}\n.lg-sheet[data-open=\"true\"] {\n  visibility: visible;\n  pointer-events: auto;\n}\n\n.lg-sheet__backdrop {\n  position: absolute;\n  inset: 0;\n  background: rgba(10, 12, 18, 0.32);\n  -webkit-backdrop-filter: blur(5px);\n  backdrop-filter: blur(5px);\n  opacity: 0;\n  transition: opacity var(--lg-duration-base) var(--lg-ease-out);\n}\n.lg-sheet[data-open=\"true\"] .lg-sheet__backdrop {\n  opacity: 1;\n}\n\n.lg-sheet__panel {\n  position: relative;\n  z-index: 1;\n  width: 100%;\n  max-height: 82vh;\n  overflow-y: auto;\n  padding: var(--lg-space-2) var(--lg-space-4)\n    calc(var(--lg-space-5) + env(safe-area-inset-bottom, 0px));\n  border-radius: var(--lg-radius-lg) var(--lg-radius-lg) 0 0;\n  transform: translateY(100%);\n  transition: transform var(--lg-duration-slow) var(--lg-spring-slow);\n}\n.lg-sheet[data-open=\"true\"] .lg-sheet__panel {\n  transform: translateY(0);\n}\n\n/* 拖拽指示条 */\n.lg-sheet__grabber {\n  width: 38px;\n  height: 5px;\n  margin: var(--lg-space-2) auto var(--lg-space-3);\n  border-radius: var(--lg-radius-full);\n  background: color-mix(in srgb, var(--lg-color-text) 22%, transparent);\n}\n\n.lg-sheet__title {\n  font-size: var(--lg-font-size-lg);\n  font-weight: 700;\n  padding-bottom: var(--lg-space-2);\n}\n\n.lg-sheet__body {\n  color: var(--lg-color-text-secondary);\n}\n\n/* 抽屉内操作行 */\n.lg-sheet__action {\n  display: flex;\n  align-items: center;\n  gap: var(--lg-space-3);\n  width: 100%;\n  padding: var(--lg-space-3) var(--lg-space-2);\n  border: 0;\n  border-bottom: 1px solid color-mix(in srgb, var(--lg-color-text) 8%, transparent);\n  background: transparent;\n  color: var(--lg-color-text);\n  font: inherit;\n  font-size: var(--lg-font-size-md);\n  text-align: left;\n  cursor: pointer;\n  transition: background-color var(--lg-duration-fast) var(--lg-ease-standard);\n}\n.lg-sheet__action:hover {\n  background: color-mix(in srgb, var(--lg-color-surface) 30%, transparent);\n}\n.lg-sheet__action--danger {\n  color: var(--lg-color-danger);\n}\n\n/**\n * 标签页组件\n * 结构：.lg-tabs > .lg-tabs__list[role=tablist] > .lg-tabs__item[role=tab]\n *       + .lg-tabs__indicator（液态玻璃滑块指示器）\n * 动效：激活指示器以 FLIP 方式弹簧滑动至目标位置（JS tabs 模块驱动）\n */\n\n.lg-tabs {\n  display: flex;\n  flex-direction: column;\n  gap: var(--lg-space-3);\n}\n\n.lg-tabs__list {\n  position: relative;\n  display: inline-flex;\n  align-self: flex-start;\n  gap: 2px;\n  padding: 4px;\n  border-radius: var(--lg-radius-full);\n  background: color-mix(in srgb, var(--lg-color-surface) 34%, transparent);\n  -webkit-backdrop-filter: blur(18px) saturate(175%);\n  backdrop-filter: blur(18px) saturate(175%);\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  box-shadow: inset 0 1px 2px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.7));\n}\n\n.lg-tabs__item {\n  position: relative;\n  z-index: 1;\n  padding: 8px 18px;\n  border: 0;\n  border-radius: var(--lg-radius-full);\n  background: transparent;\n  color: var(--lg-color-text-secondary);\n  font: inherit;\n  font-size: var(--lg-font-size-sm);\n  font-weight: 600;\n  cursor: pointer;\n  -webkit-tap-highlight-color: transparent;\n  transition: color var(--lg-duration-fast) var(--lg-ease-standard);\n}\n.lg-tabs__item:hover {\n  color: var(--lg-color-text);\n}\n\n/* 液态玻璃指示器：位置由 JS 以 transform 写入 */\n.lg-tabs__indicator {\n  position: absolute;\n  top: 4px;\n  left: 0;\n  height: calc(100% - 8px);\n  border-radius: var(--lg-radius-full);\n  background:\n    linear-gradient(160deg, rgba(255, 255, 255, 0.5) 0%, rgba(255, 255, 255, 0.12) 100%),\n    var(--lg-color-surface);\n  border: 1px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.2));\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, 0.7),\n    0 4px 14px -4px rgba(var(--lg-shadow-color), calc(var(--lg-shadow-strength) * 1.4));\n  pointer-events: none;\n  will-change: transform, width;\n}\n\n.lg-tabs__item--active {\n  color: var(--lg-color-accent);\n}\n\n.lg-tabs__panel {\n  padding: var(--lg-space-4);\n  border-radius: var(--lg-radius-md);\n  color: var(--lg-color-text-secondary);\n  font-size: var(--lg-font-size-sm);\n}\n\n/**\n * 分段控制组件（iOS Segmented Control 风格）\n * 结构：.lg-segmented > .lg-segmented__option[role=button][aria-pressed]\n *       + .lg-segmented__indicator（滑动玻璃块）\n * 动效：指示块弹簧滑动；按压态整体轻微内陷\n */\n\n.lg-segmented {\n  position: relative;\n  display: inline-flex;\n  padding: 3px;\n  border-radius: var(--lg-radius-sm);\n  background: color-mix(in srgb, var(--lg-color-surface) 36%, transparent);\n  -webkit-backdrop-filter: blur(18px) saturate(175%);\n  backdrop-filter: blur(18px) saturate(175%);\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  box-shadow: inset 0 1px 2px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.7));\n  transition: transform var(--lg-duration-instant) var(--lg-ease-standard);\n}\n.lg-segmented:active {\n  transform: scale(0.985);\n}\n\n.lg-segmented__option {\n  position: relative;\n  z-index: 1;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  padding: 8px 16px;\n  border: 0;\n  border-radius: 9px;\n  background: transparent;\n  color: var(--lg-color-text-secondary);\n  font: inherit;\n  font-size: var(--lg-font-size-sm);\n  font-weight: 600;\n  cursor: pointer;\n  -webkit-tap-highlight-color: transparent;\n  transition: color var(--lg-duration-fast) var(--lg-ease-standard);\n}\n\n/* 滑动玻璃指示块：位置尺寸由 JS 写入 */\n.lg-segmented__indicator {\n  position: absolute;\n  top: 3px;\n  left: 0;\n  height: calc(100% - 6px);\n  border-radius: 9px;\n  background:\n    linear-gradient(160deg, rgba(255, 255, 255, 0.5) 0%, rgba(255, 255, 255, 0.12) 100%),\n    var(--lg-color-surface);\n  border: 1px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.2));\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, 0.7),\n    0 3px 10px -3px rgba(var(--lg-shadow-color), var(--lg-shadow-strength));\n  pointer-events: none;\n  will-change: transform, width;\n}\n\n.lg-segmented__option--active {\n  color: var(--lg-color-text);\n}\n\n/**\n * 输入框组件\n * 结构：.lg-input-group > .lg-input-label + input.lg-input + .lg-input-hint\n * 玻璃凹槽底 + 聚焦时强调色光环与光斑增强\n */\n\n.lg-input-group {\n  display: flex;\n  flex-direction: column;\n  gap: var(--lg-space-2);\n}\n\n.lg-input-label {\n  font-size: var(--lg-font-size-sm);\n  font-weight: 600;\n  color: var(--lg-color-text-secondary);\n}\n\n.lg-input {\n  width: 100%;\n  padding: 11px 16px;\n  border: 1.5px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 0.9));\n  border-radius: var(--lg-radius-sm);\n  background: var(--lg-field-fill);\n  -webkit-backdrop-filter: blur(14px) saturate(165%);\n  backdrop-filter: blur(14px) saturate(165%);\n  box-shadow:\n    inset 0 1px 2px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.6)),\n    inset 0 -1px 1px rgba(255, 255, 255, 0.12);\n  color: var(--lg-color-text);\n  font: inherit;\n  font-size: var(--lg-font-size-md);\n  outline: none;\n  transition:\n    border-color var(--lg-duration-fast) var(--lg-ease-standard),\n    box-shadow var(--lg-duration-base) var(--lg-ease-out),\n    background-color var(--lg-duration-fast) var(--lg-ease-standard);\n}\n.lg-input::placeholder {\n  color: var(--lg-color-text-secondary);\n  opacity: 0.7;\n}\n\n/* 聚焦：强调色光环 + 内高光增强，模拟液面受压发光 */\n.lg-input:focus {\n  border-color: var(--lg-color-accent);\n  background: color-mix(in srgb, var(--lg-color-surface) 44%, transparent);\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, var(--lg-inner-highlight)),\n    0 0 0 4px var(--lg-color-accent-soft),\n    0 6px 20px -8px color-mix(in srgb, var(--lg-color-accent) 45%, transparent);\n}\n\n.lg-input-hint {\n  font-size: var(--lg-font-size-xs);\n  color: var(--lg-color-text-secondary);\n}\n\n/* 错误态 */\n.lg-input-group--error .lg-input {\n  border-color: var(--lg-color-danger);\n}\n.lg-input-group--error .lg-input:focus {\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, var(--lg-inner-highlight)),\n    0 0 0 4px color-mix(in srgb, var(--lg-color-danger) 20%, transparent);\n}\n.lg-input-group--error .lg-input-hint {\n  color: var(--lg-color-danger);\n}\n\n/* 多行文本域 */\ntextarea.lg-input {\n  resize: vertical;\n  min-height: 88px;\n  line-height: 1.55;\n}\n\n/**\n * 开关组件（iOS Switch 液态版）\n * 结构：button.lg-switch[role=switch] > .lg-switch__track + .lg-switch__thumb\n * 动效：拨块弹簧滑动并伴随液面拉伸（scaleX 过冲），轨道染色过渡\n */\n\n.lg-switch {\n  --lg-switch-w: 52px;\n  --lg-switch-h: 31px;\n  position: relative;\n  flex: none;\n  width: var(--lg-switch-w);\n  height: var(--lg-switch-h);\n  padding: 0;\n  border: 0;\n  border-radius: var(--lg-radius-full);\n  background: transparent;\n  cursor: pointer;\n  -webkit-tap-highlight-color: transparent;\n}\n\n/* 轨道与拨块以按钮垂直中线为基准居中，\n   触控设备 min-height 扩大按钮热区时视觉比例不被撑变 */\n.lg-switch__track {\n  position: absolute;\n  left: 0;\n  right: 0;\n  top: 50%;\n  height: var(--lg-switch-h);\n  transform: translateY(-50%);\n  border-radius: var(--lg-radius-full);\n  background: color-mix(in srgb, var(--lg-color-text) 16%, transparent);\n  -webkit-backdrop-filter: blur(10px) saturate(150%);\n  backdrop-filter: blur(10px) saturate(150%);\n  border: 1px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 0.8));\n  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.14);\n  transition:\n    background var(--lg-duration-base) var(--lg-ease-standard),\n    border-color var(--lg-duration-base) var(--lg-ease-standard);\n}\n\n.lg-switch__thumb {\n  position: absolute;\n  top: 50%;\n  left: 2.5px;\n  margin-top: calc((var(--lg-switch-h) - 5px) / -2);\n  width: calc(var(--lg-switch-h) - 5px);\n  height: calc(var(--lg-switch-h) - 5px);\n  border-radius: 50%;\n  background:\n    radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.72) 38%, rgba(240, 242, 246, 0.9) 100%);\n  border: 1px solid rgba(255, 255, 255, 0.85);\n  box-shadow:\n    0 2px 6px rgba(0, 0, 0, 0.28),\n    inset 0 1px 1px rgba(255, 255, 255, 0.9);\n  transition: transform var(--lg-duration-base) var(--lg-spring-base);\n  will-change: transform;\n}\n\n/* 开启态：轨道强调色，拨块滑至右侧 */\n.lg-switch[aria-checked=\"true\"] .lg-switch__track {\n  background: color-mix(in srgb, var(--lg-color-accent) 82%, transparent);\n  border-color: color-mix(in srgb, var(--lg-color-accent) 45%, rgba(255, 255, 255, 0.5));\n  box-shadow:\n    inset 0 1px 2px rgba(255, 255, 255, 0.35),\n    0 0 14px -2px color-mix(in srgb, var(--lg-color-accent) 55%, transparent);\n}\n.lg-switch[aria-checked=\"true\"] .lg-switch__thumb {\n  transform: translateX(calc(var(--lg-switch-w) - var(--lg-switch-h)));\n}\n\n/* 按压：拨块液面压缩 */\n.lg-switch:active .lg-switch__thumb {\n  width: calc(var(--lg-switch-h) - 3px);\n}\n\n.lg-switch:disabled {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n\n/* 设置行布局：左文右开关 */\n.lg-setting-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--lg-space-3);\n  padding: var(--lg-space-3) 0;\n  border-bottom: 1px solid color-mix(in srgb, var(--lg-color-text) 8%, transparent);\n}\n.lg-setting-row:last-child {\n  border-bottom: 0;\n}\n.lg-setting-row__label {\n  font-size: var(--lg-font-size-md);\n  font-weight: 500;\n}\n.lg-setting-row__desc {\n  font-size: var(--lg-font-size-xs);\n  color: var(--lg-color-text-secondary);\n}\n\n/**\n * 滑块组件\n * 结构：.lg-slider > .lg-slider__head（标签+数值）+ .lg-slider__track（原生 range 改造）\n *       + .lg-slider__fill（已填充液轨）+ .lg-slider__thumb（液滴拨头，JS 定位）\n * 动效：填充轨宽度过渡 + 拨头弹簧缩放；键盘方向键可调（原生 range 能力）\n */\n\n.lg-slider {\n  display: flex;\n  flex-direction: column;\n  gap: var(--lg-space-2);\n}\n\n.lg-slider__head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n}\n\n.lg-slider__label {\n  font-size: var(--lg-font-size-sm);\n  font-weight: 600;\n  color: var(--lg-color-text-secondary);\n}\n\n.lg-slider__value {\n  font-size: var(--lg-font-size-sm);\n  font-weight: 700;\n  color: var(--lg-color-accent);\n  font-variant-numeric: tabular-nums;\n}\n\n.lg-slider__track {\n  position: relative;\n  height: 28px;\n  display: flex;\n  align-items: center;\n}\n\n/* 原生 range：透明化接管交互，保留键盘与触控能力 */\n.lg-slider__input {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  margin: 0;\n  opacity: 0;\n  cursor: pointer;\n  -webkit-tap-highlight-color: transparent;\n}\n\n/* 液轨底槽 */\n.lg-slider__rail {\n  position: absolute;\n  left: 0;\n  right: 0;\n  height: 7px;\n  border-radius: var(--lg-radius-full);\n  background: color-mix(in srgb, var(--lg-color-text) 14%, transparent);\n  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.15);\n  pointer-events: none;\n}\n\n/* 已填充液轨：宽度由 JS 按数值写入 */\n.lg-slider__fill {\n  position: absolute;\n  left: 0;\n  height: 7px;\n  width: 50%;\n  border-radius: var(--lg-radius-full);\n  background: linear-gradient(\n    90deg,\n    color-mix(in srgb, var(--lg-color-accent) 65%, transparent),\n    var(--lg-color-accent)\n  );\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, 0.45),\n    0 0 12px -2px color-mix(in srgb, var(--lg-color-accent) 60%, transparent);\n  pointer-events: none;\n  transition: width var(--lg-duration-fast) var(--lg-ease-out);\n}\n\n/* 液滴拨头：位置由 JS 写入 left */\n.lg-slider__thumb {\n  position: absolute;\n  top: 50%;\n  left: 50%;\n  width: 24px;\n  height: 24px;\n  border-radius: 50%;\n  background:\n    radial-gradient(circle at 32% 28%, #ffffff 0%, #eef1f6 62%, #dfe3ea 100%);\n  border: 1px solid rgba(255, 255, 255, 0.9);\n  box-shadow:\n    0 3px 8px rgba(0, 0, 0, 0.3),\n    inset 0 1px 1px rgba(255, 255, 255, 0.95);\n  transform: translate(-50%, -50%);\n  pointer-events: none;\n  transition:\n    left var(--lg-duration-fast) var(--lg-ease-out),\n    scale var(--lg-duration-fast) var(--lg-spring-fast);\n}\n.lg-slider__track:hover .lg-slider__thumb {\n  scale: 1.12;\n}\n.lg-slider__input:active ~ .lg-slider__thumb,\n.lg-slider__input:focus-visible ~ .lg-slider__thumb {\n  scale: 1.2;\n}\n\n/**\n * Toast 通知组件\n * 结构：.lg-toast-stack（容器，JS 注入通知）> .lg-toast\n * 动效：自顶部弹簧落入 + 高光扫过，退出时上浮淡出；JS toast 模块管理队列与自动消失\n */\n\n.lg-toast-stack {\n  position: fixed;\n  top: calc(var(--lg-space-4) + env(safe-area-inset-top, 0px));\n  left: 50%;\n  transform: translateX(-50%);\n  z-index: 200;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: var(--lg-space-2);\n  width: min(420px, calc(100vw - var(--lg-space-6)));\n  pointer-events: none;\n}\n\n.lg-toast {\n  display: flex;\n  align-items: center;\n  gap: var(--lg-space-3);\n  width: 100%;\n  padding: var(--lg-space-3) var(--lg-space-4);\n  border-radius: var(--lg-radius-md);\n  pointer-events: auto;\n  animation: lg-toast-in var(--lg-duration-slow) var(--lg-spring-base) both;\n}\n\n.lg-toast--out {\n  animation: lg-toast-out var(--lg-duration-base) var(--lg-ease-in-out) both;\n}\n\n.lg-toast__icon {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 26px;\n  height: 26px;\n  border-radius: 50%;\n  font-size: 14px;\n  color: #fff;\n  background: var(--lg-color-success);\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, 0.5),\n    0 3px 8px -2px color-mix(in srgb, var(--lg-color-success) 70%, transparent);\n}\n.lg-toast--error .lg-toast__icon {\n  background: var(--lg-color-danger);\n}\n.lg-toast--warning .lg-toast__icon {\n  background: var(--lg-color-warning);\n}\n.lg-toast--info .lg-toast__icon {\n  background: var(--lg-color-accent);\n}\n\n.lg-toast__content {\n  flex: 1;\n  min-width: 0;\n}\n.lg-toast__title {\n  font-size: var(--lg-font-size-sm);\n  font-weight: 700;\n}\n.lg-toast__desc {\n  font-size: var(--lg-font-size-xs);\n  color: var(--lg-color-text-secondary);\n}\n\n.lg-toast__close {\n  flex: none;\n  border: 0;\n  background: transparent;\n  color: var(--lg-color-text-secondary);\n  font-size: 14px;\n  cursor: pointer;\n  padding: 4px;\n}\n\n@keyframes lg-toast-in {\n  from {\n    opacity: 0;\n    transform: translateY(-28px) scale(0.9);\n    filter: blur(6px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0) scale(1);\n    filter: blur(0);\n  }\n}\n\n@keyframes lg-toast-out {\n  from {\n    opacity: 1;\n    transform: translateY(0) scale(1);\n  }\n  to {\n    opacity: 0;\n    transform: translateY(-18px) scale(0.92);\n  }\n}\n\n/**\n * 徽章组件\n * 薄玻璃圆点或胶囊，可带计数与呼吸脉冲（在线状态）\n */\n\n.lg-badge {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 3px 10px;\n  border-radius: var(--lg-radius-full);\n  font-size: var(--lg-font-size-xs);\n  font-weight: 700;\n  line-height: 1.4;\n  color: var(--lg-color-text);\n  white-space: nowrap;\n}\n\n.lg-badge--dot {\n  padding: 0;\n  width: 9px;\n  height: 9px;\n}\n\n/* 计数徽章：强调色实底 */\n.lg-badge--count {\n  color: var(--lg-color-accent-contrast);\n  background: var(--lg-color-accent);\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, 0.4),\n    0 3px 10px -3px color-mix(in srgb, var(--lg-color-accent) 70%, transparent);\n}\n\n/* 语义色徽章 */\n.lg-badge--success {\n  color: var(--lg-color-success);\n  background: color-mix(in srgb, var(--lg-color-success) 14%, transparent);\n  border: 1px solid color-mix(in srgb, var(--lg-color-success) 30%, transparent);\n}\n.lg-badge--warning {\n  color: var(--lg-color-warning);\n  background: color-mix(in srgb, var(--lg-color-warning) 15%, transparent);\n  border: 1px solid color-mix(in srgb, var(--lg-color-warning) 32%, transparent);\n}\n.lg-badge--danger {\n  color: var(--lg-color-danger);\n  background: color-mix(in srgb, var(--lg-color-danger) 13%, transparent);\n  border: 1px solid color-mix(in srgb, var(--lg-color-danger) 30%, transparent);\n}\n\n/* 在线状态点：呼吸脉冲 */\n.lg-badge--pulse {\n  position: relative;\n}\n.lg-badge--pulse.lg-badge--dot {\n  background: var(--lg-color-success);\n}\n.lg-badge--pulse::after {\n  content: \"\";\n  position: absolute;\n  inset: -3px;\n  border-radius: 50%;\n  border: 2px solid var(--lg-color-success);\n  animation: lg-badge-pulse 1.8s var(--lg-ease-out) infinite;\n}\n\n@keyframes lg-badge-pulse {\n  0%   { transform: scale(0.7); opacity: 0.9; }\n  80%  { transform: scale(1.7); opacity: 0; }\n  100% { transform: scale(1.7); opacity: 0; }\n}\n\n/**\n * 进度条组件\n * 结构：.lg-progress > .lg-progress__track + .lg-progress__fill（+ 微光 shimmer）\n * 动效：填充宽度过渡 + 表面微光流动；支持 determinate（width）与 indeterminate（循环扫描）\n */\n\n.lg-progress {\n  display: flex;\n  flex-direction: column;\n  gap: var(--lg-space-2);\n}\n\n.lg-progress__head {\n  display: flex;\n  justify-content: space-between;\n  font-size: var(--lg-font-size-xs);\n  color: var(--lg-color-text-secondary);\n}\n\n.lg-progress__track {\n  position: relative;\n  height: 8px;\n  border-radius: var(--lg-radius-full);\n  background: color-mix(in srgb, var(--lg-color-text) 12%, transparent);\n  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.14);\n  overflow: hidden;\n}\n\n.lg-progress__fill {\n  position: relative;\n  height: 100%;\n  width: 0%;\n  border-radius: var(--lg-radius-full);\n  background: linear-gradient(\n    90deg,\n    color-mix(in srgb, var(--lg-color-accent) 70%, transparent),\n    var(--lg-color-accent)\n  );\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, 0.45),\n    0 0 10px -2px color-mix(in srgb, var(--lg-color-accent) 65%, transparent);\n  transition: width var(--lg-duration-slow) var(--lg-ease-out);\n  overflow: hidden;\n}\n\n/* 填充面微光流动 */\n.lg-progress__fill::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  background: linear-gradient(\n    100deg,\n    transparent 30%,\n    rgba(255, 255, 255, 0.55) 50%,\n    transparent 70%\n  );\n  background-size: 200% 100%;\n  animation: lg-shimmer 1.6s var(--lg-ease-in-out) infinite;\n}\n\n/* 不确定态：一段液光往返扫描 */\n.lg-progress--indeterminate .lg-progress__fill {\n  width: 38%;\n  animation: lg-progress-slide 1.4s var(--lg-ease-in-out) infinite;\n}\n\n@keyframes lg-progress-slide {\n  0%   { transform: translateX(-105%); }\n  100% { transform: translateX(290%); }\n}\n\n/* 语义色变体 */\n.lg-progress--success .lg-progress__fill {\n  background: linear-gradient(90deg,\n    color-mix(in srgb, var(--lg-color-success) 70%, transparent),\n    var(--lg-color-success));\n}\n.lg-progress--danger .lg-progress__fill {\n  background: linear-gradient(90deg,\n    color-mix(in srgb, var(--lg-color-danger) 70%, transparent),\n    var(--lg-color-danger));\n}\n\n/**\n * 加载器组件\n * 液态玻璃环：透明轨道 + 强调色弧段旋转，弧段两端渐隐模拟液态拖尾\n */\n\n.lg-spinner {\n  display: inline-block;\n  width: 28px;\n  height: 28px;\n  border-radius: 50%;\n  background:\n    conic-gradient(\n      from 0deg,\n      transparent 0%,\n      color-mix(in srgb, var(--lg-color-accent) 15%, transparent) 25%,\n      var(--lg-color-accent) 78%,\n      transparent 100%\n    );\n  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 3.5px), #000 calc(100% - 3px));\n  mask: radial-gradient(farthest-side, transparent calc(100% - 3.5px), #000 calc(100% - 3px));\n  animation: lg-spin 0.9s linear infinite;\n}\n\n.lg-spinner--sm { width: 18px; height: 18px; }\n.lg-spinner--lg { width: 44px; height: 44px; }\n\n/* 玻璃底盘款：旋转弧叠在静态玻璃环上 */\n.lg-spinner--glass {\n  position: relative;\n  background: none;\n  -webkit-mask: none;\n  mask: none;\n}\n.lg-spinner--glass::before {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  border-radius: 50%;\n  background: color-mix(in srgb, var(--lg-color-surface) 40%, transparent);\n  -webkit-backdrop-filter: blur(8px);\n  backdrop-filter: blur(8px);\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n}\n.lg-spinner--glass::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  border-radius: 50%;\n  background:\n    conic-gradient(from 0deg, transparent 0%, transparent 55%, var(--lg-color-accent) 92%, transparent 100%);\n  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 3.5px), #000 calc(100% - 3px));\n  mask: radial-gradient(farthest-side, transparent calc(100% - 3.5px), #000 calc(100% - 3px));\n  animation: lg-spin 0.9s linear infinite;\n}\n\n/**\n * 折叠面板组件\n * 结构：.lg-accordion > .lg-accordion__item > __header + __panel > __body\n * 折叠用 grid-template-rows 0fr→1fr 过渡实现内容自适应高度；\n * item 的 data-open=\"true\" 控制展开态，由 accordion.js 驱动并维护 aria-expanded。\n */\n\n.lg-accordion {\n  display: flex;\n  flex-direction: column;\n  gap: var(--lg-space-2);\n}\n\n.lg-accordion__item {\n  border-radius: var(--lg-radius-sm);\n  background: color-mix(in srgb, var(--lg-color-surface) 34%, transparent);\n  -webkit-backdrop-filter: blur(14px) saturate(160%);\n  backdrop-filter: blur(14px) saturate(160%);\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  overflow: hidden;\n  transition:\n    background-color var(--lg-duration-base) var(--lg-ease-standard),\n    border-color var(--lg-duration-base) var(--lg-ease-standard);\n}\n\n.lg-accordion__item[data-open=\"true\"] {\n  background: color-mix(in srgb, var(--lg-color-surface) 52%, transparent);\n  border-color: color-mix(in srgb, var(--lg-color-accent) 32%, transparent);\n  box-shadow: 0 10px 28px -16px rgba(var(--lg-shadow-color), var(--lg-shadow-strength));\n}\n\n.lg-accordion__header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--lg-space-3);\n  width: 100%;\n  padding: var(--lg-space-3) var(--lg-space-4);\n  border: 0;\n  background: transparent;\n  color: var(--lg-color-text);\n  font: inherit;\n  font-size: var(--lg-font-size-md);\n  font-weight: 600;\n  text-align: left;\n  cursor: pointer;\n  -webkit-tap-highlight-color: transparent;\n}\n\n.lg-accordion__chevron {\n  flex: none;\n  font-size: var(--lg-font-size-sm);\n  color: var(--lg-color-text-secondary);\n  transition: transform var(--lg-duration-base) var(--lg-spring-base);\n}\n.lg-accordion__item[data-open=\"true\"] .lg-accordion__chevron {\n  transform: rotate(180deg);\n  color: var(--lg-color-accent);\n}\n\n.lg-accordion__panel {\n  display: grid;\n  grid-template-rows: 0fr;\n  transition: grid-template-rows var(--lg-duration-base) var(--lg-ease-out);\n}\n.lg-accordion__item[data-open=\"true\"] .lg-accordion__panel {\n  grid-template-rows: 1fr;\n}\n.lg-accordion__panel > .lg-accordion__body {\n  overflow: hidden;\n}\n\n.lg-accordion__body {\n  padding: 0 var(--lg-space-4) var(--lg-space-4);\n  color: var(--lg-color-text-secondary);\n  font-size: var(--lg-font-size-sm);\n  line-height: 1.6;\n}\n\n/**\n * 复选框组件\n * 结构：label.lg-checkbox > input.lg-checkbox__input + .lg-checkbox__box + .lg-checkbox__label\n * 原生 input 保留键盘与读屏能力，视觉方框为玻璃凹槽；\n * 选中态以强调色填充，对勾以弹簧曲线弹出。\n */\n\n.lg-checkbox {\n  display: inline-flex;\n  align-items: center;\n  gap: var(--lg-space-3);\n  cursor: pointer;\n  color: var(--lg-color-text);\n  font-size: var(--lg-font-size-md);\n  -webkit-tap-highlight-color: transparent;\n}\n\n.lg-checkbox__input {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  margin: 0;\n  opacity: 0;\n}\n\n.lg-checkbox__box {\n  position: relative;\n  flex: none;\n  width: 24px;\n  height: 24px;\n  border-radius: 8px;\n  background: color-mix(in srgb, var(--lg-color-surface) 42%, transparent);\n  -webkit-backdrop-filter: blur(12px) saturate(160%);\n  backdrop-filter: blur(12px) saturate(160%);\n  border: 1.5px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 0.9));\n  box-shadow: inset 0 1px 2px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.6));\n  transition:\n    background-color var(--lg-duration-fast) var(--lg-ease-standard),\n    border-color var(--lg-duration-fast) var(--lg-ease-standard),\n    box-shadow var(--lg-duration-base) var(--lg-ease-out),\n    transform var(--lg-duration-fast) var(--lg-spring-fast);\n}\n\n.lg-checkbox:active .lg-checkbox__box {\n  transform: scale(0.86);\n}\n\n.lg-checkbox__box::after {\n  content: \"\";\n  position: absolute;\n  left: 7px;\n  top: 3px;\n  width: 6px;\n  height: 11px;\n  border: solid var(--lg-color-accent-contrast);\n  border-width: 0 2.5px 2.5px 0;\n  transform: rotate(45deg) scale(0.4);\n  opacity: 0;\n  transition:\n    transform var(--lg-duration-base) var(--lg-spring-base),\n    opacity var(--lg-duration-fast) var(--lg-ease-out);\n}\n\n.lg-checkbox__input:checked + .lg-checkbox__box {\n  background: var(--lg-color-accent);\n  border-color: var(--lg-color-accent);\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, 0.45),\n    0 4px 14px -6px color-mix(in srgb, var(--lg-color-accent) 70%, transparent);\n}\n.lg-checkbox__input:checked + .lg-checkbox__box::after {\n  opacity: 1;\n  transform: rotate(45deg) scale(1);\n}\n\n.lg-checkbox__input:focus-visible + .lg-checkbox__box {\n  outline: 2.5px solid var(--lg-color-accent);\n  outline-offset: 2px;\n}\n\n.lg-checkbox__input:disabled + .lg-checkbox__box,\n.lg-checkbox__input:disabled ~ .lg-checkbox__label {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n\n.lg-checkbox__label {\n  user-select: none;\n}\n\n/**\n * 单选组件\n * 结构：.lg-radio-group > label.lg-radio > input.lg-radio__input + .lg-radio__dot + 文本\n * 原生 radio 保留方向键切换能力；选中态为玻璃圆环内液滴填充。\n */\n\n.lg-radio-group {\n  display: flex;\n  flex-direction: column;\n  gap: var(--lg-space-3);\n}\n\n.lg-radio-group--row {\n  flex-direction: row;\n  flex-wrap: wrap;\n  gap: var(--lg-space-4);\n}\n\n.lg-radio {\n  display: inline-flex;\n  align-items: center;\n  gap: var(--lg-space-3);\n  cursor: pointer;\n  color: var(--lg-color-text);\n  font-size: var(--lg-font-size-md);\n  -webkit-tap-highlight-color: transparent;\n}\n\n.lg-radio__input {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  margin: 0;\n  opacity: 0;\n}\n\n.lg-radio__dot {\n  position: relative;\n  flex: none;\n  width: 24px;\n  height: 24px;\n  border-radius: 50%;\n  background: color-mix(in srgb, var(--lg-color-surface) 42%, transparent);\n  -webkit-backdrop-filter: blur(12px) saturate(160%);\n  backdrop-filter: blur(12px) saturate(160%);\n  border: 1.5px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 0.9));\n  box-shadow: inset 0 1px 2px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.6));\n  transition:\n    border-color var(--lg-duration-fast) var(--lg-ease-standard),\n    box-shadow var(--lg-duration-base) var(--lg-ease-out),\n    transform var(--lg-duration-fast) var(--lg-spring-fast);\n}\n\n.lg-radio:active .lg-radio__dot {\n  transform: scale(0.86);\n}\n\n/* 内液滴：选中时以弹簧曲线凝聚 */\n.lg-radio__dot::after {\n  content: \"\";\n  position: absolute;\n  inset: 5px;\n  border-radius: 50%;\n  background: var(--lg-color-accent);\n  transform: scale(0.2);\n  opacity: 0;\n  transition:\n    transform var(--lg-duration-base) var(--lg-spring-base),\n    opacity var(--lg-duration-fast) var(--lg-ease-out);\n}\n\n.lg-radio__input:checked + .lg-radio__dot {\n  border-color: var(--lg-color-accent);\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, var(--lg-inner-highlight)),\n    0 0 0 4px var(--lg-color-accent-soft);\n}\n.lg-radio__input:checked + .lg-radio__dot::after {\n  transform: scale(1);\n  opacity: 1;\n}\n\n.lg-radio__input:focus-visible + .lg-radio__dot {\n  outline: 2.5px solid var(--lg-color-accent);\n  outline-offset: 2px;\n}\n\n.lg-radio__input:disabled + .lg-radio__dot,\n.lg-radio__input:disabled ~ .lg-radio__label {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n\n.lg-radio__label {\n  user-select: none;\n}\n\n/**\n * 标签组件（Chip）\n * 结构：.lg-chip > __dot（可选）+ 文本 + .lg-chip__close（可选）\n * 玻璃胶囊形态；可关闭标签点击关闭按钮后以收缩动画移除（chip.js）。\n */\n\n.lg-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: var(--lg-space-2);\n  padding: 7px 12px;\n  border-radius: var(--lg-radius-full);\n  background: color-mix(in srgb, var(--lg-color-surface) 40%, transparent);\n  -webkit-backdrop-filter: blur(14px) saturate(165%);\n  backdrop-filter: blur(14px) saturate(165%);\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  box-shadow: inset 0 1px 1px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.7));\n  color: var(--lg-color-text);\n  font-size: var(--lg-font-size-sm);\n  font-weight: 600;\n  white-space: nowrap;\n}\n\n.lg-chip--accent {\n  background: var(--lg-color-accent-soft);\n  border-color: color-mix(in srgb, var(--lg-color-accent) 30%, transparent);\n  color: var(--lg-color-accent);\n}\n\n.lg-chip--solid {\n  background: var(--lg-color-accent);\n  border-color: var(--lg-color-accent);\n  color: var(--lg-color-accent-contrast);\n}\n\n.lg-chip__dot {\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: currentColor;\n}\n\n.lg-chip__close {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 18px;\n  height: 18px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: transparent;\n  color: inherit;\n  font-size: 12px;\n  line-height: 1;\n  opacity: 0.6;\n  cursor: pointer;\n  transition:\n    background-color var(--lg-duration-fast) var(--lg-ease-standard),\n    opacity var(--lg-duration-fast) var(--lg-ease-standard);\n}\n.lg-chip__close:hover {\n  background: color-mix(in srgb, var(--lg-color-text) 14%, transparent);\n  opacity: 1;\n}\n\n/* 移除动画：chip.js 添加此类后于动画结束移除节点 */\n.lg-chip--removing {\n  animation: lg-chip-out var(--lg-duration-fast) var(--lg-ease-in-out) both;\n}\n\n@keyframes lg-chip-out {\n  to {\n    transform: scale(0.6);\n    opacity: 0;\n  }\n}\n\n/**\n * 提示气泡组件（纯 CSS，无需 JS）\n * 结构：.lg-tooltip（附加 data-lg-tooltip 文案）包裹任意交互元素\n * 悬停或键盘聚焦时以弹簧曲线浮现厚玻璃气泡；--bottom 变体向下弹出。\n */\n\n.lg-tooltip {\n  position: relative;\n  display: inline-flex;\n}\n\n.lg-tooltip::after {\n  content: attr(data-lg-tooltip);\n  position: absolute;\n  bottom: calc(100% + 10px);\n  left: 50%;\n  z-index: 40;\n  padding: 7px 11px;\n  border-radius: var(--lg-radius-xs);\n  background: color-mix(in srgb, var(--lg-color-surface) 74%, transparent);\n  -webkit-backdrop-filter: blur(20px) saturate(180%);\n  backdrop-filter: blur(20px) saturate(180%);\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, var(--lg-inner-highlight)),\n    0 12px 30px -12px rgba(var(--lg-shadow-color), var(--lg-shadow-strength));\n  color: var(--lg-color-text);\n  font-size: var(--lg-font-size-xs);\n  font-weight: 500;\n  white-space: nowrap;\n  pointer-events: none;\n  opacity: 0;\n  transform: translateX(-50%) translateY(5px) scale(0.94);\n  transition:\n    opacity var(--lg-duration-fast) var(--lg-ease-out),\n    transform var(--lg-duration-base) var(--lg-spring-base);\n}\n\n.lg-tooltip:hover::after,\n.lg-tooltip:focus-visible::after,\n.lg-tooltip:focus-within::after {\n  opacity: 1;\n  transform: translateX(-50%) translateY(0) scale(1);\n}\n\n.lg-tooltip--bottom::after {\n  bottom: auto;\n  top: calc(100% + 10px);\n  transform: translateX(-50%) translateY(-5px) scale(0.94);\n}\n.lg-tooltip--bottom:hover::after,\n.lg-tooltip--bottom:focus-visible::after,\n.lg-tooltip--bottom:focus-within::after {\n  transform: translateX(-50%) translateY(0) scale(1);\n}\n\n/**\n * 多行文本域组件\n * 结构：textarea.lg-textarea（可附加 .lg-textarea--auto 高度自适应提示）\n * 与输入框同一玻璃凹槽语系；底部可挂字数计数 .lg-textarea-counter。\n */\n\n.lg-textarea {\n  display: block;\n  width: 100%;\n  min-height: 96px;\n  padding: var(--lg-space-3) var(--lg-space-4);\n  border-radius: var(--lg-radius-sm);\n  border: 1.5px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 0.9));\n  background: var(--lg-field-fill);\n  -webkit-backdrop-filter: blur(14px) saturate(165%);\n  backdrop-filter: blur(14px) saturate(165%);\n  box-shadow:\n    inset 0 1px 2px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.6)),\n    inset 0 -1px 1px rgba(255, 255, 255, 0.12);\n  color: var(--lg-color-text);\n  font: inherit;\n  font-size: var(--lg-font-size-md);\n  line-height: 1.55;\n  resize: vertical;\n  transition:\n    border-color var(--lg-duration-fast) var(--lg-ease-standard),\n    box-shadow var(--lg-duration-base) var(--lg-ease-out),\n    background-color var(--lg-duration-fast) var(--lg-ease-standard);\n}\n\n.lg-textarea::placeholder {\n  color: var(--lg-color-text-secondary);\n  opacity: 0.7;\n}\n\n.lg-textarea:hover {\n  border-color: rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.4));\n}\n\n.lg-textarea:focus {\n  outline: none;\n  border-color: var(--lg-color-accent);\n  box-shadow:\n    inset 0 1px 2px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.6)),\n    0 0 0 4px var(--lg-color-accent-soft),\n    0 6px 20px -8px color-mix(in srgb, var(--lg-color-accent) 45%, transparent);\n}\n\n.lg-textarea:disabled {\n  opacity: 0.5;\n  cursor: not-allowed;\n}\n\n.lg-textarea[aria-invalid=\"true\"],\n.lg-textarea--error {\n  border-color: var(--lg-color-danger);\n  box-shadow: 0 0 0 4px color-mix(in srgb, var(--lg-color-danger) 18%, transparent);\n}\n\n/* 字数计数：与文本域同列右对齐 */\n.lg-textarea-counter {\n  display: block;\n  margin-top: var(--lg-space-2);\n  color: var(--lg-color-text-secondary);\n  font-size: var(--lg-font-size-xs);\n  text-align: right;\n  font-variant-numeric: tabular-nums;\n}\n\n/**\n * 头像组件\n * 结构：.lg-avatar（内含 img 或 .lg-avatar__text 文字兜底）\n * 玻璃描边圆形；--sm/--lg/--xl 三档尺寸；--online/--busy/--offline 状态点；\n * .lg-avatar-group 让多枚头像叠放成组。\n */\n\n.lg-avatar {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 44px;\n  height: 44px;\n  border-radius: 50%;\n  background: color-mix(in srgb, var(--lg-color-surface) 46%, transparent);\n  -webkit-backdrop-filter: blur(12px) saturate(160%);\n  backdrop-filter: blur(12px) saturate(160%);\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, var(--lg-inner-highlight)),\n    0 0 0 1.5px rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.1));\n  color: var(--lg-color-text);\n  font-size: var(--lg-font-size-md);\n  font-weight: 700;\n  user-select: none;\n  flex: none;\n}\n\n.lg-avatar > img {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  border-radius: 50%;\n  object-fit: cover;\n}\n\n.lg-avatar--sm {\n  width: 32px;\n  height: 32px;\n  font-size: var(--lg-font-size-sm);\n}\n.lg-avatar--xl {\n  width: 64px;\n  height: 64px;\n  font-size: var(--lg-font-size-xl);\n}\n\n/* 状态点：玻璃底色描边，保证叠在头像上清晰可读 */\n.lg-avatar--online::after,\n.lg-avatar--busy::after,\n.lg-avatar--offline::after {\n  content: \"\";\n  position: absolute;\n  right: -1px;\n  bottom: -1px;\n  width: 12px;\n  height: 12px;\n  border-radius: 50%;\n  border: 2.5px solid var(--lg-color-bg);\n}\n.lg-avatar--online::after {\n  background: var(--lg-color-success);\n}\n.lg-avatar--busy::after {\n  background: var(--lg-color-warning);\n}\n.lg-avatar--offline::after {\n  background: var(--lg-color-text-secondary);\n}\n\n/* 头像组：负边距叠放，后者压前者 */\n.lg-avatar-group {\n  display: inline-flex;\n  align-items: center;\n}\n.lg-avatar-group .lg-avatar + .lg-avatar {\n  margin-left: -12px;\n}\n\n/**\n * 分割线组件\n * 结构：.lg-divider（元素文本即分隔标签，可省略）\n * 两端渐隐的发光细线；--dashed 虚线变体；--vertical 竖线变体。\n */\n\n.lg-divider {\n  display: flex;\n  align-items: center;\n  gap: var(--lg-space-3);\n  margin: var(--lg-space-4) 0;\n  color: var(--lg-color-text-secondary);\n  font-size: var(--lg-font-size-xs);\n  letter-spacing: 0.08em;\n}\n\n.lg-divider::before,\n.lg-divider::after {\n  content: \"\";\n  flex: 1;\n  height: 1px;\n  background: linear-gradient(\n    90deg,\n    transparent,\n    rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.2)) 30%,\n    rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.2)) 70%,\n    transparent\n  );\n}\n\n.lg-divider--dashed::before,\n.lg-divider--dashed::after {\n  background: repeating-linear-gradient(\n    90deg,\n    rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.2)) 0 6px,\n    transparent 6px 12px\n  );\n}\n\n/* 竖线：置于横向布局容器中，自身撑满高度 */\n.lg-divider--vertical {\n  align-self: stretch;\n  flex-direction: column;\n  gap: var(--lg-space-3);\n  margin: 0 var(--lg-space-4);\n}\n.lg-divider--vertical::before,\n.lg-divider--vertical::after {\n  width: 1px;\n  height: auto;\n  background: linear-gradient(\n    180deg,\n    transparent,\n    rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.2)) 30%,\n    rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.2)) 70%,\n    transparent\n  );\n}\n\n/**\n * 骨架屏组件\n * 结构：.lg-skeleton（以行内 style 指定宽高，或使用 --text/--circle 变体）\n * 玻璃底色上滑动高光，暗示加载进行中；减动效下静止。\n */\n\n.lg-skeleton {\n  display: block;\n  border-radius: var(--lg-radius-xs);\n  background:\n    linear-gradient(\n      100deg,\n      var(--lg-skeleton-base) 30%,\n      var(--lg-skeleton-shine) 50%,\n      var(--lg-skeleton-base) 70%\n    );\n  background-size: 220% 100%;\n  animation: lg-skeleton-slide 1.6s var(--lg-ease-in-out) infinite;\n}\n\n/* 文本行：整行占满，行间距由父级控制 */\n.lg-skeleton--text {\n  height: 14px;\n  width: 100%;\n  border-radius: 7px;\n}\n\n/* 圆形：头像占位 */\n.lg-skeleton--circle {\n  border-radius: 50%;\n  aspect-ratio: 1;\n}\n\n/* 缩略图占位 */\n.lg-skeleton--thumb {\n  aspect-ratio: 16 / 9;\n  border-radius: var(--lg-radius-sm);\n}\n\n@keyframes lg-skeleton-slide {\n  from {\n    background-position: 120% 0;\n  }\n  to {\n    background-position: -120% 0;\n  }\n}\n\n/**\n * 按键组件（Kbd）\n * 结构：<kbd class=\"lg-kbd\">Ctrl</kbd>，可多枚连排表达组合键\n * 玻璃键帽：内高光 + 底部厚度阴影；--ghost 变体用于行内弱提示。\n */\n\n.lg-kbd {\n  display: inline-block;\n  min-width: 26px;\n  padding: 3px 8px;\n  border-radius: 7px;\n  background: color-mix(in srgb, var(--lg-color-surface) 55%, transparent);\n  -webkit-backdrop-filter: blur(10px) saturate(160%);\n  backdrop-filter: blur(10px) saturate(160%);\n  border: 1px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.1));\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.8)),\n    0 2px 0 rgba(var(--lg-shadow-color), calc(var(--lg-shadow-strength) * 0.6));\n  color: var(--lg-color-text);\n  font-family: inherit;\n  font-size: var(--lg-font-size-xs);\n  font-weight: 600;\n  line-height: 1.4;\n  text-align: center;\n  white-space: nowrap;\n  user-select: none;\n}\n\n.lg-kbd--ghost {\n  background: color-mix(in srgb, var(--lg-color-surface) 22%, transparent);\n  box-shadow: inset 0 1px 1px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.5));\n  color: var(--lg-color-text-secondary);\n}\n\n/* 组合键连排时的间距 */\n.lg-kbd + .lg-kbd {\n  margin-left: 6px;\n}\n\n/**\n * 面包屑组件\n * 结构：nav.lg-breadcrumbs > .lg-breadcrumbs__item（a 或 span）+ __sep 分隔符\n * 末项为当前页，弱化显示；链接悬停提亮。\n */\n\n.lg-breadcrumbs {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: var(--lg-space-2);\n  font-size: var(--lg-font-size-sm);\n}\n\n.lg-breadcrumbs__item {\n  display: inline-flex;\n  align-items: center;\n  gap: var(--lg-space-2);\n  color: var(--lg-color-text-secondary);\n  text-decoration: none;\n  transition: color var(--lg-duration-fast) var(--lg-ease-standard);\n}\n\na.lg-breadcrumbs__item:hover {\n  color: var(--lg-color-accent);\n}\n\na.lg-breadcrumbs__item:focus-visible {\n  outline: 2.5px solid var(--lg-color-accent);\n  outline-offset: 3px;\n  border-radius: var(--lg-radius-xs);\n}\n\n.lg-breadcrumbs__item[aria-current=\"page\"] {\n  color: var(--lg-color-text);\n  font-weight: 600;\n}\n\n.lg-breadcrumbs__sep {\n  color: var(--lg-color-text-secondary);\n  opacity: 0.6;\n  user-select: none;\n}\n\n/**\n * 表格组件\n * 结构：.lg-table-wrap > table.lg-table > thead/tbody\n * 外层玻璃容器承载圆角与阴影；表头强调底色；行悬停提亮。\n * --striped 斑马纹；--compact 紧凑行高。\n */\n\n.lg-table-wrap {\n  border-radius: var(--lg-radius-md);\n  background: color-mix(in srgb, var(--lg-color-surface) 34%, transparent);\n  -webkit-backdrop-filter: blur(18px) saturate(170%);\n  backdrop-filter: blur(18px) saturate(170%);\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.6)),\n    0 18px 44px -24px rgba(var(--lg-shadow-color), var(--lg-shadow-strength));\n  overflow: hidden;\n}\n\n.lg-table {\n  width: 100%;\n  border-collapse: collapse;\n  font-size: var(--lg-font-size-sm);\n  color: var(--lg-color-text);\n}\n\n.lg-table th {\n  padding: var(--lg-space-3) var(--lg-space-4);\n  background: color-mix(in srgb, var(--lg-color-surface) 46%, transparent);\n  border-bottom: 1px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.1));\n  color: var(--lg-color-text-secondary);\n  font-weight: 600;\n  text-align: left;\n  white-space: nowrap;\n}\n\n.lg-table td {\n  padding: var(--lg-space-3) var(--lg-space-4);\n  border-bottom: 1px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 0.4));\n  text-align: left;\n}\n\n.lg-table tbody tr {\n  transition: background-color var(--lg-duration-fast) var(--lg-ease-standard);\n}\n.lg-table tbody tr:hover {\n  background: color-mix(in srgb, var(--lg-color-surface) 30%, transparent);\n}\n.lg-table tbody tr:last-child td {\n  border-bottom: 0;\n}\n\n.lg-table--striped tbody tr:nth-child(even) {\n  background: color-mix(in srgb, var(--lg-color-surface) 18%, transparent);\n}\n\n.lg-table--compact th,\n.lg-table--compact td {\n  padding: var(--lg-space-2) var(--lg-space-3);\n}\n\n/* 横向滚动容器：窄屏下表格不溢出玻璃卡片 */\n.lg-table-wrap--scroll {\n  overflow-x: auto;\n}\n\n/**\n * 空状态组件\n * 结构：.lg-empty > __icon + __title + __desc + 操作区（可选）\n * 居中玻璃占位卡，用于列表、搜索等无结果场景。\n */\n\n.lg-empty {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: var(--lg-space-3);\n  padding: var(--lg-space-6) var(--lg-space-5);\n  border-radius: var(--lg-radius-md);\n  background: color-mix(in srgb, var(--lg-color-surface) 26%, transparent);\n  -webkit-backdrop-filter: blur(16px) saturate(165%);\n  backdrop-filter: blur(16px) saturate(165%);\n  border: 1px dashed rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.2));\n  text-align: center;\n}\n\n.lg-empty__icon {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 56px;\n  height: 56px;\n  border-radius: 50%;\n  background: color-mix(in srgb, var(--lg-color-surface) 44%, transparent);\n  box-shadow: inset 0 1px 1px rgba(255, 255, 255, var(--lg-inner-highlight));\n  color: var(--lg-color-text-secondary);\n  font-size: 24px;\n}\n\n.lg-empty__title {\n  color: var(--lg-color-text);\n  font-size: var(--lg-font-size-lg);\n  font-weight: 700;\n}\n\n.lg-empty__desc {\n  max-width: 40ch;\n  color: var(--lg-color-text-secondary);\n  font-size: var(--lg-font-size-sm);\n  line-height: 1.6;\n}\n\n/**\n * 分页组件\n * 结构：nav.lg-pagination > button.lg-pagination__page（aria-current=\"page\" 表当前页）\n * 玻璃页码胶囊；省略号用 __ellipsis。当前页由 pagination.js 维护并派发事件。\n */\n\n.lg-pagination {\n  display: inline-flex;\n  align-items: center;\n  gap: var(--lg-space-1);\n  padding: var(--lg-space-1);\n  border-radius: var(--lg-radius-full);\n  background: color-mix(in srgb, var(--lg-color-surface) 32%, transparent);\n  -webkit-backdrop-filter: blur(16px) saturate(170%);\n  backdrop-filter: blur(16px) saturate(170%);\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  box-shadow: inset 0 1px 1px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.6));\n}\n\n.lg-pagination__page {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-width: 36px;\n  height: 36px;\n  padding: 0 var(--lg-space-2);\n  border: 0;\n  border-radius: var(--lg-radius-full);\n  background: transparent;\n  color: var(--lg-color-text);\n  font: inherit;\n  font-size: var(--lg-font-size-sm);\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n  cursor: pointer;\n  transition:\n    background-color var(--lg-duration-fast) var(--lg-ease-standard),\n    color var(--lg-duration-fast) var(--lg-ease-standard),\n    transform var(--lg-duration-fast) var(--lg-spring-fast);\n}\n\n.lg-pagination__page:hover:not([aria-current]) {\n  background: color-mix(in srgb, var(--lg-color-surface) 40%, transparent);\n}\n.lg-pagination__page:active:not([aria-current]) {\n  transform: scale(0.9);\n}\n\n.lg-pagination__page[aria-current=\"page\"] {\n  background: var(--lg-color-accent);\n  color: var(--lg-color-accent-contrast);\n  box-shadow: 0 4px 14px -6px color-mix(in srgb, var(--lg-color-accent) 70%, transparent);\n}\n\n.lg-pagination__page:focus-visible {\n  outline: 2.5px solid var(--lg-color-accent);\n  outline-offset: 2px;\n}\n\n.lg-pagination__page:disabled {\n  opacity: 0.4;\n  cursor: not-allowed;\n}\n\n.lg-pagination__ellipsis {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  color: var(--lg-color-text-secondary);\n  letter-spacing: 0.1em;\n  user-select: none;\n}\n\n/**\n * 警告条组件\n * 结构：.lg-alert（--info/--success/--warning/--danger）> __icon + __body(__title/__desc) + __close（可选）\n * 语义色仅以柔和底与图标呈现，主体保持玻璃质感；可关闭由 alert.js 驱动。\n */\n\n.lg-alert {\n  --lg-alert-color: var(--lg-color-accent);\n  position: relative;\n  display: flex;\n  align-items: flex-start;\n  gap: var(--lg-space-3);\n  padding: var(--lg-space-3) var(--lg-space-4);\n  border-radius: var(--lg-radius-sm);\n  background: color-mix(in srgb, var(--lg-color-surface) 38%, transparent);\n  -webkit-backdrop-filter: blur(16px) saturate(170%);\n  backdrop-filter: blur(16px) saturate(170%);\n  border: 1px solid color-mix(in srgb, var(--lg-alert-color) 34%, rgba(255, 255, 255, var(--lg-edge-light)));\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.6)),\n    0 12px 32px -20px rgba(var(--lg-shadow-color), var(--lg-shadow-strength));\n}\n\n.lg-alert--info {\n  --lg-alert-color: var(--lg-color-accent);\n}\n.lg-alert--success {\n  --lg-alert-color: var(--lg-color-success);\n}\n.lg-alert--warning {\n  --lg-alert-color: var(--lg-color-warning);\n}\n.lg-alert--danger {\n  --lg-alert-color: var(--lg-color-danger);\n}\n\n.lg-alert__icon {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  border-radius: 50%;\n  background: color-mix(in srgb, var(--lg-alert-color) 22%, transparent);\n  color: var(--lg-alert-color);\n  font-size: var(--lg-font-size-md);\n  font-weight: 700;\n}\n\n.lg-alert__body {\n  flex: 1;\n  min-width: 0;\n}\n\n.lg-alert__title {\n  color: var(--lg-color-text);\n  font-size: var(--lg-font-size-md);\n  font-weight: 700;\n}\n\n.lg-alert__desc {\n  margin-top: 2px;\n  color: var(--lg-color-text-secondary);\n  font-size: var(--lg-font-size-sm);\n  line-height: 1.55;\n}\n\n.lg-alert__close {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: transparent;\n  color: var(--lg-color-text-secondary);\n  font-size: 14px;\n  cursor: pointer;\n  transition:\n    background-color var(--lg-duration-fast) var(--lg-ease-standard),\n    color var(--lg-duration-fast) var(--lg-ease-standard);\n}\n.lg-alert__close:hover {\n  background: color-mix(in srgb, var(--lg-color-text) 12%, transparent);\n  color: var(--lg-color-text);\n}\n\n/* 关闭动画：alert.js 添加后移除节点 */\n.lg-alert--hiding {\n  animation: lg-alert-out var(--lg-duration-base) var(--lg-ease-in-out) both;\n}\n\n@keyframes lg-alert-out {\n  to {\n    opacity: 0;\n    transform: translateY(-6px) scale(0.97);\n  }\n}\n\n/**\n * 代码片段组件\n * 结构：.lg-snippet > __bar（__lang 标签 + __copy 复制按钮）+ pre.lg-snippet__code > code\n * 厚玻璃承载代码；复制按钮由 snippet.js 驱动并反馈“已复制”。\n */\n\n.lg-snippet {\n  border-radius: var(--lg-radius-md);\n  background: color-mix(in srgb, var(--lg-color-surface) 40%, transparent);\n  -webkit-backdrop-filter: blur(20px) saturate(175%);\n  backdrop-filter: blur(20px) saturate(175%);\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.6)),\n    0 16px 40px -22px rgba(var(--lg-shadow-color), var(--lg-shadow-strength));\n  overflow: hidden;\n}\n\n.lg-snippet__bar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--lg-space-3);\n  padding: var(--lg-space-2) var(--lg-space-3);\n  border-bottom: 1px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 0.6));\n  background: color-mix(in srgb, var(--lg-color-surface) 26%, transparent);\n}\n\n.lg-snippet__lang {\n  color: var(--lg-color-text-secondary);\n  font-size: var(--lg-font-size-xs);\n  font-weight: 600;\n  letter-spacing: 0.06em;\n  text-transform: uppercase;\n}\n\n.lg-snippet__copy {\n  padding: 4px 12px;\n  border: 1px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 1.1));\n  border-radius: var(--lg-radius-full);\n  background: color-mix(in srgb, var(--lg-color-surface) 42%, transparent);\n  color: var(--lg-color-text);\n  font: inherit;\n  font-size: var(--lg-font-size-xs);\n  font-weight: 600;\n  cursor: pointer;\n  transition:\n    background-color var(--lg-duration-fast) var(--lg-ease-standard),\n    border-color var(--lg-duration-fast) var(--lg-ease-standard),\n    transform var(--lg-duration-fast) var(--lg-spring-fast);\n}\n.lg-snippet__copy:hover {\n  background: color-mix(in srgb, var(--lg-color-surface) 60%, transparent);\n}\n.lg-snippet__copy:active {\n  transform: scale(0.94);\n}\n.lg-snippet__copy--done {\n  border-color: color-mix(in srgb, var(--lg-color-success) 55%, transparent);\n  color: var(--lg-color-success);\n}\n\n.lg-snippet__code {\n  margin: 0;\n  padding: var(--lg-space-4);\n  overflow-x: auto;\n  color: var(--lg-color-text);\n  font-family: \"SF Mono\", \"Cascadia Code\", Consolas, \"Courier New\", monospace;\n  font-size: var(--lg-font-size-sm);\n  line-height: 1.65;\n  tab-size: 2;\n}\n\n/**\n * 列表组件\n * 结构：.lg-list > .lg-list__section（可选分组头）+ .lg-list__item\n * 列表项含 __icon、文本、__meta 右侧附加信息、__chevron 指示；\n * __item--clickable 提供悬停与按压反馈，--danger 语义色。\n */\n\n.lg-list {\n  border-radius: var(--lg-radius-md);\n  background: color-mix(in srgb, var(--lg-color-surface) 34%, transparent);\n  -webkit-backdrop-filter: blur(18px) saturate(170%);\n  backdrop-filter: blur(18px) saturate(170%);\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.6)),\n    0 18px 44px -24px rgba(var(--lg-shadow-color), var(--lg-shadow-strength));\n  overflow: hidden;\n}\n\n.lg-list__section {\n  padding: var(--lg-space-2) var(--lg-space-4);\n  background: color-mix(in srgb, var(--lg-color-surface) 26%, transparent);\n  border-bottom: 1px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 0.6));\n  color: var(--lg-color-text-secondary);\n  font-size: var(--lg-font-size-xs);\n  font-weight: 700;\n  letter-spacing: 0.08em;\n}\n\n.lg-list__item {\n  display: flex;\n  align-items: center;\n  gap: var(--lg-space-3);\n  width: 100%;\n  padding: var(--lg-space-3) var(--lg-space-4);\n  border: 0;\n  border-bottom: 1px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 0.4));\n  background: transparent;\n  color: var(--lg-color-text);\n  font: inherit;\n  font-size: var(--lg-font-size-md);\n  text-align: left;\n  transition: background-color var(--lg-duration-fast) var(--lg-ease-standard);\n}\n\n.lg-list__item:last-child {\n  border-bottom: 0;\n}\n\n.lg-list__item--clickable {\n  cursor: pointer;\n}\n.lg-list__item--clickable:hover {\n  background: color-mix(in srgb, var(--lg-color-surface) 34%, transparent);\n}\n.lg-list__item--clickable:active {\n  background: color-mix(in srgb, var(--lg-color-surface) 48%, transparent);\n}\n.lg-list__item--clickable:focus-visible {\n  outline: 2.5px solid var(--lg-color-accent);\n  outline-offset: -2.5px;\n}\n\n.lg-list__item--danger {\n  color: var(--lg-color-danger);\n}\n\n.lg-list__icon {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 32px;\n  height: 32px;\n  border-radius: var(--lg-radius-xs);\n  background: color-mix(in srgb, var(--lg-color-surface) 46%, transparent);\n  color: var(--lg-color-text-secondary);\n  font-size: var(--lg-font-size-md);\n}\n\n.lg-list__text {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.lg-list__meta {\n  flex: none;\n  color: var(--lg-color-text-secondary);\n  font-size: var(--lg-font-size-sm);\n  font-variant-numeric: tabular-nums;\n}\n\n.lg-list__chevron {\n  flex: none;\n  color: var(--lg-color-text-secondary);\n  opacity: 0.7;\n}\n\n/**\n * 自动补全组件\n * 结构：.lg-autocomplete > input.lg-input.lg-autocomplete__input + .lg-autocomplete__menu\n * 菜单为悬浮玻璃面板，--open 时展开；项 __item--active 为键盘高亮态，\n * 展开与键盘导航由 autocomplete.js 维护。\n */\n\n.lg-autocomplete {\n  position: relative;\n}\n\n.lg-autocomplete__input {\n  width: 100%;\n}\n\n.lg-autocomplete__menu {\n  position: absolute;\n  top: calc(100% + 8px);\n  left: 0;\n  right: 0;\n  z-index: 50;\n  padding: var(--lg-space-1);\n  border-radius: var(--lg-radius-sm);\n  background: color-mix(in srgb, var(--lg-color-surface) 76%, transparent);\n  -webkit-backdrop-filter: blur(24px) saturate(185%);\n  backdrop-filter: blur(24px) saturate(185%);\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, var(--lg-inner-highlight)),\n    0 24px 56px -24px rgba(var(--lg-shadow-color), calc(var(--lg-shadow-strength) * 1.2));\n  opacity: 0;\n  transform: translateY(-6px) scale(0.98);\n  transform-origin: top center;\n  pointer-events: none;\n  transition:\n    opacity var(--lg-duration-fast) var(--lg-ease-out),\n    transform var(--lg-duration-base) var(--lg-spring-base);\n}\n\n.lg-autocomplete--open .lg-autocomplete__menu {\n  opacity: 1;\n  transform: translateY(0) scale(1);\n  pointer-events: auto;\n}\n\n.lg-autocomplete__item {\n  display: flex;\n  align-items: center;\n  gap: var(--lg-space-2);\n  width: 100%;\n  padding: var(--lg-space-2) var(--lg-space-3);\n  border: 0;\n  border-radius: var(--lg-radius-xs);\n  background: transparent;\n  color: var(--lg-color-text);\n  font: inherit;\n  font-size: var(--lg-font-size-sm);\n  text-align: left;\n  cursor: pointer;\n}\n\n.lg-autocomplete__item--active,\n.lg-autocomplete__item:hover {\n  background: var(--lg-color-accent-soft);\n  color: var(--lg-color-accent);\n}\n\n.lg-autocomplete__item mark {\n  background: transparent;\n  color: inherit;\n  font-weight: 700;\n}\n\n/**\n * 验证码输入组件\n * 结构：.lg-otp > input.lg-otp__cell × N\n * 每格一枚玻璃凹槽；焦点格强调色光环；自动跳格与粘贴分发由 otp.js 处理。\n */\n\n.lg-otp {\n  display: inline-flex;\n  gap: var(--lg-space-2);\n}\n\n.lg-otp__cell {\n  width: 46px;\n  height: 54px;\n  padding: 0;\n  border-radius: var(--lg-radius-sm);\n  border: 1.5px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 0.9));\n  background: var(--lg-field-fill);\n  -webkit-backdrop-filter: blur(14px) saturate(165%);\n  backdrop-filter: blur(14px) saturate(165%);\n  box-shadow:\n    inset 0 1px 2px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.6)),\n    inset 0 -1px 1px rgba(255, 255, 255, 0.12);\n  color: var(--lg-color-text);\n  font: inherit;\n  font-size: var(--lg-font-size-xl);\n  font-weight: 700;\n  text-align: center;\n  caret-color: var(--lg-color-accent);\n  transition:\n    border-color var(--lg-duration-fast) var(--lg-ease-standard),\n    box-shadow var(--lg-duration-base) var(--lg-ease-out),\n    transform var(--lg-duration-fast) var(--lg-spring-fast);\n}\n\n.lg-otp__cell:focus {\n  outline: none;\n  border-color: var(--lg-color-accent);\n  box-shadow:\n    inset 0 1px 2px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.6)),\n    0 0 0 4px var(--lg-color-accent-soft);\n  transform: translateY(-2px);\n}\n\n.lg-otp__cell:not(:placeholder-shown) {\n  border-color: color-mix(in srgb, var(--lg-color-accent) 45%, transparent);\n}\n\n.lg-otp__cell:disabled {\n  opacity: 0.5;\n}\n\n/**\n * 数字步进器组件\n * 结构：.lg-number-input > __step（减）+ __value（input）+ __step（加）\n * 一体化玻璃容器；按钮长按连发由 number-input.js 处理。\n */\n\n.lg-number-input {\n  display: inline-flex;\n  align-items: stretch;\n  border-radius: var(--lg-radius-sm);\n  background: var(--lg-field-fill);\n  -webkit-backdrop-filter: blur(14px) saturate(165%);\n  backdrop-filter: blur(14px) saturate(165%);\n  border: 1.5px solid rgba(255, 255, 255, calc(var(--lg-edge-light) * 0.9));\n  box-shadow: inset 0 1px 2px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.6));\n  overflow: hidden;\n}\n\n.lg-number-input:focus-within {\n  border-color: var(--lg-color-accent);\n  box-shadow:\n    inset 0 1px 2px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.6)),\n    0 0 0 4px var(--lg-color-accent-soft);\n}\n\n.lg-number-input__step {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 44px;\n  min-height: 44px;\n  padding: 0;\n  border: 0;\n  background: transparent;\n  color: var(--lg-color-text);\n  font-size: var(--lg-font-size-lg);\n  font-weight: 600;\n  line-height: 1;\n  cursor: pointer;\n  user-select: none;\n  transition:\n    background-color var(--lg-duration-fast) var(--lg-ease-standard),\n    transform var(--lg-duration-fast) var(--lg-spring-fast);\n}\n\n.lg-number-input__step:hover {\n  background: color-mix(in srgb, var(--lg-color-surface) 40%, transparent);\n}\n.lg-number-input__step:active {\n  background: color-mix(in srgb, var(--lg-color-accent) 24%, transparent);\n  transform: scale(0.9);\n}\n.lg-number-input__step:disabled {\n  opacity: 0.4;\n  cursor: not-allowed;\n}\n\n.lg-number-input__value {\n  width: 64px;\n  padding: 0;\n  border: 0;\n  background: transparent;\n  color: var(--lg-color-text);\n  font: inherit;\n  font-size: var(--lg-font-size-md);\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n  text-align: center;\n  -moz-appearance: textfield;\n  appearance: textfield;\n}\n.lg-number-input__value:focus {\n  outline: none;\n}\n.lg-number-input__value::-webkit-outer-spin-button,\n.lg-number-input__value::-webkit-inner-spin-button {\n  -webkit-appearance: none;\n  margin: 0;\n}\n\n.lg-number-input__value:disabled {\n  opacity: 0.5;\n}\n\n/**\n * 轮播组件\n * 结构：.lg-carousel > __track > __slide × N + __nav（prev/next）+ __dots\n * 轨道以 transform 平移切换；圆点与箭头由 carousel.js 驱动。\n */\n\n.lg-carousel {\n  position: relative;\n  border-radius: var(--lg-radius-md);\n  overflow: hidden;\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  box-shadow: 0 20px 48px -26px rgba(var(--lg-shadow-color), var(--lg-shadow-strength));\n}\n\n.lg-carousel__track {\n  display: flex;\n  transition: transform var(--lg-duration-slow) var(--lg-ease-out);\n  will-change: transform;\n}\n\n.lg-carousel__slide {\n  flex: none;\n  width: 100%;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  min-height: 180px;\n  padding: var(--lg-space-5);\n  background:\n    linear-gradient(\n      135deg,\n      color-mix(in srgb, var(--lg-color-surface) 52%, transparent),\n      color-mix(in srgb, var(--lg-color-accent) 16%, transparent)\n    );\n  color: var(--lg-color-text);\n  font-size: var(--lg-font-size-lg);\n  font-weight: 700;\n  text-align: center;\n  user-select: none;\n}\n\n/* 玻璃导航箭头 */\n.lg-carousel__nav {\n  position: absolute;\n  top: 50%;\n  transform: translateY(-50%);\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 40px;\n  height: 40px;\n  padding: 0;\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  border-radius: 50%;\n  background: color-mix(in srgb, var(--lg-color-surface) 55%, transparent);\n  -webkit-backdrop-filter: blur(16px) saturate(175%);\n  backdrop-filter: blur(16px) saturate(175%);\n  color: var(--lg-color-text);\n  font-size: var(--lg-font-size-lg);\n  line-height: 1;\n  cursor: pointer;\n  transition:\n    background-color var(--lg-duration-fast) var(--lg-ease-standard),\n    transform var(--lg-duration-fast) var(--lg-spring-fast);\n}\n.lg-carousel__nav:hover {\n  background: color-mix(in srgb, var(--lg-color-surface) 72%, transparent);\n}\n.lg-carousel__nav:active {\n  transform: translateY(-50%) scale(0.88);\n}\n.lg-carousel__nav:focus-visible {\n  outline: 2.5px solid var(--lg-color-accent);\n  outline-offset: 2px;\n}\n.lg-carousel__nav--prev {\n  left: var(--lg-space-3);\n}\n.lg-carousel__nav--next {\n  right: var(--lg-space-3);\n}\n\n/* 指示圆点 */\n.lg-carousel__dots {\n  position: absolute;\n  left: 50%;\n  bottom: var(--lg-space-3);\n  transform: translateX(-50%);\n  display: flex;\n  gap: var(--lg-space-2);\n  padding: 6px 10px;\n  border-radius: var(--lg-radius-full);\n  background: color-mix(in srgb, var(--lg-color-surface) 40%, transparent);\n  -webkit-backdrop-filter: blur(14px) saturate(170%);\n  backdrop-filter: blur(14px) saturate(170%);\n}\n\n.lg-carousel__dot {\n  width: 8px;\n  height: 8px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: rgba(255, 255, 255, 0.45);\n  cursor: pointer;\n  transition:\n    background-color var(--lg-duration-fast) var(--lg-ease-standard),\n    transform var(--lg-duration-base) var(--lg-spring-base);\n}\n.lg-carousel__dot--active {\n  background: var(--lg-color-accent);\n  transform: scale(1.35);\n}\n\n/**\n * 评分组件\n * 结构：.lg-rating（data-lg-rating 记录当前值）> button.lg-rating__star × N\n * 悬停预览由 rating.js 添加 __star--hover；选中态强调色并发光。\n */\n\n.lg-rating {\n  display: inline-flex;\n  align-items: center;\n  gap: var(--lg-space-1);\n}\n\n.lg-rating__star {\n  padding: 2px;\n  border: 0;\n  background: transparent;\n  color: color-mix(in srgb, var(--lg-color-text-secondary) 55%, transparent);\n  font-size: 26px;\n  line-height: 1;\n  cursor: pointer;\n  transition:\n    color var(--lg-duration-fast) var(--lg-ease-standard),\n    transform var(--lg-duration-fast) var(--lg-spring-fast),\n    text-shadow var(--lg-duration-base) var(--lg-ease-out);\n}\n\n.lg-rating__star:hover {\n  transform: scale(1.15);\n}\n\n.lg-rating__star:active {\n  transform: scale(0.85);\n}\n\n.lg-rating__star:focus-visible {\n  outline: 2.5px solid var(--lg-color-accent);\n  outline-offset: 2px;\n  border-radius: var(--lg-radius-xs);\n}\n\n/* 选中与悬停预览：强调色 + 光晕 */\n.lg-rating__star--on,\n.lg-rating__star--hover {\n  color: var(--lg-color-accent);\n}\n.lg-rating__star--on {\n  text-shadow: 0 0 14px color-mix(in srgb, var(--lg-color-accent) 65%, transparent);\n}\n\n.lg-rating__value {\n  margin-left: var(--lg-space-2);\n  color: var(--lg-color-text-secondary);\n  font-size: var(--lg-font-size-sm);\n  font-variant-numeric: tabular-nums;\n}\n\n/**\n * 下拉菜单组件\n * 结构：.lg-dropdown > __trigger（aria-expanded）+ __menu > __item / __sep\n * 菜单悬浮玻璃面板，--open 展开；开合与键盘导航由 dropdown.js 维护。\n */\n\n.lg-dropdown {\n  position: relative;\n  display: inline-flex;\n}\n\n.lg-dropdown__trigger {\n  display: inline-flex;\n  align-items: center;\n  gap: var(--lg-space-2);\n  padding: 9px 16px;\n  border-radius: var(--lg-radius-full);\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  background: color-mix(in srgb, var(--lg-color-surface) 40%, transparent);\n  -webkit-backdrop-filter: blur(14px) saturate(165%);\n  backdrop-filter: blur(14px) saturate(165%);\n  box-shadow: inset 0 1px 1px rgba(255, 255, 255, calc(var(--lg-inner-highlight) * 0.7));\n  color: var(--lg-color-text);\n  font: inherit;\n  font-size: var(--lg-font-size-sm);\n  font-weight: 600;\n  cursor: pointer;\n  transition:\n    background-color var(--lg-duration-fast) var(--lg-ease-standard),\n    transform var(--lg-duration-fast) var(--lg-spring-fast);\n}\n.lg-dropdown__trigger:hover {\n  background: color-mix(in srgb, var(--lg-color-surface) 56%, transparent);\n}\n.lg-dropdown__trigger:active {\n  transform: scale(0.96);\n}\n.lg-dropdown__trigger:focus-visible {\n  outline: 2.5px solid var(--lg-color-accent);\n  outline-offset: 2px;\n}\n\n.lg-dropdown__caret {\n  font-size: 10px;\n  color: var(--lg-color-text-secondary);\n  transition: transform var(--lg-duration-base) var(--lg-spring-base);\n}\n.lg-dropdown--open .lg-dropdown__caret {\n  transform: rotate(180deg);\n}\n\n.lg-dropdown__menu {\n  position: absolute;\n  top: calc(100% + 8px);\n  left: 0;\n  z-index: 50;\n  min-width: 180px;\n  padding: var(--lg-space-1);\n  border-radius: var(--lg-radius-sm);\n  background: color-mix(in srgb, var(--lg-color-surface) 76%, transparent);\n  -webkit-backdrop-filter: blur(24px) saturate(185%);\n  backdrop-filter: blur(24px) saturate(185%);\n  border: 1px solid rgba(255, 255, 255, var(--lg-edge-light));\n  box-shadow:\n    inset 0 1px 1px rgba(255, 255, 255, var(--lg-inner-highlight)),\n    0 24px 56px -24px rgba(var(--lg-shadow-color), calc(var(--lg-shadow-strength) * 1.2));\n  opacity: 0;\n  transform: translateY(-6px) scale(0.98);\n  transform-origin: top left;\n  pointer-events: none;\n  transition:\n    opacity var(--lg-duration-fast) var(--lg-ease-out),\n    transform var(--lg-duration-base) var(--lg-spring-base);\n}\n\n.lg-dropdown--open .lg-dropdown__menu {\n  opacity: 1;\n  transform: translateY(0) scale(1);\n  pointer-events: auto;\n}\n\n.lg-dropdown__item {\n  display: flex;\n  align-items: center;\n  gap: var(--lg-space-2);\n  width: 100%;\n  padding: var(--lg-space-2) var(--lg-space-3);\n  border: 0;\n  border-radius: var(--lg-radius-xs);\n  background: transparent;\n  color: var(--lg-color-text);\n  font: inherit;\n  font-size: var(--lg-font-size-sm);\n  text-align: left;\n  cursor: pointer;\n}\n.lg-dropdown__item:hover,\n.lg-dropdown__item--active {\n  background: var(--lg-color-accent-soft);\n  color: var(--lg-color-accent);\n}\n.lg-dropdown__item:focus-visible {\n  outline: 2px solid var(--lg-color-accent);\n  outline-offset: -2px;\n}\n.lg-dropdown__item--danger {\n  color: var(--lg-color-danger);\n}\n.lg-dropdown__item--danger:hover {\n  background: color-mix(in srgb, var(--lg-color-danger) 14%, transparent);\n  color: var(--lg-color-danger);\n}\n\n.lg-dropdown__sep {\n  height: 1px;\n  margin: var(--lg-space-1) var(--lg-space-2);\n  background: rgba(255, 255, 255, calc(var(--lg-edge-light) * 0.7));\n}\n"
    document.head.appendChild(style)
  }
  if (!window.LG) {
    ;(function () {
/* ============================================================
 * liquid-glass-ui v1.1.2 — JS
 * iOS 液态玻璃动效 UI 组件库（构建产物，由 build.mjs 生成）
 * ============================================================ */

/**
 * 弹簧动效引擎（核心模块）
 * 提供 WAAPI 弹簧动画封装与减动效状态查询。
 * 减动效双通道：根节点 [data-lg-reduced="true"] 标记或系统 prefers-reduced-motion，
 * 任一生效时动画直接落到终态，不播放过程。
 */
(function (LG) {
  'use strict';

  var reducedQuery = null;
  try {
    reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  } catch (e) {
    reducedQuery = null;
  }

  /** 当前是否处于减动效模式 */
  function isReduced() {
    if (document.documentElement.dataset.lgReduced === 'true') return true;
    return !!(reducedQuery && reducedQuery.matches);
  }

  /**
   * WAAPI 弹簧动画封装
   * @param {Element} el 目标元素
   * @param {Array} keyframes 关键帧数组
   * @param {Object} opts { duration, easing, fill }
   * @returns {Animation|null} 减动效模式下返回 null（调用方需自行落终态）
   */
  function animate(el, keyframes, opts) {
    opts = opts || {};
    if (!el || typeof el.animate !== 'function' || isReduced()) return null;
    var anim = el.animate(keyframes, {
      duration: opts.duration != null ? opts.duration : 340,
      easing: opts.easing || 'cubic-bezier(0.22, 1.4, 0.36, 1)',
      fill: opts.fill || 'none',
    });
    return anim;
  }

  /**
   * 按压回弹：pointerdown 轻微压缩，抬起时弹簧过冲回弹。
   * 用于未自带 :active 压缩样式的元素（卡片、玻璃块等）。
   */
  function pressify(el) {
    if (!el || el.__lgPressified) return;
    el.__lgPressified = true;
    el.addEventListener('pointerdown', function () {
      if (isReduced()) return;
      animate(el, [
        { transform: 'scale(1)' },
        { transform: 'scale(0.97)' },
      ], { duration: 120, easing: 'ease-out' });
    });
    var release = function () {
      if (isReduced()) return;
      animate(el, [
        { transform: 'scale(0.97)' },
        { transform: 'scale(1.012)' },
        { transform: 'scale(1)' },
      ], { duration: 420, easing: 'cubic-bezier(0.22, 1.4, 0.36, 1)' });
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
  }

  LG.spring = {
    isReduced: isReduced,
    animate: animate,
    pressify: pressify,
  };
})(window.LG = window.LG || {});

/**
 * 光源跟随模块（核心模块）
 * 为带 [data-lg-light] 标记的玻璃元素更新镜面高光坐标：
 *  - PC：pointermove 按指针在元素内的相对位置写入 --lg-light-x / --lg-light-y
 *  - 移动端：deviceorientation 陀螺仪倾角映射光源方向（iOS 需用户手势授权，静默处理）
 * 写入的是内联样式，优先级高于 :root 令牌默认值。
 */
(function (LG) {
  'use strict';

  var rafPending = null;
  var pendingEvents = [];

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  /** 将事件批次写入对应元素的光源坐标 */
  function flush() {
    rafPending = null;
    var batch = pendingEvents;
    pendingEvents = [];
    for (var i = 0; i < batch.length; i++) {
      var item = batch[i];
      var el = item.el;
      var rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      var x = clamp(((item.clientX - rect.left) / rect.width) * 100, -20, 120);
      var y = clamp(((item.clientY - rect.top) / rect.height) * 100, -20, 120);
      el.style.setProperty('--lg-light-x', x.toFixed(1) + '%');
      el.style.setProperty('--lg-light-y', y.toFixed(1) + '%');
    }
  }

  function onPointerMove(e) {
    var el = e.currentTarget;
    pendingEvents.push({ el: el, clientX: e.clientX, clientY: e.clientY });
    if (rafPending == null) {
      rafPending = window.requestAnimationFrame(flush);
    }
  }

  /** 陀螺仪：gamma 左右倾角映射横向光源，beta 前后倾角映射纵向光源 */
  function onDeviceOrientation(e) {
    if (e.gamma == null && e.beta == null) return;
    var gamma = clamp(e.gamma || 0, -45, 45);
    var beta = clamp((e.beta == null ? 45 : e.beta) - 45, -45, 45);
    var x = clamp(50 + gamma * 1.6, 0, 100);
    var y = clamp(20 + beta * 1.2, -20, 80);
    var els = document.querySelectorAll('[data-lg-light]');
    for (var i = 0; i < els.length; i++) {
      els[i].style.setProperty('--lg-light-x', x.toFixed(1) + '%');
      els[i].style.setProperty('--lg-light-y', y.toFixed(1) + '%');
    }
  }

  /** iOS 13+ 陀螺仪需要用户手势内请求授权，失败或不需要时静默跳过 */
  function requestGyroPermission() {
    var DOE = window.DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission === 'function') {
      DOE.requestPermission().then(function (state) {
        if (state === 'granted') {
          window.addEventListener('deviceorientation', onDeviceOrientation);
        }
      }).catch(function () { /* 用户拒绝或不可用，保持默认光源 */ });
    }
  }

  function init(root) {
    root = root || document;
    var els = root.querySelectorAll('[data-lg-light]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.__lgLightBound) continue;
      el.__lgLightBound = true;
      el.addEventListener('pointermove', onPointerMove);
    }
    // 非 iOS 权限模型直接监听；iOS 在首次触摸时再请求授权
    var DOE = window.DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission !== 'function') {
      window.addEventListener('deviceorientation', onDeviceOrientation);
    } else if (!window.__lgGyroGestureBound) {
      window.__lgGyroGestureBound = true;
      window.addEventListener('touchend', function onTouch() {
        window.removeEventListener('touchend', onTouch);
        requestGyroPermission();
      }, { once: true });
    }
  }

  LG.lightSource = { init: init };
})(window.LG = window.LG || {});

/**
 * 主题模块（核心模块）
 * 职责：
 *  1. 初始化 data-theme（localStorage 记忆 > 系统 prefers-color-scheme > 浅色）
 *  2. [data-lg-theme-toggle] 点击切换深浅主题并持久化
 *  3. [data-lg-reduced-toggle] 切换减动效标记 [data-lg-reduced="true"]（与系统偏好等效）
 *  4. [data-lg-accent] 切换强调色预设（data-accent）
 * 系统 prefers-reduced-motion 变化时同步根节点标记，保证 CSS 降级通道始终一致。
 */
(function (LG) {
  'use strict';

  var KEY_THEME = 'lg-theme';
  var KEY_REDUCED = 'lg-reduced';
  var KEY_ACCENT = 'lg-accent';

  function store(key, value) {
    try {
      if (value == null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch (e) { /* 隐私模式下忽略 */ }
  }

  function load(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function systemDark() {
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch (e) {
      return false;
    }
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
  }

  function currentTheme() {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function applyReduced(on) {
    document.documentElement.dataset.lgReduced = on ? 'true' : 'false';
  }

  function init(root) {
    root = root || document;

    /* 初始主题：记忆优先，其次系统偏好 */
    var saved = load(KEY_THEME);
    applyTheme(saved === 'dark' || saved === 'light' ? saved : systemDark() ? 'dark' : 'light');

    /* 减动效：系统偏好写入标记，应用内开关可覆盖并记忆 */
    var mq = null;
    try {
      mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    } catch (e) {
      mq = null;
    }
    var savedReduced = load(KEY_REDUCED);
    if (savedReduced != null) {
      applyReduced(savedReduced === 'true');
    } else if (mq) {
      applyReduced(mq.matches);
    }
    if (mq) {
      var onSystemReduced = function (e) {
        if (load(KEY_REDUCED) == null) applyReduced(e.matches);
      };
      if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onSystemReduced);
      else if (typeof mq.addListener === 'function') mq.addListener(onSystemReduced);
    }

    /* 强调色预设 */
    var savedAccent = load(KEY_ACCENT);
    if (savedAccent) document.documentElement.dataset.accent = savedAccent;

    /* 主题切换按钮 */
    var toggles = root.querySelectorAll('[data-lg-theme-toggle]');
    for (var i = 0; i < toggles.length; i++) {
      if (toggles[i].__lgThemeBound) continue;
      toggles[i].__lgThemeBound = true;
      toggles[i].addEventListener('click', function () {
        var next = currentTheme() === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        store(KEY_THEME, next);
      });
    }

    /* 减动效开关 */
    var reducedToggles = root.querySelectorAll('[data-lg-reduced-toggle]');
    for (var j = 0; j < reducedToggles.length; j++) {
      if (reducedToggles[j].__lgReducedBound) continue;
      reducedToggles[j].__lgReducedBound = true;
      reducedToggles[j].addEventListener('click', function () {
        var next = document.documentElement.dataset.lgReduced !== 'true';
        applyReduced(next);
        store(KEY_REDUCED, next ? 'true' : 'false');
      });
    }

    /* 强调色切换 */
    var accents = root.querySelectorAll('[data-lg-accent]');
    for (var k = 0; k < accents.length; k++) {
      if (accents[k].__lgAccentBound) continue;
      accents[k].__lgAccentBound = true;
      accents[k].addEventListener('click', function () {
        var name = this.getAttribute('data-lg-accent') || '';
        if (name) {
          document.documentElement.dataset.accent = name;
          store(KEY_ACCENT, name);
        } else {
          /* 空值表示恢复默认强调色 */
          delete document.documentElement.dataset.accent;
          store(KEY_ACCENT, null);
        }
      });
    }
  }

  LG.theme = {
    init: init,
    get current() { return currentTheme(); },
    set: function (theme) {
      applyTheme(theme === 'dark' ? 'dark' : 'light');
      store(KEY_THEME, theme === 'dark' ? 'dark' : 'light');
    },
    setReduced: function (on) {
      applyReduced(!!on);
      store(KEY_REDUCED, on ? 'true' : 'false');
    },
  };
})(window.LG = window.LG || {});

/**
 * 标签页行为模块
 * 点击 .lg-tabs__item 切换 aria-selected 与 --active 类，
 * 液态玻璃指示器 .lg-tabs__indicator 以 FLIP 方式弹簧滑动至目标项。
 * 键盘：左右方向键在标签间移动（roving tabindex）。
 */
(function (LG) {
  'use strict';

  var SPRING = 'cubic-bezier(0.22, 1.4, 0.36, 1)';

  /** 将指示器移动到目标项：先量后动（FLIP），WAAPI 弹簧过渡 */
  function moveIndicator(indicator, item, animated) {
    if (!indicator || !item) return;
    var left = item.offsetLeft;
    var width = item.offsetWidth;
    var prevTransform = indicator.style.transform || 'translateX(0px)';
    indicator.style.width = width + 'px';
    indicator.style.transform = 'translateX(' + left + 'px)';
    if (animated && LG.spring && !LG.spring.isReduced()) {
      LG.spring.animate(indicator, [
        { transform: prevTransform },
        { transform: 'translateX(' + left + 'px)' },
      ], { duration: 460, easing: SPRING });
    }
  }

  function activate(tabs, item, animated) {
    var items = tabs.querySelectorAll('.lg-tabs__item');
    for (var i = 0; i < items.length; i++) {
      var active = items[i] === item;
      items[i].classList.toggle('lg-tabs__item--active', active);
      items[i].setAttribute('aria-selected', active ? 'true' : 'false');
      items[i].setAttribute('tabindex', active ? '0' : '-1');
    }
    var panelId = item.getAttribute('aria-controls');
    if (panelId) {
      var panels = tabs.querySelectorAll('.lg-tabs__panel');
      for (var j = 0; j < panels.length; j++) {
        panels[j].hidden = panels[j].id !== panelId;
      }
    }
    moveIndicator(tabs.querySelector('.lg-tabs__indicator'), item, animated);
    tabs.dispatchEvent(new CustomEvent('lg-tabs-change', {
      detail: { index: Array.prototype.indexOf.call(items, item), item: item },
      bubbles: true,
    }));
  }

  function bindTabs(tabs) {
    if (tabs.__lgTabsBound) return;
    tabs.__lgTabsBound = true;

    var items = tabs.querySelectorAll('.lg-tabs__item');
    if (!items.length) return;

    /* 初始化：确保有且仅有一个激活项，指示器归位（不播放动画） */
    var activeItem = null;
    for (var i = 0; i < items.length; i++) {
      if (items[i].getAttribute('aria-selected') === 'true' ||
          items[i].classList.contains('lg-tabs__item--active')) {
        activeItem = items[i];
      }
    }
    if (!activeItem) activeItem = items[0];
    activate(tabs, activeItem, false);

    tabs.addEventListener('click', function (e) {
      var item = e.target.closest('.lg-tabs__item');
      if (!item || !tabs.contains(item)) return;
      if (item.classList.contains('lg-tabs__item--active')) return;
      activate(tabs, item, true);
    });

    /* 方向键切换（roving tabindex 惯例） */
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var current = e.target.closest('.lg-tabs__item');
      if (!current) return;
      var list = Array.prototype.slice.call(tabs.querySelectorAll('.lg-tabs__item'));
      var idx = list.indexOf(current);
      var next = e.key === 'ArrowRight'
        ? list[(idx + 1) % list.length]
        : list[(idx - 1 + list.length) % list.length];
      next.focus();
      activate(tabs, next, true);
      e.preventDefault();
    });

    /* 视口变化时指示器重新归位 */
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var act = tabs.querySelector('.lg-tabs__item--active');
        moveIndicator(tabs.querySelector('.lg-tabs__indicator'), act, false);
      }, 150);
    });
  }

  function init(root) {
    root = root || document;
    var tabsList = root.querySelectorAll('.lg-tabs');
    for (var i = 0; i < tabsList.length; i++) bindTabs(tabsList[i]);
  }

  LG.tabs = { init: init };
})(window.LG = window.LG || {});

/**
 * 分段控制行为模块
 * 点击 .lg-segmented__option 切换 aria-pressed 与 --active 类，
 * 玻璃指示块 .lg-segmented__indicator 弹簧滑动至目标段。
 */
(function (LG) {
  'use strict';

  var SPRING = 'cubic-bezier(0.22, 1.4, 0.36, 1)';

  function moveIndicator(indicator, option, animated) {
    if (!indicator || !option) return;
    var left = option.offsetLeft;
    var width = option.offsetWidth;
    var prevTransform = indicator.style.transform || 'translateX(0px)';
    indicator.style.width = width + 'px';
    indicator.style.transform = 'translateX(' + left + 'px)';
    if (animated && LG.spring && !LG.spring.isReduced()) {
      LG.spring.animate(indicator, [
        { transform: prevTransform },
        { transform: 'translateX(' + left + 'px)' },
      ], { duration: 420, easing: SPRING });
    }
  }

  function activate(group, option, animated) {
    var options = group.querySelectorAll('.lg-segmented__option');
    for (var i = 0; i < options.length; i++) {
      var active = options[i] === option;
      options[i].classList.toggle('lg-segmented__option--active', active);
      options[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    moveIndicator(group.querySelector('.lg-segmented__indicator'), option, animated);
    group.dispatchEvent(new CustomEvent('lg-segmented-change', {
      detail: { value: option.getAttribute('data-value') || option.textContent.trim(), option: option },
      bubbles: true,
    }));
  }

  function bindGroup(group) {
    if (group.__lgSegmentedBound) return;
    group.__lgSegmentedBound = true;

    var options = group.querySelectorAll('.lg-segmented__option');
    if (!options.length) return;

    var activeOption = null;
    for (var i = 0; i < options.length; i++) {
      if (options[i].getAttribute('aria-pressed') === 'true' ||
          options[i].classList.contains('lg-segmented__option--active')) {
        activeOption = options[i];
      }
    }
    if (!activeOption) activeOption = options[0];
    activate(group, activeOption, false);

    group.addEventListener('click', function (e) {
      var option = e.target.closest('.lg-segmented__option');
      if (!option || !group.contains(option)) return;
      if (option.classList.contains('lg-segmented__option--active')) return;
      activate(group, option, true);
    });
  }

  function init(root) {
    root = root || document;
    var groups = root.querySelectorAll('.lg-segmented');
    for (var i = 0; i < groups.length; i++) bindGroup(groups[i]);
  }

  LG.segmented = { init: init };
})(window.LG = window.LG || {});

/**
 * 开关行为模块
 * 点击（或键盘 Enter/Space，button 原生支持）翻转 aria-checked，
 * 轨道与拨块样式由 [aria-checked] 选择器驱动，JS 只维护状态并广播事件。
 */
(function (LG) {
  'use strict';

  function toggle(el) {
    if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    var next = el.getAttribute('aria-checked') !== 'true';
    el.setAttribute('aria-checked', next ? 'true' : 'false');
    el.dispatchEvent(new CustomEvent('lg-switch-change', {
      detail: { checked: next },
      bubbles: true,
    }));
  }

  function bind(el) {
    if (el.__lgSwitchBound) return;
    el.__lgSwitchBound = true;
    /* 初始状态归一：无 aria-checked 时视为关闭 */
    if (el.getAttribute('aria-checked') == null) el.setAttribute('aria-checked', 'false');
    el.addEventListener('click', function () { toggle(el); });
  }

  function init(root) {
    root = root || document;
    var els = root.querySelectorAll('.lg-switch');
    for (var i = 0; i < els.length; i++) bind(els[i]);
  }

  LG.switch = { init: init };
})(window.LG = window.LG || {});

/**
 * 滑块行为模块
 * 原生 input[type=range] 负责交互（鼠标拖拽、触控、键盘方向键），
 * 本模块同步液轨填充宽度、拨头位置与 .lg-slider__value 数值文本。
 */
(function (LG) {
  'use strict';

  function percent(input) {
    var min = parseFloat(input.min || '0');
    var max = parseFloat(input.max || '100');
    var val = parseFloat(input.value || '0');
    if (max === min) return 0;
    return ((val - min) / (max - min)) * 100;
  }

  function sync(group) {
    var input = group.querySelector('.lg-slider__input');
    if (!input) return;
    var pct = percent(input);
    var fill = group.querySelector('.lg-slider__fill');
    var thumb = group.querySelector('.lg-slider__thumb');
    var valueEl = group.querySelector('.lg-slider__value');
    if (fill) fill.style.width = pct + '%';
    if (thumb) thumb.style.left = pct + '%';
    if (valueEl) {
      var unit = input.getAttribute('data-unit') || '';
      valueEl.textContent = input.value + unit;
    }
  }

  function bind(group) {
    if (group.__lgSliderBound) return;
    group.__lgSliderBound = true;
    var input = group.querySelector('.lg-slider__input');
    if (!input) return;
    if (input.max == null || input.max === '') input.max = '100';
    if (input.min == null || input.min === '') input.min = '0';
    if (input.step == null || input.step === '') input.step = '1';

    input.addEventListener('input', function () {
      sync(group);
      group.dispatchEvent(new CustomEvent('lg-slider-change', {
        detail: { value: input.value },
        bubbles: true,
      }));
    });
    sync(group);
  }

  function init(root) {
    root = root || document;
    var groups = root.querySelectorAll('.lg-slider');
    for (var i = 0; i < groups.length; i++) bind(groups[i]);
  }

  LG.slider = { init: init };
})(window.LG = window.LG || {});

/**
 * 弹窗行为模块
 * [data-lg-modal-open="选择器"] 打开对应弹窗；
 * 关闭途径：面板外点击（遮罩）、[data-lg-modal-close]、ESC 键。
 * 打开时锁定页面滚动并将焦点移入面板，关闭后还原焦点。
 */
(function (LG) {
  'use strict';

  var openStack = [];

  function lockScroll(locked) {
    document.body.style.overflow = locked ? 'hidden' : '';
  }

  function open(modal) {
    if (!modal || modal.dataset.open === 'true') return;
    modal.__lgPrevFocus = document.activeElement;
    modal.dataset.open = 'true';
    lockScroll(true);
    var panel = modal.querySelector('.lg-modal__panel');
    if (panel) {
      if (!panel.hasAttribute('tabindex')) panel.setAttribute('tabindex', '-1');
      panel.focus({ preventScroll: true });
    }
    modal.dispatchEvent(new CustomEvent('lg-modal-open', { bubbles: true }));
    openStack.push(modal);
  }

  function close(modal) {
    if (!modal || modal.dataset.open !== 'true') return;
    modal.dataset.open = 'false';
    var idx = openStack.indexOf(modal);
    if (idx >= 0) openStack.splice(idx, 1);
    if (!openStack.length) lockScroll(false);
    if (modal.__lgPrevFocus && typeof modal.__lgPrevFocus.focus === 'function') {
      modal.__lgPrevFocus.focus({ preventScroll: true });
    }
    modal.dispatchEvent(new CustomEvent('lg-modal-close', { bubbles: true }));
  }

  function bindModal(modal) {
    if (modal.__lgModalBound) return;
    modal.__lgModalBound = true;

    /* 面板外点击关闭；面板内带 data-lg-modal-close 的按钮关闭 */
    modal.addEventListener('click', function (e) {
      if (e.target.closest('[data-lg-modal-close]')) {
        close(modal);
        return;
      }
      if (e.target.closest('.lg-modal__panel')) return;
      close(modal);
    });
  }

  function init(root) {
    root = root || document;

    var modals = root.querySelectorAll('.lg-modal');
    for (var i = 0; i < modals.length; i++) bindModal(modals[i]);

    /* 打开触发器 */
    var openers = root.querySelectorAll('[data-lg-modal-open]');
    for (var j = 0; j < openers.length; j++) {
      if (openers[j].__lgModalOpenBound) continue;
      openers[j].__lgModalOpenBound = true;
      openers[j].addEventListener('click', function () {
        var sel = this.getAttribute('data-lg-modal-open');
        var modal = sel && sel !== '' ? document.querySelector(sel) : null;
        if (!modal) {
          modal = document.querySelectorAll('.lg-modal')[0] || null;
        }
        open(modal);
      });
    }

    /* ESC 关闭最上层弹窗 */
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !openStack.length) return;
      close(openStack[openStack.length - 1]);
    });
  }

  LG.modal = { init: init, open: open, close: close };
})(window.LG = window.LG || {});

/**
 * 底部抽屉行为模块
 * [data-lg-sheet-open="选择器"] 打开抽屉；
 * 关闭途径：点击遮罩、[data-lg-sheet-close]、ESC 键、拖拽指示条下滑。
 */
(function (LG) {
  'use strict';

  var activeSheet = null;

  function lockScroll(locked) {
    document.body.style.overflow = locked ? 'hidden' : '';
  }

  function open(sheet) {
    if (!sheet || sheet.dataset.open === 'true') return;
    sheet.__lgPrevFocus = document.activeElement;
    sheet.dataset.open = 'true';
    lockScroll(true);
    activeSheet = sheet;
    sheet.dispatchEvent(new CustomEvent('lg-sheet-open', { bubbles: true }));
  }

  function close(sheet) {
    if (!sheet || sheet.dataset.open !== 'true') return;
    sheet.dataset.open = 'false';
    if (activeSheet === sheet) activeSheet = null;
    lockScroll(false);
    if (sheet.__lgPrevFocus && typeof sheet.__lgPrevFocus.focus === 'function') {
      sheet.__lgPrevFocus.focus({ preventScroll: true });
    }
    sheet.dispatchEvent(new CustomEvent('lg-sheet-close', { bubbles: true }));
  }

  /** 拖拽指示条：下滑超过阈值关闭抽屉（触控与鼠标通用） */
  function bindGrabber(sheet) {
    var grabber = sheet.querySelector('.lg-sheet__grabber');
    var panel = sheet.querySelector('.lg-sheet__panel');
    if (!grabber || !panel) return;
    var startY = null;
    var currentDy = 0;

    grabber.addEventListener('pointerdown', function (e) {
      startY = e.clientY;
      currentDy = 0;
      panel.style.transition = 'none';
      grabber.setPointerCapture(e.pointerId);
    });
    grabber.addEventListener('pointermove', function (e) {
      if (startY == null) return;
      currentDy = Math.max(0, e.clientY - startY);
      panel.style.transform = 'translateY(' + currentDy + 'px)';
    });
    var finish = function () {
      if (startY == null) return;
      startY = null;
      panel.style.transition = '';
      panel.style.transform = '';
      if (currentDy > 90) close(sheet);
      currentDy = 0;
    };
    grabber.addEventListener('pointerup', finish);
    grabber.addEventListener('pointercancel', finish);
  }

  function bindSheet(sheet) {
    if (sheet.__lgSheetBound) return;
    sheet.__lgSheetBound = true;

    sheet.addEventListener('click', function (e) {
      if (e.target.closest('[data-lg-sheet-close]')) {
        close(sheet);
        return;
      }
      if (e.target.closest('.lg-sheet__panel')) return;
      close(sheet); /* 点击遮罩区域 */
    });

    bindGrabber(sheet);
  }

  function init(root) {
    root = root || document;

    var sheets = root.querySelectorAll('.lg-sheet');
    for (var i = 0; i < sheets.length; i++) bindSheet(sheets[i]);

    var openers = root.querySelectorAll('[data-lg-sheet-open]');
    for (var j = 0; j < openers.length; j++) {
      if (openers[j].__lgSheetOpenBound) continue;
      openers[j].__lgSheetOpenBound = true;
      openers[j].addEventListener('click', function () {
        var sel = this.getAttribute('data-lg-sheet-open');
        var sheet = sel && sel !== '' ? document.querySelector(sel) : null;
        if (!sheet) sheet = document.querySelectorAll('.lg-sheet')[0] || null;
        open(sheet);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && activeSheet) close(activeSheet);
    });
  }

  LG.sheet = { init: init, open: open, close: close };
})(window.LG = window.LG || {});

/**
 * Toast 通知模块
 * LG.toast.show({ title, desc, type, duration }) 向 .lg-toast-stack 注入玻璃通知，
 * 到期自动播放退场动画并移除；超过上限时挤掉最旧一条。
 * [data-lg-toast-demo] 按钮点击触发演示通知（属性值可选 "标题|描述"）。
 */
(function (LG) {
  'use strict';

  var MAX_STACK = 4;
  var DEFAULT_DURATION = 2600;
  var EXIT_MS = 240;

  var ICONS = { success: '✓', error: '✕', warning: '!', info: 'i' };

  function getStack() {
    var stack = document.querySelector('.lg-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'lg-toast-stack';
      document.body.appendChild(stack);
    }
    return stack;
  }

  function dismiss(toast) {
    if (!toast || toast.__lgToastOut) return;
    toast.__lgToastOut = true;
    if (toast.__lgTimer) clearTimeout(toast.__lgTimer);
    toast.classList.add('lg-toast--out');
    setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, LG.spring && LG.spring.isReduced() ? 20 : EXIT_MS);
  }

  function show(options) {
    options = options || {};
    var type = ICONS[options.type] ? options.type : 'success';
    var stack = getStack();

    /* 超出上限：移除最旧 */
    var existing = stack.querySelectorAll('.lg-toast');
    if (existing.length >= MAX_STACK) dismiss(existing[0]);

    var toast = document.createElement('div');
    toast.className = 'lg-toast lg-glass lg-toast--' + type;
    toast.setAttribute('role', 'status');

    var icon = document.createElement('span');
    icon.className = 'lg-toast__icon';
    icon.textContent = ICONS[type];
    icon.setAttribute('aria-hidden', 'true');

    var content = document.createElement('div');
    content.className = 'lg-toast__content';
    var title = document.createElement('div');
    title.className = 'lg-toast__title';
    title.textContent = options.title || '操作成功';
    content.appendChild(title);
    if (options.desc) {
      var desc = document.createElement('div');
      desc.className = 'lg-toast__desc';
      desc.textContent = options.desc;
      content.appendChild(desc);
    }

    var closeBtn = document.createElement('button');
    closeBtn.className = 'lg-toast__close';
    closeBtn.type = 'button';
    closeBtn.textContent = '✕';
    closeBtn.setAttribute('aria-label', '关闭通知');
    closeBtn.addEventListener('click', function () { dismiss(toast); });

    toast.appendChild(icon);
    toast.appendChild(content);
    toast.appendChild(closeBtn);
    stack.appendChild(toast);

    var duration = options.duration != null ? options.duration : DEFAULT_DURATION;
    if (duration > 0) {
      toast.__lgTimer = setTimeout(function () { dismiss(toast); }, duration);
    }
    return toast;
  }

  function init(root) {
    root = root || document;
    /* 确保页面存在通知容器（演示页通常已内置） */
    if (!document.querySelector('.lg-toast-stack')) getStack();

    var demos = root.querySelectorAll('[data-lg-toast-demo]');
    for (var i = 0; i < demos.length; i++) {
      if (demos[i].__lgToastDemoBound) continue;
      demos[i].__lgToastDemoBound = true;
      demos[i].addEventListener('click', function () {
        var raw = this.getAttribute('data-lg-toast-demo') || '';
        var parts = raw.split('|');
        show({
          title: parts[0] || '操作成功',
          desc: parts[1] || '',
          type: this.getAttribute('data-lg-toast-type') || 'success',
        });
      });
    }
  }

  LG.toast = { init: init, show: show, dismiss: dismiss };
})(window.LG = window.LG || {});

/**
 * 导航栏与底部标签栏行为模块
 * 导航栏：滚动超过阈值添加 .lg-navbar--scrolled 加浓玻璃；
 *         窄视口 [data-lg-navbar-toggle] 或 .lg-navbar__toggle 展开/收起玻璃菜单。
 * 标签栏：.lg-tabbar__item 点击切换 aria-selected 与 --active。
 */
(function (LG) {
  'use strict';

  var SCROLL_THRESHOLD = 8;

  function bindNavbar(navbar) {
    if (navbar.__lgNavbarBound) return;
    navbar.__lgNavbarBound = true;

    /* 滚动加浓：rAF 节流 */
    var ticking = false;
    var update = function () {
      ticking = false;
      navbar.classList.toggle('lg-navbar--scrolled', window.scrollY > SCROLL_THRESHOLD);
    };
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    update();

    /* 窄视口菜单开合 */
    var toggle = navbar.querySelector('.lg-navbar__toggle') ||
      document.querySelector('[data-lg-navbar-toggle]');
    if (toggle) {
      toggle.addEventListener('click', function () {
        var open = navbar.classList.toggle('lg-navbar--menu-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    /* 点击菜单链接后自动收起 */
    navbar.addEventListener('click', function (e) {
      var link = e.target.closest('.lg-navbar__link');
      if (!link) return;
      var items = navbar.querySelectorAll('.lg-navbar__link');
      for (var i = 0; i < items.length; i++) {
        items[i].classList.toggle('lg-navbar__link--active', items[i] === link);
      }
      navbar.classList.remove('lg-navbar--menu-open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    });
  }

  function bindTabbar(tabbar) {
    if (tabbar.__lgTabbarBound) return;
    tabbar.__lgTabbarBound = true;

    var items = tabbar.querySelectorAll('.lg-tabbar__item');
    if (!items.length) return;

    tabbar.addEventListener('click', function (e) {
      var item = e.target.closest('.lg-tabbar__item');
      if (!item || !tabbar.contains(item)) return;
      for (var i = 0; i < items.length; i++) {
        var active = items[i] === item;
        items[i].classList.toggle('lg-tabbar__item--active', active);
        items[i].setAttribute('aria-selected', active ? 'true' : 'false');
      }
      tabbar.dispatchEvent(new CustomEvent('lg-tabbar-change', {
        detail: { index: Array.prototype.indexOf.call(items, item), item: item },
        bubbles: true,
      }));
    });
  }

  function init(root) {
    root = root || document;
    var navbars = root.querySelectorAll('.lg-navbar');
    for (var i = 0; i < navbars.length; i++) bindNavbar(navbars[i]);
    var tabbars = root.querySelectorAll('.lg-tabbar');
    for (var j = 0; j < tabbars.length; j++) bindTabbar(tabbars[j]);
  }

  LG.navbar = { init: init };
})(window.LG = window.LG || {});

/**
 * 按钮行为模块
 * [data-lg-loading-demo] 点击后进入加载态（文字隐去、中心旋转环），
 * 约 1.8 秒后自动还原；加载期间重复点击忽略。
 * 加载时长可用 data-lg-loading-duration 覆盖（毫秒）。
 */
(function (LG) {
  'use strict';

  var DEFAULT_DURATION = 1800;

  function startLoading(btn) {
    if (btn.classList.contains('lg-button--loading')) return;
    var duration = parseInt(btn.getAttribute('data-lg-loading-duration'), 10);
    if (!(duration > 0)) duration = DEFAULT_DURATION;

    btn.classList.add('lg-button--loading');
    btn.setAttribute('aria-busy', 'true');
    btn.dispatchEvent(new CustomEvent('lg-loading-start', { bubbles: true }));

    setTimeout(function () {
      btn.classList.remove('lg-button--loading');
      btn.setAttribute('aria-busy', 'false');
      btn.dispatchEvent(new CustomEvent('lg-loading-end', { bubbles: true }));
    }, duration);
  }

  function init(root) {
    root = root || document;
    var demos = root.querySelectorAll('[data-lg-loading-demo]');
    for (var i = 0; i < demos.length; i++) {
      if (demos[i].__lgLoadingDemoBound) continue;
      demos[i].__lgLoadingDemoBound = true;
      demos[i].addEventListener('click', function () {
        startLoading(this);
      });
    }
  }

  LG.button = { init: init, startLoading: startLoading };
})(window.LG = window.LG || {});

/**
 * 折叠面板行为模块
 * 点击 __header 切换所属 __item 的 data-open，并同步 aria-expanded；
 * 容器 data-lg-accordion="single" 时手风琴模式（同时只展开一项）。
 * 高度过渡由 CSS grid-template-rows 完成，JS 只维护状态并广播事件。
 */
(function (LG) {
  'use strict';

  function setOpen(item, open) {
    var header = item.querySelector('.lg-accordion__header');
    item.setAttribute('data-open', open ? 'true' : 'false');
    if (header) header.setAttribute('aria-expanded', open ? 'true' : 'false');
    item.dispatchEvent(new CustomEvent('lg-accordion-change', {
      detail: { open: open },
      bubbles: true,
    }));
  }

  function bind(root) {
    var single = root.getAttribute('data-lg-accordion') === 'single';
    var headers = root.querySelectorAll('.lg-accordion__header');
    for (var i = 0; i < headers.length; i++) {
      (function (header) {
        if (header.__lgAccordionBound) return;
        header.__lgAccordionBound = true;
        var item = header.closest('.lg-accordion__item');
        if (!item) return;
        /* 初始状态归一：未声明 data-open 视为收起 */
        if (item.getAttribute('data-open') == null) item.setAttribute('data-open', 'false');
        if (header.getAttribute('aria-expanded') == null) {
          header.setAttribute('aria-expanded', item.getAttribute('data-open') === 'true' ? 'true' : 'false');
        }
        header.addEventListener('click', function () {
          var open = item.getAttribute('data-open') !== 'true';
          if (single && open) {
            var others = root.querySelectorAll('.lg-accordion__item[data-open="true"]');
            for (var j = 0; j < others.length; j++) {
              if (others[j] !== item) setOpen(others[j], false);
            }
          }
          setOpen(item, open);
        });
      })(headers[i]);
    }
  }

  function init(root) {
    root = root || document;
    var els = root.querySelectorAll('.lg-accordion');
    for (var i = 0; i < els.length; i++) bind(els[i]);
  }

  LG.accordion = { init: init };
})(window.LG = window.LG || {});

/**
 * 标签行为模块
 * 点击 __close 后为标签附加移除动画类，动画结束移除节点并广播 lg-chip-remove；
 * 减动效模式下直接移除，不播放过程。
 */
(function (LG) {
  'use strict';

  function remove(chip) {
    var finish = function () {
      chip.dispatchEvent(new CustomEvent('lg-chip-remove', { bubbles: true }));
      if (chip.parentNode) chip.parentNode.removeChild(chip);
    };
    if (LG.spring && LG.spring.isReduced()) {
      finish();
      return;
    }
    chip.classList.add('lg-chip--removing');
    chip.addEventListener('animationend', finish, { once: true });
    /* 兜底：动画事件缺失时超时移除 */
    setTimeout(finish, 400);
  }

  function init(root) {
    root = root || document;
    var closers = root.querySelectorAll('.lg-chip__close');
    for (var i = 0; i < closers.length; i++) {
      (function (btn) {
        if (btn.__lgChipBound) return;
        btn.__lgChipBound = true;
        btn.addEventListener('click', function () {
          var chip = btn.closest('.lg-chip');
          if (chip) remove(chip);
        });
      })(closers[i]);
    }
  }

  LG.chip = { init: init };
})(window.LG = window.LG || {});

/**
 * 下拉菜单行为模块
 * 触发器点击开合菜单并维护 aria-expanded；
 * 外部点击与 Escape 关闭；方向键在菜单项间循环移动高亮。
 * 菜单项点击后关闭菜单并广播 lg-dropdown-select。
 */
(function (LG) {
  'use strict';

  function items(menu) {
    var els = menu.querySelectorAll('.lg-dropdown__item');
    return Array.prototype.slice.call(els);
  }

  function setActive(menu, list, index) {
    for (var i = 0; i < list.length; i++) {
      list[i].classList.toggle('lg-dropdown__item--active', i === index);
    }
  }

  function open(dd) {
    dd.classList.add('lg-dropdown--open');
    var trigger = dd.querySelector('.lg-dropdown__trigger');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
    setActive(dd, items(dd.querySelector('.lg-dropdown__menu')), -1);
  }

  function close(dd) {
    dd.classList.remove('lg-dropdown--open');
    var trigger = dd.querySelector('.lg-dropdown__trigger');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }

  function bind(root) {
    if (root.__lgDropdownBound) return;
    root.__lgDropdownBound = true;
    var trigger = root.querySelector('.lg-dropdown__trigger');
    var menu = root.querySelector('.lg-dropdown__menu');
    if (!trigger || !menu) return;
    if (trigger.getAttribute('aria-expanded') == null) trigger.setAttribute('aria-expanded', 'false');

    trigger.addEventListener('click', function () {
      if (root.classList.contains('lg-dropdown--open')) close(root);
      else open(root);
    });

    /* 外部点击关闭 */
    document.addEventListener('pointerdown', function (ev) {
      if (root.classList.contains('lg-dropdown--open') && !root.contains(ev.target)) close(root);
    });

    root.addEventListener('keydown', function (ev) {
      var list = items(menu);
      if (!list.length) return;
      var activeIndex = -1;
      for (var i = 0; i < list.length; i++) {
        if (list[i].classList.contains('lg-dropdown__item--active')) activeIndex = i;
      }
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        setActive(root, list, (activeIndex + 1) % list.length);
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        setActive(root, list, (activeIndex - 1 + list.length) % list.length);
      } else if (ev.key === 'Escape') {
        close(root);
        trigger.focus();
      }
    });

    menu.addEventListener('click', function (ev) {
      var item = ev.target.closest('.lg-dropdown__item');
      if (!item) return;
      root.dispatchEvent(new CustomEvent('lg-dropdown-select', {
        detail: { text: (item.textContent || '').trim() },
        bubbles: true,
      }));
      close(root);
      trigger.focus();
    });
  }

  function init(root) {
    root = root || document;
    var els = root.querySelectorAll('.lg-dropdown');
    for (var i = 0; i < els.length; i++) bind(els[i]);
  }

  LG.dropdown = { init: init };
})(window.LG = window.LG || {});

/**
 * 分页行为模块
 * 页码按钮 data-lg-page 为数字或 prev/next；点击后更新 aria-current
 * 并广播 lg-pagination-change（detail: { page }）。
 * 前后越界时按钮自动禁用。
 */
(function (LG) {
  'use strict';

  function pages(root) {
    var els = root.querySelectorAll('.lg-pagination__page[data-lg-page]');
    return Array.prototype.slice.call(els);
  }

  function render(root, current) {
    var list = pages(root);
    var max = 0;
    for (var i = 0; i < list.length; i++) {
      var v = list[i].getAttribute('data-lg-page');
      if (/^\d+$/.test(v)) max = Math.max(max, parseInt(v, 10));
    }
    for (var j = 0; j < list.length; j++) {
      var el = list[j];
      var val = el.getAttribute('data-lg-page');
      if (val === 'prev') el.disabled = current <= 1;
      else if (val === 'next') el.disabled = current >= max;
      else if (parseInt(val, 10) === current) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    }
  }

  function bind(root) {
    if (root.__lgPaginationBound) return;
    root.__lgPaginationBound = true;
    var list = pages(root);
    var current = 1;
    for (var i = 0; i < list.length; i++) {
      var v = list[i].getAttribute('data-lg-page');
      if (/^\d+$/.test(v) && list[i].hasAttribute('aria-current')) current = parseInt(v, 10);
    }
    render(root, current);

    root.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.lg-pagination__page[data-lg-page]');
      if (!btn || btn.disabled) return;
      var val = btn.getAttribute('data-lg-page');
      var max = 0;
      for (var k = 0; k < list.length; k++) {
        var v2 = list[k].getAttribute('data-lg-page');
        if (/^\d+$/.test(v2)) max = Math.max(max, parseInt(v2, 10));
      }
      if (val === 'prev') current = Math.max(1, current - 1);
      else if (val === 'next') current = Math.min(max, current + 1);
      else if (/^\d+$/.test(val)) current = parseInt(val, 10);
      else return;
      render(root, current);
      root.dispatchEvent(new CustomEvent('lg-pagination-change', {
        detail: { page: current },
        bubbles: true,
      }));
    });
  }

  function init(root) {
    root = root || document;
    var els = root.querySelectorAll('.lg-pagination');
    for (var i = 0; i < els.length; i++) bind(els[i]);
  }

  LG.pagination = { init: init };
})(window.LG = window.LG || {});

/**
 * 评分行为模块
 * 悬停时预览高亮（__star--hover），点击落定当前值并广播 lg-rating-change；
 * 当前值写入容器 data-lg-rating 并同步星星选中态。
 */
(function (LG) {
  'use strict';

  function stars(root) {
    var els = root.querySelectorAll('.lg-rating__star');
    return Array.prototype.slice.call(els);
  }

  function paint(root, value, previewClass) {
    var list = stars(root);
    for (var i = 0; i < list.length; i++) {
      var on = i < value;
      if (previewClass) list[i].classList.toggle(previewClass, on);
      else list[i].classList.toggle('lg-rating__star--on', on);
    }
  }

  function bind(root) {
    if (root.__lgRatingBound) return;
    root.__lgRatingBound = true;
    var list = stars(root);
    if (!list.length) return;
    var current = parseInt(root.getAttribute('data-lg-rating') || '0', 10);
    paint(root, current, null);

    root.addEventListener('pointerover', function (ev) {
      var star = ev.target.closest('.lg-rating__star');
      if (!star) return;
      var value = list.indexOf(star) + 1;
      paint(root, value, 'lg-rating__star--hover');
    });
    root.addEventListener('pointerleave', function () {
      paint(root, parseInt(root.getAttribute('data-lg-rating') || '0', 10), 'lg-rating__star--hover');
    });

    root.addEventListener('click', function (ev) {
      var star = ev.target.closest('.lg-rating__star');
      if (!star) return;
      current = list.indexOf(star) + 1;
      root.setAttribute('data-lg-rating', String(current));
      paint(root, current, null);
      root.dispatchEvent(new CustomEvent('lg-rating-change', {
        detail: { value: current },
        bubbles: true,
      }));
    });

    root.addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
      ev.preventDefault();
      current = ev.key === 'ArrowRight'
        ? Math.min(list.length, current + 1)
        : Math.max(0, current - 1);
      root.setAttribute('data-lg-rating', String(current));
      paint(root, current, null);
      if (list[current - 1]) list[current - 1].focus();
      root.dispatchEvent(new CustomEvent('lg-rating-change', {
        detail: { value: current },
        bubbles: true,
      }));
    });
  }

  function init(root) {
    root = root || document;
    var els = root.querySelectorAll('.lg-rating');
    for (var i = 0; i < els.length; i++) bind(els[i]);
  }

  LG.rating = { init: init };
})(window.LG = window.LG || {});

/**
 * 代码片段行为模块
 * 点击 __copy 复制 __code 文本：优先 navigator.clipboard，
 * 不可用时回退 textarea + execCommand；成功后按钮短暂显示“已复制”。
 */
(function (LG) {
  'use strict';

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        resolve();
      } catch (err) {
        reject(err);
      }
      document.body.removeChild(ta);
    });
  }

  function bind(root) {
    if (root.__lgSnippetBound) return;
    root.__lgSnippetBound = true;
    var btn = root.querySelector('.lg-snippet__copy');
    var code = root.querySelector('.lg-snippet__code');
    if (!btn || !code) return;
    var original = btn.textContent;
    var revertTimer = null;

    btn.addEventListener('click', function () {
      copyText(code.textContent || '').then(function () {
        btn.textContent = '已复制';
        btn.classList.add('lg-snippet__copy--done');
        if (revertTimer) clearTimeout(revertTimer);
        revertTimer = setTimeout(function () {
          btn.textContent = original;
          btn.classList.remove('lg-snippet__copy--done');
        }, 1600);
        root.dispatchEvent(new CustomEvent('lg-snippet-copy', { bubbles: true }));
      }).catch(function () {
        btn.textContent = '复制失败';
        if (revertTimer) clearTimeout(revertTimer);
        revertTimer = setTimeout(function () { btn.textContent = original; }, 1600);
      });
    });
  }

  function init(root) {
    root = root || document;
    var els = root.querySelectorAll('.lg-snippet');
    for (var i = 0; i < els.length; i++) bind(els[i]);
  }

  LG.snippet = { init: init };
})(window.LG = window.LG || {});

/**
 * 列表行为模块
 * 为可点击列表项补齐键盘可达性：非按钮/链接元素补 tabindex 与 role，
 * Enter/Space 触发点击；点击广播 lg-list-item-click（detail: { index, text }）。
 */
(function (LG) {
  'use strict';

  function bind(el, index) {
    if (el.__lgListBound) return;
    el.__lgListBound = true;
    var tag = el.tagName;
    if (tag !== 'BUTTON' && tag !== 'A') {
      el.setAttribute('tabindex', '0');
      if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
    }
    el.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      ev.preventDefault();
      el.click();
    });
    el.addEventListener('click', function () {
      el.dispatchEvent(new CustomEvent('lg-list-item-click', {
        detail: {
          index: index,
          text: (el.textContent || '').trim(),
        },
        bubbles: true,
      }));
    });
  }

  function init(root) {
    root = root || document;
    var lists = root.querySelectorAll('.lg-list');
    for (var i = 0; i < lists.length; i++) {
      var items = lists[i].querySelectorAll('.lg-list__item--clickable');
      for (var j = 0; j < items.length; j++) bind(items[j], j);
    }
  }

  LG.list = { init: init };
})(window.LG = window.LG || {});

/**
 * 自动补全行为模块
 * 候选项来自容器 data-lg-options（JSON 数组字符串）；
 * 输入时过滤并渲染菜单（匹配片段以 <mark> 高亮），--open 展开；
 * 方向键移动 __item--active，Enter 选中回填输入框，Escape 或外部点击关闭。
 */
(function (LG) {
  'use strict';

  function parseOptions(root) {
    try {
      var raw = root.getAttribute('data-lg-options') || '[]';
      var list = JSON.parse(raw);
      return Array.isArray(list) ? list.map(String) : [];
    } catch (e) {
      return [];
    }
  }

  function render(root, query) {
    var menu = root.querySelector('.lg-autocomplete__menu');
    if (!menu) return;
    var options = parseOptions(root);
    var q = (query || '').trim().toLowerCase();
    var matched = options.filter(function (opt) {
      return !q || opt.toLowerCase().indexOf(q) !== -1;
    });
    menu.innerHTML = '';
    for (var i = 0; i < matched.length; i++) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lg-autocomplete__item';
      btn.setAttribute('data-lg-value', matched[i]);
      var opt = matched[i];
      var pos = q ? opt.toLowerCase().indexOf(q) : -1;
      if (pos !== -1) {
        btn.innerHTML = escapeHtml(opt.slice(0, pos)) +
          '<mark>' + escapeHtml(opt.slice(pos, pos + q.length)) + '</mark>' +
          escapeHtml(opt.slice(pos + q.length));
      } else {
        btn.textContent = opt;
      }
      menu.appendChild(btn);
    }
    root.classList.toggle('lg-autocomplete--open', matched.length > 0);
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function close(root) {
    root.classList.remove('lg-autocomplete--open');
  }

  function bind(root) {
    if (root.__lgAutocompleteBound) return;
    root.__lgAutocompleteBound = true;
    var input = root.querySelector('.lg-autocomplete__input');
    var menu = root.querySelector('.lg-autocomplete__menu');
    if (!input || !menu) return;

    input.setAttribute('autocomplete', 'off');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-expanded', 'false');

    var syncExpanded = function () {
      input.setAttribute('aria-expanded', root.classList.contains('lg-autocomplete--open') ? 'true' : 'false');
    };

    input.addEventListener('input', function () {
      render(root, input.value);
      syncExpanded();
    });
    input.addEventListener('focus', function () {
      render(root, input.value);
      syncExpanded();
    });

    document.addEventListener('pointerdown', function (ev) {
      if (!root.contains(ev.target)) {
        close(root);
        syncExpanded();
      }
    });

    input.addEventListener('keydown', function (ev) {
      var items = menu.querySelectorAll('.lg-autocomplete__item');
      if (!items.length) return;
      var active = -1;
      for (var i = 0; i < items.length; i++) {
        if (items[i].classList.contains('lg-autocomplete__item--active')) active = i;
      }
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        var next = ev.key === 'ArrowDown'
          ? (active + 1) % items.length
          : (active - 1 + items.length) % items.length;
        for (var j = 0; j < items.length; j++) {
          items[j].classList.toggle('lg-autocomplete__item--active', j === next);
        }
      } else if (ev.key === 'Enter' && active !== -1) {
        ev.preventDefault();
        choose(root, items[active].getAttribute('data-lg-value'));
      } else if (ev.key === 'Escape') {
        close(root);
        syncExpanded();
      }
    });

    menu.addEventListener('click', function (ev) {
      var item = ev.target.closest('.lg-autocomplete__item');
      if (!item) return;
      choose(root, item.getAttribute('data-lg-value'));
    });
  }

  function choose(root, value) {
    var input = root.querySelector('.lg-autocomplete__input');
    if (input) input.value = value || '';
    close(root);
    root.dispatchEvent(new CustomEvent('lg-autocomplete-select', {
      detail: { value: value || '' },
      bubbles: true,
    }));
    if (input) input.focus();
  }

  function init(root) {
    root = root || document;
    var els = root.querySelectorAll('.lg-autocomplete');
    for (var i = 0; i < els.length; i++) bind(els[i]);
  }

  LG.autocomplete = { init: init };
})(window.LG = window.LG || {});

/**
 * 验证码输入行为模块
 * 每格仅容一枚字符：输入后自动跳下一格，退格在空格时回跳上一格，
 * 粘贴按字符顺序分发；全部填满时广播 lg-otp-complete（detail: { value }）。
 */
(function (LG) {
  'use strict';

  function cells(root) {
    var els = root.querySelectorAll('.lg-otp__cell');
    return Array.prototype.slice.call(els);
  }

  function valueOf(root) {
    var list = cells(root);
    var s = '';
    for (var i = 0; i < list.length; i++) s += list[i].value || '';
    return s;
  }

  function maybeComplete(root) {
    var list = cells(root);
    if (list.length && valueOf(root).length === list.length) {
      root.dispatchEvent(new CustomEvent('lg-otp-complete', {
        detail: { value: valueOf(root) },
        bubbles: true,
      }));
    }
  }

  function bind(root) {
    if (root.__lgOtpBound) return;
    root.__lgOtpBound = true;
    var list = cells(root);
    if (!list.length) return;

    for (var i = 0; i < list.length; i++) {
      (function (cell, index) {
        cell.setAttribute('inputmode', 'numeric');
        cell.setAttribute('maxlength', '1');
        cell.setAttribute('autocomplete', 'one-time-code');

        cell.addEventListener('input', function () {
          /* 仅保留末位字符，其余丢弃 */
          cell.value = (cell.value || '').slice(-1);
          if (cell.value && list[index + 1]) list[index + 1].focus();
          maybeComplete(root);
        });

        cell.addEventListener('keydown', function (ev) {
          if (ev.key === 'Backspace' && !cell.value && list[index - 1]) {
            ev.preventDefault();
            list[index - 1].value = '';
            list[index - 1].focus();
          } else if (ev.key === 'ArrowLeft' && list[index - 1]) {
            ev.preventDefault();
            list[index - 1].focus();
          } else if (ev.key === 'ArrowRight' && list[index + 1]) {
            ev.preventDefault();
            list[index + 1].focus();
          }
        });

        cell.addEventListener('paste', function (ev) {
          ev.preventDefault();
          var text = (ev.clipboardData ? ev.clipboardData.getData('text') : '') || '';
          var chars = text.replace(/\s/g, '').split('');
          for (var k = 0; k < chars.length && index + k < list.length; k++) {
            list[index + k].value = chars[k];
          }
          var next = Math.min(index + chars.length, list.length - 1);
          list[next].focus();
          maybeComplete(root);
        });
      })(list[i], i);
    }
  }

  function init(root) {
    root = root || document;
    var els = root.querySelectorAll('.lg-otp');
    for (var i = 0; i < els.length; i++) bind(els[i]);
  }

  LG.otp = { init: init };
})(window.LG = window.LG || {});

/**
 * 数字步进器行为模块
 * __step 按钮按 data-lg-step（dec/inc）与 input 的 min/max/step 调整数值；
 * 长按 500ms 后连发；输入框方向键同样增减；变更广播 lg-number-change。
 */
(function (LG) {
  'use strict';

  function clamp(v, min, max) {
    if (v < min) return min;
    if (v > max) return max;
    return v;
  }

  function bind(root) {
    if (root.__lgNumberBound) return;
    root.__lgNumberBound = true;
    var input = root.querySelector('.lg-number-input__value');
    var dec = root.querySelector('.lg-number-input__step[data-lg-step="dec"]');
    var inc = root.querySelector('.lg-number-input__step[data-lg-step="inc"]');
    if (!input) return;
    if (input.getAttribute('type') == null) input.setAttribute('type', 'number');

    var min = parseFloat(input.getAttribute('min'));
    var max = parseFloat(input.getAttribute('max'));
    var step = parseFloat(input.getAttribute('step'));
    if (!isFinite(min)) min = -Infinity;
    if (!isFinite(max)) max = Infinity;
    if (!isFinite(step) || step <= 0) step = 1;

    function current() {
      var v = parseFloat(input.value);
      return isFinite(v) ? v : min === -Infinity ? 0 : min;
    }

    function apply(next) {
      next = Math.round(next / step) * step;
      next = clamp(next, min, max);
      /* 消除浮点尾差 */
      next = parseFloat(next.toFixed(6));
      if (String(next) === input.value) return;
      input.value = String(next);
      if (dec) dec.disabled = next <= min;
      if (inc) inc.disabled = next >= max;
      root.dispatchEvent(new CustomEvent('lg-number-change', {
        detail: { value: next },
        bubbles: true,
      }));
    }

    function stepBy(dir) {
      apply(current() + dir * step);
    }

    /* 单击 + 长按连发 */
    function holdify(btn, dir) {
      if (!btn) return;
      var timer = null;
      var delay = null;
      var stop = function () {
        if (timer) clearInterval(timer);
        if (delay) clearTimeout(delay);
        timer = delay = null;
      };
      btn.addEventListener('pointerdown', function () {
        stepBy(dir);
        delay = setTimeout(function () {
          timer = setInterval(function () { stepBy(dir); }, 90);
        }, 500);
      });
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointerleave', stop);
      btn.addEventListener('pointercancel', stop);
      btn.addEventListener('click', function (ev) {
        /* 键盘触发的 click 不重复 pointerdown 的首次步进 */
        if (ev.detail === 0) stepBy(dir);
      });
    }
    holdify(dec, -1);
    holdify(inc, 1);

    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowUp') { ev.preventDefault(); stepBy(1); }
      else if (ev.key === 'ArrowDown') { ev.preventDefault(); stepBy(-1); }
    });
    input.addEventListener('change', function () { apply(current()); });

    apply(current());
  }

  function init(root) {
    root = root || document;
    var els = root.querySelectorAll('.lg-number-input');
    for (var i = 0; i < els.length; i++) bind(els[i]);
  }

  LG.numberInput = { init: init };
})(window.LG = window.LG || {});

/**
 * 警告条行为模块
 * 点击 __close 后附加隐藏动画类，动画结束移除节点并广播 lg-alert-close；
 * 减动效模式下直接移除。
 */
(function (LG) {
  'use strict';

  function init(root) {
    root = root || document;
    var closers = root.querySelectorAll('.lg-alert__close');
    for (var i = 0; i < closers.length; i++) {
      (function (btn) {
        if (btn.__lgAlertBound) return;
        btn.__lgAlertBound = true;
        btn.addEventListener('click', function () {
          var alert = btn.closest('.lg-alert');
          if (!alert) return;
          var finish = function () {
            alert.dispatchEvent(new CustomEvent('lg-alert-close', { bubbles: true }));
            if (alert.parentNode) alert.parentNode.removeChild(alert);
          };
          if (LG.spring && LG.spring.isReduced()) {
            finish();
            return;
          }
          alert.classList.add('lg-alert--hiding');
          alert.addEventListener('animationend', finish, { once: true });
          setTimeout(finish, 500);
        });
      })(closers[i]);
    }
  }

  LG.alert = { init: init };
})(window.LG = window.LG || {});

/**
 * 轮播行为模块
 * 箭头与圆点切换幻灯片：轨道以 translateX 平移，圆点同步 __dot--active；
 * data-lg-loop="false" 时到头回弹；支持指针拖拽滑动切换。
 * 切换广播 lg-carousel-change（detail: { index }）。
 */
(function (LG) {
  'use strict';

  function bind(root) {
    if (root.__lgCarouselBound) return;
    root.__lgCarouselBound = true;
    var track = root.querySelector('.lg-carousel__track');
    if (!track) return;
    var slides = track.querySelectorAll('.lg-carousel__slide');
    if (!slides.length) return;
    var loop = root.getAttribute('data-lg-loop') !== 'false';
    var index = 0;

    var dotsWrap = root.querySelector('.lg-carousel__dots');
    var dots = [];
    if (!dotsWrap) {
      dotsWrap = document.createElement('div');
      dotsWrap.className = 'lg-carousel__dots';
      root.appendChild(dotsWrap);
    }
    if (!dotsWrap.children.length) {
      for (var d = 0; d < slides.length; d++) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'lg-carousel__dot';
        dot.setAttribute('aria-label', '第 ' + (d + 1) + ' 张');
        dotsWrap.appendChild(dot);
      }
    }
    dots = Array.prototype.slice.call(dotsWrap.querySelectorAll('.lg-carousel__dot'));

    function render() {
      track.style.transform = 'translateX(' + (-index * 100) + '%)';
      for (var i = 0; i < dots.length; i++) {
        dots[i].classList.toggle('lg-carousel__dot--active', i === index);
      }
    }

    function go(next) {
      if (next < 0 || next >= slides.length) {
        if (!loop) {
          /* 到头回弹：先弹到边界再返回 */
          if (LG.spring && !LG.spring.isReduced()) {
            track.animate([
              { transform: 'translateX(' + (-index * 100) + '%)' },
              { transform: 'translateX(' + (-index * 100 + (next < 0 ? 6 : -6)) + '%)' },
              { transform: 'translateX(' + (-index * 100) + '%)' },
            ], { duration: 320, easing: 'ease-out' });
          }
          return;
        }
        next = (next + slides.length) % slides.length;
      }
      if (next === index) return;
      index = next;
      render();
      root.dispatchEvent(new CustomEvent('lg-carousel-change', {
        detail: { index: index },
        bubbles: true,
      }));
    }

    var prev = root.querySelector('.lg-carousel__nav--prev');
    var nextBtn = root.querySelector('.lg-carousel__nav--next');
    if (prev) prev.addEventListener('click', function () { go(index - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { go(index + 1); });
    for (var i = 0; i < dots.length; i++) {
      (function (dot, idx) {
        dot.addEventListener('click', function () { go(idx); });
      })(dots[i], i);
    }

    /* 指针拖拽：水平位移超过阈值切换 */
    var startX = null;
    track.addEventListener('pointerdown', function (ev) {
      startX = ev.clientX;
    });
    track.addEventListener('pointerup', function (ev) {
      if (startX == null) return;
      var dx = ev.clientX - startX;
      startX = null;
      if (Math.abs(dx) < 48) return;
      go(dx < 0 ? index + 1 : index - 1);
    });
    track.addEventListener('pointercancel', function () { startX = null; });

    render();
  }

  function init(root) {
    root = root || document;
    var els = root.querySelectorAll('.lg-carousel');
    for (var i = 0; i < els.length; i++) bind(els[i]);
  }

  LG.carousel = { init: init };
})(window.LG = window.LG || {});

/**
 * 3D 倾斜行为模块（opt-in：[data-lg-tilt]）
 * 指针在元素上移动时按偏移量计算 rotateX/rotateY（上限约 6 度），
 * 离开时以过渡回正；减动效模式下不倾斜。
 * card.css 中 .lg-card--tilt 的注释即指向本模块。
 */
(function (LG) {
  'use strict';

  var MAX_DEG = 6;

  function bind(el) {
    if (el.__lgTiltBound) return;
    el.__lgTiltBound = true;

    el.addEventListener('pointermove', function (ev) {
      if (LG.spring && LG.spring.isReduced()) return;
      var rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var px = (ev.clientX - rect.left) / rect.width - 0.5;
      var py = (ev.clientY - rect.top) / rect.height - 0.5;
      el.style.transition = 'transform 80ms linear';
      el.style.transform =
        'perspective(700px) rotateX(' + (-py * MAX_DEG * 2).toFixed(2) + 'deg)' +
        ' rotateY(' + (px * MAX_DEG * 2).toFixed(2) + 'deg)';
    });

    var reset = function () {
      el.style.transition = 'transform 420ms cubic-bezier(0.22, 1.4, 0.36, 1)';
      el.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg)';
    };
    el.addEventListener('pointerleave', reset);
    el.addEventListener('pointercancel', reset);
  }

  function init(root) {
    root = root || document;
    var els = root.querySelectorAll('[data-lg-tilt]');
    for (var i = 0; i < els.length; i++) bind(els[i]);
  }

  LG.tilt = { init: init };
})(window.LG = window.LG || {});

/**
 * liquid-glass-ui 入口
 * 汇总初始化：主题 → 光源跟随 → 弹簧按压 → 各组件行为。
 * 自动初始化：脚本加载时若 DOM 已就绪立即执行，否则等待 DOMContentLoaded。
 * 也可手动调用 LiquidGlass.init(container) 对局部容器初始化（幂等，可重复调用）。
 *
 * 对外 API：
 *   window.LiquidGlass.version  版本号
 *   window.LiquidGlass.init()   初始化/重新初始化
 *   window.LG.toast.show()      手动弹出通知
 *   window.LG.modal.open()      手动打开弹窗
 */

/* ESM 入口依赖：副作用引入各行为模块（build.mjs 拼接时自动剥离这些行） */

























(function (LG) {
  'use strict';

  var version = '1.1.0';

  var MODULES = [
    'theme',         // 主题与减动效标记（需最先，决定后续动效开关）
    'lightSource',   // 光源跟随
    'navbar',        // 导航栏滚动加浓与移动菜单、底部标签栏
    'tabs',
    'segmented',
    'switch',
    'slider',
    'modal',
    'sheet',
    'toast',
    'button',        // 加载态按钮
    'accordion',     // 折叠面板
    'chip',          // 标签关闭
    'dropdown',      // 下拉菜单
    'pagination',    // 分页
    'rating',        // 评分
    'snippet',       // 代码复制
    'list',          // 列表键盘可达性
    'autocomplete',  // 自动补全
    'otp',           // 验证码输入
    'numberInput',   // 数字步进器
    'alert',         // 警告条关闭
    'carousel',      // 轮播
    'tilt',          // 卡片 3D 倾斜
  ];

  /** 对交互玻璃元素附加按压回弹（opt-in：[data-lg-press]） */
  function pressifyGlass(root) {
    var els = root.querySelectorAll('[data-lg-press]');
    for (var i = 0; i < els.length; i++) {
      if (LG.spring) LG.spring.pressify(els[i]);
    }
  }

  function init(root) {
    root = root || document;
    for (var i = 0; i < MODULES.length; i++) {
      var mod = LG[MODULES[i]];
      if (mod && typeof mod.init === 'function') {
        try {
          mod.init(root);
        } catch (err) {
          console.error('[liquid-glass] 模块 ' + MODULES[i] + ' 初始化失败', err);
        }
      }
    }
    pressifyGlass(root);
  }

  LG.version = version;
  LG.init = init;

  /* 自动初始化由 dsh-easy-newmedia 客户端按需接管 */

  window.LiquidGlass = {
    version: version,
    init: init,
  };
})(window.LG = window.LG || {});
const version = window.LG.version;
const init = window.LG.init;
window.LiquidGlass;

    })()
  }
  window.__nmLGSyncSegmented = function (root) {
    if (!root) return
    var groups = root.querySelectorAll('.lg-segmented')
    for (var i = 0; i < groups.length; i += 1) {
      var group = groups[i]
      var active = group.querySelector('.lg-segmented__option--active')
      var ind = group.querySelector('.lg-segmented__indicator')
      if (!active || !ind) continue
      var w = active.offsetWidth
      if (!w) continue
      ind.style.width = w + 'px'
      ind.style.transform = 'translateX(' + active.offsetLeft + 'px)'
    }
  }
  window.__nmLGInit = function (root) {
    root = root || document
    var LG = window.LG
    if (!LG) return
    if (LG.lightSource && typeof LG.lightSource.init === 'function') {
      try { LG.lightSource.init(root) } catch (e) { /* ignore */ }
    }
    if (LG.spring && typeof LG.spring.pressify === 'function') {
      var els = root.querySelectorAll('[data-lg-press]')
      for (var j = 0; j < els.length; j += 1) {
        try { LG.spring.pressify(els[j]) } catch (e) { /* ignore */ }
      }
    }
    window.__nmLGSyncSegmented(root)
  }
})()


/* ===== 01-theme.js ===== */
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


/* ===== 02-api.js ===== */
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


/* ===== 03-ui.js ===== */
// 通用液态玻璃组件：Btn / Badge / Field / Kv / Card / Modal / Lightbox / EmptyState / Segmented / Thumb / PromptCompareModal
// 同时支持两种调用形态：Btn(props, ...children) 与 h(Btn, { children })。
// 全代码大量以 (props, ...children) 调用，若只读 props.children 会丢字，
// 且 Badge(null, ...) 会因 props 为 null 抛错导致整个主面板白页。
function uiChildren(props, argv) {
  var extra = Array.prototype.slice.call(argv, 1)
  if (props.children !== undefined && props.children !== null) return [props.children].concat(extra)
  return extra
}

function Btn(props) {
  props = props || {}
  var cls = 'nm-btn' + (props.primary ? ' nm-btn--primary' : '') + (props.sm ? ' nm-btn--sm' : '')
  var kids = uiChildren(props, arguments)
  return h('button', {
    className: cls, type: 'button', disabled: props.disabled, title: props.title,
    onClick: props.onClick, 'data-lg-press': props.primary ? '' : undefined,
  }, props.icon ? h('span', null, props.icon) : null, kids)
}

function Badge(props) {
  props = props || {}
  var tone = props.tone || ''
  return h('span', { className: 'nm-badge' + (tone ? ' nm-badge--' + tone : '') }, uiChildren(props, arguments))
}

function Dot(props) {
  return h('span', { className: 'nm-dot' + (props.tone ? ' nm-dot--' + props.tone : ''), title: props.title || '' })
}

function Field(props) {
  return h('div', { className: 'nm-field' },
    h('div', { className: 'nm-field-k' }, props.label),
    h('div', { className: 'nm-field-v' }, props.value === undefined || props.value === null || props.value === '' ? '—' : props.value))
}

function Kv(props) {
  return h('div', { className: 'nm-kv' }, (props.items || []).map(function (it, i) {
    return h(Field, { key: i, label: it.label, value: it.value })
  }))
}

function Card(props) {
  return h('div', { className: 'nm-card' + (props.className ? ' ' + props.className : ''), style: props.style }, props.children)
}

function EmptyState(props) {
  return h('div', { className: 'nm-empty' }, props.children || '暂无数据')
}

function Segmented(props) {
  return h('div', { className: 'nm-seg' }, (props.items || []).map(function (it) {
    return h('button', {
      key: it.key, type: 'button', className: props.value === it.key ? 'on' : '',
      onClick: function () { props.onChange && props.onChange(it.key) },
    }, it.label)
  }))
}

function Thumb(props) {
  var src = mediaUrl(props.path)
  if (!src) return null
  var open = props.onClick || props.onLightbox
  return h('img', {
    className: 'nm-thumb' + (open ? ' nm-thumb--zoom' : ''), src: src, alt: props.alt || '缩略图',
    style: props.style,
    title: (props.title ? props.title + '\n' : '') + '点击放大',
    onClick: function (e) { e.stopPropagation(); open && open(props.path) },
  })
}

function Modal(props) {
  if (!props.open) return null
  return h('div', { className: 'nm-modal-mask', onClick: props.onClose },
    h('div', { className: 'nm-card nm-modal nm-lg-root', 'data-nm-theme': props.theme || 'light', onClick: function (e) { e.stopPropagation() } },
      h('div', { className: 'nm-row', style: { marginBottom: 10 } },
        h('div', { className: 'nm-title' }, props.title || ''),
        h('div', { className: 'nm-spacer' }),
        Btn({ sm: true, onClick: props.onClose }, '关闭')),
      props.children))
}

// 多图预览：传 paths 数组可翻页（PDF 全页版面），传单个 path 兼容所有既有缩略图调用。
function Lightbox(props) {
  var list = (Array.isArray(props.paths) ? props.paths : [props.path]).filter(Boolean)
  var listKey = Array.isArray(props.paths) ? props.paths.join('|') : String(props.path || '')
  var idxState = useState(0), idx = idxState[0], setIdx = idxState[1]
  useEffect(function () { setIdx(0) }, [listKey])
  useEffect(function () {
    if (list.length < 2) return
    function onKey(e) {
      if (e.key === 'ArrowLeft') setIdx(function (i) { return (i - 1 + list.length) % list.length })
      else if (e.key === 'ArrowRight') setIdx(function (i) { return (i + 1) % list.length })
      else if (e.key === 'Escape') props.onClose && props.onClose()
    }
    window.addEventListener('keydown', onKey)
    return function () { window.removeEventListener('keydown', onKey) }
  }, [list.length, props.onClose])
  if (!list.length) return null
  var cur = list[Math.min(idx, list.length - 1)]
  return h('div', { className: 'nm-modal-mask', onClick: props.onClose },
    h('div', { style: { maxWidth: '92vw', maxHeight: '90vh', textAlign: 'center' }, onClick: function (e) { e.stopPropagation() } },
      h('img', { src: mediaUrl(cur), style: { maxWidth: '90vw', maxHeight: '78vh', borderRadius: 14, boxShadow: '0 20px 60px rgba(0,0,0,.4)' } }),
      list.length > 1 ? h('div', { className: 'nm-row', style: { marginTop: 8, justifyContent: 'center', gap: 10 } },
        Btn({ sm: true, onClick: function () { setIdx(function (i) { return (i - 1 + list.length) % list.length }) } }, '← 上一页'),
        h('span', { style: { fontSize: 12, color: '#fff' } }, '第 ' + (idx + 1) + ' / ' + list.length + ' 页'),
        Btn({ sm: true, onClick: function () { setIdx(function (i) { return (i + 1) % list.length }) } }, '下一页 →')) : null,
      h('div', { style: { marginTop: 8, fontSize: 11, color: '#fff' } }, shortPath(cur))))
}

function PromptCompareModal(props) {
  var rec = props.record || {}
  return h(Modal, { open: props.open, onClose: props.onClose, title: '提示词对照 · 第 ' + (rec.shot_no || '?') + ' 镜', theme: props.theme },
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, '模式：' + (rec.mode || 'ref2va')),
      Badge({ tone: 'ok' }, '台词：<d>[Chinese] ' + (rec.dialogue || '') + '</d>'),
      Btn({ sm: true, onClick: function () {
        try { navigator.clipboard.writeText(rec.prompt || ''); props.notify && props.notify('已复制官方提示词') } catch (e) { /* ignore */ }
      } }, '复制官方提示词')),
    h('div', { className: 'nm-grid', style: { gridTemplateColumns: '1fr 1fr' } },
      h('div', null, h('div', { className: 'nm-sub', style: { marginBottom: 6 } }, '原始输入 / 分镜结构化镜头'),
        h('pre', { className: 'nm-pre' }, rec.originalPrompt || '（无原始输入）')),
      h('div', null, h('div', { className: 'nm-sub', style: { marginBottom: 6 } }, '增强后 / 确定性官方编译（提交给 H3）'),
        h('pre', { className: 'nm-pre' }, rec.prompt || '（无编译结果）'))))
}

// 引用字段一律从已有对象里勾选/下拉，不让人手填内部 id 或绝对路径。
function usageLabel(opts, u) {
  return ((opts || {}).usageOptions || []).find(function (x) { return x.value === u })?.label || String(u || '')
}
function formOptions(f, opts) {
  if (typeof f.optionsFrom === 'function') return f.optionsFrom(opts || {}) || []
  return f.options || []
}
function OptionChip(props) {
  if (!props.onJump) return Badge({ tone: props.tone || 'accent' }, props.label)
  return h('button', {
    type: 'button', className: 'nm-ref-chip', title: props.title || ('点击跳转到' + props.label),
    onClick: function () { props.onJump(props.target) },
  }, props.label)
}

// 通用可视化表单弹层：每个可编辑对象都用自己的中文字段表单，不把 JSON 摊给用户。
function FormModal(props) {
  if (!props.open) return null
  var fields = props.fields || []
  var initial = props.value || {}
  var state = useState({}), form = state[0], setForm = state[1]
  var errState = useState(''), err = errState[0], setErr = errState[1]
  var busyState = useState(false), busy = busyState[0], setBusy = busyState[1]
  useEffect(function () {
    var next = {}
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i]
      var v = initial[f.key]
      if (f.type === 'multiselect' || f.type === 'checklist') {
        next[f.key] = Array.isArray(v) ? v.map(String) : []
      } else {
        next[f.key] = v === undefined || v === null ? '' : (Array.isArray(v) ? v.join('\n') : (typeof v === 'object' ? JSON.stringify(v, null, 2) : String(v)))
      }
    }
    setForm(next)
    setErr('')
  }, [props.open, props.title, JSON.stringify(initial)])
  function toPatch() {
    var patch = {}
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i]
      if (f.type === 'readonly') continue
      if (f.type === 'multiselect' || f.type === 'checklist') {
        patch[f.key] = (Array.isArray(form[f.key]) ? form[f.key] : []).map(String)
        continue
      }
      var raw = form[f.key] === undefined ? '' : String(form[f.key])
      if (f.type === 'number') patch[f.key] = raw === '' ? 0 : Number(raw)
      else if (f.type === 'boolean') patch[f.key] = raw === 'true'
      else if (f.type === 'tags') patch[f.key] = raw.split(/[\n,，]+/).map(function (s) { return s.trim() }).filter(Boolean)
      else if (f.type === 'json') {
        try { patch[f.key] = JSON.parse(raw) } catch (e) { throw new Error(f.label + ' 不是合法 JSON：' + e.message) }
      } else patch[f.key] = raw.trim()
    }
    return patch
  }
  function toggleMulti(f, val) {
    var cur = Array.isArray(form[f.key]) ? form[f.key] : []
    var next = cur.indexOf(String(val)) >= 0 ? cur.filter(function (x) { return x !== String(val) }) : cur.concat(String(val))
    setForm(Object.assign({}, form, { [f.key]: next }))
  }
  // 选图字段：缩略图 + 中文图名，单选/多选都点卡片，不让人对着路径或英文标识猜。
  function imagePicker(f, opts, cur, multi) {
    if (!opts.length) return h('div', { className: 'nm-sub' }, f.emptyHint || '暂无可选图片，请先完成上游步骤')
    var list = !multi && f.allowEmpty ? [{ value: '', label: f.emptyLabel || '不指定', thumb: '' }].concat(opts) : opts
    return h('div', { className: 'nm-picker-grid' }, list.map(function (o) {
      var checked = multi ? (Array.isArray(cur) ? cur : []).indexOf(String(o.value)) >= 0 : String(cur || '') === String(o.value)
      return h('button', {
        key: String(o.value), type: 'button',
        className: 'nm-picker-item' + (checked ? ' nm-picker-item--on' : ''),
        onClick: function () {
          if (multi) toggleMulti(f, o.value)
          else setForm(Object.assign({}, form, { [f.key]: String(o.value) }))
        },
      },
        o.thumb ? Thumb({ path: o.thumb, title: o.label }) : h('div', { style: { height: 76 } }),
        h('div', { className: 'nm-picker-label' }, o.label || o.name || String(o.value)),
        checked ? Badge({ tone: 'ok' }, '已选') : null)
    }))
  }
  function save() {
    setErr('')
    var patch
    try { patch = toPatch() } catch (e) { setErr(e.message); return }
    setBusy(true)
    return Promise.resolve(props.onSave && props.onSave(patch)).then(function () {
      setBusy(false)
      props.onClose && props.onClose()
    }).catch(function (e) { setBusy(false); setErr(errText(e)) })
  }
  return h(Modal, { open: props.open, title: props.title, theme: props.theme, onClose: props.onClose },
    h('div', { className: 'nm-form' }, fields.map(function (f) {
      var opts = formOptions(f, props.options || {})
      var cur = form[f.key]
      return h('div', { key: f.key, className: 'nm-field', style: { marginBottom: 10 } },
        h('div', { className: 'nm-field-k' }, f.label + (f.required ? ' *' : '')),
        f.type === 'readonly'
          ? h('div', { className: 'nm-field-v' }, f.display || cur || '—')
          : f.type === 'multiselect' || f.type === 'checklist'
            ? (f.visual ? imagePicker(f, opts, cur, true) : (opts.length
              ? h('div', { className: 'nm-check-grid' }, opts.map(function (o) {
                var checked = (Array.isArray(cur) ? cur : []).indexOf(String(o.value)) >= 0
                return h('label', { key: String(o.value) },
                  h('input', { type: 'checkbox', checked: checked, onChange: function () { toggleMulti(f, o.value) } }),
                  h('span', null, o.label))
              }))
              : h('div', { className: 'nm-sub' }, f.emptyHint || '暂无可选项，请先完成上游步骤')))
            : f.type === 'textarea' || f.type === 'json'
              ? h('textarea', { className: 'nm-input', rows: f.rows || 3, value: cur || '', placeholder: f.placeholder || '', onChange: function (e) { setForm(Object.assign({}, form, { [f.key]: e.target.value })) } })
              : f.type === 'select'
                ? (f.visual ? imagePicker(f, opts, cur, false)
                  : h('select', { className: 'nm-select', value: cur || '', onChange: function (e) { setForm(Object.assign({}, form, { [f.key]: e.target.value })) } },
                    (f.allowEmpty ? [h('option', { key: '__empty', value: '' }, f.emptyLabel || '不指定')] : []).concat(opts.map(function (o) { return h('option', { key: String(o.value), value: String(o.value) }, o.label) }))))
                : f.type === 'boolean'
                  ? h('select', { className: 'nm-select', value: cur === 'true' ? 'true' : 'false', onChange: function (e) { setForm(Object.assign({}, form, { [f.key]: e.target.value })) } },
                    h('option', { value: 'true' }, '是'), h('option', { value: 'false' }, '否'))
                  : h('input', { className: 'nm-input', type: f.type === 'number' ? 'number' : 'text', value: cur || '', placeholder: f.placeholder || '', onChange: function (e) { setForm(Object.assign({}, form, { [f.key]: e.target.value })) } }),
        f.hint ? h('div', { className: 'nm-sub', style: { marginTop: 3, fontSize: 11 } }, f.hint) : null)
    })),
    err ? h('div', { className: 'nm-sub', style: { color: 'var(--nm-err)', marginBottom: 8 } }, err) : null,
    h('div', { className: 'nm-row', style: { justifyContent: 'flex-end', marginTop: 12 } },
      Btn({ sm: true, onClick: props.onClose }, '取消'),
      Btn({ sm: true, primary: true, disabled: busy, onClick: save }, busy ? '保存中…' : '保存')))
}

function GateStrip(props) {
  var gates = props.gates || {}
  var keys = [
    ['coverage', '故事覆盖'], ['unit_coverage', 'units 覆盖'],
    ['story_coverage', '要点覆盖'], ['field_gap', '镜头字段'],
  ]
  if (gates.director_reconcile) keys.push(['director_reconcile', 'L1.5 对账'])
  return h('div', { className: 'nm-row' }, keys.map(function (pair) {
    var g = gates[pair[0]]
    var ok = g ? (g.ok !== false && g.has_gap !== true) : false
    return Badge({ tone: g ? (ok ? 'ok' : 'warn') : '' }, (ok ? '✓ ' : '⚠ ') + pair[1])
  }))
}


/* ===== 03b-object-editor.js ===== */
// 历史版本与回退弹层：字段编辑统一走各阶段页内的中文表单，此处只保留快照回退。
// 保存/回退均走 revertSnapshot，保留旧快照不覆盖；L5/L6 多 Take / 多版本在各阶段卡片选版。
var LAYER_EDIT_META = {
  L0: { base: 'units.json', scope: 'project' },
  L1: { base: 'story_script.json', scope: 'project' },
  L2: { base: 'entities.json', scope: 'project' },
  L3: { base: 'voice_bindings.json', scope: 'project' },
  'L1.5': { base: 'director_plan.json', scope: 'plan' },
  L4: { base: 'storyboard.json', scope: 'plan' },
  L5: { base: '', scope: 'shots' },
  L6: { base: '', scope: 'output' },
}
var PRODUCT_STAGES = { L5: true, L6: true }

function ObjectEditModal(props) {
  var open = Boolean(props.open)
  var stage = props.stage || 'L0'
  var meta = LAYER_EDIT_META[stage] || LAYER_EDIT_META.L0
  var isProduct = Boolean(PRODUCT_STAGES[stage])
  var snapState = useState([]), snaps = snapState[0], setSnaps = snapState[1]
  var errState = useState(''), err = errState[0], setErr = errState[1]
  var busyState = useState(false), busy = busyState[0], setBusy = busyState[1]

  function load() {
    setErr('')
    if (isProduct) { setSnaps([]); return Promise.resolve() }
    return rpc('snapshots', { layer: stage })
      .then(function (res) { setSnaps((res && res.snapshots) || []) })
      .catch(function (e) { setErr(errText(e)) })
  }
  useEffect(function () { if (open) load() }, [open, stage])

  function doRevert(name) {
    setBusy(true); setErr('')
    return rpc('revertSnapshot', { layer: stage, name: name })
      .then(function (res) {
        setBusy(false)
        if (res && res.ok === false) { setErr(res.error || '回退失败'); return }
        props.notify && props.notify('已回退到历史版本')
        props.onChanged && props.onChanged()
        load()
      })
      .catch(function (e) { setBusy(false); setErr(errText(e)) })
  }

  if (!open) return null
  var scopeLabel = meta.scope === 'project' ? '固定资产 · 全片复用'
    : meta.scope === 'plan' ? '决策稿当前生效版 · 可回退'
    : meta.scope === 'shots' ? '逐镜多 Take'
    : '成片多版本'
  return h(Modal, { open: true, onClose: props.onClose, theme: props.theme, title: '⟳ 历史版本与回退 · ' + (props.stageTitle || stage) },
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, scopeLabel),
      h('div', { className: 'nm-spacer' }),
      h('span', { className: 'nm-sub' }, '字段修改请用各页内的中文表单')),
    err ? h('div', { className: 'nm-sub', style: { color: 'var(--nm-err)', marginBottom: 8 } }, err) : null,
    isProduct
      ? EmptyState({ children: '逐镜 Take / 成片版本在本阶段卡片里选版，不在此处回退' })
      : h('div', null,
        h('div', { className: 'nm-sub', style: { marginBottom: 8 } }, '每次生成或编辑都会留一份快照；回退只改当前生效版，旧快照仍保留'),
        snaps.length ? h('div', { className: 'nm-list' }, snaps.map(function (s) {
          return h('div', { className: 'nm-version-item', key: s.name },
            Badge({ tone: 'accent' }, s.layer),
            h('span', { className: 'nm-sub', style: { flex: 1 } }, s.name),
            h('span', { className: 'nm-sub' }, s.at ? new Date(s.at).toLocaleString() : ''),
            Btn({ sm: true, disabled: busy, onClick: function () { doRevert(s.name) } }, '回退到此版'))
        })) : EmptyState({ children: '尚无历史快照' })))
}


/* ===== 03c-forms.js ===== */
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


/* ===== 04-shell.js ===== */
// 大屏主区：顶栏仅工作区切换 + 刷新；左侧「项目 → 讲什么 / 怎么拍」树 + 阶段工作区 + 底部翻页 + apply 注册
// 注意：本文件在 10-* ~ 70-* 块文件之前拼装，不能在顶层求值 Block 变量，
// 必须延迟到函数执行时（此时所有 var 已赋值）再查表。
function stageBlock(key) {
  var map = { L1: BlockStory, L2: BlockAssets, 'L1.5': BlockDirector, L4: BlockStoryboard, L5: BlockVisual, L6: BlockCompose }
  return map[key] || BlockAssets
}

function MainPanel(props) {
  var ctx = props.ctx
  var compact = Boolean(props.compact)
  var theme = injectPanelTheme()
  var state = useState('L2'), stage = state[0], setStage = state[1]
  var subState = useState('实体'), sub = subState[0], setSub = subState[1]
  var statusState = useState(null), status = statusState[0], setStatus = statusState[1]
  var detail = useState({}), layers = detail[0], setLayers = detail[1]
  var lbState = useState(''), lb = lbState[0], lbSet = lbState[1]
  var cmpState = useState(null), compare = cmpState[0], cmpSet = cmpState[1]
  var pvState = useState(null), preview = pvState[0], pvSet = pvState[1]
  var presetState = useState('standard768'), preset = presetState[0], setPreset = presetState[1]
  var previewShot = useState(1), pShot = previewShot[0], setPShot = previewShot[1]
  var selectedShot = useState(1), selShot = selectedShot[0], setSelShot = selectedShot[1]
  var projModal = useState(false), projOpen = projModal[0], setProjOpen = projModal[1]
  var editModal = useState(false), editOpen = editModal[0], setEditOpen = editModal[1]
  var editFocus = useState({}), focus = editFocus[0], setFocus = editFocus[1]
  var formState = useState(null), formCfg = formState[0], setFormCfg = formState[1]
  var jumpFilterState = useState(''), jumpFilter = jumpFilterState[0], setJumpFilter = jumpFilterState[1], uploadBusy = useState(false), upBusy = uploadBusy[0], setUpBusy = uploadBusy[1], describeBusyState = useState(false), describeBusy = describeBusyState[0], setDescribeBusy = describeBusyState[1]
  var toastState = useState(''), toast = toastState[0], setToast = toastState[1], errState = useState(''), err = errState[0], setErr = errState[1]
  var wsState = useState({ workspaces: [], current: '', isAdmin: false, owner: '' }), wsInfo = wsState[0], setWsInfo = wsState[1]
  var fileRef = useRef(null)

  function notify(msg) { setToast(msg); setTimeout(function () { setToast('') }, 3200) }
  function loadAll() {
    var params = {}
    return rpc('status', params).then(function (s) {
      setStatus(s)
      // 当前工作区 = 后端按会话 cwd / 活跃项目反推的工作区；手动切换值优先。
      setWsInfo(function (prev) {
        var cur = nmWorkspaceOverride || (s && s.workspace) || ''
        return Object.assign({}, prev, { current: cur })
      })
      setErr(s && s.error && !s.empty ? errText(s.error) : '')
      var jobs = [
        ['parse', 'L0', 'parse_job.json'],
        ['story', 'L1', 'story_script.json'],
        ['entities', 'L2', 'entities.json'],
        ['voices', 'L3', 'voice_bindings.json'],
        ['director', 'L1.5', 'director_plan.json'],
        ['storyboard', 'L4', 'storyboard.json'],
      ]
      return Promise.all(jobs.map(function (j) {
        return rpc('getLayer', { layer: j[1], base: j[2] })
          .then(function (r) { return [j[0], r && r.data] }).catch(function () { return [j[0], null] })
      })).then(function (pairs) {
        var next = {}
        for (var i = 0; i < pairs.length; i++) next[pairs[i][0]] = pairs[i][1]
        // 生成物：逐镜取当前选中 Take 的 meta，成片取当前选中版本，供既有块展示。
        var recs = {}
        var shotTakes = (s && s.shot_takes) || []
        for (var si = 0; si < shotTakes.length; si++) {
          var t = shotTakes[si].takes || []
          var chosen = t.find(function (x) { return x.selected }) || t[t.length - 1]
          recs[shotTakes[si].shot_no] = chosen || {}
        }
        next.visualRecords = recs
        var versions = (s && s.versions) || []
        next.compose = versions.find(function (v) { return v.selected }) || versions[versions.length - 1] || {}
        return next
      })
    }).then(function (next) {
      setLayers(next)
    }).catch(function (e) { setErr(errText(e)) })
  }
  // 不做定时轮询：打开工作台/右侧 tab 时读一次，其余靠聊天执行工具后点「刷新」或操作回填。
  useEffect(function () {
    nmWorkspaces().then(function (w) { setWsInfo(function (prev) { return Object.assign({}, w, { current: prev.current || w.current }) }) }).catch(function () {})
    loadAll()
  }, [])
  function goStage(key, subKey, filter) {
    setStage(key)
    if (filter !== undefined) setJumpFilter(filter || '')
    var firstSub = subKey || (key === 'L2' ? '实体' : (key === 'L1.5' ? '分场表' : (key === 'L5' ? '逐镜视频' : '')))
    var meta = STAGE_BY_KEY[key]
    setSub(firstSub || (meta && meta.sub && meta.sub[0] ? meta.sub[0] : ''))
  }
  function runAction(fn) {
    setErr('')
    return fn().then(function (res) { notify('已更新'); loadAll(); if (res && res.gaps) pvSet(res) })
      .catch(function (e) { setErr(errText(e)); notify(errText(e)) })
  }
  function onUpload(files) {
    if (!files || !files.length) return
    setUpBusy(true)
    setErr('')
    var tasks = Array.prototype.slice.call(files).map(function (f) {
      return new Promise(function (resolve, reject) {
        var rd = new FileReader()
        rd.onload = function () { resolve({ name: f.name, base64: String(rd.result || '') }) }
        rd.onerror = function () { reject(new Error('读取失败：' + f.name)) }
        rd.readAsDataURL(f)
      })
    })
    return Promise.all(tasks).then(function (payloads) {
      return rpc('uploadMaterial', { files: payloads })
    }).then(function (res) {
      if (res && res.ok === false) setErr(errText(res.error))
      else notify('上传并解析完成：' + (res.unit_count || 0) + ' 个 units')
      loadAll()
    }).catch(function (e) { setErr(errText(e)); notify(errText(e)) })
      .finally(function () { setUpBusy(false) })
  }
  function openEdit(focusObj) { setFocus(focusObj || {}); setEditOpen(true) }
  var idx = STAGES.findIndex(function (s) { return s.key === stage })
  var meta = STAGE_BY_KEY[stage] || STAGES[0]
  var sb = layers.storyboard || {}
  var Block = stageBlock(stage)
  var confirmed = (status && status.confirmations) || {}
  function stageReady(s) {
    var l = status && status.layers && status.layers[s.key]
    return Boolean(confirmed[s.key] || (l && l.ready))
  }
  var doneCount = STAGES.filter(stageReady).length
  var projects = (status && status.workspace_projects) || []
  var curProj = (status && status.project) || null
  var projTitle = curProj ? (curProj.title || '未命名项目') : ''
  var shotTakes = (status && status.shot_takes) || []
  var versions = (status && status.versions) || []
  var snapshots = (status && status.snapshots) || []
  var common = {
    status: status, library: (status && status.library) || {},
    parseItems: (layers.parse && layers.parse.items) || [],
    units: (layers.parse && layers.parse.units) || [],
    story: layers.story, entities: layers.entities, voices: layers.voices,
    director: layers.director, storyboard: layers.storyboard, compose: layers.compose,
    visualRecords: layers.visualRecords || {},
    shotTakes: shotTakes, versions: versions, snapshots: snapshots,
    sub: sub, setSub: setSub, onLightbox: lbSet, notify: notify,
    selectedShot: selShot, setSelectedShot: setSelShot,
    preset: preset, setPreset: setPreset,
    previewShot: pShot, setPreviewShot: setPShot, previewResult: preview,
    onUpload: onUpload, uploadBusy: upBusy, onPickFiles: function () { fileRef.current && fileRef.current.click() },
    onCompare: function (rec, s) { cmpSet({ ...(rec || {}), shot_no: (rec && rec.shot_no) || (s && s.shot_no) }) },
    onPreview: function (no) {
      runAction(function () { return rpc('preview', { shot_no: no, preset: preset }) })
    },
    onToggleUsage: function (assetId, usage) {
      runAction(function () { return rpc('markAssetUsage', { assetIds: [assetId], usage: [usage], mode: 'remove' }) })
    },
    onSelectTake: function (shotNo, take) {
      runAction(function () { return rpc('selectTake', { shot_no: shotNo, take: take }) })
    },
    onSelectVersion: function (version) {
      runAction(function () { return rpc('selectVersion', { version: version }) })
    },
    onEditObject: function (opts) {
      return runAction(function () { return rpc('editObject', opts) })
    },
    onOpenEdit: function (focusObj) { openEdit(focusObj) },
    // 可视化表单编辑入口：每个块传自己的字段定义与保存回调，不摊 JSON。
    onFormEdit: function (cfg) { setFormCfg(cfg || null) },
    onUpdateAsset: function (id, patch) { return runAction(function () { return rpc('updateAsset', { assetId: id, patch: patch }) }) },
    describeBusy: describeBusy, onDescribeAssets: function (ids, force) { return runDescribeAction({ setDescribeBusy: setDescribeBusy, setErr: setErr, notify: notify, loadAll: loadAll }, ids, force) },
    onAudioRef: function (patch) { return runAction(function () { return rpc('audioRef', patch || {}) }) },
    onReviewSettingImages: function (items) { return runAction(function () { return rpc('reviewSettingImages', { items: items }) }) },
    entityFilter: jumpFilter,
    onGoAssetSub: function (subKey) { goStage('L2', subKey || '实体') },
    onJump: function (subKey, entityId) { goStage('L2', subKey, entityId || '') },
  }

  function stageItem(s) {
    var info = status && status.layers && status.layers[s.key]
    var hint = s.scope === 'plan' ? (info && info.history_count ? '历史 ' + info.history_count : '生效版')
      : s.scope === 'shots' ? (info && info.version_count ? info.version_count + ' Take' : '')
      : s.scope === 'output' ? (info && info.version_count ? info.version_count + ' 版' : '') : ''
    return h('div', { key: s.key, className: 'nm-pipe-item' + (stage === s.key ? ' nm-pipe-item--active' : ''), onClick: function () { goStage(s.key) } },
      h('Dot', { tone: stageReady(s) ? 'ok' : (stage === s.key ? 'active' : '') }),
      h('span', {}, s.num + ' ' + s.label),
      h('div', { className: 'nm-spacer' }),
      hint ? h('span', { className: 'nm-sub' }, hint) : (stageReady(s) ? h('span', { className: 'nm-sub' }, '✓') : null))
  }

  function howChildren() {
    var out = []
    STAGES.filter(function (s) { return s.scope === 'plan' }).forEach(function (s) { out.push(stageItem(s)) })
    out.push(h('div', { key: 'grp-product', className: 'nm-tree-group', style: { marginTop: 6 } }, '生成物 · 多 Take / 多版本'))
    STAGES.filter(function (s) { return s.scope === 'shots' || s.scope === 'output' }).forEach(function (s) { out.push(stageItem(s)) })
    return out
  }
  // 左侧一棵树：项目（人起名） → 讲什么（固定资产 01~04）/ 怎么拍（决策稿 05~06 + 生成物 07~08）。
  var tree = h('div', { className: 'nm-card nm-pipe' },
    h('div', { className: 'nm-row', style: { margin: '8px 0 2px' } },
      h('span', { className: 'nm-pipe-group', style: { margin: 0, flex: 1, fontSize: 12 } }, projTitle ? '▾ ' + projTitle : '项目（当前工作区）'),
      Btn({ sm: true, title: '新建/重命名/归档项目、登记工作区路径', onClick: function () { setProjOpen(true) } }, '⋯')),
    h('div', { className: 'nm-tree-group' }, '讲什么 · 固定资产'),
    STAGES.filter(function (s) { return s.scope === 'project' }).map(stageItem),
    h('div', { className: 'nm-tree-group', style: { marginTop: 8 } }, '怎么拍 · 决策稿 / 生成物'),
    projects.length ? howChildren() : h('div', { className: 'nm-pipe-hint' }, '暂无项目'),
    h('div', { style: { marginTop: 10 } },
      h('div', { className: 'nm-sub' }, '全局进度 ' + doneCount + '/' + STAGES.length),
      h('div', { className: 'nm-bar', style: { marginTop: 5 } },
        h('i', { style: { width: (doneCount / STAGES.length * 100) + '%' } }))))
  var curLayer = (status && status.layers && status.layers[stage]) || {}
  var scopeLabel = meta.scope === 'project' ? '固定资产 · 全片复用'
    : meta.scope === 'plan' ? '决策稿当前生效版 · 可回退'
    : meta.scope === 'shots' ? '逐镜多 Take · 局部重拍'
    : '成片多版本 · 选一版交付'
  return h('div', { className: 'nm-lg-root', 'data-nm-theme': theme, 'data-nm-compact': compact ? '1' : undefined },
    h('div', { className: 'nm-card nm-topbar' },
      h('span', { className: 'nm-title' }, '◈ 新媒体工作台'),
      // 当前工作区跟随 session（后端反推），账号列表仅作权限/映射与快捷切换；右侧 compact 不显示下拉。
      !compact ? (function () {
        var opts = (wsInfo.workspaces || []).slice()
        var cur = status && status.workspace
        if (cur && !opts.some(function (w) { return w.path === cur })) {
          opts.unshift({ id: 'session', path: cur, name: '当前会话工作区' })
        }
        if (opts.length > 1) return h('select', {
          className: 'nm-select', value: wsInfo.current || '', title: '当前工作区（跟随当前会话，项目产物落在此目录）',
          onChange: function (e) {
            nmSetWorkspace(e.target.value)
            setWsInfo(Object.assign({}, wsInfo, { current: e.target.value }))
            runAction(loadAll)
          },
        }, opts.map(function (w) {
          return h('option', { key: w.id, value: w.path }, (w.ownerName || w.name || '工作区') + (w.name ? ' · ' + w.name : ''))
        }))
        return h('span', { className: 'nm-sub', title: '当前会话工作区' }, shortPath(cur || wsInfo.current))
      })() : null,
      h('div', { className: 'nm-spacer' }),
      Btn({ sm: true, onClick: loadAll }, '刷新')),
    err ? h('div', { className: 'nm-card' }, Badge({ tone: 'err' }, '错误'), h('span', { style: { marginLeft: 8, fontSize: 12 } }, err)) : null,
    status && status.empty ? h('div', { className: 'nm-card nm-row' },
      Badge({ tone: 'accent' }, '当前工作区还没有项目'),
      h('span', { className: 'nm-sub' }, status.workspace || '选择工作区'),
      h('div', { className: 'nm-spacer' }),
      Btn({ primary: true, sm: true, onClick: function () { setProjOpen(true) } }, '新建项目')) : null,

    h('div', { className: 'nm-body' },
      tree,
      h('div', { className: 'nm-card nm-work' },
        h('div', { className: 'nm-row', style: { marginBottom: 12 } },
          h('span', { className: 'nm-title', style: { fontSize: 15 } }, meta.num + ' ' + meta.title),
          h('div', { className: 'nm-spacer' }),
          curLayer.stale ? Badge({ tone: 'warn' }, '下游待复核') : null,
          Badge({ tone: meta.scope === 'project' ? 'accent' : '' }, scopeLabel),
          Btn({ sm: true, title: '历史快照回退（字段编辑请用各阶段页内的中文表单）', onClick: function () { openEdit({}) } }, '⟳ 历史版本')),
        h(Block, common))),

    h('div', { className: 'nm-card nm-stepbar' },
      Btn({ sm: true, disabled: idx <= 0, onClick: function () { goStage(STAGES[Math.max(0, idx - 1)].key) } },
        '← 上一步' + (idx > 0 ? '（' + STAGES[idx - 1].label + '）' : '')),
      h('span', { className: 'nm-sub' }, meta.num + ' / ' + String(STAGES.length).padStart(2, '0') + ' · ' + meta.label),
      Btn({ sm: true, disabled: idx >= STAGES.length - 1, onClick: function () { goStage(STAGES[Math.min(STAGES.length - 1, idx + 1)].key) } },
        '下一步 →' + (idx < STAGES.length - 1 ? '（' + STAGES[idx + 1].label + '）' : ''))),

    h('input', { ref: fileRef, type: 'file', multiple: true,
      accept: '.pdf,.png,.jpg,.jpeg,.webp,.gif,.bmp,.heic,.txt,.md,.markdown,.json',
      style: { display: 'none' },
      onChange: function (e) { onUpload(e.target.files); e.target.value = '' } }),
    h(Lightbox, Array.isArray(lb) ? { paths: lb, onClose: function () { lbSet('') } } : { path: lb, onClose: function () { lbSet('') } }),
    h(PromptCompareModal, { open: Boolean(compare), record: compare, theme: theme, notify: notify, onClose: function () { cmpSet(null) } }),
    h(ProjectModal, { open: projOpen, theme: theme, notify: notify, onClose: function () { setProjOpen(false) }, onChanged: loadAll }),
    h(ObjectEditModal, { open: editOpen, stage: stage, status: status, focus: focus, stageTitle: meta.num + ' ' + meta.title, theme: theme, notify: notify, onClose: function () { setEditOpen(false) }, onChanged: loadAll }),
    h(FormModal, Object.assign({ open: Boolean(formCfg), theme: theme, onClose: function () { setFormCfg(null) } }, formCfg || {})),
    toast ? h('div', { className: 'nm-card nm-toast nm-lg-root', 'data-nm-theme': theme }, toast) : null
  )
}

function apply(ctx) {
  ctx.effect(function () {
    return ctx.slots.inject('main', function () {
      return ctx.slots.register({ name: 'main', key: MAIN_KEY }, function () { return h(MainPanel, { ctx: ctx }) })
    })
  }, 'newmedia: main panel')
  ctx.effect(function () {
    return ctx.slots.inject('sidebar.panellist', function () {
      return ctx.slots.register(
        { name: 'sidebar.panellist', id: MAIN_KEY, order: -30, label: function () { return '新媒体工作台' } },
        function WorkbenchIcon() { return h('span', { title: '新媒体工作台', style: { fontSize: 16 } }, '◈') }
      )
    })
  }, 'newmedia: sidebar entry')
  if (typeof applyRightTabs === 'function') applyRightTabs(ctx)
  ctx.effect(function () {
    return ctx.slots.inject('tool.call.toolview', function* () {
      for (var k in TOOL_STAGE_MAP) {
        if (!Object.prototype.hasOwnProperty.call(TOOL_STAGE_MAP, k)) continue
        yield ctx.slots.register({ name: 'tool.call.toolview', key: k, inject: function () {
          return { openStage: function () {
            try { if (ctx.sidebarRight && ctx.sidebarRight.openResource) ctx.sidebarRight.openResource(RIGHT_ADDRESS) } catch (e) { /* ignore */ }
          } }
        } }, function ToolView() {
          return h('span', { className: 'nm-badge nm-badge--accent', style: { fontSize: 11, padding: '4px 10px' } }, '◈ 新媒体工作台已更新')
        })
      }
    })
  }, 'newmedia: tool call reveals right tab')
}


/* ===== 04b-describe.js ===== */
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


/* ===== 05-right-tabs.js ===== */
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


/* ===== 06-project-modal.js ===== */
// 项目管理弹层：新建 / 切换 / 重命名 / 归档（移出 projects/ 到 .trash/）/ 恢复 / 登记工作区路径。
function ProjectModal(props) {
  var open = props.open
  var theme = props.theme
  var notify = props.notify
  var onChanged = props.onChanged
  var st = useState(null), data = st[0], setData = st[1]
  var titleState = useState(''), newTitle = titleState[0], setNewTitle = titleState[1]
  var wsState = useState(''), wsPath = wsState[0], setWsPath = wsState[1]
  var editState = useState(null), edit = editState[0], setEdit = editState[1]
  var errState = useState(''), err = errState[0], setErr = errState[1]
  var trashState = useState(false), showTrash = trashState[0], setShowTrash = trashState[1]

  function load() {
    rpc('listProjects', { includeDeleted: showTrash }).then(function (d) { setData(d); setErr('') })
      .catch(function (e) { setErr(errText(e)) })
  }
  useEffect(function () { if (open) load() }, [open, showTrash])

  function act(fn) {
    setErr('')
    return fn().then(function (r) {
      if (r && r.ok === false) { setErr(errText(r.error)); return }
      load()
      if (onChanged) onChanged(r)
      notify && notify('已更新')
    }).catch(function (e) { setErr(errText(e)) })
  }

  var projects = ((data && data.projects) || []).filter(function (p) { return showTrash ? Boolean(p.deletedAt) : !p.deletedAt })

  return h(Modal, { open: open, onClose: props.onClose, title: '项目管理', theme: theme },
    h('div', { className: 'nm-card', style: { marginBottom: 10, fontSize: 12, lineHeight: 1.6 } },
      h('div', { style: { fontWeight: 600, marginBottom: 4 } }, '项目 = 工作区目录里的文件夹，文件夹在就有、不在就没有'),
      h('div', { className: 'nm-sub' }, '每个项目存 <工作区>/dsh-easy-newmedia/projects/<项目>/（含 project.json 与各层 json），标题/统计都从项目自己的 json 读。宿主列出的工作区切换时会自动扫描目录、无需登记；若某个工作区不在宿主列表里（历史工作区/无账号系统/管理员手动指定），在下方填绝对路径「登记工作区」补进 ~/.dsh/dsh-easy-newmedia/projects.json 即可。权限绑在工作区，管理员看全部。')),
    err ? h('div', { className: 'nm-card', style: { marginBottom: 10 } }, Badge({ tone: 'err' }, err)) : null,
    h('div', { className: 'nm-row', style: { marginBottom: 12 } },
      h('input', {
        className: 'nm-input', style: { flex: 1, minWidth: 180 },
        placeholder: '新项目名称（如：入院必看宣教片）',
        value: newTitle, onChange: function (e) { setNewTitle(e.target.value) },
      }),
      Btn({ primary: true, onClick: function () {
        return act(function () { return rpc('createProject', { title: newTitle }) })
          .then(function () { setNewTitle('') })
      } }, '+ 新建项目'),
      h('div', { className: 'nm-spacer' }),
      Btn({ sm: true, onClick: function () { setShowTrash(!showTrash) } }, showTrash ? '返回项目列表' : '回收站')),
    h('div', { className: 'nm-row', style: { marginBottom: 12 } },
      h('input', {
        className: 'nm-input', style: { flex: 1, minWidth: 220 },
        placeholder: '工作区绝对路径（补宿主列表之外的工作区，留空则登记当前工作区）',
        value: wsPath, onChange: function (e) { setWsPath(e.target.value) },
      }),
      Btn({ sm: true, title: '把工作区路径补进登记表，目录下的项目自动扫出', onClick: function () {
        return act(function () { return rpc('scanProjects', wsPath.trim() ? { targetWorkspace: wsPath.trim() } : {}) })
          .then(function () { setWsPath('') })
      } }, '登记工作区')),

    h('div', { className: 'nm-list' }, projects.length ? projects.map(function (p) {
      var c = p.counts || {}
      return h('div', { key: p.id, className: 'nm-card', style: { marginBottom: 8 } },
        h('div', { className: 'nm-row' },
          p.active && !showTrash ? Badge({ tone: 'accent' }, '当前') : null,
          edit && edit.id === p.id
            ? h('input', {
              className: 'nm-input', style: { flex: 1 },
              value: edit.title || '', onChange: function (e) { setEdit({ id: p.id, title: e.target.value }) },
            })
            : h('span', { style: { fontWeight: 600, fontSize: 13 } }, p.title || '未命名项目'),
          h('div', { className: 'nm-spacer' }),
          !showTrash ? Btn({ sm: true, primary: !p.active, onClick: function () {
            return act(function () { return rpc('switchProject', { projectId: p.id }) })
          } }, p.active ? '已打开' : '打开') : null,
          !showTrash ? Btn({ sm: true, onClick: function () { setEdit({ id: p.id, title: p.title }) } }, '重命名') : null,
          !showTrash ? Btn({ sm: true, onClick: function () {
            return act(function () { return rpc('archiveProject', { projectId: p.id }) })
          } }, '归档') : Btn({ sm: true, onClick: function () {
            return act(function () { return rpc('restoreProject', { projectId: p.id }) })
          } }, '恢复')),
        edit && edit.id === p.id ? h('div', { className: 'nm-row', style: { marginTop: 8 } },
          Btn({ sm: true, primary: true, onClick: function () {
            return act(function () { return rpc('renameProject', { projectId: p.id, title: edit.title }) })
              .then(function () { setEdit(null) })
          } }, '保存名称'),
          Btn({ sm: true, onClick: function () { setEdit(null) } }, '取消')) : null,
        h('div', { className: 'nm-sub', style: { marginTop: 6 } },
          (c.units || 0) + ' units · ' + (c.entities || 0) + ' 实体 · ' + (c.shots || 0) + ' 镜 · ' + (c.takes || 0) + ' Take · ' + (c.versions || 0) + ' 成片版本'
          + '　·　工作区: ' + (p.workspace || '')
          + '　·　更新于 ' + new Date(p.updatedAt || Date.now()).toLocaleString('zh-CN')),
        h('div', { className: 'nm-sub', style: { marginTop: 3, wordBreak: 'break-all' } }, p.root))
    }) : EmptyState({ children: showTrash ? '回收站为空' : '尚无项目，点上方新建' }))
  )
}


/* ===== 10-block-source.js ===== */
// 资产库内解析视图：上传材料 / 文本与图文单元 / 原始图（底层仍是 L0 units 与 library.json，不迁移数据）
function BlockSource(props) {
  var sub = props.sub || '上传材料'
  var lib = props.library || {}
  var assets = lib.assets || []
  var onLightbox = props.onLightbox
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
    if (/\/extracted\//.test(p)) return 'PDF 提取'
    if (/\/materials\/|\/overlay\/|\/original\//.test(p)) return '用户上传'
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
  // 原始图只收从上传文件里抽出来的真实图片；PDF 整页渲染图（pages/pNNN.png）仅作版面预览，不进原始图库。
  var originals = assets.filter(function (a) {
    var p = String(a.path || '')
    return (a.kind === 'original') && /\.(png|jpe?g|webp|gif)$/i.test(p)
      && !/\/pages\/p\d+\./i.test(p) && !(a.tags || []).includes('page')
  })

  // 嵌入资产页时顶部工具行与一级页签统一由 BlockAssets 渲染，这里只出内容，避免二级 tab 顶掉一级 tab。
  return h('div', { className: 'nm-unit-wrap' },
    sub === '上传材料' ? h('div', null,
      h('div', { className: 'nm-grid nm-grid--cards' }, (props.parseItems || []).map(function (it, i) {
        var ext = String(it.file || '').toLowerCase().split('.').pop()
        var isPdf = ext === 'pdf'
        var isImg = /^(png|jpe?g|webp|gif|bmp|heic)$/.test(ext)
        // 图片预览上传副本；PDF 预览全部页面版面图并可翻页（仅用于预览，不进原始图库、不生成图注）；文本给出类型标记。
        var pageRefs = (it.units || []).map(function (u) { return u.image_ref }).filter(Boolean)
          .filter(function (p, i, arr) { return arr.indexOf(p) === i })
        var preview = isImg ? (it.material_copy || it.file)
          : (isPdf ? pageRefs[0] || '' : '')
        var lightboxPaths = isPdf && pageRefs.length ? pageRefs : preview
        return h('div', { className: 'nm-card' },
          h('div', { className: 'nm-row' },
            Badge({ tone: it.ok ? 'ok' : 'err' }, it.ok ? '已解析' : '失败'),
            h('span', { className: 'nm-sub' }, '#' + (it.index + 1)),
            h('div', { className: 'nm-spacer' }),
            Badge({ tone: 'accent' }, isPdf ? 'PDF' : (isImg ? '图片' : '文本'))),
          preview ? Thumb({ path: preview, title: isPdf && pageRefs.length > 1
            ? '点击翻页预览（共 ' + pageRefs.length + ' 页）' : '点击预览 ' + shortPath(it.file),
            onClick: function () { onLightbox && onLightbox(lightboxPaths) } })
            : (isImg || isPdf ? null : h('div', { className: 'nm-sub', style: { margin: '8px 0' } }, '📄 文本文件，无图片预览')),
          h('div', { style: { margin: '8px 0', fontSize: 12, fontWeight: 600, wordBreak: 'break-all' } }, shortPath(it.file)),
          h('div', { className: 'nm-sub' }, (it.units ? it.units.length : 0) + ' 个单元' + (it.error ? ' · ' + it.error : '')))
      })),
      !(props.parseItems || []).length ? EmptyState({ children: '尚未上传材料，点右上「⬆ 上传材料」选 PDF / 图片 / 文本（上传即解析入库并出现在「原始图」与「文本与图文单元」）' }) : null)
      : sub === '文本与图文单元' ? h('div', { className: 'nm-unit-list' }, units.length ? units.map(function (u, i) {
        return h('div', { key: i, className: 'nm-unit-item' },
          h('div', { className: 'nm-row' },
            Badge({ tone: 'accent', title: u.unit_id }, '单元 ' + (i + 1)),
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


/* ===== 20-block-story.js ===== */
// 大屏故事块（L1）：beats 卡片 + 覆盖自检
function BlockStory(props) {
  var st = props.status || {}
  var sub = props.sub || '故事拍'
  var script = (props.story && props.story.story_script) || {}
  var beats = script.beats || []
  var coverage = (props.story && props.story.coverage) || st.gates?.coverage || {}
  var confirmed = (st.confirmations || {}).L1
  var unitLabels = {}
  ;((st.options && st.options.units) || []).forEach(function (o) { unitLabels[String(o.value)] = o.label })
  function unitName(id) { return unitLabels[String(id)] || String(id || '') }
  function beatName(id) {
    var m = String(id || '').match(/(\d+)/)
    return m ? '第 ' + Number(m[1]) + ' 拍' : String(id || '')
  }
  function editBeat(b) {
    props.onFormEdit && props.onFormEdit(beatEditForm(b, props))
  }

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: coverage.ok ? 'ok' : 'warn' }, '覆盖 ' + (coverage.covered_unit_count || 0) + '/' + (coverage.input_unit_count || 0)),
      confirmed ? Badge({ tone: 'ok' }, '已确认') : Badge({ tone: 'accent' }, '待确认'),
      h('div', { className: 'nm-spacer' }),
      Segmented({ value: sub, onChange: props.setSub, items: [{ key: '故事拍', label: '故事拍' }, { key: '覆盖自检', label: '覆盖自检' }] })),
    !(props.units || []).length ? h('div', { className: 'nm-card nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'warn' }, '尚未解析材料'),
      h('span', { className: 'nm-sub' }, '故事依赖上传材料解析出的图文单元：请先在「资产 → 上传材料」上传并解析，再生成故事'),
      h('div', { className: 'nm-spacer' }),
      Btn({ sm: true, primary: true, onClick: function () { props.onGoAssetSub && props.onGoAssetSub('上传材料') } }, '去上传材料 →')) : null,
    sub === '故事拍' ? (beats.length ? h('div', { className: 'nm-list' }, beats.map(function (b) {
      return h('div', { className: 'nm-card' },
        h('div', { className: 'nm-row' },
          Badge({ tone: 'accent', title: b.beat_id }, beatName(b.beat_id)),
          h('span', { style: { fontWeight: 600 } }, b.title || ''),
          h('div', { className: 'nm-spacer' }),
          Btn({ sm: true, onClick: function () { editBeat(b) } }, '✎ 改此拍')),
        h('div', { className: 'nm-sub', style: { margin: '6px 0' } }, b.why || ''),
        h('div', { className: 'nm-field', style: { marginBottom: 6 } },
          h('div', { className: 'nm-field-k' }, '故事化口播母本'),
          h('div', { className: 'nm-field-v' }, b.story_text || '')),
        h('div', { className: 'nm-row' },
          h('span', { className: 'nm-sub' }, '前提：' + (b.prerequisite || '—')),
          h('span', { className: 'nm-sub' }, '要点：' + (b.must_not_omit || []).join(' / '))),
        h('div', { className: 'nm-row', style: { marginTop: 6 } },
          (b.unit_ids || []).map(function (id, i) { return Badge({ key: i, title: id }, unitName(id)) }),
          (b.source_images || []).map(function (p, i) { return Thumb({ path: p, key: i, onLightbox: props.onLightbox }) })))
    })) : EmptyState({ children: '故事脚本尚未生成' }))
      : h('div', null,
        h('div', { className: 'nm-card' },
          h('div', { className: 'nm-title', style: { marginBottom: 8 } }, '全量覆盖自检'),
          Kv({ items: [
            { label: '输入 units', value: coverage.input_unit_count || 0 },
            { label: '已覆盖 units', value: coverage.covered_unit_count || 0 },
            { label: '拍数', value: coverage.beat_count || beats.length },
            { label: '结果', value: coverage.ok ? '✓ 通过' : '⚠ 有缺口' },
          ] }),
          coverage.missing_unit_ids && coverage.missing_unit_ids.length ? h('div', { style: { marginTop: 10 } },
            h('div', { className: 'nm-sub' }, '漏覆盖 unit：'),
            h('div', { className: 'nm-row', style: { marginTop: 4 } }, coverage.missing_unit_ids.map(function (id, i) { return Badge({ key: i, tone: 'err', title: id }, unitName(id)) }))) : null,
          coverage.thin_beats && coverage.thin_beats.length ? h('div', { style: { marginTop: 8 } },
            h('div', { className: 'nm-sub' }, '单薄拍（缺口播母本或必留要点）：'),
            h('div', { className: 'nm-row', style: { marginTop: 4 } }, coverage.thin_beats.map(function (id, i) { return Badge({ key: i, tone: 'warn', title: id }, beatName(id)) }))) : null))
  )
}


/* ===== 29-asset-forms.js ===== */
// 资产块的所有人工编辑表单：实体 / 原图关联 / 服装 turnaround / 音色 / 背景音效参考。
// 引用型字段一律从已有对象里选，内部标识与绝对路径不交给用户手填。
var OUTFIT_VIEW_OPTIONS = ['正面', '侧面', '背面'].map(function (v) { return { value: v, label: v } })

function assetForms(props, env) {
  var opts = env.opts, audioRef = env.audioRef, voiceOf = env.voiceOf
  function editEntity(e) {
    var fields = [
      { key: 'canonical_name', label: '名称' },
      { key: 'type', label: '实体类型', type: 'select', optionsFrom: function (o) { return o.entityTypes } },
      { key: 'facts', label: '设定文 · 剧本明确事实', type: 'textarea', rows: 2 },
      { key: 'proposals', label: '美术补足提案（待确认）', type: 'textarea', rows: 2 },
      { key: 'setting_shots', label: '设定图清单（每行一项）', type: 'tags', hint: '只列插件实际会生成的图：身份主图 / 病号服 正/侧/背三视图 / 场景主视角 / 道具板 / 特效参考图 / 原始嵌入图' },
      { key: 'setting_image_paths', label: '身份主图（衍生图）', type: 'multiselect', visual: true, optionsFrom: function (o) { return o.settingImages } },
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
          hint: '固定正面/侧面/背面三视图，同一时刻同一造型、等高同基线、中性灰底、无文字水印' },
        { key: 'setting_image_path', label: '这套的三视图板（衍生图）', type: 'select', allowEmpty: true, visual: true,
          optionsFrom: function (x) { return x.settingImages } },
      ],
      value: {
        label: o.label, anchors: anchors,
        invariant: o.invariant || '脸型/五官/体型/发型锚点不变',
        views: Array.isArray(o.views) && o.views.length ? o.views : ['正面', '侧面', '背面'],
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


/* ===== 29c-entity-images.js ===== */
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


/* ===== 30-block-assets.js ===== */
// 大屏资产块（L2+L3）：业界两层模型（实体层 人物/动物·生物/场景/道具/界面/特效 + 素材层 原始图/衍生图），
// 声音统一属「声音」大类（人物/动物音色 + 背景音/特效音）；每个实体 1 张主体图，多角度各自独立单张衍生图直接挂在主体卡片上。
// entityImageRefs / settingShotImage 已拆到 29c-entity-images.js。

// 当前生效的设定图路径集合（用于衍生图页区分「当前采用 / 历史版本」）
function currentSettingPaths(entities) {
  var set = {}
  ;(entities || []).forEach(function (e) {
    ;(e.setting_image_paths || []).forEach(function (p) { if (p) set[p] = true })
    ;(e.setting_derived || []).forEach(function (d) { if (d && d.path) set[d.path] = true })
    ;(e.overlay_refs || []).forEach(function (p) { if (p) set[p] = true })
    ;(e.outfits || []).forEach(function (o) { if (o.setting_image_path) set[o.setting_image_path] = true })
  })
  return set
}

// 资产页唯一入口：固定 6 个一级页签 = 资产大类（实体/声音）+ 素材来源（原始图/衍生图/上传材料/文本与图文单元）。
// 声音作为统一资产大类独立成页签，不再塞在实体页底部；上传材料/文本与图文单元/原始图以 embedded 模式复用 BlockSource 内容视图。
// 不再有独立的「素材」阶段，也不存在二级页签；底层 L0 units / library.json 完全不动。
function BlockAssets(props) {
  var sub = props.sub || '实体'
  var entitiesData = props.entities || {}
  var entities = entitiesData.entities || []
  var voices = (props.voices && props.voices.bindings) || []
  var assets = (props.library && props.library.assets) || []
  var opts = nmOptions(props)
  var onLightbox = props.onLightbox
  var audioRef = (props.status && props.status.audio_ref) || {}
  var typeLabel = function (t) { return (opts.entityTypes || []).find(function (x) { return x.value === t })?.label || t }
  var voiceLabel = function (v) { return (opts.voiceOptions || []).find(function (x) { return x.value === v })?.label || v }
  var originals = assets.filter(function (a) { return (opts.originalImages || []).some(function (o) { return o.value === a.path }) })
  var derived = assets.filter(function (a) { return (opts.derivedImages || []).some(function (o) { return o.value === a.path }) })
  var currentPaths = currentSettingPaths(entities)
  var derivedCurrent = derived.filter(function (a) { return currentPaths[a.path] })
  var derivedHistory = derived.filter(function (a) { return !currentPaths[a.path] })
  var historyState = useState(false), showHistory = historyState[0], setShowHistory = historyState[1]
  var outfitCount = entities.reduce(function (n, e) { return n + (e.outfits || []).length }, 0)
  var filterState = useState(props.entityFilter || ''), entityFilter = filterState[0], setEntityFilter = filterState[1]
  var typeState = useState(''), typeFilter = typeState[0], setTypeFilter = typeState[1]
  useEffect(function () { setEntityFilter(props.entityFilter || '') }, [props.entityFilter || ''])
  var groups = (opts.entityTypes || []).map(function (t) {
    return { value: t.value, label: t.label, items: entities.filter(function (e) { return e.type === t.value }) }
  })
  var legacy = entities.filter(function (e) { return !groups.some(function (g) { return g.value === e.type }) })
  if (legacy.length) groups.push({ value: '__other', label: '其他', items: legacy })
  var items = [
    { key: '实体', label: '实体 ' + entities.length },
    { key: '声音', label: '声音 ' + voices.length },
    { key: '原始图', label: '原始图 ' + originals.length },
    { key: '衍生图', label: '衍生图 ' + derived.length },
    { key: '上传材料', label: '上传材料 ' + (props.parseItems || []).length },
    { key: '文本与图文单元', label: '文本与图文单元 ' + (props.units || []).length },
  ]
  var assetByPath = {}
  assets.forEach(function (a) { if (a.path) assetByPath[a.path] = a })
  function voiceOf(entityId) { return voices.find(function (v) { return v.entity_id === entityId }) }
  function jump(subKey, entityId) { props.onJump && props.onJump(subKey, entityId || '') }
  var forms = assetForms(props, { opts: opts, audioRef: audioRef, voiceOf: voiceOf })
  function filterBar(label) {
    return h('div', { className: 'nm-row', style: { marginBottom: 8 } },
      h('span', { className: 'nm-sub' }, label || '按实体筛选'),
      h('select', { className: 'nm-select', value: entityFilter, onChange: function (e) { setEntityFilter(e.target.value) } },
        [{ value: '', label: '全部实体' }].concat(opts.entities || []).map(function (o) {
          return h('option', { key: o.value, value: o.value }, o.label)
        })))
  }
  function groupLabel(g) {
    var name = String(g || '').replace(/^(role|creature|scene|prop|ui|vfx)_/, '')
    var hit = (opts.entities || []).find(function (e) {
      return (opts.entityName || {})[e.value] === name || e.value === g
    })
    return hit ? hit.label : name
  }
  function sourceLabel(a) {
    var p = String(a.path || '')
    if (/\/setting\//.test(p)) return 'AI 生成'
    if (/\/extracted\//.test(p)) return 'PDF 提取'
    if (/\/materials\/|\/original\/|\/overlay\//.test(p)) return '用户上传'
    return '原始图'
  }
  function assetCard(a, isDerived, isCurrent) {
    var reviews = (props.status && props.status.setting_reviews) || {}
    var rv = reviews[a.path]
    var isSetting = (a.usage || []).indexOf('setting') >= 0
    function doReview(verdict) {
      props.onReviewSettingImages && props.onReviewSettingImages([{ path: a.path, verdict: verdict }])
    }
    return h('div', { className: 'nm-card' },
      Thumb({ path: a.path, title: a.description || a.title, onLightbox: onLightbox }),
      h('div', { style: { marginTop: 6, fontSize: 12, fontWeight: 600 } }, a.title || shortPath(a.path)),
      h('div', { style: { marginTop: 4, fontSize: 12 } }, a.description || '（暂无图描述）'),
      h('div', { className: 'nm-row', style: { marginTop: 4, flexWrap: 'wrap' } },
        Badge(null, isDerived ? '衍生图' : '原始图'),
        isDerived ? Badge({ tone: isCurrent ? 'ok' : 'warn' }, isCurrent ? '当前采用' : '历史版本') : null,
        Badge({ tone: 'accent' }, sourceLabel(a)),
        a.setting_group ? Badge({ tone: 'accent' }, groupLabel(a.setting_group)) : null,
        (a.usage || []).map(function (u, i) { return Badge({ key: 'u' + i }, usageLabel(opts, u)) }),
        rv ? Badge({ tone: rv.verdict === '通过' ? 'ok' : 'warn' }, '验收：' + rv.verdict) : null),
      h('div', { className: 'nm-row', style: { marginTop: 6, flexWrap: 'wrap' } },
        Btn({ sm: true, onClick: function () { forms.editAsset(a, isDerived) } }, '✎ 改描述'),
        isSetting ? h('div', { className: 'nm-row', style: { gap: 4 } },
          h('span', { className: 'nm-sub' }, '看图验收：'),
          Btn({ sm: true, onClick: function () { doReview('通过') } }, '✓ 通过'),
          Btn({ sm: true, onClick: function () { doReview('改词') } }, '✎ 改词'),
          Btn({ sm: true, onClick: function () { doReview('重建') } }, '↻ 重建')) : null))
  }
  function entityCard(e) {
    var refs = entityImageRefs(e, entitiesData, assets)
    var v = voiceOf(e.entity_id)
    var outfits = e.outfits || []
    var reviews = (props.status && props.status.setting_reviews) || {}
    // 主体图与多角度衍生图都直接显示在对应实体卡片上：主体图单独突出，衍生图缩略图紧跟其后，不靠跳转链接。
    var shotRows = (e.setting_shots || []).map(function (s) {
      var ready = settingShotImage(s, e, refs)
      var isOriginalShot = e.type === 'ui' || /原始嵌入图|浮层原图|overlay/.test(String(s))
      return { label: String(s), ready: ready, asset: assetByPath[ready], review: reviews[ready],
        isOriginalShot: isOriginalShot, isMain: MAIN_SHOT_LABEL.test(String(s)) }
    })
    var heroPath = (e.setting_image_paths && e.setting_image_paths[0]) || (e.type === 'ui' ? (e.overlay_refs || [])[0] : '')
    var mainRow = shotRows.find(function (r) { return r.isMain && r.ready })
      || (heroPath ? { label: e.type === 'ui' ? '原始嵌入图' : '主体图', ready: heroPath,
        asset: assetByPath[heroPath], review: reviews[heroPath], isOriginalShot: e.type === 'ui', isMain: true } : null)
    if (!mainRow) mainRow = shotRows.find(function (r) { return r.isMain }) || null
    var derivedRows = shotRows.filter(function (r) { return !r.isMain })
    var seenDerived = {}
    derivedRows.forEach(function (r) { if (r.ready) seenDerived[r.ready] = true })
    ;(e.setting_derived || []).forEach(function (d) {
      if (d && d.path && !seenDerived[d.path]) {
        derivedRows.push({ label: d.label || '衍生图', ready: d.path, asset: assetByPath[d.path],
          review: reviews[d.path], isOriginalShot: false, isMain: false })
        seenDerived[d.path] = true
      }
    })
    ;(e.outfits || []).forEach(function (o) {
      if (o && o.setting_image_path && !seenDerived[o.setting_image_path]) {
        var label = (o.label ? o.label + ' ' : '') + '正/侧/背三视图'
        derivedRows.push({ label: label, ready: o.setting_image_path, asset: assetByPath[o.setting_image_path],
          review: reviews[o.setting_image_path], isOriginalShot: false, isMain: false })
        seenDerived[o.setting_image_path] = true
      }
    })
    function shotBadge(r) {
      var verdict = r.review && r.review.verdict
      return r.isOriginalShot
        ? Badge({ tone: r.ready ? 'ok' : 'warn' }, r.ready ? '原图直用' : '待关联')
        : Badge({ tone: r.ready ? (verdict === '通过' ? 'ok' : 'warn') : 'warn' },
          !r.ready ? '待补' : (verdict ? '验收：' + verdict : '待验收'))
    }
    function reviewButtons(r) {
      if (!r || !r.ready || r.isOriginalShot) return null
      function doReview(verdict) {
        props.onReviewSettingImages && props.onReviewSettingImages([{ path: r.ready, verdict: verdict }])
      }
      return h('span', { className: 'nm-row', style: { gap: 4 } },
        Btn({ sm: true, onClick: function () { doReview('通过') } }, '✓ 通过'),
        Btn({ sm: true, onClick: function () { doReview('改词') } }, '✎ 改词'),
        Btn({ sm: true, onClick: function () { doReview('重建') } }, '↻ 重建'))
    }
    return h('div', { className: 'nm-card' },
      h('div', { className: 'nm-row' },
        Badge({ tone: mainRow && mainRow.ready ? 'ok' : (refs.originals.length ? 'accent' : 'warn') },
          mainRow && mainRow.ready ? '主体图已就位' : (refs.originals.length ? '复用原图' : '待补图')),
        Badge({ tone: 'accent' }, typeLabel(e.type)),
        e.review_status ? Badge({ tone: e.review_status === '已采用' ? 'ok' : 'warn' }, e.review_status) : null,
        h('div', { className: 'nm-spacer' }),
        Btn({ sm: true, onClick: function () { forms.editEntity(e) } }, '✎ 编辑实体')),
      h('div', { style: { margin: '7px 0', fontSize: 13, fontWeight: 700 } }, e.canonical_name),
      h('div', { className: 'nm-row', style: { flexWrap: 'wrap' } },
        h('span', { className: 'nm-sub' }, '关联原图：'),
        refs.originals.map(function (p, i) {
          var a = assetByPath[p]
          return h('div', { key: 'o' + i, className: 'nm-row', style: { alignItems: 'flex-start', gap: 4 } },
            Thumb({ path: p, title: (a && a.description) || (a && a.title) || '关联原图', onLightbox: onLightbox }),
            (e.image_refs || []).indexOf(p) >= 0 ? Btn({ sm: true, title: '移除此引用', onClick: function () { forms.removeImageRef(e, p) } }, '×') : null)
        }),
        Btn({ sm: true, onClick: function () { forms.addImageRef(e) } }, '+ 关联原图')),
      h('div', { className: 'nm-field', style: { marginTop: 6 } },
        h('div', { className: 'nm-field-k' }, '设定文 · 事实'),
        h('div', { className: 'nm-field-v' }, (e.appearance_text && e.appearance_text.facts) || '—')),
      (e.appearance_text && e.appearance_text.proposals) ? h('div', { className: 'nm-field', style: { marginTop: 4 } },
        h('div', { className: 'nm-field-k' }, '提案（待确认）'),
        h('div', { className: 'nm-field-v' }, e.appearance_text.proposals)) : null,
      h('div', { className: 'nm-field', style: { marginTop: 6 } },
        h('div', { className: 'nm-field-k' }, '主体图（每个实体 1 张；UI 走原图直用无需验收）'),
        h('div', { className: 'nm-field-v nm-row', style: { gap: 8, flexWrap: 'wrap', alignItems: 'center' } },
          mainRow ? [shotBadge(mainRow),
            mainRow.ready ? Thumb({ path: mainRow.ready, style: { width: 96, height: 96, objectFit: 'cover' },
              title: (mainRow.asset && mainRow.asset.title) || mainRow.label, onLightbox: onLightbox }) : null,
            h('span', null, (mainRow.asset && mainRow.asset.title) || mainRow.label),
            reviewButtons(mainRow)] : '—')),
      h('div', { className: 'nm-field', style: { marginTop: 6 } },
        h('div', { className: 'nm-field-k' }, '衍生图 · 多角度（' + derivedRows.filter(function (r) { return r.ready }).length + ' 张，直接显示在本体，点击放大）'),
        h('div', { className: 'nm-field-v' }, derivedRows.length ? derivedRows.map(function (r, i) {
          return h('div', { key: i, className: 'nm-row', style: { marginBottom: 4, gap: 6, flexWrap: 'wrap' } },
            shotBadge(r),
            r.ready ? Thumb({ path: r.ready, title: (r.asset && r.asset.title) || r.label, onLightbox: onLightbox }) : null,
            h('span', null, (r.asset && r.asset.title) || r.label),
            reviewButtons(r))
        }) : '—（场景反打/俯视、道具背面、服装三视图由补图流程生成）')),
      e.type === 'ui' ? h('div', { className: 'nm-field', style: { marginTop: 6 } },
        h('div', { className: 'nm-row' },
          h('div', { className: 'nm-field-k' }, '关联浮层原图（原始图，不生设定图；缩略图见上方主体图）'),
          h('div', { className: 'nm-spacer' }),
          Btn({ sm: true, onClick: function () { forms.editOverlayRefs(e) } }, '✎ 改关联原图')),
        h('div', { className: 'nm-sub', style: { marginTop: 4 } },
          (e.overlay_refs || []).length ? '已关联 ' + e.overlay_refs.length + ' 张浮层原图' : '未关联（点「改关联原图」从浮层原图勾选）')) : null,
      h('div', { className: 'nm-row', style: { marginTop: 6, flexWrap: 'wrap' } },
        h('span', { className: 'nm-sub' }, '服装：'),
        outfits.length ? outfits.map(function (o, i) {
          return h('span', { key: i, className: 'nm-sub' }, o.label || '')
        }) : h('span', { className: 'nm-sub' }, '无（仅人物有服装）'),
        outfits.length ? Btn({ sm: true, onClick: function () { forms.editOutfit(e, outfits[0]) } }, '✎ 改服装') : null),
      (e.type === 'role' || e.type === 'creature') ? h('div', { className: 'nm-row', style: { marginTop: 4, flexWrap: 'wrap' } },
        h('span', { className: 'nm-sub' }, '音色：'),
        v ? [OptionChip({ label: voiceLabel(v.voice), onJump: function () { jump('实体', e.entity_id) } }),
          v.sample_path ? h('audio', { controls: true, src: mediaUrl(v.sample_path), style: { height: 26, maxWidth: 180 } }) : null,
          Btn({ sm: true, onClick: function () { forms.editVoice(v) } }, '✎ 改音色')]
          : [h('span', { className: 'nm-sub' }, '未绑定'), Btn({ sm: true, onClick: function () { forms.bindVoice(e) } }, '✎ 绑定音色')]) : null)
  }
  var sectionCtx = {
    props: props, opts: opts, audioRef: audioRef, voiceLabel: voiceLabel,
    entityFilter: entityFilter, filterBar: filterBar, forms: forms, jump: jump,
    voices: voices, entities: entities,
  }
  var outfitEntities = entities.filter(function (e) {
    return (!entityFilter || e.entity_id === entityFilter) && (e.outfits || []).length
  })
  return h('div', { className: 'nm-asset-body' },
    h('div', { className: 'nm-row', style: { marginBottom: 10, flex: 'none' } },
      Btn({ primary: true, sm: true, disabled: props.uploadBusy, onClick: props.onPickFiles },
        props.uploadBusy ? '上传解析中…' : '⬆ 上传材料'),
      sub === '原始图' ? Btn({ sm: true, disabled: props.describeBusy, title: '按图片内容与页上下文重生成内容标题和用途描述；失败会显示具体原因', onClick: function () { props.onDescribeAssets && props.onDescribeAssets(null, true) } }, props.describeBusy ? '生成中…' : '⟳ 重生成图描述') : null,
      // 计数只由右侧页签展示，避免与页签重复一遍
      h('div', { className: 'nm-spacer' }),
      Segmented({ value: sub, onChange: props.setSub, items: items })),
    h('div', { className: 'nm-asset-content' },
    sub === '实体' ? h('div', null,
      h('div', { className: 'nm-row', style: { marginBottom: 10, flexWrap: 'wrap' } },
        h('span', { className: 'nm-sub', style: { marginRight: 4 } }, '按实体类型筛选：'),
        [{ value: '', label: '全部 ' + entities.length }].concat(groups.map(function (g) {
          return { value: g.value, label: g.label + ' ' + g.items.length }
        })).map(function (t) {
          return Btn({ key: t.value, sm: true, primary: typeFilter === t.value,
            onClick: function () { setTypeFilter(t.value) } }, t.label)
        })),
      groups.filter(function (g) { return (!typeFilter || typeFilter === g.value) && g.items.length }).map(function (g) {
        return h('div', { key: g.value, style: { marginBottom: 12 } },
          h('div', { className: 'nm-row', style: { marginBottom: 6 } },
            h('span', { className: 'nm-title', style: { fontSize: 13 } }, g.label + ' · ' + g.items.length)),
          h('div', { className: 'nm-grid nm-grid--cards' }, g.items.map(function (e) { return entityCard(e) })))
      }),
      h('div', { style: { marginTop: 14 } },
        h('div', { className: 'nm-row', style: { marginBottom: 6 } },
          h('span', { className: 'nm-title', style: { fontSize: 14 } }, '服装 · ' + outfitCount + ' 套'),
          h('span', { className: 'nm-sub' }, '每套 = 正/侧/背三视图 + 3–5 条锚点')),
        outfitEntities.length
          ? h('div', { className: 'nm-grid nm-grid--cards' }, outfitEntities.flatMap(function (e) {
            return (e.outfits || []).map(function (o, i) { return assetOutfitCard(sectionCtx, e, o, e.entity_id + '_' + i) })
          }))
          : EmptyState({ children: '尚无服装（每套 = 正/侧/背三视图 + 3–5 条文字锚点）' })))
      : sub === '声音' ? assetSoundBlock(sectionCtx)
      : sub === '衍生图' ? h('div', null,
        filterBar(),
        h('div', { className: 'nm-row', style: { marginBottom: 8 } },
          h('span', { className: 'nm-sub' }, '当前采用 ' + derivedCurrent.length + ' 张；历史版本（重建替换下来的旧图）' + derivedHistory.length + ' 张'),
          h('div', { className: 'nm-spacer' }),
          derivedHistory.length ? Btn({ sm: true, onClick: function () { setShowHistory(!showHistory) } },
            showHistory ? '隐藏历史版本' : '显示历史版本 ' + derivedHistory.length + ' 张') : null),
        h('div', { className: 'nm-grid nm-grid--cards' }, (showHistory ? derived : derivedCurrent).filter(function (a) {
          if (!entityFilter) return true
          var e = (opts.entityName || {})[entityFilter]
          return (a.setting_group || '').indexOf(entityFilter) >= 0 || (a.setting_group || '').indexOf(e || '') >= 0
            || (a.description || '').indexOf(e || '') >= 0
        }).map(function (a) { return assetCard(a, true, Boolean(currentPaths[a.path])) })))
      : BlockSource(Object.assign({}, props, { embedded: true }))
    ))
}


/* ===== 30b-asset-sections.js ===== */
// 资产页「服装」区块（挂在实体页签内）与「声音」独立页签（统一资产大类，从 30-block-assets.js 拆出，保持业务文件 ≤300 行）。
function assetOutfitCard(ctx, e, o, key) {
  var jump = ctx.jump, forms = ctx.forms, onLightbox = ctx.props.onLightbox
  var anchors = Array.isArray(o.anchors) && o.anchors.length ? o.anchors
    : [o.makeup, o.hair, o.top, o.main, o.shoes, o.accessories].filter(Boolean).map(function (v) { return String(v) })
  var views = Array.isArray(o.views) && o.views.length ? o.views : ['正面', '侧面', '背面']
  return h('div', { className: 'nm-card', key: key },
    h('div', { className: 'nm-row' },
      OptionChip({ label: e.canonical_name, onJump: function () { jump('实体', e.entity_id) } }),
      Badge({ tone: anchors.length >= 3 ? 'ok' : 'warn' }, anchors.length ? '锚点 ' + anchors.length + '/5' : '待补锚点'),
      h('div', { className: 'nm-spacer' }),
      Btn({ sm: true, onClick: function () { forms.editOutfit(e, o) } }, '✎ 编辑此套')),
    h('div', { style: { margin: '6px 0', fontSize: 13, fontWeight: 700 } }, o.label || '整套造型'),
    o.setting_image_path ? Thumb({ path: o.setting_image_path, title: (o.label || '') + ' 正/侧/背三视图', onLightbox: onLightbox })
      : h('div', { className: 'nm-sub' }, '正/侧/背三视图：待补（在「编辑此套」里从衍生图选择或由 L2 补图生成）'),
    h('div', { className: 'nm-row', style: { marginTop: 6 } },
      h('span', { className: 'nm-sub' }, '角度：'),
      views.map(function (v, i) { return Badge({ key: i, tone: 'accent' }, String(v)) })),
    h('div', { className: 'nm-field', style: { marginTop: 6 } },
      h('div', { className: 'nm-field-k' }, '整套外观锚点（3–5 条）'),
      h('div', { className: 'nm-field-v' }, anchors.length ? anchors.map(function (a, i) { return (i + 1) + '. ' + a }).join('\n') : '待补充')),
    h('div', { className: 'nm-sub', style: { marginTop: 6 } }, '换装不变项：' + (o.invariant || '脸型/五官/体型/发型锚点不变')))
}

function assetSoundBlock(ctx) {
  var props = ctx.props, opts = ctx.opts, audioRef = ctx.audioRef
  var voices = ctx.voices, entityFilter = ctx.entityFilter, voiceLabel = ctx.voiceLabel
  var filterBar = ctx.filterBar, forms = ctx.forms
  return h('div', null,
    h('div', { className: 'nm-card', style: { marginBottom: 10 } },
      h('div', { className: 'nm-row' },
        h('span', { className: 'nm-title', style: { fontSize: 14 } }, '声音'),
        h('span', { className: 'nm-sub' }, '统一资产大类，内部分「人物/动物音色」与「背景音/特效音」两类')),
      h('div', { className: 'nm-sub', style: { marginTop: 6 } },
        '说话/发声的角色音色绑到实体，环境音、动作音效与 BGM 不绑角色、走声景参考。')),
    h('div', { className: 'nm-title', style: { fontSize: 13, marginBottom: 6 } }, '① 人物/动物音色'),
    filterBar('按实体筛选音色'),
    (props.voices && props.voices.errors && props.voices.errors.length)
      ? h('div', { className: 'nm-card', style: { marginBottom: 8 } }, Badge({ tone: 'warn' }, '音色失败'),
        props.voices.errors.map(function (er, i) { return h('div', { key: i, className: 'nm-sub' }, ((opts.entityName || {})[er.entity_id] || er.entity_id) + '：' + er.error) }))
      : null,
    h('div', { className: 'nm-list', style: { marginBottom: 12 } }, voices.filter(function (v) { return !entityFilter || v.entity_id === entityFilter }).length
      ? voices.filter(function (v) { return !entityFilter || v.entity_id === entityFilter }).map(function (v) {
        return h('div', { className: 'nm-card' },
          h('div', { className: 'nm-row' },
            Badge({ tone: 'ok' }, voiceLabel(v.voice)),
            h('span', { style: { fontWeight: 600 } }, v.name || ''),
            h('div', { className: 'nm-spacer' }),
            v.duration_sec ? h('span', { className: 'nm-sub' }, fmtTime(v.duration_sec)) : null,
            Btn({ sm: true, onClick: function () { forms.editVoice(v) } }, '✎ 改音色')),
          h('div', { className: 'nm-row', style: { marginTop: 6 } },
            v.sample_path ? h('audio', { controls: true, src: mediaUrl(v.sample_path), style: { height: 30, maxWidth: 320 } }) : null,
            h('span', { className: 'nm-sub' }, v.text || '')))
      }) : EmptyState({ children: '尚无音色绑定' })),
    h('div', { className: 'nm-title', style: { fontSize: 13, marginBottom: 6 } }, '② 背景音/特效音'),
    h('div', { className: 'nm-card' },
      h('div', { className: 'nm-row' },
        h('span', { className: 'nm-title', style: { fontSize: 14 } }, '背景音效参考'),
        Badge({ tone: audioRef.source === 'provided' ? 'ok' : 'accent' },
          audioRef.source === 'provided' ? '按参考生成' : '按分镜描述生成'),
        h('div', { className: 'nm-spacer' }),
        Btn({ sm: true, primary: true, onClick: forms.editBackgroundAudio }, '✎ 设置参考')),
      h('div', { className: 'nm-sub', style: { marginTop: 8, lineHeight: 1.7 } },
        '材料/用户给了背景音效、环境音、特效音或 BGM 参考时优先参考；没给则在 L5 生成阶段按分镜画面与音效描述自动铺环境音与低音量配乐，对白始终最清楚。'),
      audioRef.source === 'provided' ? h('div', { className: 'nm-kv', style: { marginTop: 8 } },
        audioRef.description ? h('div', { className: 'nm-field' },
          h('div', { className: 'nm-field-k' }, '环境音参考'),
          h('div', { className: 'nm-field-v' }, audioRef.description)) : null,
        audioRef.bgm ? h('div', { className: 'nm-field' },
          h('div', { className: 'nm-field-k' }, '配乐风格参考'),
          h('div', { className: 'nm-field-v' }, audioRef.bgm)) : null,
        audioRef.path ? h('div', { className: 'nm-field' },
          h('div', { className: 'nm-field-k' }, '参考音频'),
          h('audio', { controls: true, src: mediaUrl(audioRef.path), style: { height: 30, maxWidth: 320 } })) : null) : null))
}


/* ===== 40-block-director.js ===== */
// 大屏导演规划块（L1.5）：分场表 + 时长核算（不拆镜）
function BlockDirector(props) {
  var data = props.director || {}
  var plan = data.director_plan || {}
  var checks = data.checks || {}
  var scenes = plan.scenes || []
  var target = checks.target_seconds || 0
  var est = checks.est_total_seconds || plan.est_total_seconds || 0
  var ratio = target > 0 ? Math.min(100, Math.round(est / target * 100)) : 0
  var opts = nmOptions(props)
  function entityName(k) { return (opts.entityName || {})[k] || k }
  function beatName(id) {
    var b = (opts.beats || []).find(function (x) { return String(x.value) === String(id) })
    return b ? b.label : String(id || '')
  }
  function editScene(s) { props.onFormEdit && props.onFormEdit(sceneEditForm(s, props)) }

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: checks.duration_ok ? 'ok' : 'warn' }, '预估 ' + fmtTime(est) + (target ? ' / 目标 ' + fmtTime(target) : '')),
      Badge(null, scenes.length, ' 场'),
      h('div', { className: 'nm-spacer' }),
      Badge({ tone: 'accent' }, '不拆镜 · 场次级蓝图')),
    target > 0 ? h('div', { className: 'nm-card', style: { marginBottom: 10 } },
      h('div', { className: 'nm-row' },
        h('span', { className: 'nm-sub' }, '时长达标度'),
        h('div', { className: 'nm-spacer' }),
        h('span', { className: 'nm-sub' }, ratio + '%')),
      h('div', { className: 'nm-bar', style: { marginTop: 6 } }, h('i', { style: { width: ratio + '%' } }))) : null,
    scenes.length ? h('div', { className: 'nm-list' }, scenes.map(function (s) {
      return h('div', { className: 'nm-card' },
        h('div', { className: 'nm-row' },
          Badge({ tone: 'accent' }, '场 ' + s.scene_no),
          h('span', { style: { fontWeight: 600 } }, (s.locations || []).map(entityName).join(' / ') || '未指定场景'),
          h('div', { className: 'nm-spacer' }),
          Badge({ tone: 'ok' }, (s.est_shots || 0) + ' 镜 · ' + fmtTime(s.est_seconds)),
          Btn({ sm: true, onClick: function () { editScene(s) } }, '✎ 改此场')),
        h('div', { className: 'nm-row', style: { marginTop: 6 } },
          h('span', { className: 'nm-sub' }, '出场：' + ((s.characters || []).map(entityName).join('、') || '—')),
          h('span', { className: 'nm-sub' }, '情绪：' + (s.emotion || '—')),
          h('span', { className: 'nm-sub' }, '过渡：' + (s.transition || '—'))),
        h('div', { className: 'nm-sub', style: { marginTop: 4 } }, '依据故事拍：' + ((s.beat_ids || []).map(beatName).join('、') || '—')),
        s.notes ? h('div', { className: 'nm-sub', style: { marginTop: 4 } }, '注意：' + s.notes) : null)
    })) : EmptyState({ children: '尚无导演规划' }))
}


/* ===== 50-block-storyboard.js ===== */
// 大屏分镜块（L4）：左镜头序列 + 右镜头详情 / 两份口播稿卡片 / 自检缺口清单（全可视化）
function BlockStoryboard(props) {
  var sb = props.storyboard || {}
  var shots = sb.shots || []
  var sub = props.sub || '镜头列表'
  var sel = props.selectedShot || 1
  var setSel = props.setSelectedShot || function () {}
  var shot = shots.find(function (s) { return Number(s.shot_no) === Number(sel) }) || shots[0] || {}
  var gates = sb.gates || {}
  var gap = sb.field_gap || {}
  var tts = sb.tts_script || []
  var h3 = sb.h3_script || []
  var opts = nmOptions(props)
  function entityName(k) { return (opts.entityName || {})[k] || k }
  function refLabel(r) {
    var e = (opts.entities || []).find(function (x) { return x.value === r.entity_id })
    if (!e) return r.entity_id || ''
    if (!r.outfit_id) return e.label
    var o = (e.outfits || []).find(function (x) { return x.value === r.outfit_id })
    return o ? o.label : e.label
  }
  function unitLabel(id) {
    var u = (opts.units || []).find(function (x) { return String(x.value) === String(id) })
    return u ? u.label : String(id)
  }

  function editScriptRow(kind, row) {
    var isTts = kind === 'tts_script'
    props.onFormEdit && props.onFormEdit({
      title: '编辑' + (isTts ? 'TTS 长稿' : 'H3 逐镜口播') + ' · ' + (isTts ? (row.title || '口播段落') : ('第 ' + row.shot_no + ' 镜')),
      fields: isTts
        ? [
          { key: 'title', label: '段落标题' },
          { key: 'text', label: '口播正文', type: 'textarea', rows: 6 },
          { key: 'must_not_omit', label: '必须覆盖的要点（每行一项）', type: 'tags' },
        ]
        : [
          { key: 'text', label: '逐字台词', type: 'textarea', rows: 3, hint: '中文台词只进 <d> 通道，建议不超过 20 字' },
          { key: 'duration_sec', label: '时长（秒）', type: 'number' },
        ],
      value: isTts
        ? { title: row.title, text: row.text, must_not_omit: (row.must_not_omit || []).join('\n') }
        : { text: row.text, duration_sec: row.duration_sec },
      onSave: function (patch) {
        return props.onEditObject && props.onEditObject({ layer: 'L4', object: kind, id: isTts ? row.beat_id : row.shot_no, patch: patch })
      },
    })
  }
  function editShot(shotNo) {
    var target = shots.find(function (s) { return Number(s.shot_no) === Number(shotNo) }) || shot
    props.onFormEdit && props.onFormEdit(shotEditForm(target, props))
  }
  function fixGap(shotNo) {
    setSel(shotNo)
    editShot(shotNo)
  }

  var seq = h('div', { className: 'nm-list' }, shots.map(function (s) {
    var hasOverlay = s.overlay_slot && s.overlay_slot !== 'none'
    return h('div', {
      key: s.shot_no, className: 'nm-list-item' + (shot.shot_no === s.shot_no ? ' nm-list-item--active' : ''),
      onClick: function () { setSel(s.shot_no); if (sub !== '镜头列表') props.setSub && props.setSub('镜头列表') },
    },
      h('div', { className: 'nm-row' },
        Badge({ tone: 'accent' }, '#' + String(s.shot_no).padStart(2, '0')),
        h('span', { className: 'nm-sub' }, s.shot_size || '未定景别'),
        h('span', { className: 'nm-sub' }, (s.entity_refs || []).length + ' 实体'),
        h('div', { className: 'nm-spacer' }),
        h('Dot', { tone: 'ok', title: '有画面' }),
        hasOverlay ? Badge({ tone: 'warn' }, '浮层') : null,
        h('span', { className: 'nm-sub' }, s.duration_sec + 's')),
      h('div', { style: { margin: '5px 0' } }, String(s.visual_action || '').slice(0, 80)),
      h('div', { className: 'nm-sub' }, (s.shot_narration || '') + (s.source_refs && s.source_refs.length ? ' · ' + s.source_refs.map(unitLabel).join(' / ') : '')))
  }))

  var detail = h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 8 } },
      h('span', { className: 'nm-sub', style: { fontWeight: 600 } }, '镜头 #' + String(shot.shot_no || '?').padStart(2, '0')),
      h('div', { className: 'nm-spacer' }),
      (opts.beats || []).find(function (b) { return String(b.value) === String(shot.story_beat_id) })
        ? Badge({ tone: 'accent' }, (opts.beats || []).find(function (b) { return String(b.value) === String(shot.story_beat_id) }).label) : null,
      Badge(null, shot.duration_sec || 0, 's'),
      Btn({ sm: true, onClick: function () { editShot(shot.shot_no) } }, '✎ 改此镜')),
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      (shot.identity_refs || []).map(function (p, i) { return Thumb({ key: i, path: p, onLightbox: props.onLightbox }) }),
      shot.overlay && shot.overlay.path ? Thumb({ path: shot.overlay.path, title: '浮层原图', onLightbox: props.onLightbox }) : null),
    h('div', { className: 'nm-kv' },
      Field({ label: '景别 / 机位 / 运镜', value: [shot.shot_size, shot.camera, shot.camera_move].filter(Boolean).join(' · ') || '—' }),
      Field({ label: '运镜理由', value: shot.move_reason || '—' }),
      Field({ label: '画面动作', value: shot.visual_action || '—' }),
      Field({ label: '逐字台词 <d>', value: shot.shot_narration || '—' }),
      Field({ label: '浮层留白', value: shot.overlay_slot || 'none' }),
      Field({ label: '出场实体与服装', value: (shot.entity_refs || []).map(refLabel).join('、') || '—' }),
      Field({ label: '环境音与音效', value: shot.sfx || '按分镜描述自动生成' }),
      Field({ label: '连续性', value: shot.continuity || '—' }),
      Field({ label: '依据图文单元', value: (shot.source_refs || []).map(unitLabel).join('、') || '—' })))

  var ttsCard = h('div', { className: 'nm-list' }, tts.length ? tts.map(function (r, i) {
    return h('div', { className: 'nm-list-item' },
      h('div', { className: 'nm-row' },
        Badge({ tone: 'accent' }, r.title || ('#' + (i + 1))),
        h('span', { style: { fontWeight: 600 } }, r.title || ''),
        h('div', { className: 'nm-spacer' }),
        Btn({ sm: true, onClick: function () { editScriptRow('tts_script', r) } }, '✎ 改此段')),
      h('div', { style: { marginTop: 5, lineHeight: 1.6, whiteSpace: 'pre-wrap' } }, r.text || ''),
      h('div', { className: 'nm-row', style: { marginTop: 5, flexWrap: 'wrap' } },
        (r.must_not_omit || []).map(function (p, j) { return Badge({ key: j }, '要点：' + p) })))
  }) : EmptyState({ children: '尚无 TTS 长稿' }))

  var h3Card = h('div', { className: 'nm-list' }, h3.length ? h3.map(function (r, i) {
    return h('div', { className: 'nm-list-item' },
      h('div', { className: 'nm-row' },
        Badge({ tone: 'accent' }, '#' + String(r.shot_no || i + 1).padStart(2, '0')),
        h('span', { className: 'nm-sub' }, (r.duration_sec || 0) + 's'),
        h('div', { className: 'nm-spacer' }),
        Btn({ sm: true, onClick: function () { editScriptRow('h3_script', r) } }, '✎ 改此句')),
      h('div', { style: { marginTop: 5 } }, r.text || ''))
  }) : EmptyState({ children: '尚无 H3 逐镜口播稿' }))

  var gapShots = gap.shots || []
  var gapCard = h('div', null,
    GateStrip({ gates: gates }),
    h('div', { className: 'nm-row', style: { margin: '12px 0 6px' } },
      h('span', { style: { fontWeight: 600 } }, '镜头语言字段缺口'),
      Badge({ tone: gapShots.length ? 'warn' : 'ok' }, gapShots.length ? gapShots.length + ' 镜待补' : '无缺口')),
    gapShots.length ? h('div', { className: 'nm-list' }, gapShots.map(function (g) {
      return h('div', { className: 'nm-list-item' },
        h('div', { className: 'nm-row' },
          Badge({ tone: 'accent' }, '#' + String(g.shot_no).padStart(2, '0')),
          (g.fields || []).map(function (f, i) { return Badge({ key: i, tone: 'warn' }, f) }),
          h('div', { className: 'nm-spacer' }),
          Btn({ sm: true, primary: true, onClick: function () { fixGap(g.shot_no) } }, '补填此镜')))
    })) : h('div', { className: 'nm-sub' }, '全部镜头语言字段已填实。'),
    sb.needs_setting_backfill ? h('div', { style: { marginTop: 8 } },
      Badge({ tone: 'warn' }, '需回 L2 补设定图：' + (sb.missing_setting_refs || []).length + ' 镜')) : null)

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, shots.length, ' 镜头 · ' + fmtTime(sb.total_duration_sec || 0)),
      h('div', { className: 'nm-spacer' }),
      Segmented({ value: sub, onChange: props.setSub, items: [
        { key: '镜头列表', label: '镜头列表' }, { key: '两份口播稿', label: '两份口播稿' }, { key: '自检', label: '自检' },
      ] })),
    sub === '镜头列表' ? (shots.length
      ? h('div', { className: 'nm-split' }, seq, detail)
      : EmptyState({ children: '尚无分镜' }))
      : sub === '两份口播稿' ? h('div', { className: 'nm-grid', style: { gridTemplateColumns: '1fr 1fr' } },
        h('div', { className: 'nm-card' },
          h('div', { className: 'nm-title', style: { marginBottom: 6 } }, 'TTS 长稿 · 逐拍讲故事（路线 B）'),
          ttsCard),
        h('div', { className: 'nm-card' },
          h('div', { className: 'nm-title', style: { marginBottom: 6 } }, 'H3 口播稿 · 逐镜台词（路线 A）'),
          h3Card))
      : gapCard)
}


/* ===== 60-block-visual.js ===== */
// 大屏画面块（L5）：试演 / 首帧 / 逐镜视频 + 原始/增强 prompt 对照
function BlockVisual(props) {
  var sub = props.sub || '逐镜视频'
  var shots = (props.storyboard && props.storyboard.shots) || []
  var records = props.visualRecords || {}
  var preset = props.preset || 'standard768'
  var onCompare = props.onCompare || function () {}
  var onLightbox = props.onLightbox
  var onPreview = props.onPreview || function () {}
  var opts = nmOptions(props)
  var PRESET_LABELS = {
    turbo480: '快速 480p', turbo768: '快速 768p', standard768: '标准 768p（默认）',
    quality480: '精细 480p', quality768: '精细 768p',
  }

  function renderPreview() {
    var pr = props.previewResult
    if (!pr) return EmptyState({ children: '点击「试演」核对六段正文、逐字台词、参考素材与生效参数。' })
    return h('div', { className: 'nm-card' },
      h('div', { className: 'nm-row', style: { marginBottom: 8 } },
        Badge({ tone: pr.ok ? 'ok' : 'warn' }, pr.ok ? '无缺口' : '有缺口'),
        Badge({ tone: 'accent' }, '台词：<d>[Chinese] ' + (pr.dialogue || '') + '</d>')),
      (pr.gaps || []).length ? h('div', { className: 'nm-sub', style: { marginBottom: 8 } }, '缺口：' + pr.gaps.join('；')) : null,
      h('pre', { className: 'nm-pre' }, pr.prompt || ''))
  }

  function renderShot(s) {
    var group = (props.shotTakes || []).find(function (x) { return Number(x.shot_no) === Number(s.shot_no) })
    var takes = (group && group.takes) || []
    var chosen = takes.find(function (t) { return t.selected }) || takes[takes.length - 1] || null
    var rec = chosen || records[s.shot_no] || {}
    var media = sub === '首帧' ? rec.first_frame : rec.mp4
    return h('div', { className: 'nm-card', key: s.shot_no },
      h('div', { className: 'nm-row' },
        Badge({ tone: media ? 'ok' : 'warn' }, media ? (sub === '首帧' ? '首帧已出' : '视频已出') : '待生成'),
        h('span', { style: { fontWeight: 600 } }, '#' + String(s.shot_no).padStart(2, '0')),
        h('div', { className: 'nm-spacer' }),
        takes.length ? Badge({ tone: 'accent' }, takes.length + ' Take') : null,
        Badge(null, s.duration_sec + 's')),
      h('div', { style: { margin: '7px 0' } }, String(s.visual_action || '').slice(0, 90)),
      sub === '首帧'
        ? (rec.first_frame ? Thumb({ path: rec.first_frame, onLightbox: onLightbox }) : null)
        : (media && /\.mp4$/i.test(media)
          ? h('video', { src: mediaUrl(media), controls: true, style: { width: '100%', borderRadius: 10, maxHeight: 150 } })
          : (rec.first_frame ? Thumb({ path: rec.first_frame, onLightbox: onLightbox }) : null)),
      takes.length > 1 ? h('div', { className: 'nm-row', style: { marginTop: 7 } },
        h('span', { className: 'nm-sub' }, '选版'),
        takes.map(function (t) {
          return h('button', {
            key: t.take, type: 'button',
            className: 'nm-take-chip' + (chosen && chosen.take === t.take ? ' nm-take-chip--on' : ''),
            onClick: function () { props.onSelectTake && props.onSelectTake(s.shot_no, t.take) },
          }, t.take + (t.selected ? ' ✓' : ''))
        })) : null,
      h('div', { className: 'nm-row', style: { marginTop: 7 } },
        Btn({ sm: true, onClick: function () { props.onFormEdit && props.onFormEdit(shotEditForm(s, props)) } }, '✎ 改此镜'),
        Btn({ sm: true, onClick: function () { onCompare(rec, s) } }, '原始 / 增强提示词'),
        rec.tail_frame ? Badge({ tone: 'accent' }, '尾帧接力') : null,
        rec.prev_tail_frame ? Badge(null, '承接上镜尾帧') : null))
  }

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      Badge({ tone: 'accent' }, '多图参考 + 首帧 + 尾帧接力 + 音色样本'),
      Badge({ tone: (props.status && props.status.audio_ref && props.status.audio_ref.source === 'provided') ? 'ok' : '' },
        (props.status && props.status.audio_ref && props.status.audio_ref.source === 'provided') ? '背景音效：按参考' : '背景音效：按分镜描述'),
      h('div', { className: 'nm-spacer' }),
      h('span', { className: 'nm-sub' }, '档位'),
      h('select', { className: 'nm-select', value: preset, onChange: function (e) { props.setPreset && props.setPreset(e.target.value) } },
        ['turbo480', 'turbo768', 'standard768', 'quality480', 'quality768'].map(function (p) {
          return h('option', { key: p, value: p }, PRESET_LABELS[p] || p)
        })),
      Segmented({ value: sub, onChange: props.setSub, items: [
        { key: '试演', label: '试演' }, { key: '首帧', label: '首帧' }, { key: '逐镜视频', label: '逐镜视频' },
      ] })),
    sub === '试演'
      ? h('div', null,
        h('div', { className: 'nm-row', style: { marginBottom: 8 } },
          h('span', { className: 'nm-sub' }, '选镜头试演：只编译官方六段 + <d> 台词，不调模型、不建任务'),
          h('select', { className: 'nm-select', value: String(props.previewShot || 1),
            onChange: function (e) { props.setPreviewShot && props.setPreviewShot(Number(e.target.value)) } },
            (opts.shots || []).length ? opts.shots.map(function (s) {
              return h('option', { key: s.value, value: String(s.value) }, s.label)
            }) : shots.map(function (s) { return h('option', { key: s.shot_no, value: String(s.shot_no) }, '第 ' + s.shot_no + ' 镜') })),
          Btn({ primary: true, sm: true, onClick: function () { onPreview(props.previewShot || 1) } }, '试演')),
        renderPreview())
      : (shots.length
        ? h('div', { className: 'nm-grid nm-grid--cards' }, shots.map(renderShot))
        : EmptyState({ children: '尚无逐镜画面' }))
  )
}


/* ===== 70-block-compose.js ===== */
// 大屏成片块（L6）：左播放器 + 时长核对 + 下载，右镜头概览状态点
function BlockCompose(props) {
  var composed = props.compose || {}
  var sb = props.storyboard || {}
  var shots = sb.shots || []
  var versions = props.versions || []
  var dc = composed.duration_check || {}

  return h('div', null,
    h('div', { className: 'nm-row', style: { marginBottom: 10 } },
      composed.path ? Badge({ tone: 'ok' }, '拼接完成') : Badge({ tone: 'warn' }, '待合成'),
      dc.actual_seconds ? Badge({ tone: dc.ok ? 'ok' : 'err' }, '成片 ' + fmtTime(dc.actual_seconds)
        + (dc.target_seconds ? ' / 目标 ' + fmtTime(dc.target_seconds) : '')) : null,
      Badge({ tone: 'accent' }, versions.length, ' 个版本'),
      h('div', { className: 'nm-spacer' })),
    h('div', { className: 'nm-split' },
      h('div', null,
        h('div', { className: 'nm-card' },
          composed.path ? h('video', { src: mediaUrl(composed.path), controls: true, style: { width: '100%', borderRadius: 12, maxHeight: 340 } })
            : EmptyState({ children: '尚无成片' }),
          composed.path ? h('div', { className: 'nm-row', style: { marginTop: 10 } },
            h('a', { className: 'nm-btn nm-btn--primary', href: mediaUrl(composed.path), download: '' }, '下载成片'),
            Badge({ tone: dc.ok ? 'ok' : 'warn' }, dc.ok ? '时长核对通过' : '时长有偏差'),
            h('span', { className: 'nm-sub' }, '预期 ' + fmtTime(dc.expected_seconds) + ' · 实际 ' + fmtTime(dc.actual_seconds))) : null,
          dc.target_seconds ? h('div', { style: { marginTop: 8 } },
            h('div', { className: 'nm-sub' }, '目标时长达标度'),
            h('div', { className: 'nm-bar', style: { marginTop: 5 } },
              h('i', { style: { width: Math.min(100, Math.round(dc.actual_seconds / dc.target_seconds * 100)) + '%' } }))) : null),
        versions.length ? h('div', { className: 'nm-card', style: { marginTop: 10 } },
          h('div', { className: 'nm-title', style: { marginBottom: 8 } }, '成片多版本'),
          h('div', { className: 'nm-list' }, versions.slice().reverse().map(function (v) {
            return h('div', { key: v.version, className: 'nm-version-item' + (v.selected ? ' nm-version-item--active' : '') },
              Badge({ tone: v.selected ? 'ok' : '' }, v.version + (v.selected ? ' · 当前' : '')),
              h('span', { className: 'nm-sub', style: { flex: 1 } }, v.filename || shortPath(v.path)),
              v.createdAt ? h('span', { className: 'nm-sub' }, new Date(v.createdAt).toLocaleString()) : null,
              !v.selected ? Btn({ sm: true, onClick: function () { props.onSelectVersion && props.onSelectVersion(v.version) } }, '选此版') : null)
          }))) : null),
      h('div', { className: 'nm-card' },
        h('div', { className: 'nm-title', style: { marginBottom: 8 } }, '镜头概览 · ' + shots.length + ' 镜'),
        h('div', { className: 'nm-list' }, shots.map(function (s) {
          return h('div', { key: s.shot_no, className: 'nm-row' },
            h('Dot', { tone: 'ok' }),
            h('span', { style: { fontSize: 11, fontWeight: 600 } }, '#' + String(s.shot_no).padStart(2, '0')),
            h('span', { className: 'nm-sub', style: { flex: 1 } }, String(s.visual_action || '').slice(0, 42)),
            h('span', { className: 'nm-sub' }, s.duration_sec + 's'))
        }))))
  )
}

    module.exports = { apply: apply, inject: inject }
    return module.exports
  },
})
