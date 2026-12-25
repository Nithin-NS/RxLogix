<script setup lang="ts">
import { ListFilter,Network,PanelsTopLeft,Waypoints,ListChecks,Send,Handshake,ShieldAlert,ChartPie,FlaskConical,Lightbulb,Scale,Wallet,TrendingUp,Landmark,Files,ChartNoAxesCombined,Activity,Database,Building2,BookOpen,Newspaper,UsersRound,Video,MapPin,BriefcaseBusiness,CalendarDays,Mic,ShieldCheck,BrainCircuit,Layers,Presentation,Mail,ArrowUpRight, Search, ChevronDown, Menu, X, Languages } from 'lucide-vue-next'
import { motion, AnimatePresence } from 'motion-v'
import { groups, groupKeys, formats, companyPages, valuePages, productPath, domainPath, type Group } from '~~/shared/registry'

const { locale, words, path, alternate } = useSite()
const glyphs:Record<string,typeof Search>={
  'pv-triage':ListFilter,'pv-gateway':Network,'pv-portal':PanelsTopLeft,
  'pv-central':Waypoints,'pv-quality':ListChecks,'pv-publisher':Send,'pv-agreements':Handshake,
  'pv-risk-manager':ShieldAlert,'pv-analytics':ChartPie,'pv-clinical':FlaskConical,
  'build-vs-buy':Scale,'ownership-costs':Wallet,roi:TrendingUp,'regulatory-adoption':Landmark,innovation:Lightbulb,
  cases:Files,reports:ChartNoAxesCombined,signals:Activity,data:Database,leadership:UsersRound,locations:MapPin,careers:BriefcaseBusiness,contact:Mail,insights:BookOpen,webinars:Presentation,events:CalendarDays,podcasts:Mic,news:Newspaper,film:Video,'case-studies':Files,publications:BookOpen,trust:ShieldCheck}
const catalog=useCatalog()
const domains=computed(()=>catalog.value.domains)
const route = useRoute()
const active = ref<string | null>(null)
const mobileOpen = ref(false)
const reducedMotion = ref(false)
const header = ref<HTMLElement>()
const menuButton = ref<HTMLButtonElement>()
const triggers: Record<string, HTMLButtonElement> = {}
function setTrigger(id: string, element: unknown) {
  if (import.meta.client && element instanceof HTMLButtonElement) triggers[id] = element
}
const menus = computed(() => [
  { id: 'platform', label: words.value.platform }, { id: 'solutions', label: words.value.solutions },
  { id: 'ai', label: words.value.ai }, { id: 'interact', label: words.value.interact }, { id: 'company', label: words.value.company },
])
const description = computed(() => locale.value === 'ja' ? {
  platform: '業務別に製品を探す', solutions: '領域別に用途を探す', ai: 'AIと人の判断', interact: '資料の種類から探す', company: '企業情報と連絡先',
} : {
  platform: 'Find products by workflow', solutions: 'Explore use cases by domain', ai: 'AI with human review',
  interact: 'Browse by content type', company: 'Company information and contacts',
})
let hoverTimer: ReturnType<typeof setTimeout> | undefined
let preview = false
function hover(event: PointerEvent, id: string) {
  if (event.pointerType !== 'mouse' || active.value === id || header.value?.querySelector('.desktop-panel:focus-within')) return
  clearTimeout(hoverTimer)
  hoverTimer = setTimeout(() => { active.value = id; preview = true }, 150)
}
function cancelHover() { clearTimeout(hoverTimer) }
function leave(event: PointerEvent) {
  if (event.pointerType === 'mouse' && !mobileOpen.value && !header.value?.querySelector('.desktop-panel:focus-within')) close()
}
function toggle(id: string) {
  cancelHover()
  active.value = active.value === id && !preview ? null : id
  preview = false
}
function close(restore = false) {
  cancelHover()
  preview = false
  const previous = active.value
  const wasMobile = mobileOpen.value
  active.value = null
  mobileOpen.value = false
  if (restore) nextTick(() => wasMobile ? menuButton.value?.focus() : previous ? triggers[previous]?.focus() : undefined)
}
function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && (active.value || mobileOpen.value)) { event.preventDefault(); close(true) }
}
function outside(event: PointerEvent) {
  if (header.value && !header.value.contains(event.target as Node)) close()
}
let motionQuery: MediaQueryList | undefined
function updateMotion() { reducedMotion.value = Boolean(motionQuery?.matches) }
onMounted(() => {
  document.addEventListener('keydown', onKey)
  document.addEventListener('pointerdown', outside)
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  updateMotion()
  motionQuery.addEventListener('change', updateMotion)
})
onBeforeUnmount(() => {
  cancelHover()
  document.removeEventListener('keydown', onKey)
  document.removeEventListener('pointerdown', outside)
  motionQuery?.removeEventListener('change', updateMotion)
})
watch(() => route.path, () => close())
const groupProducts = (group: Group) => catalog.value.products.filter(p => p.group === group)
function escapeMarkup(value: string) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] || char)
}
const fallbackNavigation = computed(() => {
  const link = (href: string, label: string) => `<a href="${escapeMarkup(href)}">${escapeMarkup(label)}</a>`
  const productLinks = catalog.value.products.map(p => link(path(productPath(p)), p.name)).join('')
  return `<nav class="no-script-nav" aria-label="${locale.value === 'ja' ? 'メインナビゲーション' : 'Main navigation'}"><details><summary>${escapeMarkup(words.value.platform)}</summary>${link(path('/platform/'), words.value.overview)}${productLinks}</details>${[
    ['/solutions/', words.value.solutions], ['/pvone-ai/', 'PVOne.AI'], ['/interact/', words.value.interact],
    ['/company/', words.value.company], ['/site-search/', words.value.search],
  ].map(([href, label]) => link(path(href!), label!)).join('')}${link(alternate.value, words.value.language)}</nav>`
})
const fallbackStyles = '<link rel="stylesheet" href="/no-script.css">'
</script>

