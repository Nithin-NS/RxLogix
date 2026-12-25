<script setup lang="ts">
import { ArrowRight, CalendarPlus, ChevronDown } from 'lucide-vue-next'
import { formats, products, domains, productPath } from '~~/shared/registry'
import { isCurrentEvent, type Resource } from '~~/shared/resources'
import scenes from '~~/infrastructure/fixtures/media-scenes.json'
defineProps<{ resource?: Resource }>()
const { current, locale, words, path } = useSite()
const route = useRoute()
const router = useRouter()
const all = useResources()
const format = computed(() => formats.find(f => current.value === '/' + f.slug + '/'))
const chosenFormat = computed(() => format.value?.slug || (typeof route.query.format === 'string' ? route.query.format : ''))
const chosenProduct = computed(() => typeof route.query.product === 'string' ? route.query.product : '')
const chosenDomain = computed(() => typeof route.query.domain === 'string' ? route.query.domain : '')
const query = computed(() => typeof route.query.q === 'string' ? route.query.q : '')
const filtered = computed(() => all.value.filter(r => (!chosenFormat.value || r.format === chosenFormat.value) &&
  (!chosenProduct.value || r.product === chosenProduct.value) && (!chosenDomain.value || r.domain === chosenDomain.value) &&
  (!query.value || (r.title[locale.value] + ' ' + r.summary[locale.value]).toLowerCase().includes(query.value.toLowerCase()))))
function change(key: string, value: string) {
  const next = { ...route.query }
  if (value) next[key] = value
  else delete next[key]
  router.replace({ path: route.path, query: next })
}
function reset() { router.replace({ path: route.path }) }
const film = ref(false)
const audioFailed = ref(false)
function playbackKey(e: KeyboardEvent){
  if(e.target!==e.currentTarget||e.altKey||e.ctrlKey||e.metaKey)return
  const audio=e.currentTarget as HTMLAudioElement
  if(e.key==='k'){
    e.preventDefault()
    if(audio.paused)void audio.play().catch(()=>{audioFailed.value=true})
    else audio.pause()
  }else if(['ArrowRight','ArrowLeft'].includes(e.key)&&Number.isFinite(audio.duration)){
    e.preventDefault()
    audio.currentTime=Math.min(audio.duration,Math.max(0,audio.currentTime+(e.key==='ArrowRight'?5:-5)))
  }
}
const registration = ref(false)
watch(() => route.path, () => { registration.value = false })
const clock=ref(Date.now())
let timer:ReturnType<typeof setInterval>
onMounted(()=>{timer=setInterval(()=>{clock.value=Date.now()},1000)})
onBeforeUnmount(()=>clearInterval(timer))
const openForBooking=(r:Resource)=>isCurrentEvent(r,clock.value)
const eventTab = ref<'upcoming' | 'past'>('upcoming')
const shown = computed(() => format.value?.slug === 'events' ? filtered.value.filter(r => openForBooking(r) === (eventTab.value === 'upcoming'))
  .slice().sort((a, b) => eventTab.value === 'upcoming' ? Date.parse(a.date) - Date.parse(b.date) : Date.parse(b.date) - Date.parse(a.date)) : filtered.value)
