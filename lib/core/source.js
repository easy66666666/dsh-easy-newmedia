// dsh-easy-newmedia — L0 原始材料层（项目级，一次入库即固定，跨 run 复用）。
// 输入：文件绝对路径数组；输出：units[] + 原图 + 正文 + 浮层原图，全落 library/，sha256 去重。
import fs from 'node:fs/promises'
import path from 'node:path'
import { runAgentAnalysis, parseJsonLoose, runPool } from './agent-loop.js'
import { admitImages, describeProjectImages, cleanContextText } from './image-describe.js'
import { titleFromText, imageTitleFromText, isPlaceholderTitle } from './content-title.js'
import { pickString } from './selfcheck.js'
import { extractPdf } from './pdf.js'
import { buildReuseIndex, classifyIncomingItems } from './source-reuse.js'
import {
  ensureProject, libSubDir, registerAsset, writeLayer, readLayer, readLibrary, makeId, sha256File,
} from './store.js'

const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.heic'])
const TEXT_EXT = new Set(['.txt', '.md', '.markdown', '.json'])

// 只读附件（相册/系统保护目录）直接 copyFile 会报生硬的 EACCES，给出可操作提示。
async function copyMaterial(src, dest) {
  try {
    await fs.copyFile(src, dest)
    return dest
  } catch (err) {
    if (err?.code === 'EACCES' || err?.code === 'EPERM' || err?.code === 'EROFS') {
      throw new Error(`源文件只读或无权读取（${err.code}）：${src}；请先把文件复制到可写工作区再导入`)
    }
    throw err
  }
}

export function normalizeIncomingItems(raw) {
  let list = raw
  if (typeof list === 'string') { try { list = parseJsonLoose(list) } catch { list = [list] } }
  if (!Array.isArray(list)) return []
  return list.map((it, i) => {
    if (typeof it === 'string') return { index: i, file: it.trim() }
    if (it && typeof it === 'object') {
      const file = String(it.file || it.path || '').trim()
      if (file) return { index: Number.isFinite(Number(it.index)) ? Number(it.index) : i, file, title: String(it.title || '') }
    }
    return null
  }).filter(Boolean)
}

function submitUnitTool() {
  return {
    name: 'nm_unit_submit',
    description: '提交这张图的图文解析结果。',
    parameters: {
      title: { type: 'string', description: '短标题' },
      text: { type: 'string', description: '画面上全部可读文字与内容描述（逐字保留二维码/单据/界面文字）' },
      is_exact_visual: { type: 'boolean', description: '是否为需要逐字照抄/可扫码的界面/单据/二维码' },
      tags: { type: 'array', items: { type: 'string' } },
    },
    execute: () => ({ ok: true }),
  }
}

async function parseOneImage(ctx, file, index, cwd) {
  const parts = await admitImages(ctx, [file])
  if (!parts.length) {
    return { unit_id: `u${index}_p1`, title: path.basename(file), text: '', images: [file], image_ref: file, degraded: true }
  }
  const agent = await runAgentAnalysis(ctx, {
    purpose: 'nm-source-image', sessionIdPrefix: 'nm-source-image', cwd: cwd || undefined,
    instruction: '你是素材解析节点。仔细描述这张图：先逐字抄录画面中所有可读文字（二维码/单据/APP界面必须精确），再描述画面内容、主体、构图。必须调用 nm_unit_submit 提交，不要在正文输出 JSON。',
    tools: [submitUnitTool()], images: parts, timeoutMs: 120000, logger: ctx.logger,
  })
  const v = agent.ok ? (agent.result?.value || {}) : {}
  return {
    unit_id: `u${index}_p1`, title: String(v.title || path.basename(file)),
    text: String(v.text || ''), images: [file], image_ref: file,
    is_exact_visual: Boolean(v.is_exact_visual),
    tags: Array.isArray(v.tags) ? v.tags : [], degraded: !agent.ok,
  }
}

// 去掉页眉页脚后既无正文也无嵌入图的 PDF 页视为空白页，不进 units。
export function isBlankPdfPage(pageMeta = {}) {
  const text = String(pageMeta?.text || '').trim()
  const images = Array.isArray(pageMeta?.images) ? pageMeta.images : []
  return !text && images.length === 0
}

