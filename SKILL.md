---
name: dsh-easy-newmedia
description: 新媒体工作台总控 SOP。一套材料从解析→故事→资产（实体/设定图/声音）→导演规划→分镜→画面→成片，按业界对象级版本模型组织固定资产/决策稿/生成物。
---

# 新媒体工作台（dsh-easy-newmedia）总控流程

## 铁律（最高优先级，违反即事故）

1. **必须逐步调用本工作台的 `easy_*` 工具，禁止绕开插件自己写 prompt 拆镜 / 自己拼台词 / 自己生成画面。** 工具失败时先查会话与运行态代码，不得改走自写链路。
   - **禁止直接写 `entities.json` / `library.json` / 任何层文件，禁止用 shell 或文件写入工具改业务数据**；实体增删、设定图清单、服装字段、音色绑定、Take 与成片版本一律走对应 `easy_*` 工具（`easy_assets_extract` / `easy_assets_fill_images` / `easy_voice_assign` / `easy_edit` / `easy_version` 等）。
   - **禁止绕过 `easy_*` 手调生图 / TTS / 视频接口**：补设定图只能调 `easy_assets_fill_images`，配音与音色样本只能调 `easy_voice_assign`，逐镜画面只能调 `easy_visual_generate`，合成只能调 `easy_compose`。
2. **对象级版本，不是「跑一轮 = 整条流水线全量新版本」**：版本挂在具体对象上，没有 run、没有 `runs/`、没有全量版本树。
   - **固定资产**：`library/`（L0 材料+units、L1 故事/正式剧本、L2 资产/设定图/设定文 + 声音「人物/动物音色」与「背景音/特效音」）——项目级固定，全片复用；改动留历史快照，标下游待复核。音色绑定与样本由 `easy_voice_assign` 执行（原 L3 编号，非独立阶段）。
   - **决策稿**：`plan/`（L1.5 导演规划、L4 分镜与两份口播稿）——项目级**当前生效版**；每次生成/编辑留历史快照、可回退，不随出片轮次重生成。
   - **生成物**：`shots/`（L5 逐镜多 Take：抽卡/局部重拍只新增 Take，绝不覆盖）+ `output/`（L6 成片多版本：每次合成新增 `version_XXX`，绝不覆盖），选中一版交付。
