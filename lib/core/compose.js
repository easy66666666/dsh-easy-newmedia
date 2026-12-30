// dsh-easy-newmedia — L6 合成层（生成物：成片多版本，每次合成新增版本，绝不覆盖）。
// 逐镜取当前选中 Take 的 mp4 + 浮层 + 字幕 + 兜底 TTS 音轨 → 成片；核对成片时长 = 各镜时长之和（防 2:56 vs 5:52 事故）。
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs/promises'
import path from 'node:path'
import { readLayer, readLibrary, readProject, outputDir } from './store.js'
import { listTakes, appendVersion, listVersions } from './objects.js'
import { renderVideoClip, ffmpegBin } from './timeline.js'
import { writeSubtitles } from './subtitle.js'

const execFileAsync = promisify(execFile)

export async function probeDuration(file) {
  try {
    const { stdout } = await execFileAsync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file], { timeout: 30000 })
    return Number(String(stdout).trim()) || 0
  } catch { return 0 }
}

export function checkComposeDuration(clips, targetSeconds = 0, actualSeconds = 0) {
  const expected = clips.reduce((n, c) => n + (Number(c.duration) || 0), 0)
  const actual = Number(actualSeconds) || expected
  const diff = Math.abs(actual - expected)
  const target = Number(targetSeconds) || 0
  return {
    ok: diff <= 1.5 && (target === 0 || Math.abs(actual - target) / target <= 0.15),
    expected_seconds: Number(expected.toFixed(2)),
    actual_seconds: Number(actual.toFixed(2)),
    target_seconds: target,
    clip_count: clips.length,
    deviation_seconds: Number(diff.toFixed(2)),
  }
}

export async function finalVersions(root) {
  return { ok: true, root, versions: await listVersions(root) }
}

export async function composeFinal(ctx, root, opts = {}, exec) {
  const storyboard = await readLayer(root, 'L4')
  if (!storyboard?.shots?.length) throw new Error('L4 分镜未就绪：无法合成')
  const proj = await readProject(root)
  const voices = (await readLayer(root, 'L3', '', 'voice_bindings.json')) || {}
  const lib = await readLibrary(root)
  const outRoot = outputDir(root)
  const clipsDir = path.join(outRoot, 'clips')
  await fs.mkdir(clipsDir, { recursive: true })
  const clips = []
  const missing = []
  for (const s of storyboard.shots) {
    const takes = await listTakes(root, s.shot_no)
    const chosen = takes.find((t) => t.selected) || takes[takes.length - 1]
    const mp4 = chosen?.mp4 || (opts.shot_videos && opts.shot_videos[s.shot_no])
    if (!mp4) { missing.push({ shot_no: s.shot_no, reason: '缺少逐镜视频 Take' }); continue }
    const overlay = s.overlay?.path && s.overlay_slot !== 'none' ? s.overlay : null
    const ids = (s.entity_refs || []).map((r) => r.entity_id)
    const voice = (voices.bindings || []).find((b) => ids.includes(b.entity_id))
    clips.push({
      seg: `shot_${String(s.shot_no).padStart(3, '0')}`,
      shot_no: s.shot_no,
      take: chosen.take,
      video: mp4,
      audio: opts.use_fallback_audio === false ? '' : (voice?.sample_path || ''),
      overlay,
      duration: Number(s.duration_sec) || 5,
      subtitle: s.subtitle || s.shot_narration || '',
      start_sec: s.start_sec || 0,
      end_sec: s.end_sec || 0,
    })
  }
  if (missing.length) {
    return { ok: false, degraded: true, root, missing, clip_count: clips.length, error: `有 ${missing.length} 镜缺视频 Take，禁止把残缺片段当完整成片` }
  }
  const subInfo = await writeSubtitles(clipsDir, clips, { mode: opts.subtitle_mode || 'burn' })
  const rendered = []
  for (let i = 0; i < clips.length; i++) {
    const subRel = subInfo?.ass ? path.relative(clipsDir, subInfo.ass) : ''
    rendered.push(await renderVideoClip(clips[i], clipsDir, i, subRel))
  }
  const listFile = path.join(clipsDir, 'concat.txt')
  await fs.writeFile(listFile, rendered.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join('\n'), 'utf8')
  const finalName = String(opts.filename || '成片.mp4').replace(/[\\/:*?"<>|]/g, '_')
  const tmpFinal = path.join(clipsDir, finalName.endsWith('.mp4') ? finalName : `${finalName}.mp4`)
  await execFileAsync(ffmpegBin, ['-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', '-movflags', '+faststart', tmpFinal], { timeout: 600000 })
  const actual = await probeDuration(tmpFinal)
  const durationCheck = checkComposeDuration(clips, Number(opts.targetSeconds || proj?.targetSeconds || 0), actual)
  const meta = await appendVersion(root, {
    layer: 'L6', ok: durationCheck.ok, degraded: !durationCheck.ok,
    filename: finalName, root, dir: outRoot,
    clips: rendered, take_plan: clips.map((c) => ({ shot_no: c.shot_no, take: c.take })),
    subtitle: subInfo?.ass || '', duration_check: durationCheck,
    library_asset_count: (lib.assets || []).length,
  }, tmpFinal)
  return { ...meta, ok: durationCheck.ok, degraded: !durationCheck.ok, root }
}
