<script setup lang="ts">
import { demoContent } from '../../shared/demo'
import { LayoutDashboard, Files, ChartNoAxesCombined, Check, Layers } from '@lucide/vue'
import type { Product } from '~~/shared/registry'
import { examples } from '~~/shared/examples'
defineProps<{ product: Product }>()
const { locale, words } = useSite()
const development = demoContent(useRuntimeConfig())
</script>
<template>
  <div class="safety-frame" :data-tone="product.group">
    <img v-if="product.display?.image" class="page-cover" :src="product.display.image" :alt="product.display.alt[locale]">
    <div v-else class="safety-app">
      <div class="window-bar" aria-hidden="true"><i/><i/><i/></div>
      <div class="window-body">
        <div class="tool-rail" aria-hidden="true"><Layers/><LayoutDashboard/><Files/><ChartNoAxesCombined/></div>
        <div class="window-data">
          <strong>{{ product.name }}</strong>
          <p>{{ development ? words.sample : words.reviewWorkflow }}</p>
          <div v-if="development" class="window-cells">
            <div v-for="(row,i) in examples[product.slug]" :key="i"><b>{{ row.label[locale] }}</b>{{ row.value[locale] }}</div>
          </div>
          <div v-for="(step,index) in product.steps" :key="index" class="workflow-step">
            <b>0{{ index+1 }}</b><span>{{ step[locale] }}</span><Check :size="15"/>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
