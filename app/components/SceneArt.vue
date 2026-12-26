<script setup lang="ts">
import { demoContent } from '../../shared/demo'
const props = defineProps<{ topic: string; record?: string }>()
const kind = computed(() => props.topic.split('/').filter(Boolean)[0] || 'platform')
const variants: Record<string, number[]> = {
  platform:[0], solutions:[1], ai:[2], 'pvone-ai':[2], interact:[3], company:[8],
  webinars:[4,9,3], events:[9,4], podcasts:[3,8], film:[8], news:[5,7],
  insights:[0,2], 'case-studies':[6,0,1], publications:[7,5],

}
const seed = computed(() => Array.from(props.record || props.topic).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0))
const photo = computed(() => useDevelopmentPhotos && (
  ['company','locations','leadership','contact'].includes(kind.value) ||
  (props.record && ['news','insights','events','case-studies'].includes(kind.value) && seed.value%3===0)
))
const useDevelopmentPhotos = demoContent(useRuntimeConfig())
const source = computed(() => {
  const choices = variants[kind.value] || [1,2,5,6]
  return '/covers/'+choices[seed.value%choices.length]+'-'+(Math.floor(seed.value/choices.length)%4)+'.webp'
})
</script>
<template>
  <span class="scene" aria-hidden="true" :class="{ photographic:photo }">
    <span v-if="photo" class="photo-crop" :style="{backgroundPosition:(Math.floor(seed/3)%3)*50+'% center'}"/>
    <img v-else :src="source" alt="" :loading="record?'lazy':'eager'">
  </span>
</template>
<style scoped>
.scene{width:100%;display:block;position:relative;aspect-ratio:16/9;overflow:hidden}
.scene img{position:absolute;inset:0;height:100%;width:100%;object-fit:cover}
.photo-crop{position:absolute;inset:0;background:url('/media/teams.webp') 0 center / 300% auto;filter:grayscale(1)}
.photographic:before,.photographic:after{content:"";position:absolute;z-index:1;width:14%;aspect-ratio:1;top:0;left:0;background:var(--bars);color:#121212}
.photographic:after{left:14%;top:25%;background:#121212;box-shadow:5em 2em 0 #43c89099}
</style>
