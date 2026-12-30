// 客户端 bundle 构建脚本：把 lib/client-src/<件>.js 按文件名顺序拼进单一
// window.__ModuleLoader__.load({ id: 'dsh-easy-newmedia', factory })，共享作用域。
// 只拼装、不改写件代码；产物 lib/client.js 标注「生成物，勿手改」。
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const srcDir = path.join(root, 'lib', 'client-src')
const outFile = path.join(root, 'lib', 'client.js')

const files = fs.readdirSync(srcDir).filter((f) => f.endsWith('.js')).sort()
if (!files.length) throw new Error('client-src 为空，请先运行 build-vendor.mjs')

const body = files.map((f) => {
  const text = fs.readFileSync(path.join(srcDir, f), 'utf8')
  return `\n/* ===== ${f} ===== */\n${text.trimEnd()}\n`
}).join('\n')

const out = `/* 【生成物，勿手改】由 scripts/build-client.cjs 拼装 lib/client-src/*.js 生成 */\n`
  + `window.__ModuleLoader__.load({\n`
  + `  id: 'dsh-easy-newmedia',\n`
  + `  factory: require => {\n`
  + body
  + `\n    module.exports = { apply: apply, inject: inject }\n`
  + `    return module.exports\n`
  + `  },\n`
  + `})\n`

fs.writeFileSync(outFile, out, 'utf8')
console.log(`built lib/client.js from ${files.length} files:`, out.length, 'bytes')
