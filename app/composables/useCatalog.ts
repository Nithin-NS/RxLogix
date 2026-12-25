import { mergeCatalog, type CatalogOverrides } from '~~/shared/catalog'
export function useCatalog() {
  const overrides = useState<CatalogOverrides>('catalog-overrides', () => ({ products: [], domains: [] }))
  return computed(() => mergeCatalog(overrides.value))
}
