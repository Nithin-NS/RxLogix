<script setup lang="ts">
import {ChevronDown,Check} from 'lucide-vue-next'
import type {FormRow} from '~~/shared/admin'
const props=defineProps<{label:string;users:FormRow[];value:string}>()
const emit=defineEmits<{choose:[name:string]}>()
const id=useId()
const open=ref(false),query=ref(''),highlight=ref(-1)
const input=ref<HTMLInputElement>()
const matches=computed(()=>{
  const term=query.value.trim()
  const users=props.users.filter(u=>String(u.title).toLowerCase().includes(term.toLowerCase()))
  if(term&&!users.length)users.push({id:'custom',title:term})
  if(props.value&&!term)users.push({id:'clear',title:''})
  return users
})
function start(){
  query.value='';open.value=true;highlight.value=-1
  input.value?.select()
}
function type(event:Event){
  query.value=(event.target as HTMLInputElement).value
  open.value=true;highlight.value=matches.value.length?0:-1
}
function pick(value:string){
  emit('choose',value)
  open.value=false
}
function move(step:number){
  if(!open.value)start()
  const count=matches.value.length
  if(!count)return
  highlight.value=highlight.value<0?(step===1?0:count-1):(highlight.value+step+count)%count
  nextTick(()=>document.getElementById(id+'-'+highlight.value)?.scrollIntoView({block:'nearest'}))
}
function enter(event:KeyboardEvent){
  if(!open.value)return
  event.preventDefault()
  const row=matches.value[highlight.value]
  if(row)pick(String(row.title))
  else if(query.value.trim())pick(query.value.trim())
}
function close(event:FocusEvent){
  if(!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node|null))open.value=false
}
</script>
<template>
  <div class="author-picker" @focusout="close" @keydown.esc.stop="open=false">
    <label :for="id">{{ label }}</label>
    <div class="author-input">
      <input :id="id" ref="input" role="combobox" autocomplete="off" aria-autocomplete="list" :aria-expanded="open" :aria-controls="id+'-list'"
        :aria-activedescendant="open&&highlight>=0?id+'-'+highlight:undefined" :value="open?query:value" :placeholder="open&&value?value:'Search users'"
        @focus="start" @click="!open&&start()" @input="type" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter="enter">
      <ChevronDown aria-hidden="true" :size="16"/>
    </div>
    <div v-show="open" :id="id+'-list'" role="listbox" :aria-label="label" class="author-results" @mousedown.prevent>
      <div v-for="(user,i) in matches" :id="id+'-'+i" :key="String(user.id)" role="option" :aria-selected="value===user.title" :class="{highlight:i===highlight}" @click="pick(String(user.title))">
        {{ user.id==='clear'?'Clear author':user.id==='custom'?'Use “'+user.title+'”':user.title }}<Check v-if="value===user.title" :size="16"/>
      </div>

    </div>
  </div>
</template>
<style scoped>
.author-picker{position:relative;min-width:0}
.author-input{position:relative;margin-top:7px;font-size:14px}
.author-input svg{position:absolute;right:12px;top:50%;transform:translateY(-50%);pointer-events:none}
.studio .author-input input[role=combobox]{padding-right:36px}
.author-results{position:absolute;top:calc(100% + 5px);left:0;right:0;z-index:5;background:white;max-height:220px;overflow:auto;border:1px solid var(--line);border-radius:8px;box-shadow:0 10px 24px #1228411a}
.author-results div{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;min-height:44px;cursor:pointer;font-size:14px;overflow-wrap:anywhere}
.author-results div:hover,.author-results .highlight{background:#eef4fa}
</style>
