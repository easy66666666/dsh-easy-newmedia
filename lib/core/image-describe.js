// L0 原图上下文描述：看图 + 看图在文档中的上下文字，生成一句「这张图是干嘛的」。
// 描述落 library.json 的 asset.description / asset.context_text，前端原图卡直接显示，不再摆 PDF 上下文原文。
import fs from 'node:fs/promises'
import path from 'node:path'
import { runAgentAnalysis, runPool } from './agent-loop.js'
import { readLibrary, writeLibrary, sha256File, readLayer, writeLayer } from './store.js'
import { cleanContextText, titleFromText, imageTitleFromText, isPlaceholderTitle } from './content-title.js'

export { cleanContextText }

// 官方附件准入：返回 { parts, errors }，失败原因必须透出，不能再静默吞成空数组。
export async function admitImagesDetailed(ctx, files) {
  let store
  try {
    store = ctx?.get ? ctx.get('attachments', false) : ctx?.attachments
  } catch (err) {
    return { parts: [], errors: [`附件服务不可用：${String(err?.message || err)}`] }
  }
  if (!store || typeof store.admitPromptContent !== 'function') {
    return { parts: [], errors: ['附件服务不可用：ctx.get("attachments", false) 未取到 admitPromptContent（检查包根 inject 是否声明 attachments）'] }
  }
  // 官方 @deepseek-ai/dsh-attachment 的 PromptContentPart 用 mediaType（不是 mimeType），
  // 且只接受 png/jpeg/webp/gif；写 mimeType 会被当作 undefined 直接报 UNSUPPORTED_IMAGE_TYPE。
  const mediaTypeOf = (f) => {
    const ext = path.extname(f).toLowerCase()
    if (ext === '.png') return 'image/png'
    if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg'
    if (ext === '.webp') return 'image/webp'
    if (ext === '.gif') return 'image/gif'
    throw new Error(`不支持的图片格式 ${ext || '（无扩展名）'}：官方附件仅接受 png/jpeg/webp/gif`)
  }
  const parts = []
  const errors = []
  await Promise.all(files.map(async (f) => {
    try {
      const buf = await fs.readFile(f)
      const part = await store.admitPromptContent([{
        type: 'image', mediaType: mediaTypeOf(f), data: buf.toString('base64'), name: path.basename(f),
      }])
      if (part) parts.push(...(Array.isArray(part) ? part : [part]))
      else errors.push(`${path.basename(f)}：附件准入无返回`)
    } catch (err) {
      errors.push(`${path.basename(f)}：${String(err?.message || err)}`)
    }
  }))
  return { parts, errors }
}

export function admitImages(ctx, files) {
  return admitImagesDetailed(ctx, files).then((r) => r.parts)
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
    title: imageTitleFromText(ctx, 0, 1, '材料原图'),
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
    let error = ''
    try {
      const admitted = await admitImagesDetailed(ctx, [t.path])
      const parts = admitted.parts
      if (!parts.length) error = `视觉附件准入失败（无法把图片交给模型）：${admitted.errors.join('；') || '无返回'}`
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
        } else error = String(agent?.error || '视觉模型未提交图注')
      }
    } catch (err) { error = String(err?.message || err || '视觉标注异常') }
    if (!ok || !String(value?.description || '').trim()) {
      value = { ...fallbackDescription(t), ...(value || {}) }
      ok = false
    }
    return { ...t, title: String(value.title || '').trim(), description: String(value.description || '').trim(), kind: String(value.kind || '').trim(), ok, error }
  }), 3)

  const byPath = new Map()
  for (const a of assets) {
    if (a.path) byPath.set(a.path, a)
    if (a.sha256 && !byPath.has(a.sha256)) byPath.set(a.sha256, a)
  }
  let described = 0
  let failed = 0
  let titleUpdated = 0
  const errors = []
  for (const r of results) {
    if (!r || !r.ok) {
      failed += 1
      if (r?.error) errors.push(`${path.basename(r.path || '?')}：${r.error}`)
      const target = byPath.get(r?.path)
      if (target && isPlaceholderTitle(target.title) && r?.title && !isPlaceholderTitle(r.title)) {
        target.title = r.title
        titleUpdated += 1
      }
      continue
    }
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
  if (described > 0 || titleUpdated > 0) {
    lib.assets = assets
    await writeLibrary(root, lib)
  }
  return { ok: failed === 0, described, failed, title_updated: titleUpdated, errors, results, library: lib }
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
  } catch (err) {
    const message = String(err?.message || err || '图描述异常')
    return { ok: false, skipped: false, described: 0, failed: targets.length, error: message, errors: [message] }
  }
}

// 旧项目补描述 / 界面手动重生成：从 units + library 重建目标并写回；默认只补缺，force 才全量重生成。
export async function describeProjectImages(ctx, root, opts = {}) {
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
  // 占位式 unit.title（「文件名 · 第N页」）按正文内容补名，人工改过的标题不覆盖。
  let unitTitlesUpdated = 0
  if (Array.isArray(units)) {
    for (const u of units) {
      if (!isPlaceholderTitle(u.title)) continue
      const next = titleFromText(u.text, u.title || '材料内容')
      if (next && next !== u.title) { u.title = next; unitTitlesUpdated += 1 }
    }
    if (unitTitlesUpdated > 0) await writeLayer(root, 'L0', units, { base: 'units.json', history: false })
  }
  const out = await describeImageAssets(ctx, root, targets, opts)
  return { ...out, unit_titles_updated: unitTitlesUpdated }
}
