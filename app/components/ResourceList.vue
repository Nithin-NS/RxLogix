<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next'
import { formats } from '~~/shared/registry'
import { isCurrentEvent,resourcePath, type Resource } from '~~/shared/resources'
defineProps<{ items: Resource[] }>()
const { locale, words, path } = useSite()
const formatName = (slug: string) => formats.find(f => f.slug === slug)?.name[locale.value] || slug
const date = (value: string, zone: string) => new Intl.DateTimeFormat(locale.value === 'ja' ? 'ja-JP' : 'en-US', { dateStyle: 'medium', timeZone: zone }).format(new Date(value))
</script>
<template>
  <div class="resource-list">
    <NuxtLink v-for="item in items" :key="item.slug" :to="path(resourcePath(item))" class="resource-row">
      <div class="editorial-art" :class="{ 'custom-cover': item.display?.image && !item.slug.startsWith('demo-') }"><img v-if="item.display?.image" class="row-image" loading="lazy" :src="item.display.image.startsWith('/api/pictures/') ? item.display.image + '?size=card' : item.display.image" :alt="item.display.alt[locale]"><SceneArt v-else :topic="item.format" :record="item.slug"/></div>
      <div class="editorial-copy"><span class="micro-label">{{ formatName(item.format) }}</span><h3>{{ item.title[locale] }}</h3>
        <span v-if="item.format==='webinars'&&(isCurrentEvent(item)||item.media?.type==='video/mp4'||item.slug==='signal-review-walkthrough')" class="resource-action">{{ isCurrentEvent(item)?words.register:words.watch }}</span><p>{{ item.summary[locale] }}</p>
        <p v-if="item.format === 'publications' && (item.media?.size || item.development)" class="form-note">
          {{ item.media?.type === 'application/pdf' ? 'PDF' : 'HTML' }}{{ item.media?.size ? ' · '+Math.ceil(item.media.size / 1024) + ' KB' : '' }}
        </p>
        <div class="byline"><span>{{ item.author[locale] }}</span><time :datetime="item.date">{{ date(item.date,item.timeZone) }}</time></div>
      </div><ArrowUpRight :size="21" />
    </NuxtLink>
    <p v-if="!items.length">{{ words.noResults }}</p>
  </div>
</template>
