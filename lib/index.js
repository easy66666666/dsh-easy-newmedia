// dsh-easy-newmedia（新媒体工作台）— Host 侧入口。
// 对外 14 个独立 easy_* 工具；内部对象级版本底座直连；3 个独立生成能力经 adapter 调用。
import { ToolArgsError, defineTool } from '@deepseek-ai/dsh-tools'
import { PLUGIN_ID, ensureProject } from './core/store.js'
import { editObject, versionAction } from './core/objects.js'
import { resolveRoot, resolveCwd, registerMediaRoute, registerWorkbenchSkill } from './core/rpc.js'
import { NewMediaService, markRemoteMethods } from './core/service.js'
import { registerProjectPoint } from './core/owner.js'
import { CapabilityAdapter } from './core/adapter.js'
import { parseSource } from './core/source.js'
import { ensureImageDescriptions, describeProjectImages } from './core/image-describe.js'
import { buildStoryScriptLayer } from './core/story.js'
import { buildDirectorPlan } from './core/director.js'
import { extractAssets, fillImages } from './core/assets.js'
import { reviewSettingImages } from './core/assets-review.js'
import { assignVoices } from './core/voice.js'
import { buildStoryboard } from './core/storyboard.js'
import { generateVisual, previewVisual, DEFAULT_PRESET } from './core/visual.js'
import { composeFinal } from './core/compose.js'
import { projectStatus } from './core/status.js'
import { availableVoices, voiceOptionsOf } from './core/tts-voices.js'
import { registerWorkspace, listProjects } from './core/projects.js'

export const name = PLUGIN_ID
// attachments 是官方附件服务（ctx.attachments.admitPromptContent），L0 看图起图注必须硬声明，否则 ctx.get 取不到并静默跳过。
export const inject = ['tools', 'agents', 'webServer', 'skills', 'attachments']

const OUT_SCHEMA = { type: 'object', additionalProperties: true, properties: {} }
const warningLines = (v) => (Array.isArray(v?.warnings) && v.warnings.length
  ? `\n⚠ 字段告警（${v.warnings.length}）：\n`
    + v.warnings.slice(0, 12).map((w) => `- ${typeof w === 'string' ? w : w.warning}`).join('\n')
    + (v.warnings.length > 12 ? `\n…另有 ${v.warnings.length - 12} 条` : '')
  : '')

// L0 图描述必须把成功/失败与原因直接渲染给模型，不能让「描述 0 张」静默通过。
const imageDescriptionLines = (v) => {
  const d = v?.image_descriptions
  if (!d) return ''
  const ok = Number(d.described) || 0
  const failed = Number(d.failed) || 0
  const lines = [`\n图描述：成功 ${ok} 张 / 失败 ${failed} 张`]
  if (d.error) lines.push(`图描述异常：${d.error}`)
  if (Array.isArray(d.errors) && d.errors.length) {
    lines.push(`失败原因（前 ${Math.min(5, d.errors.length)} 条）：`)
    for (const e of d.errors.slice(0, 5)) lines.push(`- ${e}`)
  }
  if (d.cooldown) lines.push('当前处于失败冷却期，需 force 重生成')
  if (failed > 0 || d.error) lines.push('⚠ 图描述有缺口：必须补齐后才能进 L1，调 easy_describe_assets(force:true) 或在界面点「重生成图描述」')
  return lines.join('\n')
}

const textRender = (label) => (_a, v) => [{
  type: 'text',
  text: `${label}${v?.ok === false || v?.degraded ? '（有缺口/失败）' : ''}`
    + (v?.error ? `\n错误：${v.error}` : '')
    + imageDescriptionLines(v)
    + warningLines(v)
    + (v?.path ? `\npath: ${v.path}` : '')
    + (v?.root ? `\nroot: ${v.root}` : ''),
}]

