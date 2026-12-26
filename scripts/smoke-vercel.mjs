import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtemp, readdir, rmdir } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Exercise the packaged function without the developer's SQLite files or external services.
const root = await mkdtemp(join(tmpdir(), 'rx-vercel-'))
const cwd = process.cwd()
process.chdir(root)
for (const key of Object.keys(process.env)) {
  if (key.startsWith('NUXT_') || key === 'RX_CMS_DIR') delete process.env[key]
}
process.env.NUXT_PUBLIC_ENVIRONMENT = 'staging'
const server = createServer()
try {
  const { default: handler } = await import('../.vercel/output/functions/__fallback.func/index.mjs')
  server.on('request', handler)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = 'http://127.0.0.1:' + server.address().port
  for (const path of ['/', '/ja/', '/api/catalog', '/api/company', '/api/content', '/request-a-demo/']) {
    const response = await fetch(base + path, { redirect: 'manual' })
    assert.equal(response.status, 200, path)
    if (path.startsWith('/api/')) await response.json()
    else assert.match(await response.text(), /<h1\b/i, path)
    console.log(response.status, path)
  }
  assert.deepEqual(await readdir(root), [])
} finally {
  server.close()
  process.chdir(cwd)
  await rmdir(root)
}
