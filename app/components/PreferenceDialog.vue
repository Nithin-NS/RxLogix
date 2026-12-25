<script setup lang="ts">
import { DialogRoot, DialogPortal, DialogOverlay, DialogContent, DialogTitle, DialogDescription, DialogClose } from 'reka-ui'
const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [value: boolean] }>()
const { words } = useSite()
const { setConsent } = useConsent()
const status = ref(false)
let previous: HTMLElement | null = null
watch(() => props.open, open => { if (open && import.meta.client) { previous = document.activeElement as HTMLElement; status.value = false } })
function save(value: 'accepted' | 'rejected') {
  setConsent(value)
  status.value = true
}
function restore() { nextTick(() => previous?.focus()) }
</script>

<template>
  <ClientOnly>
  <DialogRoot :open="open" @update:open="emit('update:open', $event)">
    <DialogPortal>
      <DialogOverlay class="dialog-overlay" />
      <DialogContent class="dialog-content" @close-auto-focus.prevent="restore">
        <DialogTitle class="dialog-title">{{ words.preferences }}</DialogTitle>
        <DialogDescription>{{ words.preferenceText }}</DialogDescription>
        <div class="dialog-actions">
          <button class="button primary" @click="save('accepted')">{{ words.accept }}</button>
          <button class="button secondary" @click="save('rejected')">{{ words.reject }}</button>
          <button class="text-button" @click="save('rejected')">{{ words.withdraw }}</button>
        </div>
        <p v-if="status" role="status">{{ words.saved }}</p>
        <DialogClose class="text-button">{{ words.close }}</DialogClose>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
  </ClientOnly>
</template>
