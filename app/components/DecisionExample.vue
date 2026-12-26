<script setup lang="ts">
import { demoContent } from '../../shared/demo'
import type { CompanyEntry } from '~~/shared/company'
const { words, locale } = useSite()
const config = useRuntimeConfig()
const entries = useState<CompanyEntry[]>('company-content', () => [])
const approved = computed(() => entries.value.find(e => e.kind === 'ai-example' && e.slug === 'example-01'))
const development = demoContent(config)
const labels: Record<string, string> = { input: '入力', output: '出力', correction: '修正', outcome: '結果', model: 'モデル', confidence: '信頼度', reviewer: '確認担当' }
</script>
<template>
  <div v-if="development || approved" id="example-01" class="decision-example">
    <template v-if="!development && approved">
      <p class="example-note">{{ approved.title[locale] }}</p>
      <div v-for="field in (['input','output','correction','outcome','model','confidence','reviewer'] as const)" :key="field" class="decision-row">
        <span>{{ locale === 'ja' ? labels[field] : field }}</span><strong>{{ approved.details[locale][field] }}</strong>
      </div>
    </template>
    <template v-else>
    <p class="example-note">{{ words.sample }} · 01</p>
    <div class="decision-row"><span>{{ words.suggestion }}</span><strong>{{ locale === 'ja' ? '発生日：不明' : 'Event date: unknown' }}</strong></div>
    <div class="decision-row"><span>{{ words.correction }}</span><strong>{{ locale === 'ja' ? '発生日の追加確認を依頼' : 'Request the missing event date' }}</strong></div>
    <div class="decision-row"><span>{{ words.outcome }}</span><strong>{{ locale === 'ja' ? '担当者が追加確認を依頼し、日付は空欄のままにしました' : 'Case reviewer requested follow-up and kept the date blank' }}</strong></div>
    </template>
  </div>
</template>
