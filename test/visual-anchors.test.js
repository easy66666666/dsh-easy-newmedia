import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {
  visualClauses, visualAnchorsFromFacts, VISUAL_TEXT_GUARD, VISUAL_NO_INVENT,
} from '../lib/core/visual-anchors.js'
import { turnaroundPrompt, normalizeEntities } from '../lib/core/assets-normalize.js'

const rootDir = path.resolve(import.meta.dirname, '..')

test('叙述性设定文只留可观测外观片段，剧情/电话/数字不进提示词', () => {
  const facts = '护士在病区门口进行身份核查、流行病学调查；明日入住成人外科五病房，电话88322236；白色护士服，短发'
  const clauses = visualClauses(facts)
  assert.ok(clauses.includes('白色护士服'), `应保留外观项，实际 ${clauses.join('|')}`)
  assert.ok(clauses.includes('短发'))
  assert.ok(!clauses.some((c) => /核查|调查|明日|电话|88322236|病房/.test(c)), '剧情与数字必须剔除')
  const anchors = visualAnchorsFromFacts(facts)
  assert.ok(anchors.includes('白色护士服'))
  assert.ok(!anchors.includes('88322236'))
})

test('设定文全是叙述内容时只给安全兜底，绝不把原文塞进 prompt', () => {
  const facts = '在病区门口进行身份核查、流行病学调查；入院时只需带日常口服药清单，无需带药来病房'
  const anchors = visualAnchorsFromFacts(facts)
  assert.match(anchors, /No detailed appearance facts provided/)
  assert.ok(!anchors.includes('核查'))
  assert.ok(!anchors.includes('口服药清单'))
})

test('组合道具锚点以容器/载体优先，不把内容物排到主体前面', () => {
  const facts = '布质或塑料手提袋，内含餐具、水杯、洗漱用品、衣物；浅色系，袋口微敞'
  const clauses = visualClauses(facts)
  assert.match(clauses[0], /手提袋/, `容器应排第一，实际 ${clauses.join('|')}`)
  assert.ok(!clauses.some((c) => /^物品可见$/.test(c)), '空泛短语不进锚点')
})

test('身份图与换装图提示词均含禁渲染文字与身份锁', async () => {
  const src = await fs.readFile(path.join(rootDir, 'lib/core/assets.js'), 'utf8')
  const prompts = await fs.readFile(path.join(rootDir, 'lib/core/assets-prompts.js'), 'utf8')
  assert.match(prompts, /VISUAL_TEXT_GUARD/)
  assert.match(prompts, /VISUAL_NO_INVENT/)
  assert.match(prompts, /ONE plain paper sheet or card with a blank unreadable surface/)
  const norm = await fs.readFile(path.join(rootDir, 'lib/core/assets-normalize.js'), 'utf8')
  assert.match(norm, /IDENTITY LOCK: the provided identity portrait is authoritative/)
  assert.match(src, /\[identityRef\]/)
  const prompt = turnaroundPrompt(
    { canonical_name: '患者', appearance_text: { facts: '短发，病号服' } },
    { label: '自带便装', anchors: ['浅蓝上衣', '深色长裤'], invariant: '脸型/五官/发型不变', views: ['正面', '侧面', '背面'] },
  )
  assert.match(prompt, /IDENTITY LOCK/)
  assert.match(prompt, /Views: 正面 \/ 侧面 \/ 背面 \(front, side, back only\)/)
  assert.match(prompt, /exact same face/)
  assert.match(prompt, /Identity appearance anchors/)
  assert.ok(prompt.includes(VISUAL_TEXT_GUARD))
  assert.ok(prompt.includes(VISUAL_NO_INVENT))
  assert.ok(!prompt.includes('入院时只需带'))
})

test('换装图参考图固定只传身份设定图这一张', async () => {
  const src = await fs.readFile(path.join(rootDir, 'lib/core/assets.js'), 'utf8')
  assert.ok(!src.includes('(e.setting_image_paths || []).slice(0, 2)'), '不再用 slice(0,2) 多参考导致身份漂移')
  assert.match(src, /e\.setting_image_paths = \[out\.path\]/, '重建替换旧图引用，避免旧「重建」结论拖死新图')
  assert.match(src, /identityRef = out\.path/)
})

test('实体类型别名与缺失回退都有明确告警，ui 缺 overlay_refs 有告警', () => {
  const warnings = []
  const assets = [
    { path: '/lib/overlay/a.png', usage: ['overlay'], title: '视频二维码' },
    { path: '/lib/overlay/b.png', usage: ['overlay'], title: '住院登记小程序首页' },
  ]
  const entities = normalizeEntities([
    { entity_type: 'role', canonical_name: '护士', appearance_text: { facts: '白色护士服' } },
    { canonical_name: '未知类型', appearance_text: { facts: '深色外套' } },
    { type: 'ui', canonical_name: '视频二维码', overlay_refs: ['/手填.png'] },
    { type: 'ui', canonical_name: '不存在的界面入口' },
  ], assets, warnings)
  assert.equal(entities[0].type, 'role', 'entity_type 应归一化为 role')
  assert.equal(entities[1].type, 'prop')
  assert.equal(entities[2].type, 'ui')
  assert.deepEqual(entities[2].overlay_refs, ['/lib/overlay/a.png'], '手填路径无效时按名称精确关联浮层原图')
  assert.deepEqual(entities[3].overlay_refs, [], '名称无匹配时不兜底硬塞相邻页浮层图')
  const msgs = warnings.map((w) => w.warning).join('\n')
  assert.match(msgs, /字段名是 type/)
  assert.match(msgs, /缺少 type 字段，已回退为 prop/)
  assert.match(msgs, /已按名称自动关联/)
  assert.match(msgs, /不是设定库已登记的浮层原图/)
  assert.match(msgs, /无法关联浮层原图/)
})
