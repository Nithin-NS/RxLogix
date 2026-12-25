import { gzipSync } from 'node:zlib'

export default defineNitroPlugin(nitro => {
  if (import.meta.dev) return
  nitro.hooks.hook('render:response', (response, { event }) => {
    if (event.method !== 'GET' || response.statusCode !== 200 ||
      /^\/(?:ja\/)?(?:admin|preview|confirmation|api)(?:\/|$)/.test(event.path.split('?')[0]!) ||
      typeof response.body !== 'string' || response.body.length < 2048 ||
      !response.headers || response.headers['content-encoding'] || !response.headers['content-type']?.includes('text/html')) return
    response.headers.vary = [response.headers.vary, 'Accept-Encoding'].filter(Boolean).join(', ')
    if (!getRequestHeader(event, 'accept-encoding')?.split(',').some(token => token.trim() === 'gzip')) return
    response.body = gzipSync(response.body, { level: 4 })
    response.headers['content-encoding'] = 'gzip'
    delete response.headers['content-length']
  })
})
