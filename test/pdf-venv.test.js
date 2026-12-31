import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { uvCandidates, resolveUv, depsHint, resolvePdfPython, createVenvHealer } from '../lib/core/pdf.js'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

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

test('PDF 跨页去重复用图片时，正文 ref 与真实文件路径一致', async () => {
  const python = resolvePdfPython()
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'pdf-dedup-'))
  const script = path.join(tmp, 'make.py')
  const pdf = path.join(tmp, 'dup.pdf')
  const out = path.join(tmp, 'out')
  try {
    await fs.writeFile(script, [
      'import pymupdf as fitz, struct, zlib, subprocess, sys, random',
      'w=h=120',
      'rng=random.Random(42)',
      'raw=b"".join(b"\\x00"+bytes(rng.randrange(256) for _ in range(w*3)) for _ in range(h))',
      'def chunk(t,d): return struct.pack(">I",len(d))+t+d+struct.pack(">I",zlib.crc32(t+d)&0xffffffff)',
      'png=b"\\x89PNG\\r\\n\\x1a\\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",w,h,8,2,0,0,0))+chunk(b"IDAT",zlib.compress(raw))+chunk(b"IEND",b"")',
      'doc=fitz.open()',
      'for _ in range(2):',
      '    p=doc.new_page(); p.insert_text((72,72),"page note"); p.insert_image(fitz.Rect(50,120,170,240),stream=png)',
      'doc.save(sys.argv[1])',
      'subprocess.run([sys.executable, sys.argv[2], sys.argv[1], sys.argv[3]], check=True)',
    ].join('\n'))
    await execFileAsync(python, [script, pdf, path.resolve(import.meta.dirname, '../runtime/pdf_extract.py'), out])
    const pages = JSON.parse(await fs.readFile(path.join(out, 'text.json'), 'utf8'))
    const p1 = pages[0].images[0]
    const p2 = pages[1].images[0]
    assert.equal(p1.path, 'extracted/p001_i01.png')
    assert.equal(p2.path, 'extracted/p001_i01.png')
    assert.equal(p2.ref, '[[IMG:p001_i01]]', '去重后 ref 必须指向复用文件的真实名字')
    assert.equal(p2.deduplicated, true)
    assert.ok(pages[1].text.includes('[[IMG:p001_i01]]'))
    assert.ok(!pages[1].text.includes('[[IMG:p002_i01]]'))
    await fs.access(path.join(out, p2.path))
  } finally {
    await fs.rm(tmp, { recursive: true, force: true })
  }
})

test('runtime/.venv 被 pnpm 重装清掉后，自愈缓存失效并重新建 venv', async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'pdf-venv-heal-'))
  const venvDir = path.join(tmp, 'runtime', '.venv')
  const python = path.join(venvDir, 'bin', 'python')
  const fakeUv = path.join(tmp, 'uv')
  const log = path.join(tmp, 'uv.log')
  try {
    await fs.writeFile(fakeUv, [
      '#!/bin/sh',
      `echo "$@" >> "${log}"`,
      'if [ "$1" = "venv" ]; then',
      '  mkdir -p "$4/bin"',
      '  printf "#!/bin/sh\\nexit 0\\n" > "$4/bin/python"',
      '  chmod +x "$4/bin/python"',
      'fi',
    ].join('\n'))
    await fs.chmod(fakeUv, 0o755)
    const env = { UV_BIN: fakeUv, PATH: '/usr/bin:/bin' }
    const ensureVenv = createVenvHealer({ venvDir, python, env })

    assert.equal((await ensureVenv()).ok, true)
    assert.equal((await ensureVenv()).ok, true)
    assert.equal((await fs.readFile(log, 'utf8')).trim().split('\n').length, 2, 'venv 在时只自愈一次')

    // 模拟 pnpm 重装运行态副本清掉 runtime/.venv
    await fs.rm(venvDir, { recursive: true, force: true })
    assert.equal((await ensureVenv()).ok, true, 'venv 被删后必须重新自愈，不能沿用成功缓存')
    assert.equal((await fs.readFile(log, 'utf8')).trim().split('\n').length, 4)
  } finally {
    await fs.rm(tmp, { recursive: true, force: true })
  }
})
