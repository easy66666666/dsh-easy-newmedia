// dsh-easy-newmedia — PDF 原始嵌入图 + 正文 + 页面参考图抽取（复用 runtime/pdf_extract.py / pdf_clip.py）。
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs/promises'
import fsSync from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const execFileAsync = promisify(execFile)
const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const VENV_DIR = path.join(PLUGIN_ROOT, 'runtime', '.venv')
const VENV_PYTHON = path.join(VENV_DIR, 'bin', 'python')
const EXTRACT_SCRIPT = path.join(PLUGIN_ROOT, 'runtime', 'pdf_extract.py')
const CLIP_SCRIPT = path.join(PLUGIN_ROOT, 'runtime', 'pdf_clip.py')
const DEPS_HINT = '缺少 PyMuPDF：请在插件目录执行 `uv venv --python 3.12 runtime/.venv && uv pip install --python runtime/.venv/bin/python pymupdf`'
const MISSING_FITZ = /No module named ['"]?(fitz|pymupdf)/

// runtime/.venv 缺失时按官方 uv 命令自愈一次；失败退回 python3 并保留可操作提示。
let venvSelfHeal = null
function ensureVenv() {
  if (process.env.MP_PYTHON_BIN) return Promise.resolve(false)
  if (fsSync.existsSync(VENV_PYTHON)) return Promise.resolve(true)
  if (!venvSelfHeal) {
    venvSelfHeal = (async () => {
      await execFileAsync('uv', ['venv', '--python', '3.12', VENV_DIR], { timeout: 120000 })
      await execFileAsync('uv', ['pip', 'install', '--python', VENV_PYTHON, 'pymupdf'], { timeout: 180000 })
      return fsSync.existsSync(VENV_PYTHON)
    })().catch(() => false)
  }
  return venvSelfHeal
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
  await ensureVenv()
  const python = resolvePdfPython()
  await fs.mkdir(targetDir, { recursive: true })
  try {
    await execFileAsync(python, [EXTRACT_SCRIPT, pdfPath, targetDir], { timeout: 180000 })
  } catch (err) {
    const raw = String(err?.stderr || err?.message || err)
    // .venv 存在但缺 PyMuPDF：补装后重试一次，避免每次上传 PDF 都要人工介入。
    if (MISSING_FITZ.test(raw) && python === VENV_PYTHON) {
      try {
        await execFileAsync('uv', ['pip', 'install', '--python', VENV_PYTHON, 'pymupdf'], { timeout: 180000 })
        await execFileAsync(python, [EXTRACT_SCRIPT, pdfPath, targetDir], { timeout: 180000 })
        return extractPdfResult(targetDir)
      } catch {}
    }
    if (MISSING_FITZ.test(raw)) return { error: `PDF 抽取失败：${DEPS_HINT}` }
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
