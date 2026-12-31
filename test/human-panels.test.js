import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ensureProject, writeLayer, writeLibrary, readProject, libSubDir } from '../lib/core/store.js'
import { ENTITY_TYPES, normalizeEntities, normalizeOutfit, backfillSettingShots, turnaroundPrompt, OUTFIT_VIEWS } from '../lib/core/assets.js'
import { buildSoundscape, readAudioRef, writeAudioRef, toEnglishSound } from '../lib/core/audio-ref.js'
import { compileOfficialPrompt } from '../lib/core/h3-official.js'
import { buildOptions, assetBucket, projectStatus } from '../lib/core/status.js'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

async function tmpRoot() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'nm-human-'))
  const root = path.join(dir, 'workspace', 'dsh-easy-newmedia')
  await ensureProject(root)
  return root
}

test('服装按业界改为独立正/侧/背三视图板 + 3–5 锚点，兼容旧六字段只读展示', () => {
  const entities = normalizeEntities({
    entities: [{
      entity_id: 'e1', type: 'role', canonical_name: '护士',
      outfits: [
        { label: '病号服', anchors: ['浅蓝短袖上衣', '同色宽松长裤', '白色软底鞋'] },
        { label: '旧版白大褂', makeup: '淡妆', hair: '短发', top: '浅色衬衫', main: '白大褂', shoes: '白鞋', accessories: '听诊器' },
      ],
    }],
  }, [])
  const [o1, o2] = entities[0].outfits
  for (const o of [o1, o2]) {
    assert.deepEqual(o.views, [...OUTFIT_VIEWS])
    for (const dead of ['makeup', 'hair', 'top', 'main', 'shoes', 'accessories', 'delta']) {
      assert.equal(o[dead], undefined, `服装不应再拆 ${dead}`)
    }
  }
  assert.deepEqual(o1.anchors, ['浅蓝短袖上衣', '同色宽松长裤', '白色软底鞋'])
  assert.equal(o2.anchors.length, 5, '旧六字段合并为不超过 5 条锚点')
  assert.match(o2.anchors.join(' '), /白大褂/)
  const prompt = turnaroundPrompt(entities[0], o1)
  assert.match(prompt, /Views: 正面 \/ 侧面 \/ 背面 \(front, side, back only\)/)
  assert.match(prompt, /neutral grey seamless studio background/)
  assert.match(prompt, /no text, no labels, no watermarks/)
  const legacy = normalizeOutfit({ label: '旧装' }, '护士', 0)
  assert.equal(Array.isArray(legacy.anchors), true)
  backfillSettingShots(entities)
  assert.ok(entities[0].setting_shots.includes('身份主图'))
  assert.ok(entities[0].setting_shots.some((s) => /正\/侧\/背三视图/.test(s)))
})

