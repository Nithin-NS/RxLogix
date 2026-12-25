<script setup lang="ts">
import type { CompanyEntry } from '~~/shared/company'
const { locale, words, path } = useSite()
const config = useRuntimeConfig()
const entries = useState<CompanyEntry[]>('company-content', () => [])
const guidance = computed(() => entries.value.filter(e => e.kind === 'safety' && e.details[locale.value].contact))
const reference = ref('')
const receipt = ref<{ reference: string; received: string; status: string; transferred?: string; acknowledged?: string } | null>(null)
const error = ref(false)
async function submit() {
  error.value = false
  try { receipt.value = await $fetch('/api/safety-test', { method: 'POST', body: { reference: reference.value } }) }
  catch { error.value = true }
}
</script>
<template>
  <div class="shell inner-page">
    <Breadcrumbs :parent="words.contact" parent-path="/contact/" :title="words.safety" />
    <PageHeading>{{ words.safety }}</PageHeading>
    <p class="lead">{{ locale === 'ja' ? '所属組織の承認済み安全性報告窓口を使用してください。マーケティングフォームに症例情報を入力しないでください。' : 'Use your organization’s approved safety reporting channel. Do not enter case information in marketing forms.' }}</p>
    <template v-if="guidance.length">
      <div v-for="item in guidance" :id="'safety-'+item.slug" :key="item.slug" class="connection-row">
        <h2>{{ item.title[locale] }}</h2><RichBody :value="item.body[locale]"/>
        <a :href="item.details[locale].contact" class="inline-link">{{ locale === 'ja' ? '承認済みの報告窓口へ' : 'Open approved reporting channel' }}</a>
      </div>
    </template>
    <p v-else>{{ locale === 'ja' ? '正式な報告窓口は安全性担当者による確認待ちです。' : 'The official reporting destination awaits approval from the safety lead.' }}</p>
    <form v-if="config.public.environment === 'development' && !receipt" class="demo-form inquiry-form" @submit.prevent="submit">
      <p class="form-note">{{ words.draft }}</p>
      <div class="field"><label for="safety-test">{{ locale === 'ja' ? '架空のテスト参照（TEST-で開始）' : 'Synthetic test reference (start with TEST-)' }}</label>
        <input id="safety-test" v-model="reference" pattern="TEST-[A-Z0-9]{1,30}" required maxlength="35"></div>
      <button class="button primary">{{ words.submit }}</button><p v-if="error" role="alert">{{ words.submitError }}</p>
    </form>
    <div v-if="receipt" role="status"><p>{{ words.reference }} {{ receipt.reference }}</p><p>{{ receipt.received }}</p>
      <template v-if="receipt.acknowledged">
        <strong>{{ locale==='ja'?'訓練のみ。実際の報告は送信されていません。':'Simulation only. No real report was sent.' }}</strong>
        <p>{{ locale==='ja'?'制限付きキューへの転送':'Transfer to restricted training queue' }} · {{ receipt.transferred }}</p>
        <p>{{ locale==='ja'?'自動受領確認':'Simulated acknowledgment' }} · {{ receipt.acknowledged }}</p>
      </template>
      <p v-else>{{ locale === 'ja' ? '制限付きキューで確認待ち' : 'Restricted handoff pending' }}</p></div>
    <NuxtLink :to="path('/contact/')" class="inline-link">{{ words.contact }}</NuxtLink>
  </div>
</template>