async function parsePdfItem(ctx, root, item, cwd) {
  const src = path.resolve(item.file)
  const prefix = `i${String(item.index).padStart(3, '0')}_${path.basename(src, path.extname(src)).replace(/[^a-zA-Z0-9_-]/g, '_')}`
  const rawDir = path.join(libSubDir(root, 'original'), prefix)
  const materialsDir = libSubDir(root, 'materials')
  await fs.mkdir(materialsDir, { recursive: true })
  const copyPath = path.join(materialsDir, `${prefix}${path.extname(src).toLowerCase()}`)
  await copyMaterial(src, copyPath)
  const extracted = await extractPdf(src, rawDir)
  if (extracted.error) return { index: item.index, file: src, ok: false, error: extracted.error, units: [] }
  const units = []
  const originalAssets = []
  const skippedBlankPages = []
  for (let p = 0; p < extracted.pages.length; p++) {
    const pageImage = extracted.pages[p]
    const pno = p + 1
    const pageMeta = extracted.pageText[p] || {}
    const text = String(pageMeta.text || '').trim()
    const pageImages = Array.isArray(pageMeta.images) ? pageMeta.images : []
    // 空白尾页（去掉页眉页脚后既无正文也无嵌入图）不进 units，也不登记页面原图；
    // 否则图注器会给空白页臆造标题，故事层还被迫为它编一拍。
    if (isBlankPdfPage({ text, images: pageImages })) { skippedBlankPages.push(pno); continue }
    const pageTitle = titleFromText(text, '整页图')
    const pageReg = await registerAsset(root, {
      path: pageImage, kind: 'original', usage: ['narrative'],
      title: pageTitle,
      caption: cleanContextText(text, 160) || `第 ${pno} 页整页图（无正文）`,
      tags: ['page', `p${pno}`],
    })
    originalAssets.push(pageReg)
    const textPath = path.join(libSubDir(root, 'text'), `${prefix}_p${String(pno).padStart(3, '0')}.txt`)
    await fs.mkdir(path.dirname(textPath), { recursive: true })
    await fs.writeFile(textPath, text, 'utf8')
    const images = []
    for (const img of pageImages) {
      const abs = path.isAbsolute(img.path) ? img.path : path.join(rawDir, img.path)
      const imgContext = cleanContextText(img.caption, 240) || text
      const imgTitle = imageTitleFromText(imgContext, images.length, pageImages.length, pageTitle)
      const reg = await registerAsset(root, {
        path: abs, kind: 'original', usage: ['original'], title: imgTitle,
        caption: cleanContextText(img.caption, 240), tags: ['embedded', `p${pno}`],
      })
      originalAssets.push(reg)
      // ref 必须沿用抽取阶段真实文件名对应的标记（跨页去重时可能指向前一页文件，禁止按当前页重编）
      const ref = pickString(img.ref) || `[[IMG:p${String(pno).padStart(3, '0')}_i${String(images.length + 1).padStart(2, '0')}]]`
      const refBase = path.basename(abs, path.extname(abs))
      images.push({
        path: abs, ref,
        caption: String(img.caption || ''), title: imgTitle, asset_id: reg.asset_id,
        overlay_path: path.join(libSubDir(root, 'overlay'), `${prefix}_${refBase}${path.extname(abs) || '.png'}`),
      })
    }
    // 需要逐字照抄/可扫码的图同时登记为 overlay 浮层原图（不复制，路径引用到 library/overlay 时按需复制一份保真）。
    for (const im of images) {
      await fs.mkdir(path.dirname(im.overlay_path), { recursive: true })
      try { await fs.copyFile(im.path, im.overlay_path) } catch { im.overlay_path = im.path }
      await registerAsset(root, { path: im.overlay_path, kind: 'original', usage: ['overlay'], title: im.title || pageTitle, caption: cleanContextText(im.caption, 240) })
    }
    units.push({
      unit_id: `u${item.index}_p${pno}`, title: pageTitle,
      text, text_ref: textPath, image_ref: pageImage, page_no: pno,
      images: images.map((im) => ({ path: im.path, ref: im.ref, caption: im.caption, asset_id: im.asset_id })),
      overlay: images.length ? { path: images[0].overlay_path, ref: images[0].ref, caption: images[0].caption } : null,
      word_count: text.length,
    })
  }
  return {
    index: item.index, file: src, sha256: item.sha256 || '', material_copy: copyPath,
    ok: true, units, assets: originalAssets, skipped_blank_pages: skippedBlankPages,
  }
}

