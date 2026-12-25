<script setup lang="ts">
import { Play } from 'lucide-vue-next'
import scenes from '~~/infrastructure/fixtures/media-scenes.json'
const props = withDefaults(defineProps<{
  poster: string; source?: string; captions?: string; transcript?: string; development?: boolean
}>(), { source:'/media/development-film.mp4', development:true })
const { locale, words } = useSite()
const { track } = useAnalytics()
const player = ref<HTMLVideoElement>()
const playing = ref(false)
const failed = ref(false)
const captionFile = computed(() => props.captions || (props.source.startsWith('/media/') ? '/media/film-'+locale.value+'.vtt' : ''))
let started = false
function start(){
  if(!started) track('film_start')
  started = true
}
function finish(){
  if(started) track('film_complete')
  started = false
}
async function play(){
  playing.value = true
  await nextTick()
  const video = player.value
  if(!video) return
  video.focus({preventScroll:true})
  try { await video.play() }
  catch { if(video.error) failed.value = true }
}
</script>
<template>
  <div class="inline-film">
    <button v-if="!playing" class="film-poster" :aria-label="locale==='ja'?'紹介動画を再生':'Play RxLogix overview'" @click="play">
      <img class="page-cover" :src="poster" alt="" fetchpriority="high">
      <span><Play fill="currentColor"/></span>
    </button>
    <template v-else>
      <video v-if="!failed" ref="player" :src="source" controls playsinline :poster="poster" :aria-label="words.film"
        @error="failed=true" @play="start" @ended="finish">
        <track v-if="captionFile" kind="captions" :src="captionFile" :srclang="locale" :label="locale==='ja'?'日本語':'English'" default>
      </video>
      <p v-else role="alert">{{ words.noMedia }}</p>
      <details :open="failed">
        <summary>{{ words.transcript }}</summary>
        <small v-if="development">{{ words.draft }}</small>
        <RichBody v-if="transcript" :value="transcript"/>
        <template v-else><p v-for="scene in scenes.film" :key="scene.title">{{ scene[locale] }}</p></template>
      </details>
    </template>
  </div>
</template>
<style scoped>
.inline-film{margin-top:clamp(28px,3vw,58px);text-align:left}
.inline-film .film-poster{margin:0;padding:0;border:none}
video,[role=alert]{display:block;aspect-ratio:16/9;width:100%;height:auto;background:#121212;color:white}
[role=alert]{display:grid;place-items:center}
summary{padding:12px 0;cursor:pointer;font-weight:600}
details{max-width:70ch}
</style>
