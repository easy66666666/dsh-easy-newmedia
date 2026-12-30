// 把 vendor/liquid-glass 的 liquid-glass-ui dist 作用域化后生成 lib/client-src/00-vendor.js。
// 作用域限定在 .nm-lg-root，避免全局 reset 污染 DSH 宿主；全插件只此一份 vendor。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const vendorDir = path.join(root, 'vendor', 'liquid-glass')
const outFile = path.join(root, 'lib', 'client-src', '00-vendor.js')
const SCOPE = '.nm-lg-root'
const READY = '__NM_LG_READY__'
const STYLE_ID = 'nm-lg-styles'
const INIT = '__nmLGInit'
const SYNC = '__nmLGSyncSegmented'

function scopeCss(input) {
  let css = input
  css = css.replace(
    /(^|\n)\*,\s*\n\*::before,\s*\n\*::after\s*\{\s*\n\s*box-sizing:\s*border-box;\s*\n\}/,
    `\n${SCOPE}, ${SCOPE} *, ${SCOPE} *::before, ${SCOPE} *::after {\n  box-sizing: border-box;\n}`,
  )
  css = css.replace(/\nhtml\s*\{\s*\n\s*-webkit-text-size-adjust:\s*100%;\s*\n\}/, '')
  css = css.replace(/\nbody\s*\{([\s\S]*?)\n\}/, (m, body) => {
    const cleaned = body
      .replace(/\n\s*margin:\s*0;/g, '')
      .replace(/\n\s*background-color:[^;]+;/g, '')
      .replace(/\n\s*transition:[\s\S]*?;/g, '')
    return `\n${SCOPE} {` + cleaned + '\n}'
  })
  css = css.replace(
    /(^|\n)h1,\s*h2,\s*h3,\s*h4,\s*p\s*\{\s*\n\s*margin:\s*0;\s*\n\}/,
    `\n${SCOPE} h1, ${SCOPE} h2, ${SCOPE} h3, ${SCOPE} h4, ${SCOPE} p {\n  margin: 0;\n}`,
  )
  css = css.replace(
    /(^|\n):where\(a, button, input, select, textarea, summary, \[tabindex\]\):focus-visible\s*\{/,
    `\n${SCOPE} :where(a, button, input, select, textarea, summary, [tabindex]):focus-visible {`,
  )
  css = css.replace(
    /(@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?)\*,\s*\n\s*\*::before,\s*\n\s*\*::after\s*\{/,
    `$1${SCOPE} *, ${SCOPE} *::before, ${SCOPE} *::after {`,
  )
  return css
}

function stripAutoInit(js) {
  const out = js.replace(
    /\/\* 自动初始化 \*\/[\s\S]*?\n  \}\n(?=\n  window\.LiquidGlass)/,
    '/* 自动初始化由 dsh-easy-newmedia 客户端按需接管 */\n',
  )
  if (out === js) throw new Error('未能定位 liquid-glass.js 的自动初始化块，请检查 vendor 版本')
  return out
}

const rawCss = fs.readFileSync(path.join(vendorDir, 'liquid-glass.css'), 'utf8')
const rawJs = fs.readFileSync(path.join(vendorDir, 'liquid-glass.js'), 'utf8')
const scopedCss = scopeCss(rawCss)
const vendorJs = stripAutoInit(rawJs)

for (const [re, msg] of [[/\nbody\s*\{/, 'body 规则未作用域化'], [/\nhtml\s*\{/, 'html 规则未作用域化'], [/\n\*,\s*\n\*::before/, '全局 * 规则未作用域化']]) {
  if (re.test(scopedCss)) throw new Error('CSS 作用域化失败：' + msg)
}

const content = `// 【生成物，勿手改】由 scripts/build-vendor.mjs 从 vendor/liquid-glass 生成
(function () {
  if (window.${READY}) return
  window.${READY} = true
  if (!document.getElementById('${STYLE_ID}')) {
    var style = document.createElement('style')
    style.id = '${STYLE_ID}'
    style.textContent = ${JSON.stringify(scopedCss)}
    document.head.appendChild(style)
  }
  if (!window.LG) {
    ;(function () {
${vendorJs}
    })()
  }
  window.${SYNC} = function (root) {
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
  window.${INIT} = function (root) {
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
    window.${SYNC}(root)
  }
})()
`
fs.mkdirSync(path.dirname(outFile), { recursive: true })
fs.writeFileSync(outFile, content, 'utf8')
console.log('generated 00-vendor.js:', content.length, 'bytes')