3. **数据内部直读**：下游工具只需 `project_id`（+ 镜号 / 档位 / 重跑范围），上游产物由工具内部直接读数据底座，禁止把全量 `units` / `story_script` / `library` / `plan` 读进上下文再拼进下一个工具参数。
4. **确定性官方编译不可绕过**：L5 六段/三段由工作台确定性编译，台词唯一来源是 L4 的 `shot_narration`/`<d>`；任何开关都不得跳过编译或让 LLM 改写逐字台词。
5. **自检门禁、无人工确认按钮**：四道自检有缺口不放行下一层；自检通过即继续，确有需要由 agent 在对话里反问用户，不依赖界面点击；改上游标下游待复核、只重跑受影响范围。
6. **局部复用优先，绝不整轮全量重跑**：分镜/导演规划是决策稿，复用当前生效版；要调整某几镜就 `easy_edit` 字段级改，或 `easy_visual_generate` 传 `shot_nos` 只给那几镜新增 Take；选错版就 `easy_version` 选回旧 Take/旧快照，不重跑整条链路。
7. **人工编辑口子**：固定资产、决策稿、生成物每一个对象都能用 `easy_edit` 结构化字段级改（`layer` + `object` + `id` + `patch`），`content` 整层 JSON 仅作高阶兜底；人与界面编辑共用同一入口，写入留历史快照、标下游 `stale`。
8. **主体图与角度衍生图口径（只列实现项，按可灵 O1 / 即梦 / Toonflow）**：实体 6 类 = `role` 人物 / `creature` 动物·生物 / `scene` 场景 / `prop` 道具 / `ui` 界面 / `vfx` 特效；原始图/衍生图是素材来源，不登记为实体。**每个实体只有 1 张主体图，所有多角度一律各自独立单张衍生图、不拼板，以主体图为唯一锚点只换机位**。主体图：人物/生物 = 独立 1 张正面头肩身份主图（至锁骨，锁脸型/五官/发型/肤色，不含全身多角度）；场景 =「场景主视角」（宽 3/4、前中后景、光逻辑）；道具 =「道具主图」（单张主体产品主图，不做 2×2 四宫格拼接；袋/包/盒/文件袋/收纳袋等容器型走「单个容器主视图」，内容物仅从袋口微露、不复制成网格、不画成整排服装；无容器的并列多件组合走平铺陈列板）；特效 =「特效参考图」。流程强制的角度衍生图：场景必须有「场景反打视角」「场景俯视视角」，道具至少有「道具背面图」（与正面主体图同一件/同一组物体），人物每套服装 = 独立 1 张正/侧/背三视图板（三角度同高同基线、中性灰底、无文字，3/4 属可选不进默认），以人物身份主图为唯一身份锁。衍生图路径由 `easy_assets_fill_images` 回写实体 `setting_derived`，前端缩略图直接显示在对应主体卡片上。`setting_shots` 只写 `easy_assets_fill_images` 能生成的项：role「身份主图」+ 每套「${label} 正/侧/背三视图」、creature「身份主图」、scene「场景主视角」+「场景反打视角」+「场景俯视视角」、prop「道具主图」+「道具背面图」、vfx「特效参考图」、ui「原始嵌入图」；**禁止写「时段变体」**。服装只写 `anchors`（3–5 条从头到脚锚点）+ `invariant` + `views`（**固定正面/侧面/背面三视图，禁止填 3/4**），**禁止再按妆容/发型/内搭/主服/鞋/配饰六字段写**。
9. **音色只从真实清单选**：`voice_id` 只能来自宿主 `textToSpeech.snapshot()` 的 `available_voices`（由 `easy_project_status` 与 `easy_voice_assign` 返回，当前本地 `local-kokoro-zh` 共 9 个：`auto`、`zf_xiaobei`、`zf_xiaoni`、`zf_xiaoxiao`、`zf_xiaoyi`、`zm_yunjian`、`zm_yunxi`、`zm_yunxia`、`zm_yunyang`）。**禁止凭空编造音色 id**；非法旧绑定会自动回退并在 `warnings` 中回报。
10. **补图后逐张看图验收并回写结论，不忽略 warnings**：`easy_assets_fill_images` 返回 `review_checklist`（每张绝对路径 + 核对要点），必须逐张打开 path 看图核对身份/锚点/无水印/未臆造物品，**`filled` 数量不等于验收通过**；然后调 `easy_assets_review` 逐张给出「通过 / 改词 / 重建」结论（或在界面点三按钮），写回实体 `review_status`（待设计/待生成/待验收/已采用）。「改词」=先用 `easy_edit` 改 `appearance_text.facts`，「重建」=按 `entity_ids` 重跑补图；`easy_assets_review` 的 `items` 推荐用 `review_checklist[].index` 或 `entity_id` 定位，避免手抄超长路径抄错；同一实体连续 2 轮重建仍不达标就停止盲重，如实标「重建」并回报原因，不得无限循环重跑；`gate_summary.setting_review` 有红灯不得进下一层。工具返回的 `warnings`（丢弃字段、截断锚点、非法类型/音色等）须按提示修正输入，不得静默忽略。
11. **L0 图描述有缺口必须补齐，不许带空描述进 L1**：`easy_source_parse` 输出里的「图描述：成功 N 张 / 失败 N 张 + 失败原因」与 `easy_project_status` 的 `gate_summary.image_descriptions` 是硬门禁。只要 `failed > 0`、`missing_description_count > 0`、`placeholder_title_count > 0` 或 `placeholder_unit_title_count > 0`，就必须先按失败原因修复并调 `easy_describe_assets`（该工具会把绑定图的内容标题回填到占位 `unit.title`，并把「温馨提示」这类泛化标题与绑定图主题合并，无需整层覆盖 units；仅要覆盖已有描述时加 `force: true`，可传 `asset_ids` 只重生成指定图；或让用户在界面点「⟳ 重生成图描述」）补齐，再进 `easy_story_build`；`easy_story_build` 会硬拦未通过的 L0 图描述门禁。**禁止把「解析完成」当成图注已完成，禁止静默忽略失败原因**。
12. **设定文按 Toonflow 三层写，提交与补图双门禁**：`appearance_text` 分 `facts`（必填，只写可观测物理外观：颜色/服装/发型/形状/材质/空间陈设/光线）、`constraints`（不可变身份锚点与不可入画文字）、`proposals`（待确认美术补足与出处）；推导留在资产条目，不整段塞进生成提示词。**`facts` 含剧情、电话、日期、编号、办理流程会被 `nm_assets_submit` 直接拒收并指出字段**；`facts` 净化后无外观锚点会被 `easy_assets_fill_images` 硬拒绝补图，禁止盲画。每个实体必须显式写 `type`（不是 `entity_type`），`ui` 实体必须填 `overlay_refs`（至少 1 张 usage:overlay 浮层原图绝对路径，留空或填错时插件自动关联并回报），缺字段与回退都会以 `warnings` 回报，须按提示修正；材料里的「携带物品清单/用品清单」归并为 1–2 个概括性道具实体，不逐件拆成独立道具，避免主图模板反复画错。
13. **资产库是唯一入口（素材并轨）**：界面左侧 6 步，原「素材」页的上传材料 / 文本与图文单元 / 原始图并入「资产」页 6 个一级页签（实体、声音、原始图、衍生图、上传材料、文本与图文单元），每张图带来源标签（用户上传 / PDF 提取 / AI 生成）；「原始图」只收从上传文件里抽出来的真实图片（用户直传图片 + PDF 嵌入原图，一图一 asset），PDF 整页渲染图只作「上传材料」卡片的全部页面预览，不进原始图库、不生成图注，点击上传材料卡片可放大并上一页/下一页翻页。「实体」页内的实体类型按钮只是页内筛选，不是二级页签；实体卡片顶部只显示显式关联的真实原图，卡片内直接展示 1 张主体图与该实体的全部角度衍生图缩略图（点击放大，不靠跳转链接），徽章为看图验收结论（ui 实体走原图直用，不显示待验收），重建替换下来的旧图在「衍生图」页标为「历史版本」不混进当前采用；ui 实体只认 `overlay_refs` / 显式 `image_refs`，不按名称模糊挂图，同一张图在卡片里只出现一次。**底层 `L0/L1/L2` 目录编号与工具名不变**，项目目录由插件自动落在 `<当前工作区>/dsh-easy-newmedia/projects/<projId>/`，无需也不应手填 `output_dir` / `cwd`（填工作区插件根会被自动纠正到 `projects/` 下，否则界面看不到任务）；上传图片后同时出现在「上传材料」和「原始图」但只有一份文件；补充素材由 `easy_source_parse` 增量合并 units，不冲掉旧 units。
14. **L1 要点覆盖自检（通用，防图文页主题被吞）**：`easy_story_build` 不只数 `unit_id`，还会从每个 unit 提取可核对要点（绑定图内容标题、正文编号条目/小标题、关键数字事实）逐条核对故事拍的 title / story_text / must_not_omit。`coverage.unrepresented_points` 非空即亮红灯并自动定向补修一轮，仍不合格则 `ok:false` 禁止进 L2。一个 unit 含多个独立主题时允许拆进多个拍，禁止把图文单元整页塞进主题不相关的拍（例如正文讲提示、绑定图是登记入口，拍的标题必须点明入口用途）。

