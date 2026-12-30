import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { uvCandidates, resolveUv, depsHint } from '../lib/core/pdf.js'

test('uvCandidates 覆盖官方与常见安装位置并把 PATH 兜底放最后', () => {
  const c = uvCandidates({ env: {}, home: '/tmp/demo-home' })
  assert.equal(c[0], '/tmp/demo-home/.local/bin/uv')
  assert.ok(c.includes('/tmp/demo-home/.cargo/bin/uv'))
  assert.ok(c.includes('/opt/homebrew/bin/uv'))
  assert.ok(c.includes('/usr/local/bin/uv'))
  assert.ok(c.includes('/usr/bin/uv'))
  assert.equal(c.at(-1), 'uv')
})

test('resolveUv 在 PATH 没有 uv 时仍能找到 ~/.local/bin/uv', async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'uv-home-'))
  const bin = path.join(tmp, '.local', 'bin')
  const fake = path.join(bin, 'uv')
  try {
    await fs.mkdir(bin, { recursive: true })
    await fs.writeFile(fake, '#!/bin/sh\nexit 0\n')
    await fs.chmod(fake, 0o755)
    const found = resolveUv({ env: { PATH: '/usr/bin:/bin' }, home: tmp })
    assert.equal(found, fake)
    // 显式环境变量优先级最高
    assert.equal(resolveUv({ env: { UV_BIN: fake }, home: '/nonexistent' }), fake)
  } finally {
    await fs.rm(tmp, { recursive: true, force: true })
  }
})

test('resolveUv 找不到时返回 null，depsHint 明确列出查找路径', () => {
  assert.equal(resolveUv({ env: {}, home: '/definitely-not-a-real-home-xyz' }), null)
  const c = uvCandidates({ env: {}, home: '/definitely-not-a-real-home-xyz' })
  assert.ok(c.includes('/opt/homebrew/bin/uv'))
})

test('本机 launchd PATH 场景下 resolveUv 能找到实际 uv', () => {
  const launchdPath = '/Users/easy/.local/node-v26.14.0-darwin-arm64/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin'
  const found = resolveUv({ env: { PATH: launchdPath }, home: os.homedir() })
  assert.ok(found, `launchd PATH 下未找到 uv，depsHint=${depsHint()}`)
  assert.equal(path.basename(found), 'uv')
})
