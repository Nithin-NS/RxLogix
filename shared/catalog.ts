import { products, domains, type LocalText, type Product, type Domain } from './registry'
export interface CatalogOverrides {
  removed?:string[]
  products: { display?:import('./display').Display; slug: string; name?: string; overview?:LocalText; benefit: LocalText; steps: LocalText[] }[]
  domains: { display?:import('./display').Display; slug: string; name?: LocalText; description: LocalText; example: LocalText; product: string }[]
}
export function mergeCatalog(overrides: CatalogOverrides) {
  const mergedProducts: Product[] = products.filter(p=>!overrides.removed?.includes('/platform/'+p.slug+'/')).map(p => ({ ...p, ...overrides.products.find(o => o.slug === p.slug) }))
  const mergedDomains: Domain[] = domains.filter(d=>!overrides.removed?.includes('/solutions/'+d.slug+'/')).map(d => ({ ...d, ...overrides.domains.find(o => o.slug === d.slug) }))
  return { products: mergedProducts, domains: mergedDomains }
}

