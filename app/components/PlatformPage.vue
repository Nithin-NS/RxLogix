<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next'
import { products as stockProducts, groups, groupKeys, productPath, type Group } from '~~/shared/registry'
const { current, locale, words, path } = useSite()
const route = useRoute()
const router = useRouter()
const catalog = useCatalog()
const illustrated = new Set(stockProducts.map(p=>p.slug))
const { productApproved } = useCatalogApproval()
const products = computed(() => catalog.value.products)
const coreProducts = computed(() => products.value.filter(p => ['pv-case-management','pv-reports','pv-signal'].includes(p.slug)))
const architecture = computed(() => current.value === '/platform/architecture/')
const group = computed(() => groupKeys.includes(route.query.group as Group) ? route.query.group as Group : 'all')
const core = computed(() => route.query.view === 'core')
const visible = computed(() => core.value ? coreProducts.value : products.value.filter(p => group.value === 'all' || p.group === group.value))
const selected = ref<Group>('cases')
function filter(value: Group | 'all') {
  router.replace({ path: route.path, query: value === 'all' ? {} : { group: value } })
}
</script>
<template>
  <div class="shell inner-page">
    <Breadcrumbs :parent="words.platform" parent-path="/platform/" :title="architecture ? words.architecture : words.overview" />
    <PageHeading>{{ architecture ? words.architecture : words.platform }}</PageHeading>
    <p class="lead">{{ locale === 'ja' ? '症例管理、報告、シグナル検出をつなぐ製品をご覧ください。' : 'Explore the products connecting case management, reporting and signal review.' }}</p>
    <template v-if="architecture">
      <div class="architecture">
        <NuxtLink :to="path('/pvone-ai/')" class="architecture-layer">PVOne.AI · {{ words.ai }}</NuxtLink>
        <div class="architecture-groups">
          <button v-for="g in (groupKeys.slice(0, 3) as Group[])" :key="g" :class="{ current: selected === g }"
            :aria-pressed="selected === g" @click="selected = g">{{ groups[g][locale] }}</button>
        </div>
        <NuxtLink :to="path('/platform/pv-datahub/')" class="architecture-layer">PV DataHub · {{ words.data }}</NuxtLink>
      </div>
      <div class="section-heading"><h2>{{ groups[selected][locale] }}</h2></div>
      <div class="simple-links"><NuxtLink v-for="p in products.filter(p => p.group === selected)" :key="p.slug" :to="path(productPath(p))">{{ p.name }} <ArrowUpRight :size="16" /></NuxtLink></div>
      <h3 class="subheading">{{ locale === 'ja' ? 'すべての連携' : 'All connections' }}</h3>
      <div v-for="g in groupKeys" :key="g" class="connection-row">
        <strong>{{ groups[g][locale] }}</strong>
        <NuxtLink v-for="p in products.filter(p => p.group === g)" :key="p.slug" :to="path(productPath(p))">{{ p.name }}</NuxtLink>
      </div>
    </template>
    <template v-else>
      <div class="filter-bar" :aria-label="words.modules">
        <button :class="{ current: group === 'all' && !core }" @click="filter('all')">{{ words.all }} (14)</button>
        <button v-for="g in groupKeys" :key="g" :class="{ current: group === g && !core }" @click="filter(g)">
          {{ groups[g][locale] }} ({{ products.filter(p => p.group === g).length }})
        </button>
      </div>
      <h2 v-if="core" class="subheading">{{ locale === 'ja' ? '中核製品' : 'Core products' }}</h2>
      <div class="directory-list tile-directory">
        <NuxtLink v-for="p in visible" :key="p.slug" :data-tone="p.group" :to="path(productPath(p))" class="directory-row">
          <div class="module-cover"><img v-if="p.display?.image" loading="lazy" :src="p.display.image" :alt="p.display.alt[locale]"><img v-else-if="illustrated.has(p.slug)" loading="lazy" :src="'/covers/'+p.slug+'.webp'" alt=""><SceneArt v-else topic="platform" :record="p.slug"/></div>
          <span>{{ groups[p.group][locale] }}</span><div><h3>{{ p.name }}</h3><p v-if="productApproved(p.slug)">{{ p.benefit[locale] }}</p></div><ArrowUpRight :size="20" />
        </NuxtLink>
      </div>
      <div class="simple-links"><NuxtLink :to="path('/platform/architecture/')">{{ words.architecture }} <ArrowUpRight :size="17" /></NuxtLink></div>
    </template>
  </div>
</template>
