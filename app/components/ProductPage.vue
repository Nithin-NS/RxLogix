<script setup lang="ts">
import { demoContent } from '../../shared/demo'
import { ArrowRight, ArrowUpRight, ChevronDown } from '@lucide/vue'
import { findProduct, productPath, groups, type Product } from '~~/shared/registry'
import type { CatalogOverrides } from '~~/shared/catalog'
import { resourcePath } from '~~/shared/resources'
const props = defineProps<{ product: Product }>()
const { locale, words, path } = useSite()
const development = demoContent(useRuntimeConfig())
const overrides = useState<CatalogOverrides>('catalog-overrides', () => ({ products: [], domains: [] }))
const approved = computed(() => development || overrides.value.products.some(p => p.slug === props.product.slug))
const { track } = useAnalytics()
onMounted(() => track('product_view', props.product.slug))
watch(() => props.product.slug, slug => track('product_view', slug))
const selected = ref(0)
watch(() => props.product.slug, () => { selected.value = 0 })
const demoPath = computed(() => path('/request-a-demo/') + '?product=' + props.product.slug)
const library=useResources()
const evidence=computed(()=>library.value.filter(r=>r.product===props.product.slug&&['case-studies','publications','insights'].includes(r.format)).slice(0,2))
const catalog = useCatalog()
const related = computed(() => findProduct(props.product.related))
const capabilities = computed(() => props.product.steps)
</script>
<template>
  <div class="shell product-page">
    <Breadcrumbs :parent="words.platform" parent-path="/platform/" :title="product.name" />
    <div class="edition-tabs">
      <NuxtLink v-for="p in catalog.products.filter(x=>x.group===product.group)" :key="p.slug" :to="path(productPath(p))" :data-tone="p.group">{{ p.name }}</NuxtLink>
    </div>
    <section class="product-hero" :data-tone="product.group">
      <div>
        <NuxtLink :to="path('/platform/') + '?group=' + product.group" class="product-group-link">{{ groups[product.group][locale] }}</NuxtLink>
        <h1>{{ product.name }}</h1>
        <p class="lead">{{ approved ? product.benefit[locale] : (locale === 'ja' ? '製品情報は確認待ちです。' : 'Product information awaits review.') }}</p>
        <NuxtLink :to="demoPath" class="button primary">{{ words.demo }} <ArrowRight :size="18" /></NuxtLink>
        <NuxtLink v-if="approved" to="#workflow" class="button secondary">{{ words.workflowLabel }} <ArrowRight :size="16"/></NuxtLink>
      </div>
      <SafetyWindow v-if="approved" :product="product"/>
    </section>
    <RichBody v-if="approved&&product.overview?.[locale]" :value="product.overview[locale]"/>
    <section v-if="approved" id="workflow" class="section ruled-section">
      <div class="section-heading"><div><h2>{{ words.workflowLabel }}</h2><p>{{ locale === 'ja' ? '各段階を選択して詳細を確認します。' : 'Select a step to inspect the example.' }}</p></div></div>
      <div class="step-tabs">
        <button v-for="(step, index) in capabilities" :key="index" :class="{ current: selected === index }" :aria-pressed="selected === index" @click="selected = index">
          {{ index + 1 }}. {{ locale === 'ja' ? '段階' : 'Step' }}
        </button>
      </div>
      <div class="step-stack" aria-live="polite">
        <div v-for="(step,index) in capabilities" :key="index" class="step-detail" :aria-hidden="index!==selected">
        <h3>{{ step[locale] }}</h3><p v-if="development">{{ words.draft }}</p>
      </div></div>
      <WorkflowTour v-if="development" :key="product.slug" :product="product" />
      <figure v-if="development && product.slug === 'pv-analytics'" class="content-detail">
        <figcaption>{{ locale === 'ja' ? '期間1の架空の群比較' : 'Synthetic comparison of groups A and B in period 1' }}</figcaption>
        <svg viewBox="0 0 360 105" role="img" :aria-label="locale === 'ja' ? '群Aは3件、群Bは5件' : 'Group A has 3 records and group B has 5 records'">
          <text x="0" y="32" fill="currentColor">A</text><rect x="35" y="12" width="150" height="26" rx="3" fill="var(--orange)" />
          <text x="195" y="32" fill="currentColor">3</text>
          <text x="0" y="79" fill="currentColor">B</text><rect x="35" y="59" width="250" height="26" rx="3" fill="var(--blue)" />
          <text x="295" y="79" fill="currentColor">5</text>
        </svg>
        <p>{{ locale === 'ja' ? '期間1の架空の記録は群Aが3件、群Bが5件です。' : 'In example period 1, group A has 3 synthetic records and group B has 5.' }}</p>
      </figure>
      <figure v-if="development && product.slug === 'pv-datahub'" class="content-detail">
        <figcaption>{{ locale === 'ja' ? '共有データの連携' : 'Shared data connections' }}</figcaption>
        <div class="architecture">
          <p>{{ locale === 'ja' ? '症例記録・臨床記録' : 'Case records and clinical records' }}</p>
          <div class="architecture-layer">PV DataHub</div>
          <div class="simple-links"><NuxtLink :to="path('/platform/pv-reports/')">PV Reports</NuxtLink>
            <NuxtLink :to="path('/platform/pv-signal/')">PV Signal</NuxtLink></div>
        </div>
      </figure>
    </section>
    <section v-if="approved" class="section ruled-section">
      <h2>{{ words.capabilities }}</h2>
      <div class="feature-index" :data-tone="product.group">
        <div v-for="(step,i) in product.steps" :key="i"><DomainIcon :index="i"/><p>{{ step[locale] }}</p></div>
      </div>
      <details class="content-detail"><summary>{{ locale === 'ja' ? 'ワークフローの詳細' : 'Workflow details' }} <ChevronDown :size="18" /></summary>
        <ul><li v-for="step in product.steps" :key="step.en">{{ step[locale] }}</li></ul>
      </details>
      <div v-if="evidence.length" class="simple-links"><NuxtLink v-for="r in evidence" :key="r.slug" :to="path(resourcePath(r))">{{ r.title[locale] }}</NuxtLink></div>
      <div v-if="related" class="simple-links"><NuxtLink :to="path(productPath(related))">{{ words.related }} · {{ related.name }} <ArrowUpRight :size="18" /></NuxtLink></div>
      <NuxtLink :to="path('/platform/architecture/')" class="inline-link">{{ words.architecture }} <ArrowRight :size="17" /></NuxtLink>
    </section>
    <ProductGuide v-if="approved" :product="product" :demo="demoPath"/>
  </div>
</template>
