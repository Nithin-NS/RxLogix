<script setup lang="ts">
defineProps<{ section: string }>()
</script>
<template>
  <AiPage v-if="section === 'ai'" />
  <ValuePage v-else-if="section === 'value'" />
  <CompanyPage v-else-if="section === 'company'" />
  <UtilityPage v-else />
</template>
