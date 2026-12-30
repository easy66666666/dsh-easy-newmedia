import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { titleFromText, imageTitleFromText, isPlaceholderTitle } from '../lib/core/content-title.js'
import { describeProjectImages } from '../lib/core/image-describe.js'
import { registerAsset, readLibrary, writeLibrary, writeLayer, readLayer, ensureProject } from '../lib/core/store.js'

async function tmpRoot() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-title-'))
  await ensureProject(root, { title: '标题测试' })
  return root
}

const SAMPLES = [
  ['成人心外科五病区 请您扫描下方二维码观看视频 [[IMG:p001_i01]] 入院流程 如何快速办理入院 通知入院 患者您好，医生通知您明日入住', '入院流程'],
  ['（1）身份证、医保卡、银行卡、下载阜外医院掌上APP，填写就诊信息 [[IMG:p002_i01]] （2）在外院做过造影的病人携带造影光盘', '入院证件与登记材料'],
  ['（1）严禁携带利器：例如水果刀等 （2）严禁携带打火机、香烟等易燃易爆物品', '入院携带物品须知'],
  ['[[IMG:p007_i01]] 探视要求：为保证病区所有患者能有安全、安静的住院环境，请您遵守以下探视要求', '探视要求'],
]

test('按正文内容提取可读标题，识别占位标题', () => {
  for (const [text, expected] of SAMPLES) assert.equal(titleFromText(text), expected)
  assert.equal(titleFromText('', '整页图'), '整页图')
  assert.equal(imageTitleFromText(SAMPLES[0][0], 0, 2), '入院流程 · 图1')
  assert.equal(imageTitleFromText(SAMPLES[0][0], 1, 2), '入院流程 · 图2')
  assert.equal(isPlaceholderTitle('i000_____ 第1页'), true)
  assert.equal(isPlaceholderTitle('入院必看.pdf · 第1页'), true)
  assert.equal(isPlaceholderTitle('第2页 · 浮层原图'), true)
  assert.equal(isPlaceholderTitle('入院流程'), false)
})

test('视觉失败时仍按内容补名、回填占位 unit 标题，并暴露失败原因', async () => {
  const root = await tmpRoot()
  const img = path.join(root, 'library', 'original', 'p001.png')
  await fs.mkdir(path.dirname(img), { recursive: true })
  await fs.writeFile(img, 'fake-png')
  await registerAsset(root, { path: img, kind: 'original', usage: ['narrative'], title: 'i000_____ 第1页', caption: SAMPLES[0][0] })
  await writeLayer(root, 'L0', [{ unit_id: 'u0_p1', title: '入院必看.pdf · 第1页', text: SAMPLES[0][0], images: [] }], { base: 'units.json', history: false })
  const failCtx = { get: (n) => n === 'attachments' ? { admitPromptContent: async () => [] } : null }
  const out = await describeProjectImages(failCtx, root, { force: true })
  assert.equal(out.failed, 1)
  assert.equal(out.errors.length, 1)
  assert.match(out.errors[0], /视觉附件准入失败/)
  assert.equal(out.unit_titles_updated, 1)
  assert.equal((await readLibrary(root)).assets[0].title, '入院流程')
  assert.equal((await readLayer(root, 'L0', '', 'units.json'))[0].title, '入院流程')

  // 人工改过的标题不被覆盖
  const lib = await readLibrary(root)
  lib.assets[0].title = '人工命名的标题'
  await writeLibrary(root, lib)
  await describeProjectImages(failCtx, root, { force: true })
  assert.equal((await readLibrary(root)).assets[0].title, '人工命名的标题')
})

test('重生成按钮有忙碌态和明确结果反馈', async () => {
  const src = await fs.readFile(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'lib', 'client-src', '04b-describe.js'), 'utf8')
  assert.match(src, /setDescribeBusy\(true\)/)
  assert.match(src, /setDescribeBusy\(false\)/)
  assert.match(src, /更新 ' \+ d/)
  assert.match(src, /失败 ' \+ f/)
  assert.match(src, /res\.errors\.slice/)
  const block = await fs.readFile(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'lib', 'client-src', '10-block-source.js'), 'utf8')
  assert.match(block, /props\.describeBusy \? '生成中…'/)
})