test('实体层与素材层分开：原始图/衍生图按来源分桶，status.options 提供全部中文可选值', async () => {
  const root = await tmpRoot()
  const orig = path.join(libSubDir(root, 'original'), 'p001.png')
  const derived = path.join(libSubDir(root, 'setting'), 'nurse_turnaround.png')
  await fs.writeFile(orig, 'png')
  await fs.writeFile(derived, 'png')
  await writeLibrary(root, {
    assets: [
      { asset_id: 'a1', path: orig, kind: 'original', usage: ['overlay'], title: '住院登记小程序首页', description: '扫码办理入院' },
      { asset_id: 'a2', path: derived, kind: 'generated', usage: ['setting'], setting_group: 'role_护士', title: '护士病号服 turnaround' },
    ],
  })
  await writeLayer(root, 'L2', {
    entities: [{ entity_id: 'e1', type: 'role', canonical_name: '护士', outfits: [{ outfit_id: 'o1', label: '病号服', anchors: ['蓝上衣'] }] }],
  }, { base: 'entities.json', history: false })
  await writeLayer(root, 'L0', [{ unit_id: 'u1', title: '办理入院' }], { base: 'units.json', history: false })
  await writeLayer(root, 'L1', { story_script: { beats: [{ beat_id: 'B1', title: '办理入院' }] } }, { base: 'story_script.json', history: false })
  await writeLayer(root, 'L4', { shots: [{ shot_no: 1, visual_action: '护士讲解' }] }, { history: false })

  const st = await projectStatus(root, { owner: 'default' })
  assert.equal(st.library.original_count, 1)
  assert.equal(st.library.derived_count, 1)
  assert.equal(assetBucket({ kind: 'original', path: orig, usage: ['overlay'] }), 'original')
  assert.equal(assetBucket({ kind: 'generated', path: derived, usage: ['setting'] }), 'derived')
  assert.equal(st.options.entities[0].label, '护士（人物）')
  assert.equal(st.options.entities[0].outfits[0].label, '护士 · 病号服（整套 turnaround）')
  assert.equal(st.options.originalImages.length, 1)
  assert.equal(st.options.settingImages.length, 1)
  assert.equal(st.options.units[0].label, '办理入院')
  assert.equal(st.options.beats[0].label, '办理入院（B1）')
  assert.match(st.options.shots[0].label, /第 1 镜 · 护士讲解/)
  assert.ok(st.options.voiceOptions.some((v) => v.label.includes('晓晓')))
  assert.ok(st.options.entityTypes.some((t) => t.value === 'scene' && t.label === '场景'))
})

test('背景音效参考优先，没给按分镜描述编译环境音与配乐', async () => {
  const root = await tmpRoot()
  assert.equal((await readAudioRef(root)).source, 'auto')
  const shot = { shot_no: 1, visual_action: '患者走医院走廊', sfx: '走廊安静底噪与远处推车声' }
  const auto = buildSoundscape(shot, await readAudioRef(root))
  assert.match(auto.soundscape, /quiet indoor room tone/)
  assert.match(auto.music, /voiceover clear/)
  assert.equal(auto.source, 'auto')
  const autoPrompt = compileOfficialPrompt(shot, { audio_ref: await readAudioRef(root) })
  assert.match(autoPrompt.prompt, /overall_soundscape:.*quiet indoor room tone/)
  assert.doesNotMatch(autoPrompt.prompt, /non_diegetic_music: N\/A/)

  await writeAudioRef(root, { description: '雨点敲窗与远处闷雷', bgm: '低音量大提琴铺底', source: 'provided' })
  const ref = await readAudioRef(root)
  assert.equal(ref.source, 'provided')
  const provided = buildSoundscape(shot, ref)
  assert.match(provided.soundscape, /heavy rain patter/)
  assert.match(provided.music, /cello/)
  const providedPrompt = compileOfficialPrompt(shot, { audio_ref: ref })
  assert.match(providedPrompt.prompt, /overall_soundscape:.*heavy rain patter/)
  assert.match(providedPrompt.prompt, /non_diegetic_music:.*cello/)
  assert.equal(toEnglishSound('安静的病房室内底噪'), 'quiet indoor room tone with faint distant corridor activity')
  assert.ok((await readProject(root)).audio_ref.description.includes('雨点'))
})

