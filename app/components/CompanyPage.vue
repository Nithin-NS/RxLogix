<script setup lang="ts">
import { demoContent } from '../../shared/demo'
import { DialogRoot, DialogTrigger, DialogPortal, DialogOverlay, DialogContent, DialogTitle, DialogDescription, DialogClose } from 'reka-ui'
import { MapPin, ArrowUpRight } from '@lucide/vue'
import { companyPages } from '~~/shared/registry'
import type { CompanyEntry } from '~~/shared/company'
const { current, locale, words, path } = useSite()
const route = useRoute(), router = useRouter()
const entries = useState<CompanyEntry[]>('company-content', () => [])
const slug = computed(() => current.value.split('/')[1] || '')
const detailSlug=computed(()=>current.value.split('/')[2]||'')
const title = computed(() => companyPages.find(c => c.slug === slug.value)?.name[locale.value] || words.value.company)
const purpose = computed(() => typeof route.query.purpose === 'string' ? route.query.purpose : '')
const role = computed(() => typeof route.query.role === 'string' ? route.query.role : '')
const location = computed(() => typeof route.query.location === 'string' ? route.query.location : '')
const team = computed(() => typeof route.query.team === 'string' ? route.query.team : '')
const office = computed(() => typeof route.query.office === 'string' ? route.query.office : '')
const kind = computed(() => slug.value === 'leadership' ? 'profile' : slug.value === 'locations' ? 'office' : slug.value === 'careers' ? 'job' : 'milestone')
const items = computed(() => entries.value.filter(e => e.kind === kind.value && (!detailSlug.value||e.slug===detailSlug.value) && (e.kind !== 'job' || e.details.en.open === true)))
const countries = computed(() => [...new Set(items.value.map(e => e.details.en.country).filter((v): v is string => Boolean(v)))])
const teams = computed(() => [...new Set(items.value.map(e => e.details.en.team).filter((v): v is string => Boolean(v)))])
const offices = computed(() => [...new Map(items.value.filter(e => e.details.en.location &&
  (!location.value || e.details.en.country === location.value)).map(e => [e.details.en.location, e.details[locale.value].location]))])
const visible = computed(() => items.value.filter(e => (!location.value || e.details.en.country === location.value) &&
  (!office.value || e.details.en.location === office.value) && (!team.value || e.details.en.team === team.value)))
