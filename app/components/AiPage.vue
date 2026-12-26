<script setup lang="ts">
import { demoContent } from '../../shared/demo'
import { coreProducts, productPath, groups } from '~~/shared/registry'
import type { CompanyEntry } from '~~/shared/company'
const { current, locale, words, path } = useSite()
const development = demoContent(useRuntimeConfig())
const company = useState<CompanyEntry[]>('company-content', () => [])
const approved = computed(() => company.value.filter(c => c.kind === (agents.value ? 'ai-agent' : 'ai-example') &&
  (!agents.value || c.details.en.workflow === selected.value)))
const agents = computed(() => current.value === '/pvone-ai/agents/')
const governance = computed(() => current.value === '/pvone-ai/governance/')
const workflow=useRoute().query.workflow
const selected = ref<'cases'|'signals'|'reports'>(workflow==='reports'||workflow==='signals'?workflow:'cases')
const examples = computed(() => [
  { group: 'cases' as const, input: locale.value === 'ja' ? '発生日が不足した症例' : 'Case with a missing event date', output: locale.value === 'ja' ? '不足項目の提案' : 'Suggested missing field', reviewer: locale.value === 'ja' ? '症例レビュアー' : 'Case reviewer' },
  { group: 'reports' as const, input: locale.value === 'ja' ? '報告期間と対象データ' : 'Reporting period and selected data', output: locale.value === 'ja' ? 'サマリーの下書き' : 'Draft summary', reviewer: locale.value === 'ja' ? '報告担当者' : 'Report reviewer' },
  { group: 'signals' as const, input: locale.value === 'ja' ? 'アラートと関連症例' : 'Alert and supporting cases', output: locale.value === 'ja' ? '評価の確認事項' : 'Suggested assessment question', reviewer: locale.value === 'ja' ? 'シグナルレビュアー' : 'Signal reviewer' },
])
const task=ref(0)
watch(selected,()=>{task.value=0})
const alternatives = computed(()=>locale.value==='ja'?{
  cases:['重複照合','同じ日付の電話とメール','両方の原資料を保持し、照合候補を提示'],
  reports:['期間の確認','締め日後の追加情報','次の期間の確認対象として提示'],
  signals:['文献の照合','同じ症例を引用する二つの論文','重複の可能性を提示']
}:{
  cases:['Duplicate check','An email and call log share an event date','Flag a possible match and retain both sources'],
  reports:['Period check','Follow-up received after the reporting cutoff','Flag the record for next-period review'],
  signals:['Literature check','Two papers cite the same case','Flag the shared source before counting the reports']
})
const scenario=computed(()=>alternatives.value[selected.value])
const chosen = computed(() => examples.value.find(e => e.group === selected.value)!)
</script>
<template>
  <div class="shell inner-page">
    <Breadcrumbs :parent="words.ai" parent-path="/pvone-ai/" :title="governance ? words.decisionHistory : agents ? (locale === 'ja' ? 'エージェント' : 'Agent directory') : words.overview" />
    <PageHeading>{{ governance ? words.decisionHistory : agents ? (locale === 'ja' ? 'AIエージェント' : 'AI agents') : 'PVOne.AI' }}</PageHeading>
    <p class="lead">{{ words.aiIntro }}</p>
    <template v-if="governance">
      <DecisionExample />
      <div v-if="development" class="connection-row"><strong>{{ locale === 'ja' ? 'モデルと評価' : 'Model and confidence' }}</strong>
        <span>{{ locale === 'ja' ? '開発モデル v1・信頼度 0.78（架空）' : 'Development model v1 · confidence 0.78 (synthetic)' }}</span></div>
      <NuxtLink :to="path('/request-a-demo/')" class="button primary">{{ words.demo }}</NuxtLink>
    </template>
    <template v-else-if="!development">
      <div v-if="agents" class="filter-bar"><button v-for="g in (['cases','reports','signals'] as const)" :key="g"
        :class="{ current: selected === g }" :aria-pressed="selected === g" @click="selected = g">{{ groups[g][locale] }}</button></div>
      <div v-for="item in approved" :id="item.kind+'-'+item.slug" :key="item.slug" class="connection-row">
        <h2>{{ item.title[locale] }}</h2><RichBody :value="item.body[locale]"/>
        <p v-if="agents">{{ item.details.en.releaseStatus==='released' ? (locale==='ja'?'提供中':'Released') : (locale==='ja'?'未リリース':'Unreleased') }}</p>
        <p v-if="item.details[locale].trigger">{{ item.details[locale].trigger }}</p>
        <p>{{ item.details[locale].input }} → {{ item.details[locale].output }}</p><p>{{ item.details[locale].reviewer }}</p>
        <NuxtLink :to="path('/platform/' + item.details[locale].product + '/')">{{ item.details[locale].product }}</NuxtLink>
      </div>
      <p v-if="!approved.length">{{ locale === 'ja' ? '承認済みの例は確認待ちです。' : 'Approved examples are pending review.' }}</p>
    </template>
    <template v-else-if="agents">
      <div class="filter-bar"><button v-for="e in examples" :key="e.group" :class="{ current: selected === e.group }"  :aria-pressed="selected===e.group" @click="selected = e.group">{{ groups[e.group][locale] }}</button></div>
      <label>{{ locale==='ja'?'エージェント':'Agent' }} <select class="filter-control" v-model.number="task"><option :value="0">{{ groups[selected][locale] }} · {{ locale==='ja'?'確認支援':'Review assistant' }}</option><option :value="1">{{ scenario[0] }}</option></select></label>
      <div class="decision-example" aria-live="polite"><p class="example-note">{{ locale==='ja'?'未リリースの研修例':'Unreleased training example' }} · {{ words.draft }}</p><h2>{{ groups[chosen.group][locale] }}</h2>
        <div v-for="entry in [[locale === 'ja' ? '入力' : 'Trigger and input', task ? scenario[1] : chosen.input], [locale === 'ja' ? '出力' : 'Output', task ? scenario[2] : chosen.output], [locale === 'ja' ? '確認担当' : 'Review point', chosen.reviewer]]"
          :key="entry[0]" class="decision-row"><span>{{ entry[0] }}</span><strong>{{ entry[1] }}</strong></div>
        <NuxtLink :to="path(productPath(coreProducts.find(p => p.group === chosen.group)!))" class="inline-link">{{ locale === 'ja' ? '関連製品' : 'Related product' }}</NuxtLink>
      </div>
    </template>
    <template v-else>
      <div v-for="e in examples" :id="e.group + '-review'" :key="e.group" class="connection-row">
        <h2>{{ groups[e.group][locale] }}</h2>
        <p>{{ e.input }} → {{ e.output }}. {{ e.reviewer }}</p>
        <NuxtLink :to="path(productPath(coreProducts.find(p => p.group === e.group)!))">{{ coreProducts.find(p => p.group === e.group)?.name }}</NuxtLink>
      </div>
    </template>
    <div class="simple-links"><NuxtLink :to="path('/pvone-ai/agents/')">{{ locale === 'ja' ? 'エージェント一覧' : 'Agent directory' }}</NuxtLink>
      <NuxtLink :to="path('/pvone-ai/governance/#example-01')">{{ words.decisionHistory }}</NuxtLink></div>
  </div>
</template>
