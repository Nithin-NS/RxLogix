import { timingSafeEqual } from 'node:crypto'
import { readContent } from '../services/content'
import { syncSearch } from '../services/search-index'
export default defineEventHandler(async event => {
  const config = useRuntimeConfig(event)
  const a = Buffer.from(getHeader(event, 'authorization')?.replace(/^Bearer /, '') || '')
  const b = Buffer.from(config.cmsWebhookSecret)
  if (b.length < 32 || a.length !== b.length || !timingSafeEqual(a, b)) throw createError({ statusCode: 401 })
  setHeader(event, 'Cache-Control', 'private, no-store')
  if (config.meiliUrl && config.meiliKey) await syncSearch(config.meiliUrl, config.meiliKey, await readContent(config))
  return { updated: true }
})