function filter(key: string, value: string) {
  const q = { ...route.query }
  if (key === 'location') delete q.office
  if (value) q[key] = value
  else delete q[key]
  router.replace({ path: route.path, query: q })
}
const careers = computed(()=>slug.value==='careers' && !detailSlug.value)
const display=inject<ComputedRef<import('~~/shared/display').Display|undefined>>('pageDisplay')
const listings = computed(()=>careers.value ? [...visible.value].sort((a,b)=>(a.details.en.team||'').localeCompare(b.details.en.team||'')) : visible.value)
const local = demoContent(useRuntimeConfig())
const demoProfiles = ['example-reviewer', ...['duplicate-review','report-cutoff','signal-context','device-history','exchange-receipts','quality-sampling','product-dictionary','review-ownership','version-control','partner-calendar'].map(key=>'demo-profile-'+key)]
function portrait(p:CompanyEntry) {
  const i = demoProfiles.indexOf(p.slug)
  if (!local || !p.development || i<0) return
  return i<9
    ? {backgroundImage:'url(/media/demo-team-0.webp)',backgroundSize:'300% 300%',backgroundPosition:(i%3)*50+'% '+Math.floor(i/3)*50+'%'}
    : {backgroundImage:'url(/media/demo-team-1.webp)',backgroundSize:'200% 100%',backgroundPosition:(i-9)*100+'% center'}
}
const contacts = computed(() => [
  { name: words.value.demo, url: '/request-a-demo/' },
  { name: locale.value === 'ja' ? 'サポート' : 'Support', url: '/contact/?purpose=support' },
  { name: locale.value === 'ja' ? '採用' : 'Careers', url: '/careers/' },
  { name: locale.value === 'ja' ? 'パートナー' : 'Partners', url: '/partners/' },
  { name: words.value.safety, url: '/safety-reporting/' },
])
</script>
<template>
  <div class="shell inner-page">
    <Breadcrumbs :parent="words.company" parent-path="/company/" :title="title" />
    <section v-if="careers" class="career-intro">
      <span class="micro-label">{{ title }}</span>
      <h1 :aria-label="title">{{ locale==='ja'?'医薬品安全性の未来をつくる。':'Build the future of drug safety.' }}</h1>
      <img v-if="display?.image" class="page-cover" :src="display.image" :alt="display.alt[locale]">
      <div v-else class="career-art" aria-hidden="true"><i v-for="n in 112" :key="n"/><BrandMark/></div>
      <p><b>{{ locale==='ja'?'一緒に働きませんか。':'Join RxLogix.' }}</b> {{ locale==='ja'?'安全性情報を扱う人々のためのツールを作ります。':'Help build the tools that safety teams use to review cases, investigate signals and report their findings.' }}</p>
      <a href="#openings" class="button primary">{{ locale==='ja'?'募集職種を見る':'View openings' }} →</a>
      <div class="work-band pattern-edge"><h2>{{ locale==='ja'?'チーム':'Our teams' }}</h2>
        <NuxtLink v-for="t in teams" :key="t" :to="{path:route.path,query:{team:t},hash:'#openings'}">{{ items.find(item=>item.details.en.team===t)?.details[locale].team || t }} <span aria-hidden="true">↘</span></NuxtLink>
      </div>
    </section>
    <h1 v-else-if="!detailSlug && ['leadership','locations'].includes(slug)" class="directory-title">{{ title }}</h1>
    <PageHeading v-else>{{ title }}</PageHeading>
    <template v-if="slug === 'company'">
      <p class="lead">{{ locale === 'ja' ? 'RxLogixは医薬品安全性の業務を支える技術を提供します。' : 'RxLogix provides technology for drug safety workflows.' }}</p>
      <div v-for="m in items" :id="'milestone-'+m.slug" :key="m.slug" class="connection-row"><h3>{{ m.title[locale] }}</h3><RichBody :value="m.body[locale]"/></div>
      <div class="directory-list"><NuxtLink v-for="c in companyPages" :key="c.slug" :to="path('/' + c.slug + '/')" class="directory-row">
        <span>{{ words.company }}</span><h3>{{ c.name[locale] }}</h3><span aria-hidden="true">↗</span></NuxtLink></div>
    </template>
    <template v-else-if="slug === 'leadership'">
      <p v-if="items.some(p=>p.development)" class="form-note">{{ locale==='ja'?'開発用の架空の人物とプロフィールです。':'Demo profiles and portraits are fictional.' }}</p>
      <div class="people-grid">
      <article v-for="p in items" :id="'profile-'+p.slug" :key="p.slug" class="person">
        <div class="person-image">
          <img v-if="p.display?.image" :src="p.display.image" :alt="p.display.alt[locale]" loading="lazy">
          <img v-else-if="p.image && p.imageAlt" :src="p.image" :alt="p.imageAlt[locale]" loading="lazy">
          <span v-else-if="portrait(p)" :style="portrait(p)" aria-hidden="true"/>
          <span v-else aria-hidden="true">{{ p.title.en.split(' ').map(word=>word[0]).join('').slice(0,2) }}</span>
        </div>
        <div class="person-copy">
        <h2>{{ p.title[locale] }}</h2><p>{{ p.details[locale].role }}</p>
        <ClientOnly><DialogRoot><DialogTrigger class="button secondary">{{ locale === 'ja' ? 'プロフィールを見る' : 'View profile' }}</DialogTrigger>
          <DialogPortal><DialogOverlay class="dialog-overlay" /><DialogContent class="dialog-content">
            <DialogTitle class="dialog-title">{{ p.title[locale] }}</DialogTitle>
            <DialogDescription>{{ p.details[locale].role }}</DialogDescription><RichBody :value="p.body[locale]"/>
            <p v-if="p.development" class="form-note">{{ words.draft }}</p>
            <DialogClose class="button secondary">{{ words.close }}</DialogClose>
          </DialogContent></DialogPortal>
        </DialogRoot></ClientOnly>
        </div>
      </article>
      </div>
      <p v-if="!items.length">{{ words.noResults }}</p>
    </template>
    <template v-else-if="slug === 'locations' || slug === 'careers'">
      <div id="openings" :class="{openings:careers, offices:slug==='locations'}"><div><p v-if="!detailSlug" class="lead">{{ slug === 'locations' ? (locale === 'ja' ? '国別に拠点を確認します。' : 'Browse offices by country.') : (locale === 'ja' ? '勤務地とチームで募集を絞り込みます。' : 'Filter open positions by location and team.') }}</p>
      <div v-if="!detailSlug" class="filter-bar">
        <label>{{ words.country }} <select class="filter-control" :value="location" @change="filter('location', ($event.target as HTMLSelectElement).value)">
          <option value="">{{ words.all }}</option><option v-for="c in countries" :key="c" :value="c">{{ items.find(item=>item.details.en.country===c)?.details[locale].country || c }}</option></select></label>
        <label v-if="slug === 'careers' && offices.length">{{ locale === 'ja' ? '勤務地' : 'Location' }}
          <select class="filter-control" :value="office" @change="filter('office', ($event.target as HTMLSelectElement).value)">
            <option value="">{{ words.all }}</option><option v-for="[key, label] in offices" :key="key" :value="key">{{ label }}</option>
          </select>
        </label>
        <label v-if="slug === 'careers'">{{ locale === 'ja' ? 'チーム' : 'Team' }} <select class="filter-control" :value="team" @change="filter('team', ($event.target as HTMLSelectElement).value)">
          <option value="">{{ words.all }}</option><option v-for="t in teams" :key="t" :value="t">{{ t }}</option></select></label>
        <button @click="router.replace({ path: route.path })">{{ words.reset }}</button>
      </div>
      </div><div class="directory-results">
      <template v-for="(item,i) in listings" :key="item.slug">
      <h3 v-if="careers && item.details.en.team!==listings[i-1]?.details.en.team" class="team-name">{{ item.details[locale].team }}</h3>
      <article v-if="item.kind==='office'" class="office">
        <img v-if="item.display?.image && !detailSlug" class="office-image" :src="item.display.image" :alt="item.display.alt[locale]" loading="lazy">
        <div class="office-country"><MapPin :size="20" aria-hidden="true"/>{{ item.details[locale].country }}</div>
        <h2><NuxtLink v-if="!detailSlug" :to="path('/locations/'+item.slug+'/')">{{ item.title[locale] }} <ArrowUpRight :size="21" aria-hidden="true"/></NuxtLink><template v-else>{{ item.title[locale] }}</template></h2>
        <address>{{ item.details[locale].address }}</address>
        <RichBody v-if="detailSlug && item.body[locale]" :value="item.body[locale]"/>
        <small v-if="item.development" class="form-note">{{ words.draft }}</small>
        <a v-if="item.details[locale].contact" :href="item.details[locale].contact" class="inline-link">{{ words.contact }}</a>
        <NuxtLink v-else :to="path('/contact/?purpose=support')" class="inline-link">{{ words.contact }}</NuxtLink>
      </article>
      <div v-else class="connection-row company-listing">
        <img v-if="item.display?.image&&!current.split('/')[2]" class="row-image" loading="lazy" :src="item.display.image" :alt="item.display.alt[locale]">
        <h2><NuxtLink v-if="!detailSlug" :to="path('/'+slug+'/'+item.slug+'/')">{{ item.title[locale] }}</NuxtLink><template v-else>{{ item.title[locale] }}</template></h2>
        <p>{{ [item.details[locale].location || item.details[locale].address, item.details[locale].address?.includes(item.details[locale].country || '') ? '' : item.details[locale].country, item.details[locale].team].filter(Boolean).join(' · ') }}</p>
        <RichBody v-if="item.body[locale]" class="listing-description" :value="item.body[locale]"/>
        <p v-if="item.development" class="form-note">{{ words.draft }}</p>
        <a v-if="item.kind === 'job' && item.details[locale].application" :href="item.details[locale].application" class="inline-link">{{ locale === 'ja' ? '応募する' : 'Apply' }}</a>
        <NuxtLink v-else-if="item.kind === 'job'" :to="path('/careers/?role=' + item.slug)" class="inline-link">{{ locale === 'ja' ? '応募する' : 'Apply' }}</NuxtLink>
        <NuxtLink v-else :to="path('/contact/?purpose=support')" class="inline-link">{{ words.contact }}</NuxtLink>
      </div>
      </template><p v-if="!visible.length">{{ words.noResults }}</p></div></div>
      <InquiryForm v-if="slug === 'careers' && items.some(j => j.slug === role && !j.details[locale].application)" kind="careers" :resource="role" />
    </template>
    <template v-else-if="slug === 'partners'">
      <p class="lead">{{ locale === 'ja' ? '提携について担当チームに問い合わせます。' : 'Send a partnership inquiry to the partner team.' }}</p>
      <InquiryForm kind="partner" />
    </template>
    <template v-else-if="slug === 'contact'">
      <p class="lead">{{ locale === 'ja' ? 'お問い合わせの目的を選択してください。' : 'Choose the team that matches your inquiry.' }}</p>
      <InquiryForm v-if="purpose === 'support'" kind="support" />
      <div class="directory-list"><NuxtLink v-for="c in contacts" :key="c.url" :to="path(c.url)" class="directory-row">
        <span>{{ words.contact }}</span><h3>{{ c.name }}</h3><span aria-hidden="true">↗</span></NuxtLink></div>
    </template>
  </div>
</template>
