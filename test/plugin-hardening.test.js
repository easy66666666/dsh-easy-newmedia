import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { backfillSettingShots, normalizeEntities, normalizeOutfit, fillImages } from '../lib/core/assets.js'
import { ensureProject, writeLayer, writeLibrary, libSubDir } from '../lib/core/store.js'
import { availableVoices, pickSafeVoice, voiceOptionsOf, voiceLabel } from '../lib/core/tts-voices.js'
import { assignVoices } from '../lib/core/voice.js'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function ttsCtx(voices = ['auto', 'zf_xiaobei', 'zf_xiaoni', 'zf_xiaoxiao', 'zf_xiaoyi', 'zm_yunjian', 'zm_yunxi', 'zm_yunxia', 'zm_yunyang']) {
  return {
    get(name) {
      if (name !== 'textToSpeech') return null
      return { snapshot: () => ({ selected: 'local-kokoro-zh', providers: [{ id: 'local-kokoro-zh', name: '本地 Kokoro 中文语音', voices }] }) }
    },
  }
}

test('设定图清单与 fillImages 实际生成路径一一对应，不再承诺实现不了的图', async () => {
  const entities = [
    { entity_id: 'e1', type: 'role', canonical_name: '患者', setting_shots: [], outfits: [{ label: '病号服' }] },
    { entity_id: 'e2', type: 'scene', canonical_name: '病房', setting_shots: [] },
    { entity_id: 'e3', type: 'ui', canonical_name: '二维码', setting_shots: [] },
    { entity_id: 'e4', type: 'creature', canonical_name: '导盲犬', setting_shots: [] },
    { entity_id: 'e5', type: 'vfx', canonical_name: '光效', setting_shots: [] },
  ]
  backfillSettingShots(entities)
  assert.deepEqual(entities[0].setting_shots, ['身份主图', '病号服 正/侧/背三视图'])
  assert.deepEqual(entities[1].setting_shots, ['场景主视角', '场景反打视角', '场景俯视视角'])
  assert.deepEqual(backfillSettingShots([{ entity_id: 'e6', type: 'prop', canonical_name: '清洁油', setting_shots: [] }])[0].setting_shots,
    ['道具主图', '道具背面图'])
  assert.deepEqual(entities[2].setting_shots, ['原始嵌入图'])
  assert.deepEqual(entities[3].setting_shots, ['身份主图'])
  assert.deepEqual(entities[4].setting_shots, ['特效参考图'])
  const src = await fs.readFile(path.join(rootDir, 'lib/core/assets.js'), 'utf8')
  assert.doesNotMatch(src, /'主视角', '时段变体'/)
  assert.doesNotMatch(src, /'面部近景', '正侧背三视图'/)
})

test('界面实体用 overlay_refs 连接浮层原图，前端可勾选展示', async () => {
  const overlay = '/lib/overlay/第1页 · 浮层原图.png'
  const entities = normalizeEntities([{
    entity_id: 'u1', type: 'ui', canonical_name: '视频二维码', overlay_refs: [overlay, '/不存在.png'],
  }], [{ path: overlay, usage: ['overlay'] }])
  assert.deepEqual(entities[0].overlay_refs, [overlay])
  const forms = await fs.readFile(path.join(rootDir, 'lib/client-src/29-asset-forms.js'), 'utf8')
  const block = await fs.readFile(path.join(rootDir, 'lib/client-src/30-block-assets.js'), 'utf8')
  assert.match(forms, /function editOverlayRefs/)
  assert.match(forms, /optionsFrom: function \(o\) \{ return o\.overlayImages \}/)
  assert.match(block, /关联浮层原图（原始图，不生设定图；缩略图见上方主体图）/)
  assert.match(block, /forms\.editOverlayRefs\(e\)/)
})

