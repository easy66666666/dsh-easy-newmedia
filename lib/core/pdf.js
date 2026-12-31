// dsh-easy-newmedia — PDF 原始嵌入图 + 正文 + 页面参考图抽取（复用 runtime/pdf_extract.py / pdf_clip.py）。
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs/promises'
import fsSync from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const execFileAsync = promisify(execFile)
const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const VENV_DIR = path.join(PLUGIN_ROOT, 'runtime', '.venv')
const VENV_PYTHON = path.join(VENV_DIR, 'bin', 'python')
const EXTRACT_SCRIPT = path.join(PLUGIN_ROOT, 'runtime', 'pdf_extract.py')
const CLIP_SCRIPT = path.join(PLUGIN_ROOT, 'runtime', 'pdf_clip.py')
const MISSING_FITZ = /No module named ['"]?(fitz|pymupdf)/

// uv 常见安装位置：优先环境变量显式指定，其次官方安装脚本/Homebrew/cargo/系统包，最后回退 PATH。
// dsh 服务进程的 launchd PATH 不含 ~/.local/bin，不能只靠裸命令 'uv'。
export function uvCandidates({ env = process.env, home = os.homedir() } = {}) {
  return [
    env.UV_BIN,
    env.UV_PATH,
    home && path.join(home, '.local', 'bin', 'uv'),
    home && path.join(home, '.cargo', 'bin', 'uv'),
    '/opt/homebrew/bin/uv',
    '/usr/local/bin/uv',
    '/usr/bin/uv',
    'uv',
  ].filter(Boolean)
}

function isFileExecutable(file) {
  try {
    fsSync.accessSync(file, fsSync.constants.X_OK)
    return fsSync.statSync(file).isFile()
  } catch {
    return false
  }
}

function isExecutable(file, env = process.env) {
  if (file === 'uv') {
    // 按 PATH 逐目录检查，避免在 PATH 无 uv 时误判为"已找到"
    return (env.PATH || '').split(path.delimiter).filter(Boolean)
      .some((dir) => isFileExecutable(path.join(dir, 'uv')))
  }
  return isFileExecutable(file)
}

export function resolveUv(options = {}) {
  const env = options.env || process.env
  return uvCandidates(options).find((c) => isExecutable(c, env)) || null
}

export function depsHint(options = {}) {
  const uv = resolveUv(options)
  const searched = uvCandidates(options).join(' / ')
  return `PDF 依赖未就绪：${uv
    ? '本机已找到 uv，应由插件自动重建 runtime/.venv；如仍失败请检查插件目录写权限'
    : `本机未找到 uv（已查找：${searched}），请安装 uv 或预先准备 runtime/.venv`}`
}

// runtime/.venv 缺失时按官方 uv 命令自愈；失败时给出明确原因，不再静默退回 python3。
// pnpm 重装运行态副本会清掉 runtime/.venv，成功缓存必须校验文件仍在，否则会误报 spawn ENOENT。
export function createVenvHealer({ venvDir = VENV_DIR, python = VENV_PYTHON, env = process.env } = {}) {
  let cached = null
  let inflight = null
  return function ensureVenv() {
    if (env.MP_PYTHON_BIN) return Promise.resolve({ ok: true, python: env.MP_PYTHON_BIN })
    if (fsSync.existsSync(python)) return Promise.resolve({ ok: true, python })
    if (cached?.ok) cached = null
    if (!inflight) {
      inflight = (async () => {
        const uv = resolveUv({ env })
        if (!uv) throw new Error(depsHint({ env }))
        await execFileAsync(uv, ['venv', '--python', '3.12', venvDir], { timeout: 120000 })
        await execFileAsync(uv, ['pip', 'install', '--python', python, 'pymupdf'], { timeout: 180000 })
        if (!fsSync.existsSync(python)) throw new Error('uv 执行后未生成 runtime/.venv/bin/python')
        return { ok: true, python }
      })()
        .then((res) => { cached = res; return res })
        .catch((err) => { cached = { ok: false, reason: `PDF 依赖自愈失败：${String(err?.message || err).slice(0, 400)}` }; return cached })
        .finally(() => { inflight = null })
    }
    return inflight
  }
}
const ensureVenv = createVenvHealer()

async function installFitz() {
  const uv = resolveUv()
  if (!uv) throw new Error(depsHint())
  await execFileAsync(uv, ['pip', 'install', '--python', VENV_PYTHON, 'pymupdf'], { timeout: 180000 })
}

export function resolvePdfPython() {
  if (process.env.MP_PYTHON_BIN) return process.env.MP_PYTHON_BIN
  if (fsSync.existsSync(VENV_PYTHON)) return VENV_PYTHON
  return 'python3'
}

export async function readJsonSafe(file) {
  try { return JSON.parse(await fs.readFile(file, 'utf8')) } catch { return null }
}

async function extractPdfResult(targetDir) {
  const pagesDir = path.join(targetDir, 'pages')
  const pages = (await fs.readdir(pagesDir).catch(() => []))
    .filter((x) => x.endsWith('.png')).sort().map((n) => path.join(pagesDir, n))
  if (!pages.length) return { error: 'PDF 没有可用页面' }
  const pageText = (await readJsonSafe(path.join(targetDir, 'text.json'))) || []
  return { pages, pageText, imagesDir: path.join(targetDir, 'images') }
}

export async function extractPdf(pdfPath, targetDir) {
  const heal = await ensureVenv()
  if (!heal.ok) return { error: heal.reason }
  const python = heal.python
  await fs.mkdir(targetDir, { recursive: true })
  try {
    await execFileAsync(python, [EXTRACT_SCRIPT, pdfPath, targetDir], { timeout: 180000 })
  } catch (err) {
    const raw = String(err?.stderr || err?.message || err)
    // .venv 存在但缺 PyMuPDF：补装后重试一次，避免每次上传 PDF 都要人工介入。
    if (MISSING_FITZ.test(raw) && python === VENV_PYTHON) {
      try {
        await installFitz()
        await execFileAsync(python, [EXTRACT_SCRIPT, pdfPath, targetDir], { timeout: 180000 })
        return extractPdfResult(targetDir)
      } catch (healErr) {
        return { error: `PDF 抽取失败：${String(healErr?.message || healErr).slice(0, 400)}` }
      }
    }
    if (MISSING_FITZ.test(raw)) return { error: `PDF 抽取失败：${depsHint()}` }
    return { error: `PDF 抽取失败：${raw.slice(0, 400)}` }
  }
  return extractPdfResult(targetDir)
}

export async function clipPdfRegion(pdfPath, targetPng, pageNo, bbox, zoom = 2) {
  const [x0, y0, x1, y1] = bbox
  await fs.mkdir(path.dirname(targetPng), { recursive: true })
  await execFileAsync(resolvePdfPython(), [
    CLIP_SCRIPT, pdfPath, targetPng, String(pageNo),
    String(Math.round(x0)), String(Math.round(y0)), String(Math.round(x1)), String(Math.round(y1)), String(zoom),
  ], { timeout: 30000 })
  return targetPng
}
