// dsh-easy-newmedia — 对 3 个独立生成能力的 adapter。
// adapter 是唯一知道外部能力参数契约的地方；换模型/换厂商只改这里，不动分层逻辑。
// 三个能力保持独立可复用：工作台不持有其状态，只存返回的绝对路径引用。
import { PLUGIN_ID } from './store.js'

export const CAPABILITIES = Object.freeze({
  image: 'dsh-easy-genimage',
  video: 'dsh-easy-genvideo',
  voice: 'dsh-media-voice',
})

function pick(ctx, key) {
  try { return ctx?.get ? ctx.get(key, false) : ctx?.[key] || null } catch { return null }
}

export class CapabilityAdapter {
  constructor(ctx) { this.ctx = ctx }

  available() {
    return {
      image: Boolean(pick(this.ctx, CAPABILITIES.image)),
      video: Boolean(pick(this.ctx, CAPABILITIES.video)),
      voice: Boolean(pick(this.ctx, CAPABILITIES.voice)),
    }
  }

  // 生图：一次一张，真传 ref_images 走 I2I；生成即由能力插件自管文件，返回绝对路径。
  async generateImage(args = {}, exec) {
    const svc = pick(this.ctx, CAPABILITIES.image)
    if (!svc || typeof svc.generateImage !== 'function') {
      throw new Error(`缺少独立生图能力 ${CAPABILITIES.image}（请确认 profile bundles 已启用）`)
    }
    const out = await svc.generateImage(args, exec)
    if (!out || out.ok === false || !out.path) {
      throw new Error(out?.error || out?.message || '生图未返回图片路径')
    }
    return { path: out.path, dir: out.dir || '', job_id: out.job_id || '', prompt: out.prompt || args.prompt || '' }
  }

  // H3 视频：后台 wait:false 提交，避免阻塞主会话；返回 job_id / dir 供后续轮询。
  async generateVideo(args = {}, exec) {
    const svc = pick(this.ctx, CAPABILITIES.video)
    if (!svc || typeof svc.generateVideo !== 'function') {
      throw new Error(`缺少独立视频能力 ${CAPABILITIES.video}（请确认 profile bundles 已启用）`)
    }
    const out = await svc.generateVideo({ ...args, wait: args.wait === true }, exec)
    if (!out || out.ok === false) {
      throw new Error(out?.error || out?.message || '视频生成提交失败')
    }
    return out
  }

  // 语音：固定音色样本 / 兜底音轨。items 进 items 出（同序带 index 与音频绝对路径）。
  async synthesizeItems(rawItems, opts = {}, exec) {
    const svc = pick(this.ctx, CAPABILITIES.voice)
    if (!svc || typeof svc.synthesizeItems !== 'function') {
      throw new Error(`缺少独立语音能力 ${CAPABILITIES.voice}（请确认 profile bundles 已启用）`)
    }
    return svc.synthesizeItems(rawItems, opts, exec)
  }
}

export function capabilityErrorMessage(cap, err) {
  return `[${PLUGIN_ID}] 调用独立能力 ${cap} 失败：${String(err?.message || err)}；禁止绕开能力插件自行生成或自写拆镜`
}
