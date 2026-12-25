<script setup lang="ts">
import type { SearchEntry } from '~~/shared/search'
import type { CompanyEntry } from '~~/shared/company'
import { ArrowUpRight } from 'lucide-vue-next'
const { current, locale, words, path } = useSite()
const route = useRoute(), router = useRouter()
const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
watch(() => route.query.q, q => { query.value = typeof q === 'string' ? q : '' })
const { data: results } = await useAsyncData<SearchEntry[]>('site-search', () => {
  const q = typeof route.query.q === 'string' ? route.query.q : ''
  return q ? $fetch('/api/search', { query: { q, locale: locale.value } }) : Promise.resolve([])
}, { watch: [() => route.query.q, locale], default: () => [] })
function submit() { router.push({ path: route.path, query: query.value.trim() ? { q: query.value.trim().slice(0, 120) } : {} }) }
const preferences = useState<boolean>('preferences-open', () => false)
const region = ref(String(route.query.region||'global'))
const company = useState<CompanyEntry[]>('company-content', () => [])
const notices = computed(() => company.value.filter(c => c.kind === 'privacy' && c.details.en.country === region.value))
</script>
<template>
  <div class="shell inner-page">
    <template v-if="current === '/site-search/'">
      <Breadcrumbs :parent="words.search" parent-path="/site-search/" :title="words.overview" />
      <PageHeading>{{ words.query }}<template #lead><p class="lead">{{ words.searchHelp }}</p></template></PageHeading>
      <form class="search-form" @submit.prevent="submit"><label class="sr-only" for="site-query">{{ words.query }}</label>
        <input id="site-query" v-model="query" type="search" maxlength="120" class="filter-control"><button class="button primary">{{ words.searchButton }}</button></form>
      <div v-if="results.length" class="directory-list">
        <NuxtLink v-for="r in results" :key="r.path" :to="path(r.path)" class="directory-row"><span>{{ words.details }}</span><h3>{{ r.title }}</h3><ArrowUpRight :size="20" /></NuxtLink>
      </div>
      <template v-else-if="route.query.q"><p role="status">{{ words.noResults }}</p>
        <div class="simple-links"><NuxtLink :to="path('/platform/')">{{ words.platform }}</NuxtLink><NuxtLink :to="path('/solutions/')">{{ words.solutions }}</NuxtLink><NuxtLink :to="path('/contact/')">{{ words.contact }}</NuxtLink></div></template>
    </template>
    <template v-else>
      <Breadcrumbs :parent="words.home" parent-path="/" :title="words.privacy" />
      <PageHeading>{{ words.privacy }}<template #lead><p class="lead">{{ words.preferenceText }}</p></template></PageHeading>
      <div class="field region-select"><label for="region">{{ locale === 'ja' ? '地域' : 'Region' }}</label>
        <select id="region" v-model="region"><option value="global">{{ locale === 'ja' ? 'その他の地域' : 'Other regions' }}</option>
          <option value="jp">{{ locale === 'ja' ? '日本' : 'Japan' }}</option><option value="eu">EEA</option></select></div>
      <template v-if="notices.length"><div v-for="notice in notices" :id="'privacy-'+notice.slug" :key="notice.slug" class="connection-row">
        <h2>{{ notice.title[locale] }}</h2><RichBody :value="notice.body[locale]"/></div></template>
      <p v-else>{{ region === 'jp' ? (locale === 'ja' ? '日本向け通知は確認待ちです。' : 'The Japan notice awaits native and privacy review.') :
        (locale === 'ja' ? '地域の通知と保存期間は確認待ちです。' : 'Regional notices and retention periods await privacy review.') }}</p>
      <button class="button secondary" @click="preferences = true">{{ words.cookies }}</button>
    </template>
  </div>
</template>