async function parseImageItem(ctx, root, item, cwd) {
  const src = path.resolve(item.file)
  const prefix = `i${String(item.index).padStart(3, '0')}_${path.basename(src, path.extname(src)).replace(/[^a-zA-Z0-9_-]/g, '_')}`
  const origDir = libSubDir(root, 'original')
  const materialsDir = libSubDir(root, 'materials')
  await fs.mkdir(origDir, { recursive: true })
  await fs.mkdir(materialsDir, { recursive: true })
  const copyPath = path.join(materialsDir, `${prefix}${path.extname(src).toLowerCase()}`)
  await copyMaterial(src, copyPath)
  const dest = path.join(origDir, `${prefix}${path.extname(src).toLowerCase()}`)
  const sha = await sha256File(src)
  let imagePath = dest
  try {
    if (sha) {
      const lib = await readLibrary(root)
      const dup = (lib.assets || []).find((a) => a.sha256 === sha && a.path !== src)
      if (dup) imagePath = dup.path
      else await copyMaterial(src, dest)
    } else await copyMaterial(src, dest)
  } catch { await copyMaterial(src, dest) }
  const unit = await parseOneImage(ctx, imagePath, item.index, cwd)
  const title = item.title || (isPlaceholderTitle(unit.title) ? path.basename(src, path.extname(src)) : unit.title)
  const reg = await registerAsset(root, { path: imagePath, sha256: sha, kind: 'original', usage: [], title })
  const textPath = path.join(libSubDir(root, 'text'), `${prefix}.txt`)
  await fs.mkdir(path.dirname(textPath), { recursive: true })
  await fs.writeFile(textPath, unit.text, 'utf8')
  unit.text_ref = textPath
  unit.title = title
  unit.images = [{ path: imagePath, ref: `[[IMG:i${String(item.index).padStart(3, '0')}_i01]]`, asset_id: reg.asset_id }]
  if (unit.is_exact_visual) {
    const overlayPath = path.join(libSubDir(root, 'overlay'), `${prefix}${path.extname(src).toLowerCase()}`)
    await fs.mkdir(path.dirname(overlayPath), { recursive: true })
    await fs.copyFile(imagePath, overlayPath)
    await registerAsset(root, { path: overlayPath, kind: 'original', usage: ['overlay'], title: unit.title })
    unit.overlay = { path: overlayPath, ref: unit.images[0].ref, caption: unit.text.slice(0, 80) }
  }
  return { index: item.index, file: src, sha256: item.sha256 || '', material_copy: copyPath, ok: true, units: [unit] }
}

async function parseTextItem(root, item) {
  const src = path.resolve(item.file)
  const prefix = `i${String(item.index).padStart(3, '0')}_${path.basename(src, path.extname(src)).replace(/[^a-zA-Z0-9_-]/g, '_')}`
  const text = await fs.readFile(src, 'utf8')
  const dest = path.join(libSubDir(root, 'text'), `${prefix}.txt`)
  await fs.mkdir(path.dirname(dest), { recursive: true })
  await fs.writeFile(dest, text, 'utf8')
  const reg = await registerAsset(root, { path: dest, kind: 'text', usage: ['narrative'], title: item.title || path.basename(src) })
  const units = []
  const chunks = text.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean)
  for (let i = 0; i < chunks.length; i++) {
    units.push({ unit_id: `u${item.index}_p${i + 1}`, title: titleFromText(chunks[i], path.basename(src)), text: chunks[i], text_ref: dest, images: [], word_count: chunks[i].length, asset_id: reg.asset_id })
  }
  return { index: item.index, file: src, sha256: item.sha256 || '', ok: true, units }
}

