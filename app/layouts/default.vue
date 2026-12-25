<script setup lang="ts">
const { locale } = useSite()
useHead(() => ({
  htmlAttrs: { lang: locale.value },
}))
</script>

<template>
  <div>
    <a class="skip-link" href="#main-content">{{ locale === 'ja' ? '本文へ移動' : 'Skip to content' }}</a>
    <SiteHeader />
    <main :key="$route.path" id="main-content" tabindex="-1"><slot /></main>
    <SiteFooter />
  </div>
</template>
