// 音色真值来源：宿主 textToSpeech 服务的 snapshot()，不在插件里写死可用音色。
// 官方 @deepseek-ai/dsh-text-to-speech 规定：provider.info.voices 是该 Provider 提供的音色全集，
// 第一个为默认；resolve() 会拒绝不在其中的 voice。这里读同一份快照供工具描述、面板与校验共用。
export const VOICE_LABELS = Object.freeze({
  auto: '自动音色',
  zf_xiaobei: '女声 · 晓北',
  zf_xiaoni: '女声 · 晓妮',
  zf_xiaoxiao: '女声 · 晓晓',
  zf_xiaoyi: '女声 · 晓伊',
  zm_yunjian: '男声 · 云健',
  zm_yunxi: '男声 · 云希',
  zm_yunxia: '女声 · 云夏',
  zm_yunyang: '男声 · 云扬',
})

// 仅在宿主 textToSpeech 服务未注入时兜底，避免面板空白；不作为合法性依据。
export const FALLBACK_VOICES = Object.freeze(['zf_xiaoxiao', 'zm_yunxi', 'zf_xiaoyi'])

export function voiceLabel(id) {
  return VOICE_LABELS[id] || String(id || '')
}

export function ttsSnapshot(ctx) {
  try {
    const svc = ctx && typeof ctx.get === 'function' ? ctx.get('textToSpeech', false) : null
    return svc && typeof svc.snapshot === 'function' ? svc.snapshot() : null
  } catch { return null }
}

export function availableVoices(ctx) {
  const snap = ttsSnapshot(ctx)
  const provider = (snap?.providers || []).find((p) => p.id === snap.selected) || (snap?.providers || [])[0] || null
  const live = Array.isArray(provider?.voices) && provider.voices.length > 0
  return {
    provider: provider?.id || '',
    providerName: provider?.name || '',
    voices: live ? [...provider.voices] : [...FALLBACK_VOICES],
    live,
  }
}

export function voiceOptionsOf(ctx) {
  const info = availableVoices(ctx)
  return info.voices.map((v) => ({ value: v, label: `${voiceLabel(v)}（${v}）` }))
}

// 返回安全音色：显式指定优先，非法值回退 Provider 默认值并给出原因。
// source 可为 ctx、availableVoices() 的结果或音色数组。
export function pickSafeVoice(requested, source) {
  const info = Array.isArray(source)
    ? { voices: source, provider: '', providerName: '', live: true }
    : (source && Array.isArray(source.voices) ? source : availableVoices(source))
  const fallback = info.voices[0] || FALLBACK_VOICES[0]
  const voice = String(requested || '').trim()
  if (voice && info.voices.includes(voice)) return { voice, fallback: false, warning: '' }
  return {
    voice: fallback,
    fallback: true,
    warning: info.live
      ? `音色「${voice || '空'}」不在 ${info.providerName || info.provider} 可用列表（${info.voices.join(' / ')}）中，已回退默认音色 ${fallback}`
      : '',
  }
}