test('道具板提示词有专用约束，facts 空锚点由补图门禁硬拒而非盲画', async () => {
  const src = await fs.readFile(path.join(rootDir, 'lib/core/assets.js'), 'utf8')
  const prompts = await fs.readFile(path.join(rootDir, 'lib/core/assets-prompts.js'), 'utf8')
  assert.match(prompts, /Single hero prop reference/)
  assert.match(prompts, /NOT a 2x2 four-view sheet/)
  assert.match(prompts, /no unrelated objects/)
  assert.match(src, /visualAnchorsRequired\(facts\)/)
  const anchors = await fs.readFile(path.join(rootDir, 'lib/core/visual-anchors.js'), 'utf8')
  assert.match(anchors, /export function visualAnchorsRequired/)
  assert.match(anchors, /export function validateObservableFacts/)
})

test('PDF 页面渲染图不登记为原始图，嵌入图一图一 asset 并兼作浮层原图', async () => {
  const src = await fs.readFile(path.join(rootDir, 'lib/core/source.js'), 'utf8')
  assert.match(src, /不登记为原始图 asset、不生成图注/)
  assert.match(src, /usage: \['original', 'overlay'\]/)
  assert.doesNotMatch(src, /kind: 'original', usage: \['narrative'\]/)
  assert.doesNotMatch(src, /caption: `页面参考图 \$\{pno\}`/)
})

test('音色从宿主 textToSpeech 快照动态获取，非法旧绑定自动回退', async () => {
  const ctx = ttsCtx()
  const info = availableVoices(ctx)
  assert.equal(info.provider, 'local-kokoro-zh')
  assert.equal(info.live, true)
  assert.equal(info.voices.length, 9)
  const opts = voiceOptionsOf(ctx)
  assert.equal(opts.length, 9)
  assert.match(voiceLabel('zm_yunjian'), /云健/)
  const safe = pickSafeVoice('zf_xiaoxuan', ctx)
  assert.equal(safe.voice, 'auto')
  assert.equal(safe.fallback, true)
  assert.match(safe.warning, /zf_xiaoxuan/)
  const ok = pickSafeVoice('zf_xiaoxiao', ctx)
  assert.equal(ok.voice, 'zf_xiaoxiao')
  assert.equal(ok.fallback, false)
})

test('assignVoices 对已存在的非法 voice_binding 自愈，并回传可用音色清单', async () => {
  const tmp = path.join(rootDir, 'test', '.tmp-voice-hardening')
  const root = path.join(tmp, 'proj')
  await fs.mkdir(path.join(root, 'library'), { recursive: true })
  await fs.writeFile(path.join(root, 'project.json'), JSON.stringify({ name: 'test' }), 'utf8')
  await fs.writeFile(path.join(root, 'library', 'entities.json'), JSON.stringify({
    layer: 'L2', entities: [{ entity_id: 'role_nurse', type: 'role', canonical_name: '护士', voice_binding: 'zf_xiaoxuan', setting_image_paths: [] }],
  }), 'utf8')
  const ctx = ttsCtx()
  const adapter = {
    synthesizeItems: async (items) => ({
      items: items.map((it) => ({ index: it.index, path: `/tmp/${it.voice}.wav`, duration_sec: 1 })),
    }),
  }
  try {
    const out = await assignVoices(ctx, root, adapter, {}, null)
    assert.equal(out.bindings[0].voice, 'auto')
    assert.equal(out.warnings.length, 1)
    assert.match(out.warnings[0].warning, /zf_xiaoxuan/)
    assert.equal(out.available_voices.length, 9)
    assert.equal(out.provider, 'local-kokoro-zh')
    const data = JSON.parse(await fs.readFile(path.join(root, 'library', 'entities.json'), 'utf8'))
    assert.equal(data.entities[0].voice_binding, 'auto')
  } finally {
    await fs.rm(tmp, { recursive: true, force: true })
  }
})

