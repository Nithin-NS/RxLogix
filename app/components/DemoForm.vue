<script setup lang="ts">
import { demoContent } from '../../shared/demo'
const catalog=useCatalog()
const products=computed(()=>catalog.value.products)
const domains=computed(()=>catalog.value.domains)
import { countryCodes, demoSchema } from '~~/shared/demo'
import { ArrowRight } from '@lucide/vue'
const { locale, words, path } = useSite()
const config = useRuntimeConfig()
const route = useRoute()
const { track } = useAnalytics()
const sourcePage = useState('navigation-source', () => '')
const attribution = useState<Record<string, string>>('attribution', () => ({}))
const { consent: cookieConsent } = useConsent()
const productQuery = computed(() => typeof route.query.product === 'string' && products.value.some(p => p.slug === route.query.product) ? route.query.product : 'general')
const domainQuery = computed(() => typeof route.query.domain === 'string' && domains.value.some(d => d.slug === route.query.domain) ? route.query.domain : '')
const form = reactive({ name: '', email: '', organization: '', country: '', product: productQuery.value, consent: false })
const errors = reactive<Record<string, string>>({})
const pending = ref(false)
const failure = ref(false)
const formElement = ref<HTMLFormElement>()
let key = ''
onMounted(() => track('demo_start', productQuery.value === 'general' ? '' : productQuery.value))
const countryNames = useState('country-names', () => Object.fromEntries((['en', 'ja'] as const).map(language => {
  const names = new Intl.DisplayNames([language], { type: 'region' })
  return [language, countryCodes.map(code => ({ code, name: names.of(code) || code })).sort((a, b) => a.name.localeCompare(b.name, language))]
})))
const countries = computed(() => countryNames.value[locale.value] || [])
function validate() {
  for (const field of Object.keys(errors)) delete errors[field]
  for (const field of ['name', 'email', 'organization', 'country', 'product'] as const) {
    if (!form[field].trim()) errors[field] = words.value.required
  }
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = words.value.invalidEmail
  const first = Object.keys(errors)[0]
  if (first) nextTick(() => formElement.value?.querySelector<HTMLElement>('[name="' + first + '"]')?.focus())
  return !first
}
function safeCampaign(name: string) {
  const value = attribution.value[name] || route.query[name]
  return cookieConsent.value === 'accepted' && typeof value === 'string' ? value.replace(/[^\w .-]/g, '').slice(0, 100) : ''
}
async function submit() {
  if (pending.value || !validate()) return
  failure.value = false
  pending.value = true
  key ||= crypto.randomUUID()
  const sourceProduct = productQuery.value
  const context = domainQuery.value ? '/solutions/' + domainQuery.value + '/' : sourceProduct !== 'general' ? '/platform/' + sourceProduct + '/' : sourcePage.value || '/'
  const source = cookieConsent.value === 'accepted' ? context : ''
  const body = { ...form, domain: domainQuery.value, locale: locale.value, source, key,
    campaign: safeCampaign('campaign'), utmSource: safeCampaign('utm_source'), utmMedium: safeCampaign('utm_medium'), utmCampaign: safeCampaign('utm_campaign') }
  const parsed = demoSchema.safeParse(body)
  if (!parsed.success) { failure.value = true; pending.value = false; return }
  try {
    await $fetch('/api/demo', { method: 'POST', body: parsed.data })
    track('demo_submit', form.product === 'general' ? '' : form.product)
    await navigateTo(path('/confirmation/'))
  } catch { failure.value = true }
  finally { pending.value = false }
}
</script>
<template>
  <div class="shell form-page">
    <Breadcrumbs :parent="words.contact" parent-path="/contact/" :title="words.demo" />
    <div class="form-layout">
      <div><h1>{{ words.demo }}</h1><p class="lead">{{ words.closingText }}</p><p v-if="demoContent(config)" class="form-note">{{ words.draft }}</p>
        <div class="simple-links"><NuxtLink :to="path('/privacy/')">{{ words.privacy }}</NuxtLink><NuxtLink :to="path('/safety-reporting/')">{{ words.safety }}</NuxtLink></div>
      </div>
      <form ref="formElement" class="demo-form" novalidate @submit.prevent="submit">
        <div v-for="field in (['name', 'email', 'organization'] as const)" :key="field" class="field">
          <label :for="field">{{ words[field] }}</label>
          <input :id="field" v-model="form[field]" :name="field" :type="field === 'email' ? 'email' : 'text'"
            :autocomplete="field === 'name' ? 'name' : field === 'email' ? 'email' : 'organization'" required
            :aria-invalid="!!errors[field]" :aria-describedby="errors[field] ? field + '-error' : undefined">
          <span v-if="errors[field]" :id="field + '-error'" class="field-error">{{ errors[field] }}</span>
        </div>
        <div class="field"><label for="country">{{ words.country }}</label>
          <select id="country" v-model="form.country" name="country" autocomplete="country" required :aria-invalid="!!errors.country" :aria-describedby="errors.country ? 'country-error' : undefined">
            <option value="">{{ words.choose }}</option><option v-for="c in countries" :key="c.code" :value="c.code">{{ c.name }}</option>
          </select><span v-if="errors.country" id="country-error" class="field-error">{{ errors.country }}</span>
        </div>
        <div class="field"><label for="product">{{ words.interest }}</label>
          <select id="product" v-model="form.product" name="product" required>
            <option value="general">{{ words.platform }}</option><option v-for="p in products" :key="p.slug" :value="p.slug">{{ p.name }}</option>
          </select>
        </div>
        <p v-if="domainQuery" class="form-note">{{ words.domain }} · {{ domains.find(d => d.slug === domainQuery)?.name[locale] }}</p>
        <label class="check-field"><input v-model="form.consent" type="checkbox"> <span>{{ words.consent }}</span></label>
        <p v-if="failure" class="field-error" role="alert">{{ words.submitError }}</p>
        <button type="submit" class="button primary" :disabled="pending">{{ pending ? words.sending : words.submit }} <ArrowRight :size="18" /></button>
      </form>
    </div>
  </div>
</template>
