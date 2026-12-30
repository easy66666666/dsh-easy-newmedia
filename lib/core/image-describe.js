// L0 原图上下文描述：看图 + 看图在文档中的上下文字，生成一句「这张图是干嘛的」。
// 描述落 library.json 的 asset.description / asset.context_text，前端原图卡直接显示，不再摆 PDF 上下文原文。
import fs from 'node:fs/promises'
import path from 'node:path'
import { runAgentAnalysis, runPool } from './agent-loop.js'
import { readLibrary, writeLibrary, sha256File } from './store.js'

export function admitImages(ctx, files) {
  const store = ctx?.get ? ctx.get('attachments', false) : ctx?.attachments
  if (!store || typeof store.admitPromptContent !== 'function') return Promise.resolve([])
  const mimeOf = (f) => {
    const ext = path.extname(f).toLowerCase()
    if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg'
    if (ext === '.webp') return 'image/webp'
    if (ext === '.gif') return 'image/gif'
    return 'image/png'
  }
  return Promise.all(files.map(async (f) => {
    try {
      const buf = await fs.readFile(f)
      const part = await store.admitPromptContent([{ type: 'image', mimeType: mimeOf(f), data: buf.toString('base64') }])
      return part ? (Array.isArray(part) ? part : [part]) : []
    } catch { return [] }
  })).then((parts) => parts.flat())
}

// 清洗 PDF 上下文：去 [[IMG:]] 标记、去重复页眉页脚、压空白。
export function cleanContextText(text, maxChars = 320) {
  let raw = String(text || '').replace(/\[\[IMG:[^\]]+\]\]/g, ' ')
  if (!raw.trim()) return ''
  // 先压缩「如何快速办理入院 如何快速办理入院 …」这类连续重复短语。
  raw = raw.replace(/([\u4e00-\u9fa5A-Za-z0-9\/:：\-]{4,24})(?:\s+\1){1,}/g, '$1')
  // PDF 页眉页脚常有多处重复，以日期/时间开头的短片段只保留第一次。
  const header = raw.match(/\d{4}[\/\-.]\d{1,2}[\/\-.]\d{1,2}(?:\s+\d{1,2}:\d{2})?(?:\s+[\u4e00-\u9fa5A-Za-z]{2,8})?/)
  if (header) {
    const first = raw.indexOf(header[0])
    raw = raw.slice(0, first + header[0].length) + raw.slice(first + header[0].length).split(header[0]).join(' ')
  }
  // 按句/行切分去掉完全相同或同前缀的重复句，再压空白。
  const pieces = raw.split(/[\n。！？；]+/).map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean)
  const seen = new Set()
  const kept = []
  for (const p of pieces) {
    const key = p.slice(0, 24)
    if (seen.has(key)) continue
    seen.add(key)
    kept.push(p)
  }
  return kept.join(' ').slice(0, maxChars)
}

// 从 unit.text 中取 [[IMG:ref]] 前后各一段文字，作为这张图的上下文。
export function extractImageContext(unit, imgRef) {
  const text = String(unit?.text || '')
  const caption = String(unit?.caption || '')
  let context = ''
  if (imgRef) {
    const at = text.indexOf(imgRef)
    if (at >= 0) {
      const before = text.slice(Math.max(0, at - 60), at)
      const after = text.slice(at + imgRef.length, at + imgRef.length + 60)
      context = cleanContextText(`${before} ${after}`)
    }
  }
  if (!context && caption) context = cleanContextText(caption)
  return context
}

// 从 units[] 生成待描述的原图目标，带上各自的图文上下文。
export function buildDescribeTargets(units = []) {
  const byPath = new Map()
  for (const u of units) {
    const pageRef = String(u.image_ref || '')
    if (pageRef) {
      if (!byPath.has(pageRef)) byPath.set(pageRef, { path: pageRef, unit_id: u.unit_id, ref: '', context: '' })
      const entry = byPath.get(pageRef)
      if (!entry.context) entry.context = cleanContextText(u.text, 320)
    }
    for (const im of (Array.isArray(u.images) ? u.images : [])) {
      const p = typeof im === 'string' ? im : String(im.path || '')
      if (!p) continue
      const ref = typeof im === 'string' ? '' : String(im.ref || '')
      const context = extractImageContext(u, ref) || cleanContextText(im.caption, 240)
      const prev = byPath.get(p)
      if (!prev) byPath.set(p, { path: p, unit_id: u.unit_id, ref, context })
      else if (!prev.context && context) { prev.context = context; prev.unit_id = u.unit_id; prev.ref = ref }
    }
  }
  return [...byPath.values()]
}

