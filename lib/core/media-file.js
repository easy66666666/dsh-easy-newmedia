// 素材预览文件流：官方 webServer 路由资源，替代旧的整文件 base64 RPC。
// 支持 Range（视频播放）、类型白名单/文件头嗅探（兼容无扩展名附件）、浏览器缓存与账号插件身份核验。
import fs from 'node:fs/promises'
import fsSync from 'node:fs'
import path from 'node:path'

export const MEDIA_MIME = {
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime',
  '.wav': 'audio/wav', '.mp3': 'audio/mpeg',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.bmp': 'image/bmp', '.heic': 'image/heic',
  '.pdf': 'application/pdf',
}
const MAX_MEDIA_BYTES = 80 * 1024 * 1024

function sniffMime(fd) {
  const buf = Buffer.alloc(16)
  const bytesRead = fsSync.readSync(fd, buf, 0, 16, 0)
  if (bytesRead >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png'
  if (bytesRead >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg'
  if (bytesRead >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp'
  if (bytesRead >= 6 && buf.toString('ascii', 0, 6) === 'GIF87a') return 'image/gif'
  if (bytesRead >= 6 && buf.toString('ascii', 0, 6) === 'GIF89a') return 'image/gif'
  if (bytesRead >= 4 && buf.toString('ascii', 0, 4) === '%PDF') return 'application/pdf'
  if (bytesRead >= 12 && buf.toString('ascii', 4, 8) === 'ftyp') return 'video/mp4'
  return ''
}

export async function resolveMediaFile(filePath) {
  if (typeof filePath !== 'string' || !path.isAbsolute(filePath)) return { error: '需要绝对路径' }
  const stat = await fs.stat(filePath).catch(() => null)
  if (!stat || !stat.isFile()) return { error: '文件不存在' }
  if (stat.size > MAX_MEDIA_BYTES) return { error: `文件过大（${(stat.size / 1048576).toFixed(1)}MB）` }
  let mime = MEDIA_MIME[path.extname(filePath).toLowerCase()]
  if (!mime) {
    const fd = fsSync.openSync(filePath, 'r')
    try { mime = sniffMime(fd) } finally { fsSync.closeSync(fd) }
  }
  if (!mime) return { error: `不支持预览的文件类型：${path.extname(filePath) || '(无扩展名)'}` }
  return { path: filePath, mime, size: stat.size }
}

export function parseByteRange(header, size) {
  if (!header) return { start: 0, end: size - 1, partial: false }
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(header).trim())
  if (!m || (!m[1] && !m[2])) return null
  let start, end
  if (!m[1]) {
    const suffix = Number(m[2])
    if (!Number.isFinite(suffix) || suffix <= 0) return null
    start = Math.max(0, size - suffix)
    end = size - 1
  } else {
    start = Number(m[1])
    end = m[2] ? Number(m[2]) : size - 1
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) return null
    end = Math.min(end, size - 1)
  }
  return { start, end, partial: true }
}

function sendMediaError(res, status, message) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify({ error: message }))
}

export async function serveMediaFile(ctx, req, res) {
  let filePath
  try { filePath = new URL(req.url, 'http://localhost').searchParams.get('path') } catch { return sendMediaError(res, 400, '请求地址非法') }
  // 官方 webServer 路由默认 required 准入；若装有账号插件则再核登录用户，口径与 dsh-media-render 一致。
  const rbac = ctx.get('dsh-easy-account', false)
  if (rbac && typeof rbac.userFrom === 'function' && !rbac.userFrom(req)) return sendMediaError(res, 401, '未登录')
  const media = await resolveMediaFile(filePath)
  if (media.error) return sendMediaError(res, media.error === '文件不存在' ? 404 : 400, media.error)

  const range = parseByteRange(req.headers.range, media.size)
  if (!range) {
    res.writeHead(416, { 'Content-Range': `bytes */${media.size}`, 'Cache-Control': 'no-store' })
    res.end()
    return
  }
  const headers = {
    'Content-Type': media.mime,
    'Accept-Ranges': 'bytes',
    'Content-Length': range.end - range.start + 1,
    'Cache-Control': 'private, max-age=300',
    'X-Content-Type-Options': 'nosniff',
  }
  if (range.partial) headers['Content-Range'] = `bytes ${range.start}-${range.end}/${media.size}`
  res.writeHead(range.partial ? 206 : 200, headers)
  if (req.method === 'HEAD') { res.end(); return }
  const stream = fsSync.createReadStream(media.path, { start: range.start, end: range.end })
  stream.on('error', () => { if (!res.headersSent) sendMediaError(res, 500, '读取文件失败'); else res.destroy() })
  res.on('close', () => stream.destroy())
  stream.pipe(res)
}
