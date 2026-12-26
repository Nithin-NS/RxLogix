import { demoContent } from '../../shared/demo'
import {displayOf} from '../../shared/display'
import { rows, initialized } from '../services/cms'
import { companyDetails, companyKind, developmentCompany, type CompanyEntry } from '../../shared/company'
import { isPublic } from '../../shared/publication'
import { isPublicMedia } from '../services/content'
import { products } from '../../shared/registry'
import { localCareers } from '../services/local-careers'
export default defineEventHandler(async event => {
  setHeader(event, 'Cache-Control', 'no-store')
  const config = useRuntimeConfig(event)
  const development = demoContent(config)
  const careers = development ? await localCareers().catch(() => {
    console.warn('Local careers database unavailable.')
    return []
  }) : undefined
  const withCareers = (entries: CompanyEntry[]) => careers
    ? [...entries.filter(e => e.kind !== 'job' && e.kind !== 'office'), ...careers] : entries
  if (!initialized()) return development ? withCareers(developmentCompany) : []
  const raw = rows<import('../../shared/publication').Publication & {slug:string,kind:string,product:string,alt_text:string} & Record<string,unknown>>('content_items')
  const rawClaims = rows('claims')
  const rawMedia = rows('media_register')
  const claims = new Map((Array.isArray(rawClaims) ? rawClaims : []).map(c => [String(c.id), { ...c, id: String(c.id) }]))
  const media = (Array.isArray(rawMedia) ? rawMedia : []).filter(isPublicMedia)
  const records = (Array.isArray(raw) ? raw : []).filter(i => isPublic(i, claims, development))
  const result: CompanyEntry[] = []
  for (const en of records.filter(i => i.locale === 'en' && companyKind.safeParse(i.kind).success)) {
    const ja = records.find(i => i.translation_key === en.translation_key && i.locale === 'ja' && i.kind === en.kind)
    const a = companyDetails.safeParse(en.details), b = companyDetails.safeParse(ja?.details)
    if (!ja || !a.success || !b.success || !/^[a-z0-9-]+$/.test(en.slug) ||
      typeof en.title !== 'string' || typeof ja.title !== 'string' || typeof en.body !== 'string' || typeof ja.body !== 'string') continue
    if (['value','reference','certification','ai-example','ai-agent'].includes(en.kind) &&
      (!Array.isArray(en.claim_ids) || !en.claim_ids.length || !en.expires_at || !ja.expires_at)) continue
    if (['ai-example','ai-agent'].includes(en.kind) &&
      (!a.data.workflow || !a.data.product || !a.data.input || !a.data.output || !a.data.reviewer ||
        !b.data.workflow || !b.data.product || !b.data.input || !b.data.output || !b.data.reviewer ||
        !products.some(p => p.slug === a.data.product && p.group === a.data.workflow))) continue
    if (en.kind === 'ai-example' && (!a.data.correction || !a.data.outcome || !a.data.model || a.data.confidence === undefined ||
      !b.data.correction || !b.data.outcome || !b.data.model || b.data.confidence === undefined)) continue
    if (en.kind === 'ai-agent' && (!a.data.trigger || !b.data.trigger)) continue
    if (en.kind === 'value' && (!a.data.unit || !a.data.scope || a.data.value === undefined || !a.data.contact ||
      !b.data.unit || !b.data.scope || !b.data.contact || b.data.value === undefined)) continue
    if(['certification','reference'].includes(en.kind)){
      const start=Date.parse(a.data.date||'')
      if(!Number.isFinite(start)||start>Date.now()||!a.data.scope||!b.data.scope||a.data.date!==b.data.date)continue
    }
    const portrait = media.find(m => String(m.id) === String(en.media_id) && ['image/jpeg','image/png','image/webp'].includes(m.media_type))
    result.push({ ...displayOf(en), expires: en.expires_at && ja.expires_at ? new Date(Math.min(Date.parse(en.expires_at),Date.parse(ja.expires_at))).toISOString() : undefined, slug: en.slug, kind: companyKind.parse(en.kind), title: { en: en.title, ja: ja.title },
      body: { en: en.body, ja: ja.body }, details: { en: a.data, ja: b.data }, development: Boolean(en.development || ja.development),
      ...(en.kind === 'profile' && portrait && en.alt_text && ja.alt_text ? { image: '/api/media/' + en.media_id, imageAlt: { en: en.alt_text, ja: ja.alt_text } } : {}) })
  }
  return withCareers(result)
})

