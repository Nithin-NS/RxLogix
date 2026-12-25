<script setup lang="ts">
import { ArrowRight, Plus } from 'lucide-vue-next'
import type { Product } from '~~/shared/registry'
import { productPath } from '~~/shared/registry'
const props = defineProps<{ product:Product; demo:string }>()
const { words, path, locale } = useSite()
const catalog = useCatalog()
const { productApproved } = useCatalogApproval()
const peers = computed(()=>catalog.value.products.filter(p=>p.slug!==props.product.slug &&
  (p.slug===props.product.related || p.group===props.product.group) && productApproved(p.slug)).slice(0,2))
</script>
<template>
  <section v-if="peers.length" class="guide-band night pattern-edge">
    <h2>{{ locale==='ja'?'関連製品':'Connected products' }}</h2>
    <div class="guide-cards">
      <NuxtLink v-for="p in peers" :key="p.slug" :to="path(productPath(p))" :data-tone="p.group">
        <strong>{{ p.name }} ↗</strong><p>{{ p.benefit[locale] }}</p>
        <SafetyWindow :product="p"/>
      </NuxtLink>
    </div>
  </section>
  <section class="guide-questions">
    <h2>{{ locale==='ja'?'よくある質問':'Frequently asked questions' }}</h2>
    <div>
      <details>
        <summary>{{ locale==='ja'?product.name+'とは？':'What does '+product.name+' do?' }} <Plus/></summary>
        <p>{{ product.benefit[locale] }}</p>
      </details>
      <details>
        <summary>{{ locale==='ja'?'ワークフローの手順は？':'What steps are in the workflow?' }} <Plus/></summary>
        <ol><li v-for="step in product.steps" :key="step.en">{{ step[locale] }}</li></ol>
      </details>
      <details>
        <summary>{{ locale==='ja'?'デモを依頼するには？':'How can I see a demonstration?' }} <Plus/></summary>
        <NuxtLink class="inline-link" :to="demo">{{ words.demo }} <ArrowRight :size="16"/></NuxtLink>
      </details>
    </div>
  </section>
  <section class="closing-inner">
    <h2>{{ words.closing }}</h2>
    <NuxtLink class="button primary" :to="demo">{{ words.demo }} <ArrowRight :size="16"/></NuxtLink>
  </section>
</template>
