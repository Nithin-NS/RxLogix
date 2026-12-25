<script setup lang="ts">
import type {Display} from '~~/shared/display'
const {current,locale}=useSite()
const display=inject<ComputedRef<Display|undefined>>('pageDisplay')
</script>
<template>
  <div class="page-heading">
    <div><h1><slot/></h1><slot name="lead"/></div>
    <img v-if="display?.image" class="page-cover" :src="display.image" :alt="display.alt[locale]" fetchpriority="high">
    <SceneArt v-else :key="current" :topic="current"/>
  </div>
</template>
