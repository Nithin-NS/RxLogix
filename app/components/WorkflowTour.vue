<script setup lang="ts">
import { Play, Pause, RotateCcw } from 'lucide-vue-next'
import { examples } from '~~/shared/examples'
import type {Product} from '~~/shared/registry'
const props=defineProps<{product:Product}>()
const {locale,words}=useSite()
const entries=computed(()=>examples[props.product.slug]||[])
const second=ref(0)
const stage=computed(()=>Math.min(2,Math.floor(second.value/20)))
const playing=ref(false)
let timer:ReturnType<typeof setInterval>
function pause(){
  clearInterval(timer)
  playing.value=false
}
function toggle(){
  if(playing.value)return pause()
  if(second.value===60)second.value=0
  playing.value=true
  timer=setInterval(()=>{
    if(++second.value>=60)pause()
  },1000)
}
onBeforeUnmount(pause)
const stamp=(s:number)=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
</script>
<template>
  <section v-if="entries.length" class="tour" aria-labelledby="tour-title">
    <p class="example-note">{{ words.sample }} · 1:00</p>
    <h3 id="tour-title">{{ product.name }} · {{ locale==='ja'?'操作例':'Guided example' }}</h3>
    <svg viewBox="0 0 400 46" aria-hidden="true">
      <path d="M30 23H370" stroke="#827f76" stroke-width="2"/>
      <g v-for="i in 3" :key="i" :transform="'translate('+(30+(i-1)*170)+' 23)'">
        <circle r="18" :fill="stage===i-1?'#ac350a':stage>=i?'#14645e':'#222220'"/>
        <text fill="white" text-anchor="middle" y="5" font-size="15">{{ i }}</text>
      </g>
    </svg>
    <div class="tour-caption" aria-live="polite">
      <div v-for="(entry,i) in entries" :key="i" :aria-hidden="i!==stage">
        <strong>{{ product.steps[i]?.[locale] }}</strong>
        <p>{{ entry.label[locale] }} · {{ entry.value[locale] }}</p>
      </div>
    </div>
    <div class="tour-controls">
      <button type="button" class="button primary" @click="toggle">
        <Pause v-if="playing" :size="16"/><RotateCcw v-else-if="second===60" :size="16"/><Play v-else :size="16"/>
        {{ playing?(locale==='ja'?'一時停止':'Pause'):second===60?(locale==='ja'?'再生':'Replay'):(locale==='ja'?'再生':'Play') }}
      </button>
      <input v-model.number="second" type="range" min="0" max="60" :aria-valuetext="stamp(second)" :aria-label="locale==='ja'?'再生位置':'Playback position'" @input="pause">
      <span>{{ stamp(second) }} / 1:00</span>
    </div>
    <details class="content-detail"><summary>{{ words.transcript }}</summary>
      <p v-for="(entry,i) in entries" :key="i">{{ stamp(i*20) }} · {{ product.steps[i]?.[locale] }} — {{ entry.value[locale] }}</p>
    </details>
  </section>
</template>
<style scoped>
.tour{margin-block:28px;padding:clamp(16px,3vw,36px);background:var(--soft);border-radius:0}
.tour svg[viewBox="0 0 400 46"]{width:min(100%,520px);display:block;margin:20px auto}
.tour-caption>div{grid-area:1/1}
.tour-caption [aria-hidden=true]{visibility:hidden}
.tour-caption{display:grid;min-height:6em;text-align:center;overflow-wrap:anywhere}
.tour-controls{display:flex;align-items:center;gap:14px;flex-wrap:wrap;font-variant-numeric:tabular-nums}
.tour-controls input{flex:1;min-width:100px;height:44px;accent-color:var(--orange-dark)}
.tour .content-detail{margin-bottom:0}
</style>
