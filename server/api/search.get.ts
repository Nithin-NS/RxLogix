import { removedPages } from '../services/removed-pages'
import { search, searchEntries, type SearchEntry } from '../../shared/search'
import { readContent } from '../services/content'
export default defineEventHandler(async event => {
  const config = useRuntimeConfig(event)
  const removed=removedPages(config.public.environment)
  const query = getQuery(event)
  const locale = query.locale === 'ja' ? 'ja' : 'en'
  const q = typeof query.q === 'string' ? query.q.slice(0, 120) : ''
  const resources = await readContent(config)
  const entries = searchEntries(locale, resources).filter(e=>!removed.includes(e.path))
  const ranked = search(q, entries)
  if (!q || !config.meiliUrl || !config.meiliKey) return ranked
  try {
    const response = await fetch(config.meiliUrl.replace(/\/$/, '') + '/indexes/rx_' + locale + '/search', {
      method: 'POST', headers: { Authorization: 'Bearer ' + config.meiliKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ q, limit: 30 }), signal: AbortSignal.timeout(3000),
    })
    if (!response.ok) return ranked
    const data = await response.json() as { hits: SearchEntry[] }
    const known = new Map(entries.map(e => [e.path, e]))
    const extra = data.hits.flatMap(hit => known.has(hit.path) && !ranked.some(r => r.path === hit.path) ? [known.get(hit.path)!] : [])
    return [...ranked, ...extra]
  } catch { return ranked }
})