// 补图结果必须把逐张验收清单直接渲染给模型，否则只看 filled 数量会漏掉「脸不一致/画错物品」。
const renderFillImages = (_a, v) => [{
  type: 'text',
  text: `L2 设定图补图完成${v?.ok === false || v?.degraded ? '（有缺口/失败）' : ''}`
    + (v?.error ? `\n错误：${v.error}` : '')
    + `\nfilled: ${v?.filled || 0} / 待看图验收: ${(v?.review_checklist || []).length}`
    + (v?.review_hint ? `\n${v.review_hint}` : '')
    + warningLines(v)
    + ((v?.review_checklist || []).length
      ? '\n逐张验收清单：\n' + v.review_checklist.map((r) =>
        `${r.index}. [${r.kind}] ${r.label} -> ${r.path}\n   核对：${(r.checks || []).join('；')}`).join('\n')
      : '')
    + ((v?.errors || []).length
      ? `\n失败：\n${v.errors.map((e) => `- ${e.entity_id}${e.outfit_id ? '/' + e.outfit_id : ''}: ${e.error}`).join('\n')}`
      : '')
    + (v?.path ? `\npath: ${v.path}` : '')
    + (v?.root ? `\nroot: ${v.root}` : ''),
}]

export function apply(ctx) {
  markRemoteMethods()
  new NewMediaService(ctx)
  const adapter = new CapabilityAdapter(ctx)
  registerProjectPoint(ctx)
  const disposeSkill = registerWorkbenchSkill(ctx)
  if (typeof disposeSkill === 'function') ctx.effect(() => disposeSkill, `${PLUGIN_ID}: dispose skill`)
  registerMediaRoute(ctx)

  const withRoot = async (args, exec) => {
    const root = await resolveRoot(ctx, { ...args, exec, noCreate: false })
    if (!root) throw new Error('无法确定当前会话工作区与项目目录：请在工作区会话内调用本工具，或传 project_id / output_dir')
    await ensureProject(root, { cwd: args.cwd, title: args.title })
    // agent 走任一流程工具时自动补缺原图描述（看图 + 看上下文），不覆盖人工已填描述、不阻塞主流程。
    await ensureImageDescriptions(ctx, root, { cwd: args.cwd })
    return root
  }
  const paramOutputDir = { type: 'string', description: '产物根目录（可选，默认自动落在当前会话工作区/dsh-easy-newmedia/projects/<projId>/，无需手填）' }
  const paramProjectId = { type: 'string', description: '项目根目录 / project_id（可选，默认当前项目）' }

  ctx.tools.register(defineTool({
    name: 'easy_source_parse', host: 'independent',
    description: 'L0 原始材料解析入库（固定资产，一次入库即固定、全片复用）：传入 items 数组（每项 {"index":0,"file":"PDF/图片/纯文字绝对路径"}），PDF 抽原始嵌入图+清洗正文+页面参考图、图片走视觉解析，全部 sha256 去重登记进项目 library/，产出带 unit_id 的全量 units[]、原图 original/、正文 text/、浮层原图 overlay/，并对原图看图补内容标题与一句话描述。输出固定渲染「图描述：成功 N 张 / 失败 N 张」与失败原因；同一文件重跑按绝对路径+sha256 复用已入库 units，不再重复编号。有缺口必须先补齐（easy_describe_assets(force:true) 或界面「重生成图描述」）再进 L1，禁止静默忽略。下游各层内部直读全量 units，不再由模型搬运。',
    parameters: {
      items: { type: 'json', description: '素材数组：[{"index":0,"file":"绝对路径"}]；也兼容字符串数组' },
      files: { type: 'array', items: { type: 'string' }, description: '（兼容旧用法）文件绝对路径数组' },
      output_dir: paramOutputDir, project_id: paramProjectId,
    },
    output: { schema: OUT_SCHEMA, render: textRender('L0 素材解析完成') },
    async execute(args, exec) {
      const raw = args.items ?? args.files
      if (raw === undefined || raw === null) throw new ToolArgsError(['缺少 items：请传 [{"index":0,"file":"绝对路径"}]'])
      const root = await withRoot(args, exec)
      return parseSource(ctx, root, raw, { ...args, cwd: args.cwd }, exec)
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_describe_assets', host: 'independent',
    description: 'L0 原图描述补救入口：看图 + 看上下文生成内容标题与一句话用途描述，写回 library.json，并把绑定图的内容标题回填到占位 unit.title、与「温馨提示」这类泛化标题合并（一次修好 image_descriptions 门禁，无需整层覆盖 units）。默认只补缺、不覆盖人工改过的描述；force:true 全量重生成；asset_ids 只重生成指定资产。当 easy_source_parse 输出「图描述：失败 N 张」、easy_project_status 的 image_descriptions 门禁未通过或 easy_story_build 因图描述缺口被拦时，必须按失败原因调用本工具补齐（成功/失败与原因会原样回报），补齐后才能进 L1。',
    parameters: {
      project_id: paramProjectId,
      force: { type: 'boolean', description: 'true 全量重生成（覆盖已有描述），默认 false 只补缺' },
      asset_ids: { type: 'array', items: { type: 'string' }, description: '只重生成指定 asset_id 列表' },
    },
    output: { schema: OUT_SCHEMA, render: textRender('L0 图描述已更新') },
    async execute(args, exec) {
      const root = await resolveRoot(ctx, { ...args, exec, noCreate: false })
      await ensureProject(root, { cwd: args.cwd })
      return describeProjectImages(ctx, root, {
        cwd: args.cwd, force: args.force === true, assetIds: args.asset_ids,
      })
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_story_build', host: 'independent',
    description: 'L1 故事/正式剧本（固定资产，全片复用）：内部直读项目底座全量 units，梳理成讲清因果/前提/条件/要求/关键数字的故事脚本（title/logline/narrative_arc/beats），并做要点覆盖自检 coverage（漏覆盖任何 unit_id、任一拍缺 story_text/must_not_omit/source_images，或 unit 的语义要点 unrepresented_points 未落点则 ok:false；图文混合单元允许按主题拆拍，禁止整页塞进主题不相关的拍）。硬门禁：L0 图描述（image_descriptions）未通过时直接拒绝进入 L1，须先调 easy_describe_assets 补齐原图描述与标题。',
    parameters: { project_id: paramProjectId, output_dir: paramOutputDir },
    output: { schema: OUT_SCHEMA, render: textRender('L1 故事脚本完成') },
    async execute(args, exec) {
      const root = await withRoot(args, exec)
      return buildStoryScriptLayer(ctx, root, args, exec)
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_director_plan', host: 'independent',
    description: 'L1.5 导演规划（决策稿当前生效版，写入 plan/ 并留历史快照可回退）：分场、出场角色/场景、情绪节奏、台词字数与目标时长核算，不拆镜；内部直读 L1 故事 + L2 资产（含声音）。只在需要调整节奏/时长时重生成，不随出片轮次全量重跑。',
    parameters: { project_id: paramProjectId, targetSeconds: { type: 'number', description: '目标成片时长（秒），如 352 表示 5 分 52 秒' } },
    output: { schema: OUT_SCHEMA, render: textRender('L1.5 导演规划完成') },
    async execute(args, exec) {
      const root = await withRoot(args, exec)
      return buildDirectorPlan(ctx, root, args, exec)
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_assets_extract', host: 'independent',
    description: 'L2 资产提取（项目级身份源，资产先行）：按业界两层模型，从 L1 故事与 L0 units 派生 6 类实体（role 人物 / creature 动物·生物 / scene 场景 / prop 道具 / ui 界面 / vfx 特效）+ 设定文 appearance_text（Toonflow 三层：facts 只写可观测物理外观 / constraints 不可变锚点 / proposals 待确认补足）+ 设定图清单 setting_shots + 服装 outfits（每套独立正/侧/背三视图板 + 3–5 条文字锚点，人物主体与服装分开）+ 验收状态（待设计/待生成/待验收/已采用）；原始图与衍生图属素材层，通过绑定挂到实体，不登记成实体。声音统一属「声音」大类：人物/动物音色按实体绑定，背景音/特效音走 audio_ref，材料给了参考时一并提交、生成阶段优先采用。盘点 library/ 已有原图贴 usage:setting 复用，不重复生图。提交硬校验：facts 含剧情/办理流程/电话/数字会被 nm_assets_submit 拒收并指出字段，修正后重提；禁止直接写 entities.json / library.json 或任何层文件、禁止绕开 easy_* 手调生图/TTS 接口；服装只写 anchors/invariant/views（固定正面/侧面/背面三视图，禁止填 3/4），禁止旧妆容/发型/内搭/主服/鞋/配饰六字段；setting_shots 只列 fillImages 可实现的项（每个实体 1 张主体图，多角度各自独立单张衍生图不拼板：role「身份主图」+ 每套「正/侧/背三视图」、creature「身份主图」、scene「场景主视角」+「场景反打视角」+「场景俯视视角」、prop「道具主图」+「道具背面图」、vfx 特效参考图、ui 原始嵌入图），禁止时段变体；音色只从 available_voices 选、不凭空编 voice_id。被丢弃字段会以 warnings 回报，须按 warning 修正输入。',
    parameters: { project_id: paramProjectId, output_dir: paramOutputDir },
    output: { schema: OUT_SCHEMA, render: textRender('L2 资产提取完成') },
    async execute(args, exec) {
      const root = await withRoot(args, exec)
      return extractAssets(ctx, root, args, exec)
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_assets_fill_images', host: 'independent',
    description: 'L2 设定图补缺（固定资产）：只对缺设定图的实体调独立生图能力 dsh-easy-genimage；每个实体 1 张主体图（人物身份主图：单独 1 张正面头肩至锁骨，锁脸型/五官/发型/肤色；场景主视角：宽3/4、前中后景、光逻辑、无人无剧情；道具主图：单张主体产品主图，不做 2×2 四宫格拼接，容器型走单个容器主视图、内容物仅微露，并列多件组合走平铺陈列板；特效参考图），外加各自独立单张的角度衍生图：场景出「场景反打视角」「场景俯视视角」、道具至少出「道具背面图」，均以主体图为唯一锚点、只换机位不改身份/空间/外形；每套服装单独出「正/侧/背三视图板」（同高同基线）并以人物身份主图为唯一身份锁；生成即登记进 library.json（usage:setting），衍生图路径回写实体 setting_derived；ui 界面走浮层原图不生图。输入硬门禁：appearance_text.facts 净化后无可观测物理外观锚点时直接拒绝对该实体补图并回报改写指引，禁止盲画；缺主体图时不出角度衍生图或换装图。可传 entity_ids 只补指定实体。返回值附 review_checklist 逐张看图验收清单，补完必须逐张看图并调 easy_assets_review 给出「通过/改词/重建」结论，未通过不得进下一层；禁止绕过本工具直接手调生图接口或自行写 entities.json/library.json。',
    parameters: { project_id: paramProjectId, entity_ids: { type: 'array', items: { type: 'string' }, description: '只补指定 entity_id' }, missing_only: { type: 'boolean', description: '默认 true 只补缺' } },
    output: { schema: OUT_SCHEMA, render: renderFillImages },
    async execute(args, exec) {
      const root = await withRoot(args, exec)
      return fillImages(ctx, root, adapter, args, exec)
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_assets_review', host: 'independent',
    description: 'L2 设定图逐张看图验收闭环（Toonflow 状态机）：打开 review_checklist[].path 看图后，逐张给出 verdict「通过 / 改词 / 重建」与可选 note；写回 library/setting/reviews.json 与实体 review_status（待设计/待生成/待验收/已采用）。items 优先用 review_checklist[].index（1 起）或 entity_id + image_index 定位，避免手抄超长路径抄错；也接受精确 path 或 job 短码。有「改词」表示先修 appearance_text.facts（用 easy_edit），有「重建」表示按 entity_ids 重跑 easy_assets_fill_images；全部设定图通过才解除 gate_summary.setting_review 红灯、允许进入下一层。禁止不打开图片就全部标「通过」。同一实体连续 2 轮重建仍不达标应停止盲重，如实标「重建」并回报原因。',
    parameters: {
      project_id: paramProjectId,
      items: {
        type: 'array',
        items: {
          type: 'object', additionalProperties: true,
          properties: {
            index: { type: 'integer', description: 'review_checklist[].index，1 起（推荐，免抄长路径）' },
            entity_id: { type: 'string', description: '实体 id，可配合 image_index / job 定位' },
            image_index: { type: 'integer', description: '该实体第几张图，0 起' },
            job: { type: 'string', description: '设定图 job 短码，如 20261231-090937-mqrs' },
            path: { type: 'string', description: '设定图绝对路径（精确匹配）' },
            verdict: { type: 'string', enum: ['通过', '改词', '重建'], description: '逐张看图后的验收结论' },
            note: { type: 'string', description: '核对说明' },
          },
        },
        description: '验收数组：[{index|entity_id|path, verdict:"通过|改词|重建", note?}]，推荐用 index 或 entity_id',
      },
    },
    output: { schema: OUT_SCHEMA, render: textRender('L2 设定图验收已记录') },
    async execute(args, exec) {
      const root = await withRoot(args, exec)
      return reviewSettingImages(root, args.items)
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_voice_assign', host: 'independent',
    description: 'L2 声音资产·音色绑定（固定资产，原 L3 编号、非独立阶段）：为 role/creature 实体分配固定 voice_id，并调独立语音能力 dsh-media-voice 生成一小段固定音色样本（L5 Ref2VA 的 <Audio 1>，保证全剧音色统一、台词逐字可控）。硬约束：voice_id 只能从宿主 textToSpeech.snapshot() 的 available_voices 中选（返回值与 easy_project_status 会给出真清单），禁止凭空编造音色 id；非法旧绑定会自动回退并在 warnings 中回报。',
    parameters: { project_id: paramProjectId, bindings: { type: 'json', description: '显式指定 entity_id → voice_id' }, sample_text: { type: 'string', description: '音色样本文本' } },
    output: { schema: OUT_SCHEMA, render: textRender('L3 音色绑定完成') },
    async execute(args, exec) {
      const root = await withRoot(args, exec)
      return assignVoices(ctx, root, adapter, args, exec)
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_storyboard_build', host: 'independent',
    description: 'L4 分镜中枢（决策稿当前生效版，写入 plan/ 并留历史快照可回退）：按故事脚本一拍拆 2–4 镜，内部直读 L1/L2/L3/L1.5 与设定库，产出结构化分镜卡 + 两份口播稿（tts_script / h3_script）+ 四道自检（coverage/unit_coverage/story_coverage/field_gap）+ 设定图缺口兜底 + 与 L1.5 导演规划的镜数/时长对账。按拍自检发现要点丢失、字段缺口或台词超 20 字时交回 agent 定向补修，补修后仍有缺口则 ok:false 如实报出（repair_report）。镜头语言字段缺值保留空串、不伪造「固定」；identity_refs 为空时返回 needs_setting_backfill，回 L2 补图后重跑。可传 beat_ids 只局部重拆指定拍。',
    parameters: { project_id: paramProjectId, beat_ids: { type: 'array', items: { type: 'string' }, description: '只重拆指定 beat_id' } },
    output: { schema: OUT_SCHEMA, render: textRender('L4 分镜完成') },
    async execute(args, exec) {
      const root = await withRoot(args, exec)
      return buildStoryboard(ctx, root, adapter, args, exec)
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_visual_preview', host: 'independent',
    description: 'L5 单镜试演：只确定性编译出六段官方提示词、<d> 逐字台词、生效参数、素材编号与缺口提示，不调视频模型、不建任务、不写 manifest，用于单镜人工核对（防占位句发给 H3）。',
    parameters: { project_id: paramProjectId, shot_no: { type: 'integer', description: '镜号' }, preset: { type: 'string', description: `档位预设，默认 ${DEFAULT_PRESET}` }, mode: { type: 'string', enum: ['ref2va', 'base'], description: '官方格式模式' } },
    output: { schema: OUT_SCHEMA, render: (_a, v) => [{ type: 'text', text: `第 ${v.shot_no} 镜试演（${v.mode}）：\n台词：<d>[Chinese] ${v.dialogue || ''}</d>\n参考素材：${(v.materials?.identity_refs || []).length} 设定图 + ${v.materials?.audio_sample ? '1 音色样本' : '无音色样本'}\n缺口：${(v.gaps || []).join('；') || '无'}\n\n${v.prompt || ''}` }] },
    async execute(args, exec) {
      if (args.shot_no === undefined) throw new ToolArgsError(['缺少 shot_no：请指定要试演的镜号'])
      const root = await withRoot(args, exec)
      return previewVisual(root, args)
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_visual_generate', host: 'independent', timeoutMs: 15 * 60 * 1000,
    description: 'L5 逐镜画面生成（生成物：逐镜多 Take，新生成只追加 Take、绝不覆盖旧 Take）：设定图多参考锁身份 + 首帧图锁构图 + 上镜尾帧接力 + 固定音色样本，编译为 H3 官方 Ref2VA 六段（正文英文、中文台词只进 <d>、配置不进正文），调独立视频能力 dsh-easy-genvideo 生成视频。默认 standard768（25 步），后台 wait:false 提交不阻塞。传 shot_nos / shot_no 即局部重拍，只给指定镜新增 Take，其余镜不动。硬约束：内部直读设定图与音色样本，禁止在本工具参数里搬运全量 library/设定图路径，禁止绕开本工具手调生图/生视频接口或改写 manifest/Take 目录。',
    parameters: { project_id: paramProjectId, shot_no: { type: 'integer', description: '单镜镜号（与 shot_nos 二选一）' }, shot_nos: { type: 'array', items: { type: 'integer' }, description: '批量镜号数组（局部重拍范围）' }, preset: { type: 'string', description: '档位预设，默认 standard768' }, wait: { type: 'boolean', description: '是否等待出片，默认 false' }, use_first_frame: { type: 'boolean', description: '是否先出首帧图，默认 true' } },
    output: { schema: OUT_SCHEMA, render: textRender('L5 画面生成已提交') },
    async execute(args, exec) {
      const root = await withRoot(args, exec)
      return generateVisual(ctx, root, adapter, args, exec)
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_compose', host: 'independent', timeoutMs: 15 * 60 * 1000,
    description: 'L6 时间线合成（生成物：成片多版本，每次合成新增 version_XXX、绝不覆盖）：逐镜取当前选中 Take 的 mp4，装配浮层原图（固定坐标弹出，不靠滑动对齐）+ 烧录字幕 + 兜底 TTS 音轨，输出成片并自检成片时长 = 各镜时长之和（对照目标时长，防被截断成两半）。缺任何一镜即报错，不把残缺片段当完整成片。',
    parameters: { project_id: paramProjectId, filename: { type: 'string', description: '成片文件名，默认 成片.mp4' }, targetSeconds: { type: 'number', description: '目标成片时长（秒）' }, subtitle_mode: { type: 'string', enum: ['burn', 'soft', 'off'], description: '字幕模式' }, use_fallback_audio: { type: 'boolean', description: '是否使用兜底音轨' } },
    output: { schema: OUT_SCHEMA, render: textRender('L6 成片合成完成') },
    async execute(args, exec) {
      const root = await withRoot(args, exec)
      return composeFinal(ctx, root, args, exec)
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_project_status', host: 'independent',
    description: '横切状态查询：一次读回当前项目的固定资产、决策稿当前生效版、逐镜 Take 计数与选中 Take、成片版本列表与选中版本、历史快照、四道自检门禁 + L0 图描述门禁（image_descriptions）、关键计数、产物绝对路径与下游待复核标记，并回传宿主 TTS 的真实可用音色 available_voices/provider，供 agent 与人快速定位下一步。',
    parameters: { project_id: paramProjectId },
    output: { schema: OUT_SCHEMA, render: (_a, v) => [{ type: 'text', text: v?.error
      ? v.error
      : `项目状态：${v.counts?.units || 0} units / ${v.counts?.beats || 0} beats / ${v.counts?.entities || 0} 实体 / ${v.counts?.shots || 0} 镜 / ${v.counts?.takes || 0} Take / ${v.counts?.versions || 0} 成片版本 / ${v.counts?.duration_sec || 0}s\n门禁：${v.gate_summary?.passed || 0}/${v.gate_summary?.total || 0}${v.gate_summary?.failed?.length ? `（缺口：${v.gate_summary.failed.join('、')}）` : ''}\n可用音色（${v.provider || 'unknown'}）：${(v.available_voices || []).join(' / ')}\nroot: ${v.root}` }] },
    async execute(args, exec) {
      const root = await resolveRoot(ctx, { ...args, exec, noCreate: true })
      const st = await projectStatus(root, args)
      const voiceOptions = voiceOptionsOf(ctx)
      const tts = availableVoices(ctx)
      return { ...st, options: { ...(st.options || {}), voiceOptions }, available_voices: tts.voices, provider: tts.provider }
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_workspace_register', host: 'independent',
    description: '登记当前会话工作区路径到工作台（左侧跨工作区扫描的入口），并列出该工作区下的项目文件夹。项目无需逐项登记：<工作区>/dsh-easy-newmedia/projects/* 下每个含 project.json 的文件夹即一个项目，文件夹在就有、不在就没有。权限绑在工作区。action=register 登记并列出；action=list 仅列出可见工作区与项目。',
    parameters: {
      action: { type: 'string', enum: ['register', 'list'], description: 'register 登记当前工作区并列出；list 仅列出，默认 register' },
      workspace: { type: 'string', description: '工作区绝对路径（可选，默认当前会话工作区）' },
    },
    output: { schema: OUT_SCHEMA, render: (_a, v) => [{ type: 'text', text: `工作区：${v.workspace || ''}\n项目数：${(v.projects || []).length}\n` + (v.projects || []).map((p) => `- ${p.title || p.id}（${p.root}）`).join('\n') }] },
    async execute(args, exec) {
      if (args.action === 'list') {
        return listProjects({ ...args, workspaceOwners: args.workspaceOwners })
      }
      const cwd = String(args.workspace || '').trim() || resolveCwd(ctx, { exec })
      if (!cwd) throw new ToolArgsError(['缺少 workspace：请传入工作区绝对路径或在会话上下文中调用'])
      return registerWorkspace(cwd)
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_edit', host: 'independent',
    description: '人工编辑口子（对象级，结构化字段级编辑为主）：修改任意对象字段（layer + object + id + patch），例如改 L4 某镜 shot_narration / camera_move、改 L2 某实体 appearance_text、改 L1 某拍 story_text、改 L0 某个 unit_id 的 title/text（object=units）；也支持 content 整层 JSON 兜底（可选 base 指定层内文件名）。写入前自动保留历史快照，写完标出下游待复核，只重跑受影响范围。用于人对 agent 生成结果不满意时手动改文案/分镜/台词/设定，避免重跑整条链路。硬约束：禁止直接写 entities.json / library.json 或任何层文件来增删实体、改设定图清单或服装字段；服装只改 anchors/invariant/views，设定图清单只列 fillImages 可实现项；需要补图时走 easy_assets_fill_images、需要合成时走 easy_compose，禁止绕开 easy_* 手调生图/TTS/视频接口或用 shell 改业务数据。',
    parameters: {
      project_id: paramProjectId,
      layer: { type: 'string', enum: ['L0', 'L1', 'L2', 'L3', 'L1.5', 'L4', 'L5', 'L6'], description: '要编辑的层' },
      object: { type: 'string', description: '层内对象数组名或字段名（如 shots / beats / entities / units / director_plan）' },
      id: { type: 'string', description: '要编辑对象的 id（如 shot_no / beat_id / unit_id / entity_id）' },
      patch: { type: 'json', description: '要修改的字段键值对象' },
      content: { type: 'json', description: '（高阶兜底）整层完整 JSON 对象，与 object+patch 二选一' },
      base: { type: 'string', description: '层内文件名（可选，默认取该层主文件）' },
    },
    output: { schema: OUT_SCHEMA, render: (_a, v) => [{ type: 'text', text: `已编辑 ${v.layer}（${v.mode || 'patch'}）\n下游待复核：${Object.keys(v.stale || {}).length ? '已标记' : '无'}\nroot: ${v.root}` }] },
    async execute(args, exec) {
      if (!args.layer) throw new ToolArgsError(['缺少 layer'])
      const root = await withRoot(args, exec)
      return { root, ...(await editObject(root, args)) }
    },
  }))

  ctx.tools.register(defineTool({
    name: 'easy_version', host: 'independent',
    description: '对象级版本管理：查看/回退决策稿与固定资产的历史快照（action=history / revert）、查看/选择逐镜 Take（action=takes / select_take）、查看/选择成片版本（action=versions / select_version）。局部重拍用 easy_visual_generate 传 shot_nos，只给指定镜新增 Take；选错版直接选回旧 Take 或旧快照，绝不整轮全量重跑。',
    parameters: {
      project_id: paramProjectId,
      action: { type: 'string', enum: ['history', 'revert', 'takes', 'select_take', 'versions', 'select_version'], description: '版本操作' },
      layer: { type: 'string', enum: ['L0', 'L1', 'L2', 'L3', 'L1.5', 'L4', 'L5', 'L6'], description: 'history/revert 的层' },
      name: { type: 'string', description: 'revert 的快照文件名' },
      shot_no: { type: 'integer', description: 'takes/select_take 的镜号' },
      take: { type: 'string', description: 'select_take 的 Take 名（如 take_001）' },
      version: { type: 'string', description: 'select_version 的成片版本名（如 version_001）' },
    },
    output: { schema: OUT_SCHEMA, render: (_a, v) => [{ type: 'text', text: `版本操作 ${v.action}：ok=${v.ok !== false}\nroot: ${v.root || ''}` }] },
    async execute(args, exec) {
      if (!args.action) throw new ToolArgsError(['缺少 action'])
      const root = await withRoot(args, exec)
      return versionAction(root, args)
    },
  }))

  ctx.logger(PLUGIN_ID).info('ready: 16 easy_* tools + object-level store + 3 capability adapters')
}
