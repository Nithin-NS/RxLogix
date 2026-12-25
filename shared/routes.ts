import { products, domains, formats, valuePages, companyPages, productPath, domainPath } from './registry'
import { resourcePath, type Resource } from './resources'
export function publicPaths(resources: Resource[] = []) {
  return [...new Set([
    '/', '/platform/', '/platform/architecture/', ...products.map(productPath), '/solutions/', ...domains.map(domainPath),
    '/pvone-ai/', '/pvone-ai/agents/', '/pvone-ai/governance/', ...valuePages.map(v => '/' + v.slug + '/'),
    '/interact/', ...formats.map(f => '/' + f.slug + '/'), '/company/', ...companyPages.map(c => '/' + c.slug + '/'),
    '/request-a-demo/', '/site-search/', '/privacy/', '/safety-reporting/', ...resources.filter(r => r.format !== 'film').map(resourcePath),
  ])]
}
