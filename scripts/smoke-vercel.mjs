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
  const resources = await (await fetch(base + '/api/content')).json()
  if (process.argv.includes('--seeded')) {
    const company = await (await fetch(base + '/api/company')).json()
    const catalog = await (await fetch(base + '/api/catalog')).json()
    console.log({ resources: resources.length, company: company.length, products: catalog.products.length, domains: catalog.domains.length })
    for (const kind of ['profile', 'office', 'job']) assert.ok(company.some(item => item.kind === kind), kind)
    for (const format of ['webinars', 'events', 'insights', 'news', 'case-studies', 'podcasts', 'publications']) {
      assert.ok(resources.some(item => item.format === format && item.development), format)
    }
    assert.ok(catalog.products.length && catalog.domains.length)
    const pictures = resources.map(item => item.display?.image).filter(Boolean)
    assert.ok(pictures.length, 'seeded images')
    for (const path of new Set(pictures)) {
      const response = await fetch(base + path)
      assert.equal(response.status, 200, path)
      assert.match(response.headers.get('content-type'), /^image\//)
      assert.ok((await response.arrayBuffer()).byteLength > 100)
    }
    console.log('Verified featured images', pictures.length)
    for (const path of ['/leadership/', '/locations/', '/events/demo-events-duplicate-review/', '/webinars/workflow-review-webinar/']) {
      const response = await fetch(base + path)
      assert.equal(response.status, 200, path)
      assert.match(response.headers.get('x-robots-tag'), /noindex/)
    }
    const film = resources.find(item => item.format === 'film')
    const response = await fetch(base + (film?.media?.url || '/media/development-film.mp4'), { headers: { Range: 'bytes=0-99' } })
    assert.equal(response.status, 206)
    assert.equal((await response.arrayBuffer()).byteLength, 100)
    assert.equal((await fetch(base + '/api/safety-test', { method: 'POST' })).status, 404)
  } else {
    assert.ok(!resources.some(item => item.development))
  }
  assert.deepEqual(await readdir(root), [])
} finally {
  server.close()
  process.chdir(cwd)
  await rmdir(root)
}