<template>
  <header ref="header" class="site-header" @pointerleave="leave">
    <noscript v-html="fallbackStyles" />
    <div class="header-inner shell">
      <NuxtLink :to="path('/')" class="brand-link" :aria-label="'RxLogix — ' + words.home" @click="close()"><BrandMark /></NuxtLink>
      <nav class="desktop-nav" :aria-label="locale === 'ja' ? 'メインナビゲーション' : 'Main navigation'">
        <button v-for="menu in menus" :key="menu.id" :ref="(el: unknown) => setTrigger(menu.id, el)"
          class="nav-trigger" :class="{ selected: active === menu.id }" :aria-expanded="active === menu.id"
          aria-controls="desktop-menu" @pointerenter="hover($event, menu.id)" @pointerleave="cancelHover" @click="toggle(menu.id)">
          {{ menu.label }} <ChevronDown :size="14" aria-hidden="true" />
        </button>
      </nav>
      <div class="header-actions">
        <div class="desktop-utilities">
          <NuxtLink :to="path('/site-search/')" class="icon-button" :aria-label="words.search"><Search :size="20" /></NuxtLink>
          <NuxtLink :to="alternate" class="language-link" :lang="locale === 'ja' ? 'en' : 'ja'">{{ locale === 'ja' ? 'EN' : '日本語' }}</NuxtLink>
        </div>
        <NuxtLink :to="path('/request-a-demo/')" class="button primary header-demo">{{ words.demo }}</NuxtLink>
        <button ref="menuButton" class="icon-button mobile-toggle" :aria-label="mobileOpen ? words.close : words.menu"
          :aria-expanded="mobileOpen" aria-controls="mobile-menu" @click="mobileOpen ? close() : (mobileOpen = true)">
          <X v-if="mobileOpen" :size="23" /><Menu v-else :size="23" />
        </button>
      </div>
    </div>
    <ClientOnly>
    <AnimatePresence :initial="false">
    <motion.div v-if="active" id="desktop-menu" class="desktop-panel" :data-menu="active"
      :initial="{ opacity: 0, y: -5 }" :animate="{ opacity: 1, y: 0 }" :exit="{ opacity: 0, y: -3 }"
      :transition="{ duration: reducedMotion ? 0 : 0.25 }">
      <div class="menu-content"><SceneArt class="menu-art" :topic="active" :key="active"/>
        <template v-if="active === 'platform'">
          <div class="menu-intro"><NuxtLink :to="path('/platform/')">{{ words.platform }} <span aria-hidden="true">↗</span></NuxtLink><p>{{ description.platform }}</p></div>
          <div class="menu-columns">
            <div v-for="group in groupKeys" :key="group" class="menu-group">
              <h3>{{ groups[group][locale] }}</h3>
              <NuxtLink v-for="p in groupProducts(group)" :key="p.slug" :to="path(productPath(p))"><component :is="glyphs[p.slug]||glyphs[group]" :size="18" aria-hidden="true"/>{{ p.name }}</NuxtLink>
            </div>
            <div class="menu-group"><h3>{{ locale === 'ja' ? 'RxLogixの価値' : 'Why RxLogix' }}</h3>
              <NuxtLink v-for="v in valuePages" :key="v.slug" :to="path('/' + v.slug + '/')"><component :is="glyphs[v.slug]||Layers" :size="18" aria-hidden="true"/>{{ v.name[locale] }}</NuxtLink>
              <NuxtLink :to="path('/platform/architecture/')"><Layers :size="18" aria-hidden="true"/>{{ words.architecture }}</NuxtLink>
            </div>
          </div>
        </template>
        <template v-else-if="active === 'solutions'">
          <div class="menu-intro"><NuxtLink :to="path('/solutions/')">{{ words.solutions }} ↗</NuxtLink><p>{{ description.solutions }}</p></div>
          <div class="menu-links"><NuxtLink v-for="(d,i) in domains" :key="d.slug" :to="path(domainPath(d))"><DomainIcon :index="i"/>{{ d.name[locale] }}</NuxtLink></div>
        </template>
        <template v-else-if="active === 'ai'">
          <div class="menu-intro"><NuxtLink :to="path('/pvone-ai/')">PVOne.AI ↗</NuxtLink><p>{{ description.ai }}</p></div>
          <div class="menu-links"><NuxtLink :to="path('/pvone-ai/agents/')"><BrainCircuit :size="18" aria-hidden="true"/>{{ locale === 'ja' ? 'エージェント' : 'Agent directory' }}</NuxtLink>
            <NuxtLink :to="path('/pvone-ai/governance/')"><ShieldCheck :size="18" aria-hidden="true"/>{{ words.decisionHistory }}</NuxtLink></div>
        </template>
        <template v-else-if="active === 'interact'">
          <div class="menu-intro"><NuxtLink :to="path('/interact/')">{{ words.interact }} ↗</NuxtLink><p>{{ description.interact }}</p></div>
          <div class="menu-links"><NuxtLink v-for="f in formats" :key="f.slug" :to="path('/' + f.slug + '/')"><component :is="glyphs[f.slug]||ArrowUpRight" :size="18" aria-hidden="true"/>{{ f.name[locale] }}</NuxtLink></div>
        </template>
        <template v-else>
          <div class="menu-intro"><NuxtLink :to="path('/company/')">{{ words.company }} ↗</NuxtLink><p>{{ description.company }}</p></div>
          <div class="menu-links"><NuxtLink v-for="c in companyPages" :key="c.slug" :to="path('/' + c.slug + '/')"><component :is="glyphs[c.slug]||Building2" :size="18" aria-hidden="true"/>{{ c.name[locale] }}</NuxtLink></div>
        </template>
      </div>
    </motion.div>
    </AnimatePresence>
    </ClientOnly>
    <div v-if="mobileOpen" id="mobile-menu" class="mobile-panel">
      <div class="mobile-utility">
        <NuxtLink :to="path('/site-search/')"><Search :size="18" /> {{ words.search }}</NuxtLink>
        <NuxtLink :to="alternate"><Languages :size="18" /> {{ words.language }}</NuxtLink>
      </div>
      <section class="mobile-menu-section">
        <NuxtLink class="mobile-section-title" :to="path('/platform/')">{{ words.platform }} ↗</NuxtLink>
        <SceneArt class="mobile-art" topic="platform"/><p>{{ description.platform }}</p>
        <div v-for="group in groupKeys" :key="group" class="mobile-menu-group">
          <h3>{{ groups[group][locale] }}</h3>
          <NuxtLink v-for="p in groupProducts(group)" :key="p.slug" :to="path(productPath(p))"><component :is="glyphs[p.slug]||glyphs[group]" :size="18" aria-hidden="true"/>{{ p.name }}</NuxtLink>
        </div>
        <NuxtLink :to="path('/platform/architecture/')"><Layers :size="18" aria-hidden="true"/>{{ words.architecture }}</NuxtLink>
        <NuxtLink v-for="v in valuePages" :key="v.slug" :to="path('/' + v.slug + '/')"><component :is="glyphs[v.slug]||Layers" :size="18" aria-hidden="true"/>{{ v.name[locale] }}</NuxtLink>
      </section>
      <section class="mobile-menu-section">
        <NuxtLink class="mobile-section-title" :to="path('/solutions/')">{{ words.solutions }} ↗</NuxtLink>
        <p>{{ description.solutions }}</p>
        <NuxtLink v-for="(d,i) in domains" :key="d.slug" :to="path(domainPath(d))"><DomainIcon :index="i"/>{{ d.name[locale] }}</NuxtLink>
      </section>
      <section class="mobile-menu-section">
        <NuxtLink class="mobile-section-title" :to="path('/pvone-ai/')">PVOne.AI ↗</NuxtLink>
        <NuxtLink :to="path('/pvone-ai/agents/')"><BrainCircuit :size="18" aria-hidden="true"/>{{ locale === 'ja' ? 'エージェント' : 'Agent directory' }}</NuxtLink>
        <NuxtLink :to="path('/pvone-ai/governance/')"><ShieldCheck :size="18" aria-hidden="true"/>{{ words.decisionHistory }}</NuxtLink>
      </section>
      <section class="mobile-menu-section">
        <NuxtLink class="mobile-section-title" :to="path('/interact/')">{{ words.interact }} ↗</NuxtLink>
        <p>{{ description.interact }}</p>
        <NuxtLink v-for="f in formats" :key="f.slug" :to="path('/' + f.slug + '/')"><component :is="glyphs[f.slug]||ArrowUpRight" :size="18" aria-hidden="true"/>{{ f.name[locale] }}</NuxtLink>
      </section>
      <section class="mobile-menu-section">
        <NuxtLink class="mobile-section-title" :to="path('/company/')">{{ words.company }} ↗</NuxtLink>
        <NuxtLink v-for="c in companyPages" :key="c.slug" :to="path('/' + c.slug + '/')"><component :is="glyphs[c.slug]||Building2" :size="18" aria-hidden="true"/>{{ c.name[locale] }}</NuxtLink>
      </section>
    </div>
    <noscript v-html="fallbackNavigation" />
  </header>
</template>
