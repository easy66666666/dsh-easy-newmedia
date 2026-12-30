import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { backfillSettingShots, normalizeEntities } from '../lib/core/assets.js'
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
  assert.deepEqual(entities[0].setting_shots, ['身份设定图', '病号服 穿好整套多角度 turnaround'])
  assert.deepEqual(entities[1].setting_shots, ['场景主视角'])
  assert.deepEqual(entities[2].setting_shots, ['原始嵌入图'])
  assert.deepEqual(entities[3].setting_shots, ['身份设定图'])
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
  assert.match(block, /关联浮层原图（原始图，不生设定图）/)
  assert.match(block, /forms\.editOverlayRefs\(e\)/)
})

test('道具身份图提示词有专用约束，缺 facts 时不臆造无关物品', async () => {
  const src = await fs.readFile(path.join(rootDir, 'lib/core/assets.js'), 'utf8')
  assert.match(src, /Isolated prop reference sheet/)
  assert.match(src, /no unrelated objects/)
  assert.match(src, /No detailed appearance facts provided; follow the entity name literally/)
})

test('整页原图描述取正文摘要，嵌入图有用途标签', async () => {
  const src = await fs.readFile(path.join(rootDir, 'lib/core/source.js'), 'utf8')
  assert.match(src, /caption: cleanContextText\(text, 160\)/)
  assert.doesNotMatch(src, /caption: `页面参考图 \$\{pno\}`/)
  assert.doesNotMatch(src, /kind: 'original', usage: \[\], title: `第\$\{pno\}页 · 嵌入图/)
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