function submitImageDescriptionTool() {
  return {
    name: 'nm_image_describe',
    description: '提交这张原图的用途描述。',
    parameters: {
      title: { type: 'string', description: '6–16 字短标题，如「住院登记小程序首页」' },
      description: { type: 'string', description: '一句话说明这张图在宣教材料里是干什么用的（结合上下文）' },
      kind: { type: 'string', description: '图的类型：二维码 / 界面截图 / 单据表格 / 流程示意 / 通知文字 / 其他' },
    },
    execute: () => ({ ok: true }),
  }
}

function fallbackDescription(target) {
  const ctx = cleanContextText(target.context, 120)
  return {
    title: '',
    description: ctx ? `材料原图（上下文：${ctx.slice(0, 80)}）` : '',
    kind: '',
  }
}

// 失败节流：视觉不可用时，同一项目同一批缺描述目标 10 分钟内不重复拉起 agent，避免拖慢主流程。
const describeCooldown = new Map()
const COOLDOWN_MS = 10 * 60 * 1000

function cooldownKey(root, targets) {
  return `${path.resolve(root)}|${targets.map((t) => t.path).sort().join(',')}`
}

// 对 targets 逐张看图 + 读上下文，生成描述并写回 library.json；失败降级不阻塞 L0。
// 默认只补缺描述的图（不覆盖人工「✎ 改描述」的结果）；opts.force=true 才重生成已有描述。
export async function describeImageAssets(ctx, root, targets, opts = {}) {
  const lib = await readLibrary(root)
  const assets = Array.isArray(lib.assets) ? lib.assets : []
  const describedKeys = new Set()
  for (const a of assets) {
    if (!String(a.description || '').trim()) continue
    if (a.path) describedKeys.add(a.path)
    if (a.sha256) describedKeys.add(a.sha256)
  }
  const all = (Array.isArray(targets) ? targets : []).filter((t) => t && t.path)
  const force = opts.force === true
  const list = force ? all : all.filter((t) => !describedKeys.has(t.path))
  if (!list.length) return { ok: true, described: 0, failed: 0, skipped: true, results: [] }

  const key = cooldownKey(root, list)
  const last = describeCooldown.get(key)
  if (!force && last && Date.now() - last < COOLDOWN_MS) {
    return { ok: false, described: 0, failed: list.length, skipped: false, cooldown: true, results: [] }
  }

  const results = await runPool(list.map((t) => async () => {
    let value = null
    let ok = false
    try {
      const parts = await admitImages(ctx, [t.path])
      if (parts.length) {
        const instruction = [
          '你是素材图注节点。任务：说明这张图在宣教材料里是「干什么用的」，供后续分镜决定何时以浮层原图弹出。',
          '必须同时看图和图在材料中的上下文文字：图本身告诉你画面是什么，上下文告诉你它对应哪一步要求/哪条说明。',
          '标题 6–16 字，点明具体对象（如「住院登记小程序首页」「探视预约二维码」），不要写「页面参考图」或复述页眉时间。',
          '描述 1 句话（20–50 字），说清用途与关键动作，例如「掌上阜外APP住院登记入口截图，供患者按图完成信息填报」。',
          '不要罗列整段 OCR 文字，不要描述颜色构图，不要编造图上没有的内容。',
          t.context ? `## 这张图在材料中的上下文\n${t.context}` : '## 这张图在材料中的上下文\n（无，仅依据画面）',
          t.unit_id ? `## 来源\n${t.unit_id}${t.ref ? ' ' + t.ref : ''}` : '',
          '必须调用 nm_image_describe 提交，不要在正文输出 JSON。',
        ].filter(Boolean).join('\n')
        const agent = await runAgentAnalysis(ctx, {
          purpose: 'nm-image-describe', sessionIdPrefix: 'nm-image-describe',
          cwd: opts.cwd || undefined, instruction,
          tools: [submitImageDescriptionTool()], images: parts,
          timeoutMs: 90000, logger: ctx?.logger,
        })
        if (agent.ok && agent.result?.value) {
          value = agent.result.value
          ok = true
        }
      }
    } catch { /* 降级 */ }
    if (!ok || !String(value?.description || '').trim()) {
      value = { ...fallbackDescription(t), ...(value || {}) }
      ok = false
    }
    return { ...t, title: String(value.title || '').trim(), description: String(value.description || '').trim(), kind: String(value.kind || '').trim(), ok }
  }), 3)

  const byPath = new Map()
  for (const a of assets) {
    if (a.path) byPath.set(a.path, a)
    if (a.sha256 && !byPath.has(a.sha256)) byPath.set(a.sha256, a)
  }
  let described = 0
  let failed = 0
  for (const r of results) {
    if (!r || !r.ok) { failed += 1; continue }
    const target = byPath.get(r.path)
    if (!target) continue
    target.description = r.description
    if (r.title) target.title = r.title
    if (r.kind) target.image_kind = r.kind
    if (r.context) target.context_text = cleanContextText(r.context, 320)
    if (r.unit_id) target.unit_id = r.unit_id
    described += 1
    // 同一张图的 overlay 副本共享同一描述，避免卡片上出现两份不同图注。
    if (target.sha256) {
      for (const a of assets) {
        if (a !== target && a.sha256 === target.sha256) {
          a.description = r.description
          if (r.title) a.title = r.title
          if (r.kind) a.image_kind = r.kind
        }
      }
    }
  }
  if (failed > 0) describeCooldown.set(key, Date.now())
  else describeCooldown.delete(key)
  if (described > 0) {
    lib.assets = assets
    await writeLibrary(root, lib)
  }
  return { ok: failed === 0, described, failed, results, library: lib }
}

