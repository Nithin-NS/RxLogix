import { timingSafeEqual } from 'node:crypto'
import { z } from 'zod'
import { previewContent } from '../services/content'
export default defineEventHandler(async event => {
  setHeader(event, 'Cache-Control', 'private, no-store')
  setHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
  const config = useRuntimeConfig(event)
  const supplied = getHeader(event, 'authorization')?.replace(/^Bearer /, '') || ''
  const a = Buffer.from(supplied), b = Buffer.from(config.previewSecret)
  if (b.length < 32 || a.length !== b.length || !timingSafeEqual(a, b)) throw createError({ statusCode: 401 })
  const parsed = z.object({ id: z.string().regex(/^[a-zA-Z0-9-]{1,80}$/) }).safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400 })
  return await previewContent(config, parsed.data.id)
})
