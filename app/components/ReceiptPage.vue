<script setup lang="ts">
const { words, path, locale } = useSite()
const { data } = await useFetch('/api/receipt')
useHead({ meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
</script>
<template>
  <div class="shell receipt-page">
    <h1>{{ data?.reference ? words.receipt : words.noReceipt }}</h1>
    <template v-if="data?.reference">
      <p class="lead">{{ words.receiptText }}</p>
      <p class="receipt-reference">{{ words.reference }} <strong>{{ data.reference }}</strong></p>
      <p>{{ locale === 'ja' ? '担当チームが依頼を確認します。' : 'The responsible team can review your request.' }}</p>
    </template>
    <NuxtLink :to="path('/')" class="button primary">{{ words.returnHome }}</NuxtLink>
  </div>
</template>
