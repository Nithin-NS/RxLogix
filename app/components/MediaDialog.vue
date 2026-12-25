<script setup lang="ts">
import { DialogRoot, DialogPortal, DialogOverlay, DialogContent, DialogTitle, DialogDescription, DialogClose } from 'reka-ui'
import scenes from '~~/infrastructure/fixtures/media-scenes.json'
const props = withDefaults(defineProps<{ open: boolean; source?: string; title?: string; captions?: string; poster?: string; transcriptText?: string; development?: boolean }>(), { source: '/media/development-film.mp4', development: true })
const emit = defineEmits<{ 'update:open': [value: boolean] }>()
const { words, locale } = useSite()
const failed = ref(false)
let started = false, completed = false
const { track } = useAnalytics()
const captionsPath = computed(() => props.captions || (props.source.startsWith('/media/') ? '/media/' + (props.source.includes('webinar') ? 'webinar' : 'film') + '-' + locale.value + '.vtt' : ''))
let previous: HTMLElement | null = null
watch(() => props.open, value => { if (value && import.meta.client) { previous = document.activeElement as HTMLElement; failed.value = false; started = false; completed = false } })
function start() { if (!started) { started = true; track('film_start') } }
function complete() { if (!completed) { completed = true; track('film_complete') } }
function restore() { nextTick(() => previous?.focus()) }
</script>

<template>
  <ClientOnly>
  <DialogRoot :open="open" @update:open="emit('update:open', $event)">
    <DialogPortal>
      <DialogOverlay class="dialog-overlay" />
      <DialogContent class="dialog-content media-dialog" @close-auto-focus.prevent="restore">
        <DialogTitle class="dialog-title">{{ title || words.film }}</DialogTitle>
        <DialogDescription>{{ development ? words.draft : (locale === 'ja' ? '動画と文字起こし' : 'Video and transcript') }}</DialogDescription>
        <video v-if="open && !failed" :src="source" controls playsinline preload="none" :poster="poster || '/media/film-poster.svg'" @error="failed = true"
          @play="start" @ended="complete">
          <track v-if="captionsPath" kind="captions" :src="captionsPath" :srclang="locale" :label="locale === 'ja' ? '日本語' : 'English'" default>
        </video>
        <p v-if="failed" role="alert">{{ words.noMedia }}</p>
        <details><summary>{{ words.transcript }}</summary>
          <RichBody v-if="transcriptText" :value="transcriptText"/>
          <template v-else><p v-for="scene in (source.includes('webinar') ? scenes.webinar : scenes.film)" :key="scene.title">{{ scene[locale] }}</p></template>
        </details>
        <DialogClose class="button secondary">{{ words.close }}</DialogClose>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
  </ClientOnly>
</template>