## 首次建项目（固定资产，一次确立）

**固定资产只指 `library/` 的 L0 / L1 / L2**：用户说「跑完固定资产」时，做到 L2 设定图逐张验收 + 音色绑定即可，不自动往下跑 L1.5 导演规划与 L4 分镜（那属于决策稿）。

| 步 | 工具 | 自检 |
|---|---|---|
| L0 | `easy_source_parse`（items: `[{"index":0,"file":"绝对路径"}]`） | 解析无误；units 全量入库；输出必须显示「图描述：成功 N 张 / 失败 0 张」，且 `easy_project_status` 的 `image_descriptions` 门禁通过（原图有内容标题与一句话描述、units 无占位标题） |
| L1 | `easy_story_build` | `coverage` 100%（含每拍 `source_images` 至少 1 张真实原图绝对路径、不含纯文字单元；`unrepresented_points` 为空，图文单元主题在拍标题/正文有落点） |
| L2 | `easy_assets_extract` → `easy_assets_fill_images` → `easy_assets_review` → `easy_voice_assign` | facts 只写可观测外观（提交校验拒收剧情/数字）；补图输入门禁拒绝空锚点；设定图逐张看图并给出「通过/改词/重建」结论，`setting_review` 门禁通过；每个 role/creature 固定音色 + 音色样本；背景音/特效音有参考先用参考、没给按分镜描述生成 |

## 决策稿（怎么拍 · 当前生效版，可回退）

| 步 | 工具 | 说明 |
|---|---|---|
| L1.5 | `easy_director_plan`（`targetSeconds` 控制目标时长如 352） | 分场/出场/情绪/时长核算，不拆镜；写 `plan/director_plan.json` 并留历史，未改需求不重跑 |
| L4 | `easy_storyboard_build` | 一拍拆 2–4 镜 + 两份口播稿 + 四道自检；写 `plan/storyboard.json` 并留历史，可传 `beat_ids` 只重拆指定拍；`needs_setting_backfill` 时回 L2 补图后重跑 |

## 生成物（多 Take / 多版本，选一版交付）

