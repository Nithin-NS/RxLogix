import { demoContent } from '../../shared/demo'
import { removedPages } from '../services/removed-pages'
import { rows, initialized } from '../services/cms'
import { isPublic } from '../../shared/publication'
import { products, domains } from '../../shared/registry'
import {displayOf} from '../../shared/display'
import type { CatalogOverrides } from '../../shared/catalog'
export default defineEventHandler(async event => {
  setHeader(event, 'Cache-Control', 'no-store')
  const config = useRuntimeConfig(event)
  const removed=removedPages(config.public.environment)
  const result: CatalogOverrides = { products: [], domains: [], removed }
  if (!initialized()) return result
  const raw = rows<import('../../shared/publication').Publication & {slug:string,kind:string,product:string,alt_text:string} & Record<string,unknown>>('content_items')
  const rawClaims = rows('claims')
  const claims = new Map((Array.isArray(rawClaims) ? rawClaims : []).map(c => [String(c.id), { ...c, id: String(c.id) }]))
  const items = (Array.isArray(raw) ? raw : []).filter(i => isPublic(i, claims, demoContent(config)))
  for (const en of items.filter(i => i.locale === 'en')) {
    const ja = items.find(i => i.translation_key === en.translation_key && i.locale === 'ja' && i.kind === en.kind)
    if (!ja || typeof en.title !== 'string' || typeof ja.title !== 'string' || typeof en.summary !== 'string' || typeof ja.summary !== 'string' || typeof en.body !== 'string' || typeof ja.body !== 'string') continue
    if (en.kind === 'product' && products.some(p => p.slug === en.slug)) {
      const overview={en:String((en.details as {overview?:string})?.overview||''),ja:String((ja.details as {overview?:string})?.overview||'')}
      const a = en.body.split('\n').filter(Boolean), b = ja.body.split('\n').filter(Boolean)
      if (a.length === 3 && b.length === 3) result.products.push({ ...displayOf(en), slug: en.slug, name: en.title, overview, benefit: { en: en.summary, ja: ja.summary }, steps: a.map((v: string, i: number) => ({ en: v, ja: b[i]! })) })
    }
    if (en.kind === 'domain' && domains.some(d => d.slug === en.slug) && products.some(p => p.slug === en.product))
      result.domains.push({ ...displayOf(en), slug: en.slug, name: {en:en.title,ja:ja.title}, description: { en: en.summary, ja: ja.summary }, example: { en: en.body, ja: ja.body }, product: en.product })
  }
  return result
})


