<script setup lang="ts">
defineProps<{ parent: string; parentPath: string; title: string }>()
const { words, path } = useSite()
</script>
<template>
  <nav class="breadcrumbs" :aria-label="words.home">
    <NuxtLink :to="path('/')">{{ words.home }}</NuxtLink><span aria-hidden="true">/</span>
    <NuxtLink :to="path(parentPath)">{{ parent }}</NuxtLink><span aria-hidden="true">/</span>
    <span aria-current="page">{{ title }}</span>
  </nav>
</template>