const related=computed(()=>{
  const selected=all.value.find(r=>current.value==='/'+r.format+'/'+r.slug+'/')
  if(!selected)return []
  const linked=all.value.filter(r=>selected.related?.includes(r.slug))
  if(linked.length||selected.format!=='insights')return linked
  return all.value.filter(r=>r.format==='insights'&&r.slug!==selected.slug)
    .sort((a,b)=>Number(b.product===selected.product)-Number(a.product===selected.product)).slice(0,2)
})
const formatDate = (r: Resource) => new Intl.DateTimeFormat(locale.value, { dateStyle: 'long', timeStyle: 'short', timeZone: r.timeZone }).format(new Date(r.date)) + ' ' + r.timeZone
</script>
<template>
  <div class="shell inner-page library-page">
    <Breadcrumbs :parent="words.interact" parent-path="/interact/" :title="resource ? resource.title[locale] : format ? format.name[locale] : words.overview" />
    <template v-if="resource">
      <article class="reading-grid">
        <aside>
          <NuxtLink :to="path('/'+resource.format+'/')" class="inline-link">← {{ formats.find(f=>f.slug===resource?.format)?.name[locale] }}</NuxtLink>
          <div class="editorial-art" :class="{ 'custom-cover': resource.display?.image && !resource.slug.startsWith('demo-') }"><img v-if="resource.display?.image" class="page-cover" :src="resource.display.image" :alt="resource.display.alt[locale]"><SceneArt v-else :topic="resource.format" :record="resource.slug"/></div>
          <p class="byline">{{ words.author }} · {{ resource.author[locale] }}</p>
          <div class="reading-nav"><b>{{ locale==='ja'?'目次':'On this page' }}</b>
            <a href="#overview">{{ words.overview }}</a><a href="#article-body">{{ resource.title[locale] }}</a><a href="#related">{{ words.related }}</a>
          </div>
        </aside>
        <div>
          <header id="overview">
            <span class="micro-label">{{ formats.find(f=>f.slug===resource?.format)?.name[locale] }}</span>
            <h1>{{ resource.title[locale] }}</h1>
            <p class="lead">{{ resource.summary[locale] }}</p>
          </header>
      <p v-if="resource.development" class="form-note">{{ words.draft }}</p>
      <p class="resource-date"><time :datetime="resource.date">{{ formatDate(resource) }}</time></p>
      <div id="article-body">
      <div v-if="resource.details" class="ruled-section">
        <template v-for="field in (['challenge','solution','outcome','scope','period','source','guest','duration','venue'] as const)" :key="field">
          <div v-if="resource.details[locale][field]" class="decision-row">
            <span>{{ (locale === 'ja' ? { challenge: '課題', solution: '解決策', outcome: '結果', scope: '範囲', period: '期間', source: '出典', guest: 'ゲスト', duration: '長さ', venue: '会場' } : { challenge: 'Challenge', solution: 'Solution', outcome: 'Outcome', scope: 'Scope', period: 'Period', source: 'Source', guest: 'Guest', duration: 'Duration', venue: 'Venue' })[field] }}</span>
            <strong>{{ resource.details[locale][field] }}</strong>
          </div>
        </template>
        <a v-if="resource.details[locale].meeting && openForBooking(resource)" :href="resource.details[locale].meeting" class="inline-link">{{ locale === 'ja' ? '会議リンク' : 'Meeting link' }}</a>
      </div>
      <ReviewExercise v-if="resource.format==='case-studies'&&resource.slug==='demo-case-studies-duplicate-review'" full />
      <RichBody v-if="resource.body[locale]&&!(resource.format==='podcasts'&&resource.media)" class="article-copy" :value="resource.body[locale]"/>
      </div>
      <section id="related" class="section ruled-section">
        <div v-if="['events','webinars'].includes(resource.format) && openForBooking(resource)" class="booking">
          <time :datetime="resource.date">{{ formatDate(resource) }}</time>
          <div class="booking-actions">
            <button class="button primary" :aria-expanded="registration" aria-controls="booking-form" @click="registration = !registration">{{ words.register }} <ChevronDown :size="17" aria-hidden="true"/></button>
            <a :href="'/api/calendar/' + resource.slug + '?locale=' + locale" class="button secondary">
              {{ locale === 'ja' ? 'カレンダーに追加' : 'Add to calendar' }} <CalendarPlus :size="17" aria-hidden="true"/>
            </a>
          </div>
          <div id="booking-form" v-show="registration"><InquiryForm :key="resource.slug" kind="registration" :resource="resource.slug" /></div>
        </div>
        <template v-if="resource.media?.type === 'video/mp4' && !(resource.format==='webinars' && openForBooking(resource))">
          <button class="button primary" @click="film = true">{{ words.watch }} <ArrowRight :size="18" /></button>
          <MediaDialog v-model:open="film" :source="resource.media.url" :captions="resource.media.captions" :poster="resource.media.poster" :transcript-text="resource.body[locale]" :title="resource.title[locale]" :development="resource.development" />
        </template>
        <template v-else-if="resource.development && resource.slug === 'signal-review-walkthrough'">
          <button class="button primary" @click="film = true">{{ words.watch }} <ArrowRight :size="18" /></button>
          <MediaDialog v-model:open="film" source="/media/signal-webinar.mp4" :title="resource.title[locale]" />
          <details class="content-detail"><summary>{{ words.transcript }}</summary><p v-for="s in scenes.webinar" :key="s.title">{{ s[locale] }}</p></details>
        </template>
        <template v-else-if="resource.format === 'podcasts' && (resource.media || resource.slug==='reporting-conversation')">
          <audio v-if="!audioFailed && (resource.media?.type === 'audio/mpeg' || resource.development)" controls preload="none" tabindex="0" :aria-label="resource.title[locale]" @keydown="playbackKey" :src="resource.media?.url || '/media/development-podcast.mp3'" @error="audioFailed = true" />
          <p v-else role="alert">{{ words.noMedia }}</p>
          <p v-if="!audioFailed" class="form-note">{{ locale==='ja'?'Kで再生・一時停止、左右キーで5秒移動。':'Press K to play or pause. Left and right arrows skip five seconds.' }}</p>
          <details class="content-detail"><summary>{{ words.transcript }}</summary><RichBody v-if="resource.media" :value="resource.body[locale]"/>
            <template v-else><p v-for="s in scenes.podcast" :key="s.title">{{ s[locale] }}</p></template></details>
        </template>
        <template v-else>

          <a v-if="resource.format==='publications' && !resource.media && resource.slug.startsWith('demo-publications-')" class="inline-link" :href="'/api/guide/'+resource.slug+'?locale='+locale">{{ locale==='ja'?'ガイドをダウンロード':'Download field guide' }} · HTML</a>
          <a v-else-if="resource.format === 'publications' && (resource.media || resource.slug==='safety-workflow-reference')" :href="resource.media?.url || (locale === 'ja' ? '/media/workflow-reference-ja.html' : '/media/workflow-reference-en.html')" class="inline-link">{{ words.details }} {{ resource.media?.type === 'application/pdf' ? 'PDF' : 'HTML' }}</a>
          <p v-if="resource.media?.size" class="form-note">{{ Math.ceil(resource.media.size / 1024) }} KB</p>
          <p v-else-if="resource.slug === 'safety-workflow-reference' && resource.development" class="form-note">HTML · {{ locale === 'ja' ? 580 : 541 }} bytes</p>
        </template>
        <div class="simple-links"><NuxtLink v-if="resource.product" :to="path(productPath(resource.product))">{{ words.product }} · {{ products.find(p => p.slug === resource?.product)?.name }}</NuxtLink>
          <NuxtLink :to="path('/request-a-demo/') + '?product=' + resource.product">{{ words.demo }}</NuxtLink></div>
        <div v-if="related.length" class="simple-links"><NuxtLink v-for="r in related" :key="r.slug" :to="path('/' + r.format + '/' + r.slug + '/')">{{ r.title[locale] }}</NuxtLink></div>
      </section>
      </div></article>
    </template>
    <template v-else>
      <PageHeading>{{ format ? format.name[locale] : words.interact }}</PageHeading>
      <p class="lead">{{ locale === 'ja' ? '資料の種類を選び、製品や領域で絞り込みます。' : 'Browse by format, then narrow the results by product or domain.' }}</p>
      <div v-if="!format" class="format-links">
        <NuxtLink v-for="f in formats" :key="f.slug" :to="path('/' + f.slug + '/')">{{ f.name[locale] }}</NuxtLink>
      </div>
      <div class="filter-bar">
        <label v-if="!format">{{ words.format }} <select class="filter-control" :value="chosenFormat" @change="change('format', ($event.target as HTMLSelectElement).value)">
          <option value="">{{ words.all }}</option><option v-for="f in formats" :key="f.slug" :value="f.slug">{{ f.name[locale] }}</option>
        </select></label>
        <label>{{ words.product }} <select class="filter-control" :value="chosenProduct" @change="change('product', ($event.target as HTMLSelectElement).value)">
          <option value="">{{ words.all }}</option><option v-for="p in products" :key="p.slug" :value="p.slug">{{ p.name }}</option>
        </select></label>
        <label>{{ words.domain }} <select class="filter-control" :value="chosenDomain" @change="change('domain', ($event.target as HTMLSelectElement).value)">
          <option value="">{{ words.all }}</option><option v-for="d in domains" :key="d.slug" :value="d.slug">{{ d.name[locale] }}</option>
        </select></label>
        <label>{{ words.search }} <input class="filter-control" type="search" :value="query" @change="change('q', ($event.target as HTMLInputElement).value)"></label>
        <button @click="reset">{{ words.resetAll }}</button>
      </div>
      <div v-if="format?.slug === 'events'" class="step-tabs">
        <button :class="{ current: eventTab === 'upcoming' }" @click="eventTab = 'upcoming'">{{ locale === 'ja' ? '予定' : 'Upcoming' }}</button>
        <button :class="{ current: eventTab === 'past' }" @click="eventTab = 'past'">{{ locale === 'ja' ? '過去' : 'Past' }}</button>
      </div>
      <p v-if="shown.some(r => r.development)" class="form-note">{{ words.draft }}</p>
      <ResourceList :items="shown" />
      <button v-if="!shown.length" class="text-button" @click="reset">{{ words.reset }}</button>
    </template>
  </div>
</template>
