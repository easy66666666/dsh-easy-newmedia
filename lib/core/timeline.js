// dsh-media-render — ffmpeg 路径解析与时间线镜头合成（纯 Node 内置依赖，便于独立单测）。
import { execFile, execFileSync } from 'node:child_process'
import { promisify } from 'node:util'
import fsSync from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { safeSegName } from './subtitle.js'
import {
  CANVAS_W, CANVAS_H, escapeFilterPath, overlayGeometry, buildOverlayFilter, readImageSize,
} from './overlay.js'

const execFileAsync = promisify(execFile)

// 解析 ffmpeg 可执行文件的绝对路径，不依赖 cewen 进程 PATH 里的 python3。
export function resolveFfmpeg() {
  if (process.env.FFMPEG_BIN) return process.env.FFMPEG_BIN
  try { const p = execFileSync('which', ['ffmpeg'], { encoding: 'utf8' }).trim(); if (p && fsSync.existsSync(p)) return p } catch { /* no PATH ffmpeg */ }
  try {
    const versionsRoot = path.join(os.homedir(), '.workbuddy-ai', 'binaries', 'python', 'versions')
    for (const v of fsSync.readdirSync(versionsRoot)) {
      const libRoot = path.join(versionsRoot, v, 'lib')
      if (!fsSync.existsSync(libRoot)) continue
      for (const pylib of fsSync.readdirSync(libRoot)) {
        const binDir = path.join(libRoot, pylib, 'site-packages', 'imageio_ffmpeg', 'binaries')
        if (!fsSync.existsSync(binDir)) continue
        const exe = fsSync.readdirSync(binDir).find((f) => /^ffmpeg-/.test(f))
        if (exe) return path.join(binDir, exe)
      }
    }
  } catch { /* ignore */ }
  return 'ffmpeg'
}

export const ffmpegBin = resolveFfmpeg()

// H3 故事镜头 + 原始图浮层（淡入/高亮/停留）+ TTS 音轨（或静音兜底）+ 字幕。
export async function renderVideoClip(clip, dir, index, subRel = '') {
  const out = path.join(dir, `clip_${String(index).padStart(3, '0')}_${safeSegName(clip.seg)}.mp4`)
  const duration = clip.duration > 0 ? clip.duration : 5
  const ov = clip.overlay
  const args = ['-y', '-i', clip.video]
  let ovIdx = -1
  if (ov && ov.path) {
    args.push('-loop', '1', '-t', duration.toFixed(3), '-i', ov.path)
    ovIdx = 1
  }
  let audioIdx = ovIdx >= 0 ? 2 : 1
  if (clip.audio) args.push('-i', clip.audio)
  else {
    // 保证每段都有 AAC 音轨，concat -c copy 更稳定；H3 原生音轨也可按需扩展。
    args.push('-f', 'lavfi', '-t', duration.toFixed(3), '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100')
  }

  const filters = [
    `[0:v]scale=${CANVAS_W}:${CANVAS_H}:force_original_aspect_ratio=decrease,pad=${CANVAS_W}:${CANVAS_H}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=24[vbase]`,
  ]
  let cur = 'vbase'
  if (ovIdx >= 0) {
    const size = await readImageSize(ov.path)
    const geom = overlayGeometry(ov.position, size.w, size.h)
    const built = buildOverlayFilter(ov, geom, `${ovIdx}:v`, 'ov')
    filters.push(built.filter)
    const end = built.trigger + built.hold
    filters.push(`[${cur}][ov]overlay=x=${geom.x}:y=${geom.y}:enable='between(t,${built.trigger.toFixed(3)},${end.toFixed(3)})'[vov]`)
    cur = 'vov'
  }
  if (subRel) {
    filters.push(`[${cur}]ass=${escapeFilterPath(subRel)}[vsub]`)
    cur = 'vsub'
  }
  args.push('-filter_complex', filters.join(';'))
  args.push('-map', `[${cur}]`, '-map', `${audioIdx}:a`)
  args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p')
  args.push('-c:a', 'aac', '-b:a', '128k')
  args.push('-t', duration.toFixed(3), out)
  await execFileAsync(ffmpegBin, args, { timeout: 300000, cwd: dir })
  return out
}