// agent 在流程中自动补缺描述：只读检查，发现缺描述的 original 图才拉起视觉 agent；
// 全程不阻塞主流程，也不覆盖任何人已填/已生成的描述。
export async function ensureImageDescriptions(ctx, root, opts = {}) {
  const { readLayer } = await import('./store.js')
  const lib = await readLibrary(root)
  const missing = (lib.assets || []).filter((a) =>
    a.kind === 'original'
    && /^.+\.(png|jpe?g|webp|gif)$/i.test(String(a.path || ''))
    && !String(a.description || '').trim())
  if (!missing.length) return { ok: true, skipped: true, described: 0, failed: 0 }

  const units = (await readLayer(root, 'L0', '', 'units.json')) || []
  const byPath = new Map(buildDescribeTargets(units).map((t) => [t.path, t]))
  const targets = missing.map((a) => byPath.get(a.path) || {
    path: a.path, context: a.context_text || a.caption || '', unit_id: a.unit_id || '',
  })
  try {
    return { ok: true, skipped: false, ...(await describeImageAssets(ctx, root, targets, { cwd: opts.cwd })) }
  } catch {
    return { ok: false, skipped: false, described: 0, failed: targets.length }
  }
}

// 旧项目补描述 / 界面手动重生成：从 units + library 重建目标并写回；默认只补缺，force 才全量重生成。
export async function describeProjectImages(ctx, root, opts = {}) {
  const { readLayer } = await import('./store.js')
  const units = (await readLayer(root, 'L0', '', 'units.json')) || []
  const lib = await readLibrary(root)
  let targets = buildDescribeTargets(units)
  if (opts.assetIds && opts.assetIds.length) {
    const ids = new Set(opts.assetIds)
    const wanted = new Set((lib.assets || []).filter((a) => ids.has(a.asset_id)).map((a) => a.path))
    targets = targets.filter((t) => wanted.has(t.path))
    // 页面参考图 / 单图上传可能不在 units.images 里，补上。
    const have = new Set(targets.map((t) => t.path))
    for (const a of (lib.assets || [])) {
      if (ids.has(a.asset_id) && a.path && !have.has(a.path) && /^original$/i.test(a.kind || '')) {
        targets.push({ path: a.path, context: a.context_text || a.caption || '', unit_id: a.unit_id || '' })
      }
    }
  }
  // 只涉及 units 里没登记到的原图（如手动上传的散图）也一并纳入补缺范围。
  if (!opts.assetIds || !opts.assetIds.length) {
    const have = new Set(targets.map((t) => t.path))
    for (const a of (lib.assets || [])) {
      if (a.kind === 'original' && a.path && !have.has(a.path) && /^.+\.(png|jpe?g|webp|gif)$/i.test(a.path)) {
        targets.push({ path: a.path, context: a.context_text || a.caption || '', unit_id: a.unit_id || '' })
      }
    }
  }
  return describeImageAssets(ctx, root, targets, opts)
}
