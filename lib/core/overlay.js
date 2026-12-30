// dsh-media-render — 原始图浮层几何与 ffmpeg 滤镜纯逻辑（便于单测）。
// 浮层：在 H3 故事画面上弹出原始图（二维码 / APP 截图 / 单据 / 红框），
// 支持位置、淡入淡出、归一化高亮框、停留时长。
import fs from 'node:fs/promises'

export const CANVAS_W = 1280
export const CANVAS_H = 720
export const POSITIONS = Object.freeze([
  'right-third', 'left-third', 'top-third', 'bottom-third',
  'center-card', 'split-left', 'split-right',
])

export function escapeFilterPath(p) {
  return String(p || '')
    .replace(/\\/g, '\\\\')
    .replace(/:/g, '\\:')
    .replace(/'/g, "\\'")
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]')
}

export function clamp01(v) {
  const n = Number(v)
  return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0
}

// 读 PNG / JPEG 头拿宽高（不依赖 ffprobe，保持二维码/单据原图比例不拉伸）。
export async function readImageSize(file) {
  try {
    const buf = await fs.readFile(file)
    if (buf.length >= 24 && buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') {
      return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) }
    }
    if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) { i += 1; continue }
        const marker = buf[i + 1]
        if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue }
        const len = buf.readUInt16BE(i + 2)
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) }
        }
        i += 2 + len
      }
    }
  } catch { /* 读不到时按 1:1 兜底 */ }
  return { w: 0, h: 0 }
}

// 计算浮层在画布上的尺寸与位置（保持图片原始宽高比）。
export function overlayGeometry(position, srcW = 0, srcH = 0, canvasW = CANVAS_W, canvasH = CANVAS_H) {
  const pos = POSITIONS.includes(position) ? position : 'right-third'
  const wide = pos === 'split-left' || pos === 'split-right'
  const maxW = Math.round(canvasW * (wide ? 0.45 : 0.32))
  const maxH = Math.round(canvasH * 0.68)
  const ratio = srcW > 0 && srcH > 0 ? srcW / srcH : 1
  let w = maxW
  let h = Math.round(w / ratio)
  if (h > maxH) { h = maxH; w = Math.round(h * ratio) }
  const margin = 28
  let x, y
  switch (pos) {
    case 'left-third':
    case 'split-left': x = margin; y = Math.round((canvasH - h) / 2); break
    case 'top-third': x = Math.round((canvasW - w) / 2); y = margin; break
    case 'bottom-third': x = Math.round((canvasW - w) / 2); y = canvasH - h - margin; break
    case 'center-card': x = Math.round((canvasW - w) / 2); y = Math.round((canvasH - h) / 2); break
    case 'right-third':
    case 'split-right':
    default: x = canvasW - w - margin; y = Math.round((canvasH - h) / 2); break
  }
  return { position: pos, x, y, w, h }
}

// 把归一化 [x1,y1,x2,y2] 映射到画布上的红框坐标（支持浮层内部或全画面）。
export function highlightBox(highlight, geom, canvasW = CANVAS_W, canvasH = CANVAS_H) {
  if (!Array.isArray(highlight) || highlight.length !== 4) return null
  const [x1, y1, x2, y2] = highlight.map(clamp01)
  const w = Math.max(2, Math.round((x2 - x1) * geom.w))
  const h = Math.max(2, Math.round((y2 - y1) * geom.h))
  return { x: geom.x + Math.round(x1 * geom.w), y: geom.y + Math.round(y1 * geom.h), w, h }
}

// 把浮层规格转成一段 ffmpeg filter 链（作用于 overlay 输入标签 ovIn，输出 ovOut）。
export function buildOverlayFilter(overlay, geom, ovIn = '1:v', ovOut = 'ov') {
  const parts = []
  const fadeIn = Math.max(0, Number(overlay.fade_in_sec) >= 0 ? Number(overlay.fade_in_sec) : 0.25)
  const trigger = Math.max(0, Number(overlay.trigger_sec) || 0)
  const hold = Math.max(0.2, Number(overlay.hold_sec) || 3)
  parts.push(`[${ovIn}]scale=${geom.w}:${geom.h},format=rgba`)
  if (fadeIn > 0) parts.push(`fade=t=in:st=0:d=${fadeIn.toFixed(3)}:alpha=1`)
  const box = highlightBox(overlay.highlight, geom)
  if (box) parts.push(`drawbox=x=${box.x}:y=${box.y}:w=${box.w}:h=${box.h}:color=red@0.9:t=4`)
  const out = `[${ovOut}]`
  return { filter: parts.join(',') + out, out, trigger, hold }
}
