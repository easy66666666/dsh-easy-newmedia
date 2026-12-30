// dsh-easy-newmedia — L5 画面生成层（生成物：逐镜多 Take，抽卡/局部重拍只新增 Take，绝不覆盖）。
// 试演只编译不调模型；正式出片 = 多图参考(身份) + 首帧图(构图) + 上镜尾帧(连续) + 音色样本(音色)。
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs/promises'
import path from 'node:path'
import { readLayer, readLibrary, shotDir } from './store.js'
import { appendTake, listTakes } from './objects.js'
import { compileOfficialPrompt } from './h3-official.js'
import { capabilityErrorMessage } from './adapter.js'
import { readAudioRef } from './audio-ref.js'

const execFileAsync = promisify(execFile)
export const DEFAULT_PRESET = 'standard768' // 768 / 25 步

function audioSampleOf(shot, bindings = []) {
  const ids = (Array.isArray(shot.entity_refs) ? shot.entity_refs : []).map((r) => r.entity_id)
  const b = bindings.find((x) => ids.includes(x.entity_id)) || bindings[0]
  return b?.sample_path || ''
}

function firstFramePrompt(shot) {
  const slot = shot.overlay_slot && shot.overlay_slot !== 'none'
    ? ' Leave the right half of the frame clean and uncluttered for a graphic overlay added in post-production; keep the main subject on the left half.'
    : ''
  return [
    'Opening frame for a short educational video, matching the supplied identity reference images.',
    `Composition: ${shot.shot_size || 'Medium shot'}, static camera, subject clearly framed.${slot}`,
    'Clean lighting, realistic style, no text, no watermark, no subtitles.',
  ].join(' ')
}

async function extractTailFrame(mp4, target) {
  try {
    await execFileAsync('ffmpeg', ['-y', '-sseof', '-0.15', '-i', mp4, '-frames:v', '1', '-q:v', '2', target], { timeout: 60000 })
    return target
  } catch { return '' }
}

export async function buildVisualContext(root, shotNo) {
  const storyboard = await readLayer(root, 'L4')
  if (!storyboard?.shots?.length) throw new Error('L4 分镜未就绪：请先执行 easy_storyboard_build')
  const shot = storyboard.shots.find((s) => Number(s.shot_no) === Number(shotNo))
  if (!shot) throw new Error(`未找到第 ${shotNo} 镜`)
  const lib = await readLibrary(root)
  const entities = (await readLayer(root, 'L2', '', 'entities.json')) || {}
  const voices = (await readLayer(root, 'L3', '', 'voice_bindings.json')) || {}
  const settingPaths = [...new Set([
    ...(lib.assets || []).filter((a) => (a.usage || []).includes('setting')).map((a) => a.path),
    ...(entities.entities || []).flatMap((e) => e.setting_image_paths || []),
  ])]
  const identityRefs = (shot.identity_refs || []).filter((p) => settingPaths.includes(p))
  return { storyboard, shot, lib, entities, voices: voices.bindings || [], settingPaths, identityRefs }
}

// 试演：只出提示词/台词/参数/素材编号与缺口提示，不调模型、不建任务、不写 manifest。
export async function previewVisual(root, opts = {}) {
  const { shot, identityRefs, voices } = await buildVisualContext(root, opts.shot_no)
  const audioSample = audioSampleOf(shot, voices)
  const audioRef = await readAudioRef(root)
  const compiled = compileOfficialPrompt(shot, {
    mode: opts.mode || 'ref2va', preset: opts.preset || DEFAULT_PRESET,
    identity_refs: identityRefs, first_frame: false, audio_sample: Boolean(audioSample),
    narration: shot.shot_narration, audio_ref: audioRef,
  })
  const gaps = []
  if (!identityRefs.length) gaps.push('identity_refs_empty：请回 L2 补设定图')
  if (!audioSample) gaps.push('audio_sample_empty：请回 L3 定音色')
  if (!shot.shot_narration) gaps.push('shot_narration_empty：台词不能为空')
  return {
    ok: gaps.length === 0, degraded: gaps.length > 0,
    shot_no: shot.shot_no, root,
    prompt: compiled.prompt, originalPrompt: compiled.originalPrompt,
    mode: compiled.mode, dialogue: compiled.dialogue,
    parameters: compiled.parameters,
    materials: {
      identity_refs: identityRefs, audio_sample: audioSample,
      audio_ref: audioRef, first_frame: '', prev_tail_frame: shot.prev_tail_frame || '',
    },
    gaps,
  }
}

// 查询某镜全部 Take（供界面选版/回看）。
export async function shotTakes(root, opts = {}) {
  return { ok: true, root, shot_no: Number(opts.shot_no) || 1, takes: await listTakes(root, Number(opts.shot_no) || 1) }
}

