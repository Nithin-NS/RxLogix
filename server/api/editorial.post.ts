import { timingSafeEqual } from 'node:crypto'
import { z } from 'zod'
import { rows, put, getRow, atomic } from '../services/cms'
import { isPublic } from '../../shared/publication'
const input = z.discriminatedUnion('action', [
  z.object({ action: z.literal('publish'), id: z.string().regex(/^\d+$/) }),
  z.object({ action: z.literal('rollback'), id: z.string().regex(/^\d+$/), revision: z.number().int().positive() }),
])
export default defineEventHandler(async event => {
  const config = useRuntimeConfig(event)
  setHeader(event, 'Cache-Control', 'private, no-store')
  setHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
  const supplied = Buffer.from(getHeader(event, 'authorization')?.replace(/^Bearer /, '') || '')
  const secret = Buffer.from(config.editorialSecret || '')
  if (secret.length < 32 || supplied.length !== secret.length || !timingSafeEqual(supplied, secret))
    throw createError({ statusCode: 401 })
  const parsed = input.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400 })
  const { id } = parsed.data
  const item = getRow('content_items',Number(id))
  if (!item) throw createError({statusCode:404})
  const history = rows<{content_id:string;revision:number;snapshot:Record<string,unknown>}>('content_revisions').filter(h=>h.content_id===id)
  const requestedRevision = parsed.data.action === 'rollback' ? parsed.data.revision : undefined
  const prior = requestedRevision ? history.find(h => h.revision === requestedRevision)?.snapshot : item
  if (!prior) throw createError({ statusCode: 404 })
  const rawClaims = rows('claims') as { id: string | number }[]
  const claims = new Map(rawClaims.map(c => [String(c.id), { ...c, id: String(c.id) }]))
  const revision = Math.max(Number(item.revision) || 0, ...history.map(h => h.revision)) + 1
  const candidate = { ...prior, status: 'published', revision, reviewed_at: new Date().toISOString() }
  if (!isPublic({ ...candidate, publish_at: undefined }, claims, config.public.environment === 'development')) throw createError({ statusCode: 400, statusMessage: 'Publication checks failed' })
  // Store the approved revision before changing the public record.
  const fields = ['translation_key','slug','kind','locale','title','summary','body','owner','publish_at','expires_at','development',
    'claim_ids','related_ids','product','domain','starts_at','ends_at','time_zone','author','format','media_id','details','alt_text']
  const snapshot = Object.fromEntries(fields.filter(k => k in candidate).map(k => [k, candidate[k as keyof typeof candidate]]))
  atomic(() => {
    put('content_revisions', { content_id: id, revision, snapshot, saved_at: new Date().toISOString(), reviewer: 'editorial-service' })
    put('content_items', { ...item, ...snapshot, status: 'published', revision, reviewed_at: candidate.reviewed_at })
  })
  return { id, revision }
})
