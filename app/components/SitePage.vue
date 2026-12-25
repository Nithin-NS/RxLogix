<script setup lang="ts">
import {displayOf} from '~~/shared/display'
import {publishedPath} from '~~/shared/publishing'
import { formats, valuePages, companyPages } from '~~/shared/registry'
import { resourcePath } from '~~/shared/resources'
import { searchEntries } from '~~/shared/search'
import { localPath } from '~~/shared/registry'
const { current, locale, words, path } = useSite()
const resources = useResources()
const catalog = useCatalog()
const product = computed(() => catalog.value.products.find(p => current.value === '/platform/' + p.slug + '/'))
const domain = computed(() => catalog.value.domains.find(d => current.value === '/solutions/' + d.slug + '/'))
const resource = computed(() => resources.value.find(r => current.value === resourcePath(r)))
const company=useState<import('~~/shared/company').CompanyEntry[]>('company-content',()=>[])
const listing=computed(()=>company.value.find(e=>(e.kind==='job'||e.kind==='office')&&current.value==='/'+(e.kind==='job'?'careers':'locations')+'/'+e.slug+'/'))
const section = computed(() => {
  const p = current.value
  if (p === '/') return 'home'
  if (product.value) return 'product'
  if (domain.value) return 'domain'
  if (resource.value) return 'resource'
  if (p === '/request-a-demo/') return 'demo'
  if (p === '/confirmation/') return 'receipt'
  if (p === '/preview/') return 'preview'
  if (p === '/platform/' || p === '/platform/architecture/') return 'platform'
  if (p === '/solutions/') return 'solutions'
  if (['/pvone-ai/', '/pvone-ai/agents/', '/pvone-ai/governance/'].includes(p)) return 'ai'
  if (valuePages.some(v => p === '/' + v.slug + '/')) return 'value'
  if (p === '/interact/' || formats.some(f => p === '/' + f.slug + '/')) return 'interact'
  if (listing.value || p === '/company/' || companyPages.some(c => p === '/' + c.slug + '/')) return 'company'
  if (['/site-search/', '/privacy/', '/safety-reporting/'].includes(p)) return 'utility'
  return 'missing'
})
const title = computed(() => listing.value?.title[locale.value]||product.value?.name || domain.value?.name[locale.value] || resource.value?.title[locale.value] ||
  searchEntries(locale.value).find(e => e.path === current.value)?.title ||
  (section.value === 'home' ? words.value.hero : current.value.split('/').filter(Boolean).at(-1)?.replace(/-/g, ' ') || words.value.notFound))
if (import.meta.server && section.value === 'missing') {
  const event = useRequestEvent()
  if (event) setResponseStatus(event, 404)
}
const route=useRoute()
const homeSettings=useState<Record<string,string>>('site-settings')
const display=computed(()=>{
  if(section.value==='home')return displayOf(homeSettings.value).display
  const entry=company.value.find(e=>e.slug===route.query.entry&&publishedPath(e.kind,e.slug).split('?')[0]===current.value)
  return (listing.value||resource.value||product.value||domain.value||entry)?.display
})
provide('pageDisplay',display)
const config = useRuntimeConfig()
const siteUrl = config.public.siteUrl.replace(/\/$/, '')
useHead(() => ({ title: display.value?.title[locale.value] || (section.value === 'home' ? 'RxLogix | ' + words.value.hero : title.value + ' | RxLogix'),
  link: [
    { rel: 'canonical', href: siteUrl + localPath(current.value, locale.value) },
    { rel: 'alternate', hreflang: 'en', href: siteUrl + localPath(current.value, 'en') },
    { rel: 'alternate', hreflang: 'ja', href: siteUrl + localPath(current.value, 'ja') },
  ],
  script: section.value === 'missing' || section.value === 'receipt' ? [] : [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', name: title.value,
      url: siteUrl + localPath(current.value, locale.value), inLanguage: locale.value }).replace(/</g, '\\u003c'),
  }],
  meta: [...(display.value?.image?[{property:'og:image',content:siteUrl+display.value.image}]:[]),
    { name: 'description', content: display.value?.description[locale.value] || resource.value?.summary[locale.value] || product.value?.benefit[locale.value] || domain.value?.description[locale.value] || (section.value==='home' ? words.value.intro : title.value+' · '+words.value.intro) },
    ...(section.value === 'missing' || section.value === 'receipt' || section.value === 'preview' || config.public.environment !== 'production' ? [{ name: 'robots', content: 'noindex, nofollow' }] : [])] }))
</script>
<template>
  <HomePage v-if="section === 'home'" />
  <ProductPage v-else-if="section === 'product' && product" :product="product" />
  <DemoForm v-else-if="section === 'demo'" />
  <ReceiptPage v-else-if="section === 'receipt'" />
  <PreviewPage v-else-if="section === 'preview'" />
  <PlatformPage v-else-if="section === 'platform'" />
  <SolutionsPage v-else-if="section === 'solutions' || section === 'domain'" :domain="domain" />
  <ResourcePage v-else-if="section === 'interact' || section === 'resource'" :resource="resource" />
  <SafetyPage v-else-if="current === '/safety-reporting/'" />
  <EditorialPage v-else-if="['ai', 'value', 'company', 'utility'].includes(section)" :section="section" />
  <div v-else class="shell receipt-page">
    <h1>{{ words.notFound }}</h1><p class="lead">{{ words.notFoundText }}</p>
    <div class="simple-links"><NuxtLink :to="path('/site-search/')">{{ words.search }}</NuxtLink>
      <NuxtLink :to="path('/')">{{ words.returnHome }}</NuxtLink><NuxtLink :to="path('/contact/')">{{ words.contact }}</NuxtLink></div>
  </div>
</template>
