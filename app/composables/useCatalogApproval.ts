import { demoContent } from '../../shared/demo'
import type { CatalogOverrides } from '~~/shared/catalog'
export function useCatalogApproval() {
  const development = demoContent(useRuntimeConfig())
  const overrides = useState<CatalogOverrides>('catalog-overrides', () => ({ products: [], domains: [] }))
  return {
    productApproved: (slug: string) => development || overrides.value.products.some(p => p.slug === slug),
    domainApproved: (slug: string) => development || overrides.value.domains.some(d => d.slug === slug),
  }
}