// 正式出片：首帧图 → 官方六段编译 → 调 H3 逐镜视频 → 抽尾帧接力 → 新增 Take。
// 传 shot_nos 即局部重拍：只给指定镜号新增 Take，其余镜不动，当前选中 Take 不变。
export async function generateVisual(ctx, root, adapter, opts = {}, exec) {
  const scope = opts.shot_nos && Array.isArray(opts.shot_nos) ? new Set(opts.shot_nos.map(Number))
    : opts.shot_no !== undefined ? new Set([Number(opts.shot_no)]) : null
  const storyboard = await readLayer(root, 'L4')
  if (!storyboard?.shots?.length) throw new Error('L4 分镜未就绪：请先执行 easy_storyboard_build')
  const targets = scope ? storyboard.shots.filter((s) => scope.has(Number(s.shot_no))) : storyboard.shots
  if (!targets.length) throw new Error('未找到需要生成的镜号')
  const lib = await readLibrary(root)
  const entities = (await readLayer(root, 'L2', '', 'entities.json')) || {}
  const voices = (await readLayer(root, 'L3', '', 'voice_bindings.json')) || {}
  const settingPaths = [...new Set([
    ...(lib.assets || []).filter((a) => (a.usage || []).includes('setting')).map((a) => a.path),
    ...(entities.entities || []).flatMap((e) => e.setting_image_paths || []),
  ])]
  const voiceBindings = voices.bindings || []
  const audioRef = await readAudioRef(root)
  const preset = opts.preset || DEFAULT_PRESET
  const results = []
  const errors = []
  for (const s of targets) {
    const dir = shotDir(root, s.shot_no)
    await fs.mkdir(dir, { recursive: true })
    const identityRefs = (s.identity_refs || []).filter((p) => settingPaths.includes(p))
    const audioSample = audioSampleOf(s, voiceBindings)
    const prevTail = s.prev_tail_frame || ''
    let firstFrame = ''
    if (opts.use_first_frame !== false) {
      try {
        const gen = await adapter.generateImage({
          prompt: firstFramePrompt(s), ref_images: identityRefs,
          output_dir: dir, sid: opts.sid,
        }, exec)
        firstFrame = gen.path
      } catch (err) {
        errors.push({ shot_no: s.shot_no, stage: 'first_frame', error: capabilityErrorMessage('image', err) })
        continue
      }
    }
    const compiled = compileOfficialPrompt(s, {
      mode: 'ref2va', preset, identity_refs: identityRefs,
      first_frame: Boolean(firstFrame), audio_sample: Boolean(audioSample),
      narration: s.shot_narration, audio_ref: audioRef,
    })
    // ref_images 顺序必须与六段 <Subject N> / <Picture N> 一致：设定图 → 首帧 → 上镜尾帧。
    const refImages = [...identityRefs, firstFrame, prevTail].filter(Boolean).slice(0, 9)
    const refAudios = [...new Set([audioSample, audioRef.path || ''].filter(Boolean))]
    const payload = {
      prompt: compiled.prompt, prompt_style: 'six_section', prompt_enhance: false,
      task: 'ref2va', preset, seconds: Math.min(5, Number(s.duration_sec) || 5),
      ref_images: refImages, ref_audios: refAudios,
      first_frame: firstFrame || undefined,
      overlay_slot: s.overlay_slot || 'none',
      output_dir: dir, wait: opts.wait === true, sid: opts.sid,
    }
    let video
    try {
      video = await adapter.generateVideo(payload, exec)
    } catch (err) {
      errors.push({ shot_no: s.shot_no, stage: 'video', error: capabilityErrorMessage('video', err) })
      continue
    }
    const mp4 = video.path || ''
    const tailFrame = mp4 ? await extractTailFrame(mp4, path.join(dir, `shot_${String(s.shot_no).padStart(3, '0')}_tail.png`)) : ''
    const record = {
      shot_no: s.shot_no, status: opts.wait === true && mp4 ? 'completed' : 'pending',
      first_frame: firstFrame, tail_frame: tailFrame, prev_tail_frame: prevTail,
      job_id: video.job_id || '', prompt: compiled.prompt,
      originalPrompt: compiled.originalPrompt, dialogue: compiled.dialogue,
      parameters: compiled.parameters, materials: payload.ref_images,
      audio_sample: audioSample, audio_ref: audioRef.path || audioRef.description || '',
    }
    const meta = await appendTake(root, s.shot_no, record, mp4)
    results.push(meta)
  }
  return { ok: errors.length === 0, degraded: errors.length > 0, root, results, errors }
}
