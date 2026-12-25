<script setup lang="ts">
import { ArrowUpRight, ArrowRight } from 'lucide-vue-next'
import { groups, groupKeys, productPath, domainPath } from '~~/shared/registry'
import type { CompanyEntry } from '~~/shared/company'
import { resourcePath } from '~~/shared/resources'
const { locale, words, path } = useSite()
const display=inject<ComputedRef<import('~~/shared/display').Display|undefined>>('pageDisplay')
const stats = computed(() => [
  { number: '3', label: locale.value === 'ja' ? '中核製品' : 'Core Products', link: '/platform/?view=core' },
  { number: '14', label: locale.value === 'ja' ? '連携モジュール' : 'Connected Modules', link: '/platform/' },
  { number: '8', label: locale.value === 'ja' ? '領域' : 'Domains', link: '/solutions/' },
  { number: '1', label: locale.value === 'ja' ? 'インテリジェンス層' : 'Intelligence Layer', link: '/pvone-ai/' },
])
const resources = useResources()
const company = useState<CompanyEntry[]>('company-content', () => [])
const values = computed(() => company.value.filter(c => c.kind === 'value'))
const trust = computed(() => company.value.filter(c => c.kind === 'reference' || c.kind === 'certification'))
const story = computed(() => resources.value.find(r => r.format === 'case-studies' && r.details?.[locale.value].outcome))
const catalog = useCatalog()
const { productApproved } = useCatalogApproval()
const domains = computed(() => catalog.value.domains)
const coreProducts = computed(() => catalog.value.products.filter(p => ['pv-case-management','pv-reports','pv-signal'].includes(p.slug)))
const config = useRuntimeConfig()
const showAI = computed(() => config.public.environment === 'development' || company.value.some(c => c.kind === 'ai-example' && c.slug === 'example-01'))
const brandFilm = computed(() => resources.value.find(r => r.format === 'film' && r.media?.type === 'video/mp4'))
const poster = computed(() => display?.value?.image || brandFilm.value?.media?.poster || (config.public.environment === 'development' ? '/media/reviewer.webp' : ''))
const showFilm = computed(() => config.public.environment === 'development' || Boolean(brandFilm.value))
const latest = computed(() => resources.value.filter(r => r.format !== 'film' && Date.parse(r.date)<=Date.now() && r.format!=='events').slice(0,3))
</script>

