<script setup lang="ts">
import { demoContent } from '../../shared/demo'
import { inquirySchema, type Inquiry } from '~~/shared/inquiry'
const props = defineProps<{ kind: Inquiry['kind']; resource?: string }>()
const { words, locale, path } = useSite()
const config = useRuntimeConfig()
const form = reactive({ name: '', email: '', organization: '' })
const errors = reactive<Record<string, string>>({})
const element = ref<HTMLFormElement>()
const pending = ref(false)
const failed = ref(false)
let key = ''
async function submit() {
  if (pending.value) return
  for (const k of Object.keys(errors)) delete errors[k]
  if (!form.name.trim()) errors.name = words.value.required
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = words.value.invalidEmail
  const first = Object.keys(errors)[0]
  if (first) { await nextTick(); element.value?.querySelector<HTMLElement>('[name="' + first + '"]')?.focus(); return }
  key ||= crypto.randomUUID()
  const parsed = inquirySchema.safeParse({ ...form, kind: props.kind, resource: props.resource || '', locale: locale.value, key })
  if (!parsed.success) { failed.value = true; return }
  pending.value = true
  failed.value = false
  try {
    await $fetch('/api/inquiry', { method: 'POST', body: parsed.data })
    await navigateTo(path('/confirmation/'))
  } catch { failed.value = true } finally { pending.value = false }
}
</script>
<template>
  <form ref="element" class="demo-form inquiry-form" novalidate @submit.prevent="submit">
    <p v-if="demoContent(config)" class="form-note">{{ words.draft }}</p>
    <div v-for="f in (['name','email','organization'] as const)" :key="f" class="field">
      <label :for="'inquiry-' + f">{{ words[f] }}</label>
      <input :id="'inquiry-' + f" v-model="form[f]" :name="f" :type="f === 'email' ? 'email' : 'text'"
        :autocomplete="f" :required="f !== 'organization'" :aria-invalid="!!errors[f]" :aria-describedby="errors[f] ? 'inquiry-error-' + f : undefined">
      <span v-if="errors[f]" :id="'inquiry-error-' + f" class="field-error">{{ errors[f] }}</span>
    </div>
    <p v-if="failed" class="field-error" role="alert">{{ words.submitError }}</p>
    <button class="button primary" :disabled="pending">{{ pending ? words.sending : words.submit }}</button>
  </form>
</template>
