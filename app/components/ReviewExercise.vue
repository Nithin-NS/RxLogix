<script setup lang="ts">
import { demoContent } from '../../shared/demo'
import {resourcePath} from '~~/shared/resources'
defineProps<{full?:boolean}>()
const {locale,path}=useSite()
const local=demoContent(useRuntimeConfig())
const library=useResources()
const example=computed(()=>local&&library.value.find(r=>r.development&&r.format==='case-studies'&&r.slug==='demo-case-studies-duplicate-review'))
const weeks=[[120,92],[110,78],[140,104],[130,106]]
const totals=[0,1].map(i=>weeks.reduce((s,w)=>s+w[i]!,0))
const minutes=totals[0]!-totals[1]!
</script>
<template>
  <div v-if="example" id="review-log" class="connection-row">
    <p class="example-note">{{ locale==='ja'?'架空の演習・顧客実績ではありません':'Fictional time study · training data only' }}</p>
    <h3>{{ locale==='ja'?'重複確認の時間を比較':'How much time did duplicate review take?' }}</h3>
    <p>{{ locale==='ja'?'4週間、週10組の模擬報告を比較。確認時間の差は'+minutes+'分でした。':'For 10 pairs of sample reports each week, side-by-side review took '+minutes+' fewer minutes over four weeks.' }}</p>
    <template v-if="full">
      <div v-for="(row,i) in weeks" :key="i" class="decision-row">
        <span>{{ locale==='ja'?'第'+(i+1)+'週':'Week '+(i+1) }}</span>
        <strong>{{ row[0] }} → {{ row[1] }} {{ locale==='ja'?'分':'minutes' }}</strong>
      </div>
      <p>{{ locale==='ja'?'個別確認と並列確認の差':'Separate review minus side-by-side review' }} · {{ totals[0] }} − {{ totals[1] }} = {{ minutes }} {{ locale==='ja'?'分':'minutes' }}</p>
      <NuxtLink class="inline-link" :to="path('/roi/')">{{ locale==='ja'?'投資収益率を計算':'Calculate ROI' }}</NuxtLink>
    </template>
    <NuxtLink v-else class="inline-link" :to="path(resourcePath(example))+'#review-log'">{{ locale==='ja'?'週別の演習記録':'See weekly review times' }}</NuxtLink>
  </div>
</template>