<template>
  <div>
    <section class="hero shell">
      <div class="hero-copy">
        <span class="micro-label">{{ locale === 'ja' ? '医薬品安全性プラットフォーム' : 'The drug safety platform' }}</span>
        <h1 :aria-label="words.hero">{{ words.hero }}</h1>
        <p>{{ words.intro }}</p>
        <div class="hero-actions">
          <NuxtLink :to="path('/platform/')" class="button primary">{{ words.explore }} <ArrowRight :size="18" /></NuxtLink>
          <NuxtLink :to="path('/solutions/')" class="button secondary">{{ locale==='ja'?'ソリューションを見る':'View Solutions' }} <ArrowUpRight :size="16" /></NuxtLink>
        </div>
      </div>
      <InlineFilm v-if="poster && showFilm" :poster="poster" :source="brandFilm?.media?.url" :captions="brandFilm?.media?.captions" :transcript="brandFilm?.body[locale]" :development="brandFilm ? brandFilm.development : true" />
      <img v-else-if="display?.image" class="page-cover" :src="display.image" :alt="display.alt[locale]" fetchpriority="high"><WorkflowVisual v-else />
    </section>
    <section class="stats-band" :aria-label="words.platform">
      <div class="shell stats">
        <NuxtLink v-for="stat in stats" :key="stat.number" :to="path(stat.link)" class="stat-link">
          <strong>{{ stat.number }}</strong><span>{{ stat.label }}</span><ArrowUpRight :size="18" />
        </NuxtLink>
      </div>
    </section>
    <section class="section platform-band pattern-edge"><div class="shell">
      <span class="micro-label">{{ words.platform }}</span>
      <h2>{{ locale==='ja'?'症例の受付から':'From case intake to' }} <strong>{{ locale==='ja'?'安全性の判断まで。':'safety decisions.' }}</strong></h2>
      <div class="module-index">
        <div v-for="key in groupKeys" :key="key" :data-tone="key">
          <h3><NuxtLink :to="path('/platform/?group='+key)">{{ groups[key][locale] }} →</NuxtLink></h3>
          <NuxtLink v-for="(entry,i) in catalog.products.filter(x=>x.group===key)" :key="entry.slug" :aria-label="entry.name+' · '+groups[key][locale]" :to="path(productPath(entry))"><DomainIcon :index="i"/>{{ entry.name }}</NuxtLink>
        </div>
      </div>
    </div></section>
    <section class="section night pattern-edge" id="tasks"><div class="shell">
      <div class="section-heading"><div><h2>{{ words.tasks }}</h2></div>
        <NuxtLink :to="path('/platform/')" class="inline-link">{{ words.explore }} <ArrowRight :size="17" /></NuxtLink></div>
      <div class="task-grid">
        <NuxtLink v-for="p in coreProducts" :key="p.slug" :to="path(productPath(p))" class="task-link">
          <div v-if="config.public.environment==='development'" class="photo-tile" aria-hidden="true"/><TaskVisual v-else :group="p.group" />
          <div class="task-copy"><div><h3>{{ words[p.group] }}</h3><span class="product-name">{{ p.name }}</span></div><ArrowUpRight :size="21" /></div>
          <p v-if="productApproved(p.slug)">{{ p.benefit[locale] }}</p>
        </NuxtLink>
      </div>
    </div></section>
    <div class="shell showcases">
      <section v-for="p in coreProducts.filter(entry=>productApproved(entry.slug))" :key="p.slug" class="spotlight" :data-tone="p.group">
        <div><span class="micro-label">{{ groups[p.group][locale] }}</span><h2>{{ p.name }}</h2><p>{{ p.benefit[locale] }}</p>
          <NuxtLink :to="path(productPath(p))" class="button secondary">{{ words.details }} <ArrowRight :size="16"/></NuxtLink>
        </div>
        <SafetyWindow :product="p"/>
      </section>
    </div>
    <section class="section tinted-section pattern-edge">
      <div class="shell">
        <div class="section-heading"><div><h2>{{ words.domains }}</h2></div>
          <NuxtLink :to="path('/solutions/')" class="inline-link">{{ words.solutions }} <ArrowRight :size="17" /></NuxtLink></div>
        <div class="domain-grid">
          <NuxtLink v-for="(d, index) in domains" :key="d.slug" :to="path(domainPath(d))" class="domain-link">
            <DomainIcon :index="index" /><span>{{ d.name[locale] }}</span><ArrowUpRight :size="16" />
          </NuxtLink>
        </div>
      </div>
    </section>
    <section v-if="showAI" class="section shell ai-section">
      <div><SceneArt topic="ai" class="ai-scene"/><h2>{{ words.intelligence }}</h2><p>{{ words.aiIntro }}</p>
        <NuxtLink :to="path('/pvone-ai/governance/#example-01')" class="inline-link">{{ words.example }} <ArrowRight :size="17" /></NuxtLink></div>
      <DecisionExample />
    </section>
    <section class="section tinted-section trust-feature">
      <div class="shell">
        <h2>{{ locale === 'ja' ? '導入と信頼' : 'Value and trust' }}</h2>
        <div class="trust-links">
          <NuxtLink :to="path('/why-rxlogix/')"><img src="/covers/pv-analytics.webp" loading="lazy" alt=""><span>{{ locale === 'ja' ? 'RxLogixについて' : 'Why RxLogix' }} <ArrowRight :size="22" /></span></NuxtLink>
          <NuxtLink :to="path('/trust/')"><img src="/covers/pv-quality.webp" loading="lazy" alt=""><span>{{ locale === 'ja' ? 'トラストセンター' : 'Trust Center' }} <ArrowRight :size="22" /></span></NuxtLink>
        </div>
        <ReviewExercise />
        <div v-for="v in [...values, ...trust]" :key="v.slug" class="connection-row">
          <h3>{{ v.title[locale] }}</h3><RichBody :value="v.body[locale]"/>
          <p v-if="v.kind === 'value'">{{ v.details[locale].value }} {{ v.details[locale].unit }} · {{ v.details[locale].scope }}</p>
          <NuxtLink v-if="v.kind!=='value'" :to="path(v.kind==='reference'?'/regulatory-adoption/':'/trust/')+'#'+v.kind+'-'+v.slug" class="inline-link">{{ words.details }}</NuxtLink>
          <a v-else-if="v.details[locale].contact" :href="v.details[locale].contact" class="inline-link">{{ words.details }}</a>
        </div>
      </div>
    </section>
    <section v-if="story?.details" class="section shell story-feature">
      <div class="story-copy">
        <img v-if="story.display?.image" :src="story.display.image" :alt="story.display.alt[locale]" loading="lazy">
        <SceneArt v-else topic="case-studies" :record="story.slug"/>
        <h2>{{ locale === 'ja' ? '事例' : 'Case study' }}</h2>
        <p v-if="story.development" class="form-note">{{ words.draft }}</p>
        <h3>{{ story.title[locale] }}</h3><p>{{ story.summary[locale] }}</p>
        <NuxtLink :to="path(resourcePath(story))" class="button primary">{{ words.details }} <ArrowRight :size="17" /></NuxtLink>
      </div>
      <div class="decision-example">
        <div v-for="field in (['challenge', 'solution', 'outcome'] as const)" :key="field" class="decision-row">
          <span>{{ locale === 'ja' ? ({ challenge: '課題', solution: '対応', outcome: '結果' })[field] : ({ challenge: 'Challenge', solution: 'Solution', outcome: 'Outcome' })[field] }}</span>
          <strong>{{ story.details[locale][field] }}</strong>
        </div>
      </div>
    </section>
    <section v-if="latest.length" class="section shell">
      <div class="section-heading"><h2>{{ words.latest }}</h2><NuxtLink :to="path('/interact/')" class="inline-link">{{ words.interact }} <ArrowRight :size="17" /></NuxtLink></div>
      <p v-if="latest.some(r => r.development)" class="form-note">{{ words.draft }}</p>
      <ResourceList :items="latest" />
    </section>
    <section class="closing-section">
      <div class="shell closing-inner"><div><h2>{{ words.closing }}</h2><p>{{ words.closingText }}</p></div>
        <NuxtLink :to="path('/request-a-demo/')" class="button primary">{{ words.demo }} <ArrowRight :size="18" /></NuxtLink></div>
    </section>
  </div>
</template>
