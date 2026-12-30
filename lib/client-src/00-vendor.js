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