test('前端所有修改框：引用下拉/多选、不手填 id、引用可点跳转、服装 turnaround', async () => {
  const dir = path.join(rootDir, 'lib', 'client-src')
  const ui = await fs.readFile(path.join(dir, '03-ui.js'), 'utf8')
  const forms = await fs.readFile(path.join(dir, '03c-forms.js'), 'utf8')
  const assetForms = await fs.readFile(path.join(dir, '29-asset-forms.js'), 'utf8')
  const assets = await fs.readFile(path.join(dir, '30-block-assets.js'), 'utf8')
  const client = await fs.readFile(path.join(rootDir, 'lib', 'client.js'), 'utf8')

  assert.match(ui, /f\.type === 'multiselect' \|\| f\.type === 'checklist'/)
  assert.match(ui, /function OptionChip\(props\)/)
  assert.match(ui, /f\.type === 'readonly'/)
  assert.match(forms, /function shotEditForm/)
  assert.match(forms, /optionsFrom: nmEntityRefChoices/)
  assert.match(forms, /optionsFrom: function \(o\) \{ return o\.settingImages \}/)
  assert.match(assetForms, /整套外观锚点（3–5 行，从头到脚只写这一套）/)
  assert.match(assetForms, /设置背景音效参考/)
  assert.match(assets, /原始图 ' \+ originals\.length/)
  assert.match(assets, /衍生图 ' \+ derived\.length/)
  assert.match(assets, /onJump: function \(\) \{ jump\('实体', e\.entity_id\) \}/)
  assert.match(client, /正\/侧\/背三视图/)
  assert.match(assetForms, /OUTFIT_VIEW_OPTIONS = \['正面', '侧面', '背面'\]/)
  assert.doesNotMatch(forms, /引用的 unit_id（逗号或换行分隔）/)
  assert.doesNotMatch(assetForms, /setting_group', label: '所属实体分组'/)
})

test('设定图清单与实图拆开、音色收回资产、旧通用对象编辑器已移除', async () => {
  const dir = path.join(rootDir, 'lib', 'client-src')
  const theme = await fs.readFile(path.join(dir, '01-theme.js'), 'utf8')
  const shell = await fs.readFile(path.join(dir, '04-shell.js'), 'utf8')
  const assets = await fs.readFile(path.join(dir, '30-block-assets.js'), 'utf8')
  const images = await fs.readFile(path.join(dir, '29c-entity-images.js'), 'utf8')
  const editor = await fs.readFile(path.join(dir, '03b-object-editor.js'), 'utf8')
  const client = await fs.readFile(path.join(rootDir, 'lib', 'client.js'), 'utf8')

  // 素材与资产并轨：左侧 6 步，音色归入资产（底层 L0/L1/L2 目录编号不变）
  assert.equal((theme.match(/num: '0\d'/g) || []).length, 6)
  assert.doesNotMatch(theme, /label: '素材'/)
  assert.match(theme, /easy_source_parse: 'L2'/)
  assert.match(theme, /easy_assets_review: 'L2'/)
  assert.doesNotMatch(theme, /label: '音色', title: '音色锁定'/)
  assert.match(theme, /easy_voice_assign: 'L2'/)
  assert.doesNotMatch(shell, /L3: BlockAssets/)
  assert.doesNotMatch(shell, /key === 'L3'/)

  // 主体图与多角度衍生图直接显示在对应实体卡片上，徽章显示看图验收结论；顶部只放显式关联原图
  assert.match(images, /function settingShotImage\(/)
  assert.match(assets, /主体图（每个实体 1 张；UI 走原图直用无需验收）/)
  assert.match(assets, /衍生图 · 多角度/)
  assert.doesNotMatch(assets, /在衍生图中查看全部设定图/, '衍生图缩略图直接挂在主体上，不再只给跳转链接')
  assert.match(assets, /!r\.ready \? '待补' : \(verdict \? '验收：' \+ verdict : '待验收'\)/)
  assert.match(assets, /r\.ready \? '原图直用' : '待关联'/, 'ui 实体原图直用不误报待验收')
  assert.match(assets, /r\.ready \? Thumb\(\{ path: r\.ready/)
  assert.match(assets, /function currentSettingPaths\(/, '衍生图按当前采用 / 历史版本区分')
  assert.match(assets, /关联原图：/, '顶部引用区只显示显式关联的真实原图')
  assert.doesNotMatch(assets, /nameOverlapScore/, 'ui 实体不再按名称 3 字滑窗模糊挂图')
  assert.doesNotMatch(assets, /已生成设定图：/)
  assert.doesNotMatch(assets, /OptionChip\(\{ label: String\(s\), onJump/)

  // 旧通用对象编辑器（对象集合/对象/手填引用/JSON 高阶）已删除
  assert.doesNotMatch(editor, /对象集合/)
  assert.doesNotMatch(editor, /'对象'/)
  assert.doesNotMatch(editor, /JSON 高阶/)
  assert.doesNotMatch(editor, /renderEditorField|renderMultiField/)
  assert.match(editor, /rpc\('revertSnapshot'/)
  assert.doesNotMatch(client, /对象集合/)
})

test('实体 6 类（含动物/生物与特效）、声音大类分两子类、实体页按类型筛选分组', async () => {
  const dir = path.join(rootDir, 'lib', 'client-src')
  const theme = await fs.readFile(path.join(dir, '01-theme.js'), 'utf8')
  const assets = await fs.readFile(path.join(dir, '30-block-assets.js'), 'utf8')
  const client = await fs.readFile(path.join(rootDir, 'lib', 'client.js'), 'utf8')

  assert.deepEqual(ENTITY_TYPES, ['role', 'creature', 'scene', 'prop', 'ui', 'vfx'])
  const types = buildOptions({}).entityTypes
  assert.deepEqual(types.map((t) => t.label), ['人物', '动物/生物', '场景', '道具', '界面', '特效'])
  assert.deepEqual(buildOptions({}).soundCategories.map((c) => c.label), ['人物/动物音色', '背景音/特效音'])

  const entities = normalizeEntities({ entities: [
    { type: 'creature', canonical_name: '导盲犬' },
    { type: 'vfx', canonical_name: '雾化光效' },
  ] }, [])
  backfillSettingShots(entities)
  assert.deepEqual(entities[0].setting_shots, ['身份主图'])
  assert.deepEqual(entities[1].setting_shots, ['特效参考图'])

  // 资产页 6 个一级页签（实体含服装、声音独立大类，上传材料/文本/原始图由 L0 并轨而来）
  assert.match(theme, /sub: \['实体', '声音', '原始图', '衍生图', '上传材料', '文本与图文单元'\]/)
  assert.doesNotMatch(assets, /ASSET_SOURCE_SUB|BlockAssetsInner/)
  assert.match(assets, /BlockSource\(Object\.assign\(\{\}, props, \{ embedded: true \}\)\)/)
  assert.doesNotMatch(theme, /'音色', '背景音'/)

  // 实体页按 6 类筛选 + 分组标题，声音页内部分两块
  assert.match(assets, /typeState = useState\(''\)/)
  assert.match(assets, /groups\.filter\(function \(g\) \{ return \(!typeFilter \|\| typeFilter === g\.value\) && g\.items\.length \}\)/)
  assert.match(assets, /g\.label \+ ' · ' \+ g\.items\.length/)
  const sections = await fs.readFile(path.join(dir, '30b-asset-sections.js'), 'utf8')
  assert.match(sections, /function assetSoundBlock\(/)
  assert.match(sections, /① 人物\/动物音色/)
  assert.match(sections, /② 背景音\/特效音/)
  assert.match(sections, /function assetOutfitCard\(/)
  assert.match(assets, /jump\('实体', e\.entity_id\)/)
  assert.match(assets, /服装 · ' \+ outfitCount \+ ' 套'/)
  assert.match(assets, /sub === '声音' \? assetSoundBlock\(sectionCtx\)/)
  assert.doesNotMatch(assets, /sub === '音色'/)
  assert.doesNotMatch(assets, /sub === '背景音'/)
  assert.doesNotMatch(assets, /Badge\(\{ tone: 'accent' \}, entities\.length, ' 实体'\)/, '页签已有计数，工具条不再重复')
  assert.match(client, /typeState = useState\(''\)/)
  assert.match(client, /① 人物\/动物音色/)
})
