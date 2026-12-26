<script setup lang="ts">
import { demoContent } from '../../shared/demo'
import { trainingCases } from '~~/shared/scenarios'
import { ArrowRight, ArrowUpRight } from '@lucide/vue'
import { domainPath, productPath, findProduct, type Domain } from '~~/shared/registry'
import type { CatalogOverrides } from '~~/shared/catalog'
const props = defineProps<{ domain?: Domain }>()
const { locale, words, path } = useSite()
const route = useRoute()
const router = useRouter()
const catalog = useCatalog()
const { domainApproved, productApproved } = useCatalogApproval()
const development = demoContent(useRuntimeConfig())
const overrides = useState<CatalogOverrides>('catalog-overrides', () => ({ products: [], domains: [] }))
const approved = computed(() => development || overrides.value.domains.some(d => d.slug === props.domain?.slug))
const domains = computed(() => catalog.value.domains)
const products = computed(() => catalog.value.products)
const selected = computed(() => typeof route.query.product === 'string' && findProduct(route.query.product) ? route.query.product : '')
const visible = computed(() => domains.value.filter(d => !selected.value || d.product === selected.value))
const product = computed(() => products.value.find(p => p.slug === props.domain?.product))
function filter(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  router.replace({ path: route.path, query: value ? { product: value } : {} })
}
</script>
<template>
  <div class="shell inner-page">
    <Breadcrumbs :parent="words.solutions" parent-path="/solutions/" :title="domain ? domain.name[locale] : words.overview" />
    <template v-if="domain">
      <div class="edition-tabs">
        <NuxtLink v-for="d in domains" :key="d.slug" :to="path(domainPath(d))">{{ d.name[locale] }}</NuxtLink>
      </div>
      <section class="domain-intro">
        <div>
          <h1>{{ domain.name[locale] }}</h1>
          <p v-if="approved" class="lead">{{ domain.description[locale] }}</p>
      <NuxtLink :to="path('/request-a-demo/') + '?domain=' + domain.slug + '&product=' + domain.product" class="button primary">{{ words.demo }} <ArrowRight :size="18" /></NuxtLink>
          <NuxtLink v-if="product" :to="path(productPath(product))" class="button secondary">{{ product.name }} <ArrowRight :size="16"/></NuxtLink>
        </div>
        <img v-if="domain.display?.image" class="page-cover" :src="domain.display.image" :alt="domain.display.alt[locale]">
        <SafetyWindow v-else-if="product && productApproved(product.slug)" :product="product"/>
        <SceneArt v-else :topic="domain.slug"/>
      </section>
      <section v-if="approved" class="section ruled-section"><h2>{{ development ? words.sample : words.workflowLabel }}</h2><RichBody class="lead" :value="domain.example[locale]"/>
        <div v-if="development && trainingCases[domain.slug]" class="decision-example">
          <p class="example-note">{{ locale==='ja'?'架空の研修事例':'Fictional training record' }}</p>
          <p>{{ trainingCases[domain.slug]?.[locale] }}</p>
          <div class="decision-row"><span>{{ locale==='ja'?'対象地域':'Market availability' }}</span><strong>{{ locale==='ja'?'米国・日本の研修用環境のみ。商用提供は未確認です。':'US and Japan training environments only. Commercial availability is unconfirmed.' }}</strong></div>
          <div class="decision-row"><span>{{ locale==='ja'?'将来の検討事項':'Future exercise' }}</span><strong>{{ locale==='ja'?'地域間の引継ぎを検証。提供予定を示すものではありません。':'Test a cross-region handoff. This is a training plan, not a release commitment.' }}</strong></div>
        </div>
        <h3>{{ words.choose }}</h3>
        <NuxtLink v-if="product" :to="path(productPath(product))" class="directory-row">
          <span>{{ words.product }}</span><div><h3>{{ product.name }}</h3><p v-if="productApproved(product.slug)">{{ product.benefit[locale] }}</p></div><ArrowUpRight :size="20" />
        </NuxtLink>
        <p v-if="development" class="form-note">{{ words.availability }}</p>
      </section>
      <ProductGuide v-if="approved && product && productApproved(product.slug)" :product="product" :demo="path('/request-a-demo/') + '?domain=' + domain.slug + '&product=' + domain.product"/>
    </template>
    <template v-else>
      <PageHeading>{{ words.solutions }}<template #lead><p class="lead">{{ words.domainIntro }}</p></template></PageHeading>
      <div class="filter-bar"><label for="domain-product">{{ words.product }}</label>
        <select id="domain-product" class="filter-control" :value="selected" @change="filter">
          <option value="">{{ words.all }}</option><option v-for="p in products" :key="p.slug" :value="p.slug">{{ p.name }}</option>
        </select><button @click="router.replace({ path: route.path })">{{ words.reset }}</button>
      </div>
      <div class="directory-list tile-directory">
        <NuxtLink v-for="d in visible" :key="d.slug" :to="path(domainPath(d))" class="directory-row">
          <DomainIcon :index="domains.indexOf(d)" /><div><h3>{{ d.name[locale] }}</h3><p v-if="domainApproved(d.slug)">{{ d.description[locale] }}</p></div><ArrowUpRight :size="20" />
        </NuxtLink>
      </div>
      <p v-if="!visible.length">{{ words.noResults }}</p>
    </template>
  </div>
</template>
