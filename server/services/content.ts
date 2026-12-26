import { demoContent } from '../../shared/demo'
import {displayOf} from '../../shared/display'
import {siteZone} from './site-zone'
import {isoTime} from '../../shared/publishing'
import { rows, initialized, getRow } from './cms'
import { z } from 'zod'
import { getResources, resourceDetails, type Resource } from '../../shared/resources'
import { isPublic } from '../../shared/publication'
const itemSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  translation_key: z.string(), slug: z.string().regex(/^[a-z0-9-]+$/), kind: z.string(), locale: z.enum(['en', 'ja']),
  title: z.string(), summary: z.string(), body: z.string(), status: z.string(),
  owner: z.string().nullable().optional(), revision: z.number().optional(), reviewed_at: z.string().nullable().optional(),
  publish_at: z.string().nullable().optional(), expires_at: z.string().nullable().optional(),
  development: z.boolean().optional(), claim_ids: z.array(z.string()).nullable().optional(),
  related_ids: z.array(z.string()).nullable().optional(), product: z.string().nullable().optional(),
  domain: z.string().nullable().optional(), starts_at: z.string().nullable().optional(), ends_at: z.string().nullable().optional(),
  time_zone: z.string().nullable().optional(), author: z.string().nullable().optional(), format: z.string().nullable().optional(),
  media_id: z.string().nullable().optional(),
  details: z.unknown().optional(),
})
type Item = z.infer<typeof itemSchema>
export interface ContentConfig { public: { environment: string } }
export async function readContent(config: ContentConfig): Promise<Resource[]> {
  const development = demoContent(config)
  if (!initialized()) return getResources(development)
  const raw = rows('content_items')
  const zone=siteZone()
  const rawClaims = rows('claims')
  const media = rows('media_register')
  const publicMedia = new Map((Array.isArray(media) ? media : []).filter(isPublicMedia).map(m => [String(m.id), m]))
  const claims = new Map((Array.isArray(rawClaims) ? rawClaims : []).map(c => [String(c.id), { ...c, id: String(c.id) }]))
  const items: Item[] = (Array.isArray(raw) ? raw : []).flatMap(row => {
    const parsed = itemSchema.safeParse(row)
    return parsed.success && isPublic(parsed.data, claims, development) && parsed.data.kind === 'resource' ? [parsed.data] : []
  })
  return items.filter(i => i.locale === 'en').flatMap(en => {
    const ja = items.find(i => i.translation_key === en.translation_key && i.locale === 'ja')
    if (!ja || !en.format || !en.starts_at || !['case-studies','webinars','podcasts','events','publications','insights','news','film'].includes(en.format)) return []
    if (!Number.isFinite(Date.parse(en.starts_at)) || (en.ends_at && !Number.isFinite(Date.parse(en.ends_at)))) return []
    const timeZone=['events','webinars'].includes(en.format)?en.time_zone||zone:zone
    try { new Intl.DateTimeFormat('en', { timeZone }).format() } catch { return [] }
    const mediaRecord = en.media_id ? publicMedia.get(en.media_id) : undefined
    if(en.format==='publications' && mediaRecord && mediaRecord.media_type!=='application/pdf')return []
    if(en.format==='publications' && !mediaRecord && (en.media_id || !development || !(en.slug==='safety-workflow-reference'||en.slug.startsWith('demo-publications-'))))return []
    if (mediaRecord?.media_type === 'video/mp4' && (!en.body.trim() || !ja.body.trim())) return []
    const enDetails = resourceDetails.safeParse(en.details), jaDetails = resourceDetails.safeParse(ja.details)
    const related = (en.related_ids || []).flatMap(id => {
      const target = items.find(i => i.locale === 'en' && (i.id === id || i.translation_key === id) && i.kind === 'resource')
      return target ? [target.slug] : []
    })
    return [{
      ...displayOf(raw.find(row=>String(row.id)===en.id)||{}), slug: en.slug, format: en.format, title: { en: en.title, ja: ja.title }, summary: { en: en.summary, ja: ja.summary },
      body: { en: en.body, ja: ja.body }, author: { en: en.author || '', ja: ja.author || '' }, date: isoTime(en.starts_at),
      end: en.ends_at ? isoTime(en.ends_at) : undefined, timeZone, product: en.product || '', domain: en.domain || '',
      status: 'published' as const, development: Boolean(en.development || ja.development),
      ...(related.length ? { related } : {}),
      ...(enDetails.success && jaDetails.success ? { details: { en: enDetails.data, ja: jaDetails.data } } : {}),
      ...(mediaRecord ? { media: { url: '/api/media/' + en.media_id, type: mediaRecord.media_type,
        ...(typeof mediaRecord.file_size === 'number' && mediaRecord.file_size > 0 ? { size: mediaRecord.file_size } : {}),
        ...(mediaRecord.poster_id ? { poster: '/api/media/' + en.media_id + '?track=poster' } : {}),
        ...(mediaRecord.captions_id ? { captions: '/api/media/' + en.media_id + '?track=captions' } : {}) } } : {}),
    }]
  })
}
export function isPublicMedia(value: unknown): value is { id: string | number; file_id: string; captions_id?: string; poster_id?: string; media_type: string; file_size?: number } {
  if (!value || typeof value !== 'object') return false
  const m = value as Record<string, unknown>
  return m.status === 'published' && m.rights === true && m.restricted === false &&
    typeof m.file_id === 'string' && /^[0-9a-f-]{36}$/i.test(m.file_id) &&
    typeof m.expires_at === 'string' && Date.parse(m.expires_at) > Date.now() &&
    typeof m.media_type === 'string' && ['video/mp4','audio/mpeg','text/vtt','application/pdf','image/jpeg','image/png','image/webp'].includes(m.media_type) &&
    (m.media_type !== 'video/mp4' || (typeof m.captions_id === 'string' && /^[0-9a-f-]{36}$/i.test(m.captions_id) &&
      typeof m.poster_id === 'string' && /^[0-9a-f-]{36}$/i.test(m.poster_id)))
}
export async function previewContent(config: ContentConfig, id: string) {
  return itemSchema.parse(getRow('content_items', Number(id)))
}
