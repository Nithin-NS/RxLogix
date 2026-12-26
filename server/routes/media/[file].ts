import { demoContent } from '../../../shared/demo'
const types: Record<string, string> = {
  'development-film.mp4': 'video/mp4', 'signal-webinar.mp4': 'video/mp4',
  'development-podcast.mp3': 'audio/mpeg', 'film-poster.svg': 'image/svg+xml',
  'film-en.vtt': 'text/vtt', 'film-ja.vtt': 'text/vtt', 'webinar-en.vtt': 'text/vtt',
  'webinar-ja.vtt': 'text/vtt', 'podcast-en.vtt': 'text/vtt', 'podcast-ja.vtt': 'text/vtt',
  'workflow-reference-en.html': 'text/html; charset=utf-8', 'workflow-reference-ja.html': 'text/html; charset=utf-8',
}
export default defineEventHandler(async event => {
  const file = getRouterParam(event, 'file') || ''
  if (!demoContent(useRuntimeConfig(event)) || !types[file]) throw createError({ statusCode: 404 })
  const raw = await useStorage('assets:development-media').getItemRaw<Uint8Array | string>(file)
  if (!raw) throw createError({ statusCode: 404 })
  const bytes = typeof raw === 'string' ? new TextEncoder().encode(raw) : Uint8Array.from(raw)
  setHeader(event, 'Content-Type', types[file]!)
  setHeader(event, 'Cache-Control', 'private, no-store')
  setHeader(event, 'X-Content-Type-Options', 'nosniff')
  setHeader(event, 'Accept-Ranges', 'bytes')
  const range = getHeader(event, 'range')
  let start = 0, end = bytes.length - 1
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range)
    if (!match || (!match[1] && !match[2])) throw createError({ statusCode: 416 })
    if (!match[1]) start = Math.max(0, bytes.length - Number(match[2]))
    else { start = Number(match[1]); if (match[2]) end = Math.min(end, Number(match[2])) }
    if (start > end || start >= bytes.length) { setHeader(event, 'Content-Range', 'bytes */' + bytes.length); throw createError({ statusCode: 416 }) }
    setResponseStatus(event, 206)
    setHeader(event, 'Content-Range', 'bytes ' + start + '-' + end + '/' + bytes.length)
  }
  setHeader(event, 'Content-Length', end - start + 1)
  return getMethod(event) === 'HEAD' ? null : new Response(bytes.slice(start, end + 1), { status: range ? 206 : 200,
    headers: { 'Content-Type': types[file]!, ...(range ? { 'Content-Range': 'bytes ' + start + '-' + end + '/' + bytes.length } : {}) } })
})