export async function parseSource(ctx, root, rawItems, opts = {}, exec) {
  const items = normalizeIncomingItems(rawItems)
  if (!items.length) throw new Error('缺少 items：请传 [{"index":0,"file":"绝对路径"}]')
  await ensureProject(root, { cwd: opts.cwd })
  // 补充素材必须增量合并，不能整表覆盖 units.json / parse_job.json。
  // 新批次 index 从现有最大 u{index}_ 之后顺延，避免 unit_id、文件名与既有单元撞车。
  const existingUnits = (await readLayer(root, 'L0', '', 'units.json')) || []
  const existingJob = (await readLayer(root, 'L0', '', 'parse_job.json')) || {}
  const lib = await readLibrary(root)
  const reuse = buildReuseIndex(existingJob, lib)
  const maxIndex = existingUnits.reduce((m, u) => {
    const hit = String(u?.unit_id || '').match(/^u(\d+)_/)
    return hit ? Math.max(m, Number(hit[1])) : m
  }, -1)
  const offset = maxIndex + 1
  const numbered = items.map((item) => ({ ...item, file: path.resolve(item.file), index: Number(item.index || 0) + offset }))
  // 按绝对路径 + 文件 sha256 判重：命中则复用旧 units（含 unit_id），末尾仍会跑图描述补缺。
  const { reused, pending } = await classifyIncomingItems(numbered, reuse)
  const parsed = await runPool(pending.map((item) => async () => {
    const ext = path.extname(item.file).toLowerCase()
    try {
      if (ext === '.pdf') return await parsePdfItem(ctx, root, item, opts.cwd)
      if (IMAGE_EXT.has(ext)) return await parseImageItem(ctx, root, item, opts.cwd)
      if (TEXT_EXT.has(ext) || !ext) return await parseTextItem(root, item)
      return { index: item.index, file: item.file, sha256: item.sha256, ok: false, error: `不支持的文件类型：${ext}`, units: [] }
    } catch (err) {
      // 保留堆栈：代码 bug（如返回值形状写错）不能被吞成一句「文件有问题」，否则无法定位行号。
      return { index: item.index, file: item.file, sha256: item.sha256, ok: false, error: String(err?.message || err), stack: String(err?.stack || ''), units: [] }
    }
  }), 3)
  const results = [...reused, ...parsed].sort((a, b) => a.index - b.index)
  const reusedCount = reused.filter((r) => r.reused).length
  const newUnits = parsed.flatMap((r) => r.units || [])
  const byId = new Map(existingUnits.filter((u) => u && u.unit_id).map((u) => [u.unit_id, u]))
  for (const u of newUnits) if (u && u.unit_id) byId.set(u.unit_id, u)
  const units = [...byId.values()]
  const ok = results.every((r) => r.ok)
  // job.items 按 (绝对路径, sha256) 去重，避免重跑同一材料时日志无限膨胀。
  const freshKeys = new Set(results.filter((r) => r.ok && r.sha256).map((r) => `${path.resolve(r.file)}|${r.sha256}`))
  const prevItems = (Array.isArray(existingJob.items) ? existingJob.items : []).filter((it) => {
    if (!it || it.ok !== true || !it.sha256 || !it.file) return true
    return !freshKeys.has(`${path.resolve(it.file)}|${it.sha256}`)
  })
  const job = {
    id: existingJob.id || makeId('l0'), layer: 'L0', ok, degraded: !ok,
    items: [...prevItems, ...results],
    last_batch: { items: results, unit_count: newUnits.length, reused_count: reusedCount, ok, at: Date.now() },
    units, unit_count: units.length,
    createdAt: existingJob.createdAt || Date.now(), updatedAt: Date.now(),
  }
  const jobPath = await writeLayer(root, 'L0', job, { base: 'parse_job.json', history: false })
  await writeLayer(root, 'L0', units, { base: 'units.json', history: false })
  // 看图 + 看上下文补图注：失败不阻塞 units 入库，但结果/原因必须回传给模型，不能静默。
  let imageDescriptions = null
  try {
    imageDescriptions = await describeProjectImages(ctx, root, { cwd: opts.cwd })
  } catch (err) {
    const message = String(err?.message || err || '图描述异常')
    imageDescriptions = { ok: false, described: 0, failed: 0, error: message, errors: [message] }
  }
  const libAfter = await readLibrary(root)
  return {
    ok, degraded: !ok, dir: root, root, job_id: job.id, path: jobPath,
    items: results, unit_count: units.length, reused_count: reusedCount, units, library: libAfter,
    image_descriptions: {
      described: imageDescriptions.described || 0,
      failed: imageDescriptions.failed || 0,
      skipped: Boolean(imageDescriptions.skipped),
      cooldown: Boolean(imageDescriptions.cooldown),
      ...(imageDescriptions.error ? { error: imageDescriptions.error } : {}),
      ...(Array.isArray(imageDescriptions.errors) && imageDescriptions.errors.length
        ? { errors: imageDescriptions.errors } : {}),
    },
    ...(ok ? {} : { error: results.filter((r) => !r.ok).map((r) => `${path.basename(r.file)}: ${r.error}${r.stack ? '\n' + r.stack.split('\n').slice(0, 4).join('\n') : ''}`).join('；') }),
  }
}
