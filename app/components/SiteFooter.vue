<script setup lang="ts">
import { companyPages, coreProducts, productPath, domainPath, formats } from '~~/shared/registry'
const { locale, words, path } = useSite()
const catalog = useCatalog()
const preferences = useState<boolean>('preferences-open', () => false)
</script>

<template>
  <footer class="site-footer">
    <div class="shell footer-main">
      <div>
        <NuxtLink :to="path('/')" class="brand-link" aria-label="RxLogix"><BrandMark /></NuxtLink>
        <p>{{ words.tagline }}</p>
      </div>
      <div class="footer-links"><b>{{ words.platform }}</b><NuxtLink v-for="p in coreProducts" :key="p.slug" :aria-label="p.name+' · '+words.platform" :to="path(productPath(p))">{{ p.name }}</NuxtLink></div>
      <div class="footer-links"><b>{{ words.solutions }}</b><NuxtLink v-for="d in catalog.domains" :key="d.slug" :to="path(domainPath(d))">{{ d.name[locale] }}</NuxtLink></div>
      <div class="footer-links"><b>{{ words.interact }}</b><NuxtLink v-for="f in formats" :key="f.slug" :to="path('/'+f.slug+'/')">{{ f.name[locale] }}</NuxtLink></div>
      <div class="footer-links"><b>{{ words.company }}</b>
        <NuxtLink :to="path('/'+companyPages[0]?.slug+'/')">{{ companyPages[0]?.name[locale] }}</NuxtLink>
        <NuxtLink :to="path('/'+companyPages[1]?.slug+'/')">{{ companyPages[1]?.name[locale] }}</NuxtLink>
        <NuxtLink :to="path('/trust/')">{{ words.trust }}</NuxtLink>
        <NuxtLink :to="path('/careers/')">{{ companyPages[2]?.name[locale] }}</NuxtLink>
        <NuxtLink :to="path('/contact/')">{{ words.contact }}</NuxtLink>
      </div>
    </div>
    <div class="shell footer-bottom">
      <span>{{ words.copyright }}</span>
      <div>
        <NuxtLink :to="path('/privacy/')">{{ words.privacy }}</NuxtLink>
        <button @click="preferences = true">{{ words.cookies }}</button>
        <NuxtLink :to="path('/safety-reporting/')">{{ words.safety }}</NuxtLink>
      </div>
    </div>
    <PreferenceDialog v-model:open="preferences" />
  </footer>
</template>