test('normalizeOutfit / normalizeEntities 丢弃字段不再静默，逐条回传 warnings', () => {
  const warnings = []
  const outfits = normalizeEntities([{
    entity_id: 'e1', type: 'role', canonical_name: '护士',
    bogus_entity_field: '不要静默丢',
    outfits: [{
      label: '病号服', makeup: '淡妆', hair: '短发', color_hex: '#fff',
      anchors: ['1', '2', '3', '4', '5', '6'], views: ['正面', '俯视'],
      setting_image_path: '/not/registered.png',
    }],
  }], [], warnings)
  const o = outfits[0].outfits[0]
  assert.equal(o.anchors.length, 5)
  assert.deepEqual(o.views, ['正面', '侧面', '背面'])
  assert.equal(o.setting_image_path, '')
  assert.equal(o.color_hex, undefined)
  assert.equal(o.makeup, undefined)
  const fields = warnings.map((w) => `${w.field}:${(w.fields || []).join(',')}`)
  assert.ok(fields.includes('legacy_fields:makeup,hair'))
  assert.ok(fields.includes('unknown_fields:color_hex'))
  assert.ok(fields.includes('unknown_fields:bogus_entity_field'))
  assert.ok(warnings.some((w) => w.field === 'anchors' && /超过 5 条/.test(w.warning)))
  assert.ok(warnings.some((w) => w.field === 'views' && /非法角度/.test(w.warning)))
  assert.ok(warnings.some((w) => w.field === 'setting_image_path' && /已置空/.test(w.warning)))
  for (const w of warnings) assert.equal(typeof w.warning, 'string')
  const warn2 = []
  normalizeEntities([{ canonical_name: '光效', type: 'light' }], [], warn2)
  assert.ok(warn2.some((w) => w.field === 'type' && /回退为 prop/.test(w.warning)))
})

test('fillImages 返回逐张看图验收清单与字段告警，不只看 filled 数量', async () => {
  const tmp = path.join(rootDir, 'test', '.tmp-review-hardening')
  const root = path.join(tmp, 'proj')
  await ensureProject(root)
  const settingDir = libSubDir(root, 'setting')
  await fs.mkdir(settingDir, { recursive: true })
  await writeLibrary(root, { assets: [] })
  await writeLayer(root, 'L2', {
    entities: [{
      entity_id: 'e1', type: 'role', canonical_name: '护士',
      appearance_text: { facts: '短发，白色护士服', proposals: '' },
      setting_shots: ['身份主图', '病号服 正/侧/背三视图'],
      setting_image_paths: [],
      outfits: [{ outfit_id: 'o1', label: '病号服', anchors: ['浅蓝上衣', '白鞋'], color_hex: '#fff' }],
    }],
  }, { base: 'entities.json', history: false })
  let n = 0
  const adapter = {
    generateImage: async ({ output_dir }) => {
      const p = path.join(output_dir, `gen_${++n}.png`)
      await fs.writeFile(p, 'png')
      return { path: p }
    },
  }
  try {
    const res = await fillImages({}, root, adapter, {}, null)
    assert.equal(res.filled, 2)
    assert.equal(res.review_required, true)
    assert.equal(res.review_checklist.length, 2)
    assert.match(res.review_hint, /逐张打开 review_checklist\[\]\.path 看图验收/)
    assert.deepEqual(res.review_checklist.map((r) => r.kind), ['identity', 'turnaround'])
    for (const item of res.review_checklist) {
      assert.ok(item.path && item.path.endsWith('.png'))
      assert.ok(item.checks.length >= 2)
      assert.ok(item.label.includes('护士'))
    }
    assert.match(res.review_checklist[1].checks.join('；'), /anchors/)
    assert.ok(res.warnings.some((w) => w.field === 'unknown_fields' && w.fields.includes('color_hex')))
    const idx = await fs.readFile(path.join(rootDir, 'lib/index.js'), 'utf8')
    assert.match(idx, /renderFillImages/)
    assert.match(idx, /逐张验收清单：/)
    const skill = await fs.readFile(path.join(rootDir, 'SKILL.md'), 'utf8')
    for (const kw of ['entities.json', 'library.json', 'available_voices', 'review_checklist', 'anchors', '身份主图', 'easy_assets_review', 'setting_review']) {
      assert.ok(skill.includes(kw), `SKILL.md 缺少硬约束关键词 ${kw}`)
    }
  } finally {
    await fs.rm(tmp, { recursive: true, force: true })
  }
})
