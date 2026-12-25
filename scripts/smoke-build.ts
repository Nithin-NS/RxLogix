import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { publicPaths } from '../shared/routes'
import { localPath } from '../shared/registry'
import { getResources } from '../shared/resources'
const port = 3011
const base = 'http://127.0.0.1:' + port
async function check(environment: 'development' | 'staging' | 'default') {
  const env: NodeJS.ProcessEnv = { ...process.env, PORT: String(port), HOST: '127.0.0.1', NUXT_PUBLIC_SITE_URL: base }
  if (environment === 'default') delete env.NUXT_PUBLIC_ENVIRONMENT
  else env.NUXT_PUBLIC_ENVIRONMENT = environment
  const child = spawn(process.execPath, ['.output/server/index.mjs'], {
    env,
    windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
  })
  let errors = ''
  child.stderr.on('data', data => { errors += String(data) })
  try {
    let ready = false
    for (let i = 0; i < 100; i++) {
      try { await fetch(base + '/robots.txt'); ready = true; break } catch { await new Promise(r => setTimeout(r, 200)) }
    }
    if (!ready) throw new Error('Build server did not start: ' + errors)
    for (const locale of ['en','ja'] as const) for (const path of publicPaths(getResources(environment === 'development'))) {
      const response = await fetch(base + localPath(path, locale))
      if (!response.ok) throw new Error('Build route failed ' + path + ' ' + response.status + ' ' + errors)
    }
    const media = await fetch(base + '/media/signal-webinar.mp4', { headers: { Range: 'bytes=0-99' } })
    if (media.status !== (environment === 'development' ? 206 : 404)) throw new Error('Unexpected development media status ' + media.status)
    if (environment === 'development') {
      const captions = await fetch(base + '/media/webinar-en.vtt')
      if (!(await captions.text()).includes('WEBVTT')) throw new Error('Invalid captions')
    } else {
      const content = await (await fetch(base + '/api/content')).json() as { development: boolean }[]
      if (content.some(item => item.development)) throw new Error('Development content exposed outside development')
    }
    console.log(environment + ' build routes and media passed')
  } finally {
    if (child.exitCode === null && child.signalCode === null) { child.kill(); await once(child, 'exit') }
  }
}
await check('development')
await check('staging')
await check('default')
