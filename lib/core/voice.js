// dsh-easy-newmedia — L3 音色层（项目级音色，跨 run 复用，界面对应「资产 → 声音」的人物/动物音色）。
// 为人物与动物/生物实体锁定固定 voice_id，并用 dsh-media-voice 生成一小段固定音色样本（L5 的 <Audio 1>）。
import fs from 'node:fs/promises'
import path from 'node:path'
import { ensureProject, libSubDir, writeLayer, readLayer, registerAsset } from './store.js'
import { capabilityErrorMessage } from './adapter.js'
import { parseJsonLoose } from './storyboard-schema.js'

// 必须与独立语音能力 dsh-media-voice 的 VOICES 对齐；本地不支持的音色会导致样本合成失败、L3 ok:false。
export const DEFAULT_VOICES = ['zf_xiaoxiao', 'zm_yunxi', 'zf_xiaoyi']

function pickVoiceForRole(role, index, explicit = {}) {
  if (explicit[role.entity_id]) return String(explicit[role.entity_id])
  const hint = JSON.stringify([role.canonical_name, role.appearance_text?.facts || '']).toLowerCase()
  if (/男| father| 父| 医| 患者男/.test(hint)) return 'zm_yunxi'
  return DEFAULT_VOICES[index % DEFAULT_VOICES.length]
}

export async function assignVoices(ctx, root, adapter, opts = {}, exec) {
  await ensureProject(root, { cwd: opts.cwd })
  const entitiesData = await readLayer(root, 'L2', '', 'entities.json')
  if (!entitiesData?.entities?.length) throw new Error('L2 实体未就绪：请先执行 easy_assets_extract')
  const roles = entitiesData.entities.filter((e) => e.type === 'role' || e.type === 'creature')
  if (!roles.length) throw new Error('L2 未提取到人物或动物/生物实体，无法分配音色')
  let explicit = {}
  if (opts.bindings !== undefined && opts.bindings !== null && opts.bindings !== '') {
    let parsed = opts.bindings
    if (typeof parsed === 'string') {
      try { parsed = parseJsonLoose(parsed) } catch (err) {
        throw new Error(`bindings JSON 格式错误：${String(err?.message || err)}`)
      }
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('bindings 必须是 entity_id → voice_id 对象')
    }
    explicit = parsed
  }
  const items = roles.map((r, i) => ({
    index: i, entity_id: r.entity_id, name: r.canonical_name,
    voice: pickVoiceForRole(r, i, explicit),
    text: String(opts.sample_text || '您好，接下来由我为您讲解入院须知，请仔细观看。'),
  }))
  const sampleDir = libSubDir(root, 'voice')
  await fs.mkdir(sampleDir, { recursive: true })
  let synth = null
  try {
    synth = await adapter.synthesizeItems(
      items.map((it) => ({ index: it.index, text: it.text, voice: it.voice })),
      { output_dir: sampleDir, voice: opts.voice || '', sid: opts.sid }, exec,
    )
  } catch (err) {
    throw new Error(capabilityErrorMessage('voice', err))
  }
  const bindings = []
  const errors = []
  for (let i = 0; i < items.length; i++) {
    const out = (synth?.items || []).find((x) => Number(x.index) === i)
    const samplePath = out?.path || out?.audio || ''
    if (!samplePath) {
      errors.push({ entity_id: items[i].entity_id, error: out?.error || '音色样本未生成' })
      continue
    }
    let assetId = ''
    try {
      const reg = await registerAsset(root, {
        path: samplePath, kind: 'generated', usage: ['reference'],
        setting_group: `voice_${items[i].entity_id}`, title: `${items[i].name} 音色样本`, linked: true,
      })
      assetId = reg.asset_id
    } catch { /* 仍保留路径引用 */ }
    bindings.push({ ...items[i], sample_path: samplePath, sample_asset_id: assetId, duration_sec: Number(out?.duration_sec || out?.duration || 0) })
    const entity = entitiesData.entities.find((e) => e.entity_id === items[i].entity_id)
    if (entity) entity.voice_binding = items[i].voice
  }
  const outData = {
    layer: 'L3', ok: errors.length === 0, degraded: errors.length > 0,
    bindings, errors, sample_dir: sampleDir, createdAt: Date.now(),
  }
  const file = await writeLayer(root, 'L3', outData, { base: 'voice_bindings.json' })
  await writeLayer(root, 'L2', entitiesData, { base: 'entities.json', history: false })
  return { ...outData, root, dir: root, path: file, registered: bindings.length }
}
