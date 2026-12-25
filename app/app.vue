<script setup lang="ts">
import type { CatalogOverrides } from '~~/shared/catalog'
const { data: settings } = await useFetch('/api/site-settings')
useState<Record<string,string>>('site-settings',()=>({})).value=settings.value||{}
const resources = useResources()
import type { CompanyEntry } from '~~/shared/company'
const company = useState<CompanyEntry[]>('company-content', () => [])
const { data: companyData } = await useFetch('/api/company', { key: 'public-company' })
company.value = companyData.value || []
const { data } = await useFetch('/api/content', { key: 'public-content' })
resources.value = data.value || []
const catalog = useState<CatalogOverrides>('catalog-overrides', () => ({ products: [], domains: [] }))
const { data: overrides } = await useFetch('/api/catalog', { key: 'public-catalog' })
if (overrides.value) catalog.value = overrides.value
</script>
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
