// 自包含的 DSH agent loop 封装（复制并本地化，不依赖 cewen-core）。
// 只使用 DSH 官方 ctx.agents / dsh-tools；消息结构本地构造，不再静态 import dsh-llm。
import { randomUUID } from 'node:crypto'
import { defineTool } from '@deepseek-ai/dsh-tools'

export const DEFAULT_AGENT_OPTIONS = Object.freeze({ provider: 'public-gateway', model: 'qwen_pro' })

function createUserMessage(input) {
  return Object.freeze({
    ...structuredClone(input),
    id: randomUUID(),
    role: 'user',
  })
}

export function parseJsonLoose(value) {
  if (typeof value !== 'string') return value
  let text = value.trim()
  if (text.startsWith('```')) text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  const first = text.search(/[[{]/)
  const last = Math.max(text.lastIndexOf('}'), text.lastIndexOf(']'))
  if (first >= 0 && last > first) text = text.slice(first, last + 1)
  return JSON.parse(text)
}

export async function runAgentAnalysis(ctx, opts) {
  const {
    purpose = 'media-agent',
    sessionIdPrefix = 'media-agent',
    instruction = '',
    tools = [],
    agentOptions = DEFAULT_AGENT_OPTIONS,
    timeoutMs = 180000,
    logger,
    onActivity,
  } = opts || {}

  if (!ctx?.agents || typeof ctx.agents.create !== 'function') {
    return { ok: false, degraded: true, error: 'agent 内核不可用' }
  }

  // 模型跟随 DSH 当前默认选择（agent-default-model），避免 profile 切换模型后子 agent 仍用旧 id。
  let resolvedAgentOptions = agentOptions
  try {
    const dm = ctx.get ? ctx.get('agentDefaultModel') : ctx.agentDefaultModel
    const sel = dm && typeof dm.currentSelection === 'function' ? dm.currentSelection() : null
    if (!opts.agentOptions && sel && sel.provider && sel.model) {
      resolvedAgentOptions = { provider: sel.provider, model: sel.model }
    }
  } catch { /* 取不到默认模型时用兜底 */ }

  const sessionId = `${sessionIdPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const result = { value: null, toolResult: null, toolCalls: 0 }
  const agentTools = (Array.isArray(tools) ? tools : []).map((t) => defineTool({
    name: t.name,
    description: t.description,
    parameters: t.parameters || {},
    output: {
      schema: { type: 'object', additionalProperties: true, properties: {} },
      render: (_a, v) => [{ type: 'text', text: JSON.stringify(v) }],
    },
    async execute(args, exec) {
      result.toolCalls += 1
      result.value = args
      const output = typeof t.execute === 'function' ? await t.execute(args, exec?.signal) : { ok: true }
      result.toolResult = output
      result.lastTool = t.name
      return output
    },
  }))
  const emit = (kind, label) => {
    if (typeof onActivity !== 'function') return
    try { onActivity({ kind, label, at: Date.now() }) } catch { /* ignore */ }
  }
  const setup = (agentCtx) => {
    for (const tool of agentTools) agentCtx.effect(() => agentCtx.tools.register(tool), `media-agent: ${tool.name}`)
    // 内部节点只允许调用自己的提交工具，挡住宿主其它工具（cua_run_code、递归 easy_material_parse 等）。
    try {
      const allowed = new Set(agentTools.map((t) => t.name))
      if (typeof agentCtx.tools?.guard === 'function') {
        agentCtx.tools.guard((exec) => (allowed.has(exec.name) ? undefined : `媒体管线内部节点只允许调用：${[...allowed].join(', ')}`))
      }
    } catch { /* 旧版 DSH 无 guard 时忽略 */ }
    if (typeof onActivity !== 'function' || typeof agentCtx.on !== 'function') return
    const seen = { thinking: false, tools: new Set(), steps: new Set() }
    agentCtx.on('agent/assistant-stream', ({ frame }) => {
      if (!frame) return
      if (frame.type === 'start') {
        const key = `${frame.turn || 0}:${frame.step || 0}`
        if (!seen.steps.has(key)) { seen.steps.add(key); emit('step', `第 ${(frame.step || 0) + 1} 步推理`) }
        seen.thinking = false
      } else if (frame.type === 'chunk' && frame.chunk) {
        const chunk = frame.chunk
        if (chunk.type === 'reasoning-delta' && !seen.thinking) { seen.thinking = true; emit('thinking', '正在思考') }
        else if (chunk.type === 'tool-call-delta' && chunk.name && !seen.tools.has(chunk.name)) {
          seen.tools.add(chunk.name); emit('tool', `调用工具：${chunk.name}`)
        }
      }
    })
  }

  let handle = null
  let timer = null
  try {
    handle = await ctx.agents.create({
      sessionId,
      agentOptions: resolvedAgentOptions,
      setup,
      // DSH 会话 header 的 origin 只允许 subagent / side / rewind；分析用内部会话用 side（不出现在会话列表）。
      meta: {
        origin: 'side',
        ...(opts.cwd ? { cwd: opts.cwd } : {}),
      },
    })
    // 图片以 image content block（附件引用）交给视觉模型；只给路径模型看不到图。
    const content = [{ type: 'text', text: opts.instruction || '' }]
    if (Array.isArray(opts.images)) {
      for (const part of opts.images) {
        if (part && part.type === 'image' && part.attachment) content.push({ type: 'image', attachment: part.attachment })
      }
    }
    handle.agent.followup(createUserMessage({
      content,
      source: { kind: opts.purpose || 'media-pipeline' },
    }))
    const idle = handle.agent.whenIdle()
    const timeoutMs = opts.timeoutMs ?? 180000
    if (timeoutMs > 0) {
      await Promise.race([
        idle,
        new Promise((resolve, reject) => {
          timer = setTimeout(() => reject(new Error(`agent 分析超时（${timeoutMs}ms）`)), timeoutMs)
        }),
      ])
    } else {
      await idle
    }
    if (result.toolCalls === 0) return { ok: false, degraded: true, error: 'agent 未提交结果', sessionId, result }
    return { ok: true, sessionId, result, viaAgent: true }
  } catch (err) {
    const message = String(err?.message || err || 'agent 会话失败')
    logger?.('media-agent')?.warn?.(`agent analysis ${opts.purpose || ''} failed: ${message}`)
    return { ok: false, degraded: true, error: message, sessionId, result }
  } finally {
    if (timer) clearTimeout(timer)
    if (handle) { try { await handle.dispose() } catch { /* ignore */ } }
  }
}

// 并发池：以最多 concurrency 个独立子 agent 处理 tasks，保持返回顺序与输入一致。
// 每个 task 是 () => Promise<value>；单个 task 抛错不影响其它，错误以 {ok:false,error} 回填。
export async function runPool(tasks, concurrency = 3) {
  const results = new Array(tasks.length)
  let cursor = 0
  const n = Math.max(1, Math.min(concurrency, tasks.length || 1))
  async function worker() {
    for (;;) {
      const i = cursor++
      if (i >= tasks.length) return
      try {
        results[i] = await tasks[i]()
      } catch (err) {
        results[i] = { ok: false, error: String(err?.message || err) }
      }
    }
  }
  await Promise.all(Array.from({ length: n }, () => worker()))
  return results
}
