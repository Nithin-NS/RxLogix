import { removedPages } from '../services/removed-pages'
import { publicPaths } from '../../shared/routes'
import { localPath } from '../../shared/registry'
import { readContent } from '../services/content'
export default defineEventHandler(async event => {
  const config = useRuntimeConfig(event)
  const removed=removedPages(config.public.environment)
  const origin = config.public.siteUrl.replace(/\/$/, '')
  const resources = (await readContent(config)).filter(r => !r.development)
  const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  const urls = publicPaths(resources).filter(p => p !== '/site-search/'&&!removed.includes(p)).flatMap(p => (['en', 'ja'] as const).map(locale => {
    const url = escape(origin + localPath(p, locale))
    return '<url><loc>' + url + '</loc><xhtml:link rel="alternate" hreflang="en" href="' + escape(origin + localPath(p, 'en')) +
      '"/><xhtml:link rel="alternate" hreflang="ja" href="' + escape(origin + localPath(p, 'ja')) + '"/></url>'
  }))
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' + urls.join('') + '</urlset>'
})