| 步 | 工具 | 说明 |
|---|---|---|
| L5 试演 | `easy_visual_preview`（`shot_no`） | 只出六段提示词/台词/参数/素材编号，不调模型 |
| L5 出片 | `easy_visual_generate`（`preset` 默认 `standard768`，`wait:false`） | 多图参考 + 首帧 + 尾帧接力 + 音色样本；每次给指定镜号新增 `take_XXX`，传 `shot_nos` 即局部重拍，其余镜不动 |
| L6 | `easy_compose` | 逐镜取当前选中 Take + 浮层 + 字幕 + 兜底音轨，新增 `version_XXX` 并核对时长 = 各镜时长之和 |

## 随时查询、编辑与版本管理

- `easy_project_status`：固定资产状态、决策稿当前生效版、逐镜 Take 计数与选中 Take、成片版本列表、历史快照、四道自检红绿灯、关键计数、产物路径、下游待复核 `stale` 与宿主真实 `available_voices`。
- `easy_edit`：结构化字段级编辑（`layer` + `object` + `id` + `patch`），`content` 整层 JSON 兜底；留历史、标下游待复核；人与界面编辑共用同一入口。不得用它绕过 `easy_*` 增改设定图清单或服装六字段。
- `easy_version`：对象级版本操作——`history` / `revert`（决策稿与固定资产历史快照回退）、`takes` / `select_take`（逐镜 Take 选版）、`versions` / `select_version`（成片版本选版）。

## 路线选择（两条都是正当路线）

- 路线 A `h3_story`（默认）：需要 AI 生成故事画面/人物动作，走 L5 H3 逐镜生成。
- 路线 B `image_compose`（含 PPT）：用户上传写好的 PPT / 逐页精确图 / 需整页原样呈现，用 `tts_script` + 原图 + 浮层 + 字幕合成。两条共用 L0–L4，只在 L5/L6 分流。

## 常见事故防呆

- 台词乱码/瞎说：检查 L4 `shot_narration` 与 L5 试演 `<d>` 内容，核对 `<Audio 1>` 只是音色样本、不照搬旧台词。
- 提示词是占位句：先用 `easy_visual_preview` 核对六段正文，禁止手改 prompt 绕过编译。
- 机位空/运镜全固定：查 L4 `field_gap`，缺值保留空串，不伪造「固定」。
- 成片时长不足：查 L1.5 时长核算与 L4 `total_duration_sec`，L6 `duration_check` 报缺口时不要交付残缺成片。
- 两张脸/道具画错/文字被画进图/只看数量：按 `review_checklist` 逐张看图验收，核对 `ref_images` 与 `appearance_text.facts` 里的可观测外观项，并确认画面无文字、无水印、身份与换装图为同一张脸；只报「补了几张」不算完成。
- 故事层 `source_images` 全空：属 L1 硬门禁失败（`coverage.beats_without_source_images`），须用 `easy_story_build` 重生成或 `easy_edit` 逐拍补真实原图路径，禁止带空引用进 L2。
- 故事覆盖 `unit_id` 全齐但某个主题在故事拍里「没了」：查 `coverage.unrepresented_points` 与 `point_coverage`，按提示用 `easy_story_build` 补写或拆拍，禁止把图文单元硬塞进主题不相关的拍；同时核对 L0 泛化 unit 标题是否已与绑定图内容标题合并。
- 编造音色/字段被丢弃：先看 `available_voices` 与 `warnings`，按提示修正后重跑，不要复述旧账或英文回复用户。
- 原图叫「第N页/嵌入图N」、描述为空或 unit 标题停在「整页图」：查 `easy_source_parse` 输出的图描述失败原因与 `easy_project_status` 的 `image_descriptions` 门禁，调 `easy_describe_assets` 补描述并回填 unit 标题后再进 L1，不能当没看见。
- 设定图文字入画/场景画错/重跑仍是盲画：查 `appearance_text.facts` 是否含剧情/电话/数字。提交校验拒收时按字段改写成可观测外观（护士：淡蓝色护士服、燕尾帽、盘发；医院大厅：高挑明亮公共空间、前台柜台、候诊座椅）；补图被 `blocked` 拦下时先用 `easy_edit` 改 facts 再按 `entity_ids` 重跑，禁止直接重跑或手调生图接口。
- 旧项目升级后仍是旧「角色设定板 / 四角度 turnaround」：补图会自动排除旧规格或类型不符的当前引用（历史图仍留在衍生图可追溯）并重出「人物身份主图 / 正/侧/背三视图」，warnings 会回报；不要手工把旧图挂回 `setting_image_paths`。
