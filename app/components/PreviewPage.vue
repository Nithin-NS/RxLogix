<script setup lang="ts">
const { words, locale } = useSite()
const id = ref(''), token = ref(''), failed = ref(false)
const record = ref<{ title: string; summary: string; body: string } | null>(null)
const revision = ref(1), editorialToken = ref(''), action = ref<'publish' | 'rollback'>('publish')
const outcome = ref('')
async function preview() {
  failed.value = false
  record.value = null
  try {
    record.value = await $fetch('/api/preview', { method: 'POST', headers: { Authorization: 'Bearer ' + token.value }, body: { id: id.value } })
  } catch { failed.value = true }
}
async function edit() {
  outcome.value = ''
  try {
    const result = await $fetch<{ revision: number }>('/api/editorial', { method: 'POST',
      headers: { Authorization: 'Bearer ' + editorialToken.value },
      body: { action: action.value, id: id.value, ...(action.value === 'rollback' ? { revision: revision.value } : {}) } })
    outcome.value = (locale.value === 'ja' ? '保存した版' : 'Saved revision') + ' ' + result.revision
    editorialToken.value = ''
  } catch { outcome.value = locale.value === 'ja' ? '操作を完了できません。' : 'Editorial action could not be completed.' }
}
useHead({ meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
</script>
<template>
  <div class="shell inner-page">
    <h1>{{ words.preview }}</h1>
    <form class="demo-form inquiry-form" @submit.prevent="preview">
      <div class="field"><label for="preview-id">{{ locale === 'ja' ? 'レコードID' : 'Record ID' }}</label><input id="preview-id" v-model="id" required></div>
      <div class="field"><label for="preview-token">{{ locale === 'ja' ? 'プレビュー認証キー' : 'Preview access token' }}</label><input id="preview-token" v-model="token" type="password" autocomplete="off" required></div>
      <button class="button primary">{{ words.preview }}</button>
      <p v-if="failed" role="alert" class="field-error">{{ locale === 'ja' ? 'プレビューを取得できません。' : 'Preview could not be retrieved.' }}</p>
    </form>
    <article v-if="record"><h2>{{ record.title }}</h2><p>{{ record.summary }}</p><RichBody :value="record.body"/></article>
    <details class="content-detail"><summary>{{ locale === 'ja' ? '編集者の公開操作' : 'Editorial actions' }}</summary>
      <form class="demo-form inquiry-form" @submit.prevent="edit">
        <div class="field"><label for="action">{{ locale === 'ja' ? '操作' : 'Action' }}</label><select id="action" v-model="action">
          <option value="publish">{{ locale === 'ja' ? '公開または予約' : 'Publish or schedule' }}</option><option value="rollback">{{ locale === 'ja' ? '復元' : 'Rollback' }}</option></select></div>
        <div v-if="action === 'rollback'" class="field"><label for="revision">{{ locale === 'ja' ? '版' : 'Revision' }}</label><input id="revision" v-model.number="revision" type="number" min="1" required></div>
        <div class="field"><label for="editorial-token">{{ locale === 'ja' ? '編集認証キー' : 'Editorial access token' }}</label><input id="editorial-token" v-model="editorialToken" type="password" autocomplete="off" required></div>
        <button class="button primary">{{ locale === 'ja' ? '実行' : 'Apply action' }}</button><p role="status">{{ outcome }}</p>
      </form>
    </details>
  </div>
</template>
