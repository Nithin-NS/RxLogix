export default defineEventHandler(event => {
  const config = useRuntimeConfig(event)
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  if (config.public.environment !== 'production') return 'User-agent: *\nDisallow: /\n'
  return 'User-agent: *\nDisallow: /api/\nDisallow: /confirmation/\nDisallow: /ja/confirmation/\nDisallow: /preview/\nSitemap: ' + config.public.siteUrl + '/sitemap.xml\n'
})
