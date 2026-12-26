<script setup lang="ts">
const previewArt = useRuntimeConfig().public.environment==='development'
import {supportsDisplay} from '~~/shared/display'
import {timeZones,localDateTime,toInstant,publishedPath,slugify,isoTime} from '~~/shared/publishing'
import {articleField,articlePrefix} from '~~/shared/article'
import { LayoutDashboard, Inbox, Building2, Library, Layers3, FolderOpen, Settings2, ArrowUpRight, LogOut, Menu, Plus, Search, ChevronRight, ArrowLeft, FileText, LockKeyhole, MapPin, BriefcaseBusiness, Presentation, X, Mail, Users, Trash2, RotateCcw } from '@lucide/vue'
import { deletable, can, type Identity, groups, sections, fields, settings, inbox, standalone, fieldLabel, translated, type FormRow } from '~~/shared/admin'
import { products, domains } from '~~/shared/registry'
import '~/assets/css/admin.css'
definePageMeta({layout:false,key:"admin"})
useHead({title:'Administration · RxLogix',meta:[{name:'robots',content:'noindex, nofollow'}]})
const route=useRoute()
const area=computed(()=>String(route.params.section||'overview'))
const name=computed(()=>sections[area.value]||'Overview')
const icons=[Inbox,Building2,Library,Layers3,FolderOpen,Settings2,Users]
const metrics=[{k:'demo',icon:Mail},{k:'registration',icon:Presentation},{k:'job_posts',icon:BriefcaseBusiness},{k:'locations',icon:MapPin}]
const session=ref(false),setup=ref(false),ready=ref(false),busy=ref(false),mobile=ref(false),loading=ref(false)
const openNav=ref<HTMLButtonElement>()
const closeNav=ref<HTMLButtonElement>()
function dismissMenu(){
  mobile.value=false
  nextTick(()=>openNav.value?.focus({preventScroll:true}))
}
function syncDrawer(){
  if(window.innerWidth>980)mobile.value=false
}
onMounted(()=>window.addEventListener('resize',syncDrawer))
onUnmounted(()=>window.removeEventListener('resize',syncDrawer))
watch(mobile,async open=>{
  if(!open)return
  await nextTick()
  closeNav.value?.focus({preventScroll:true})
  document.querySelector('.studio nav .active')?.scrollIntoView({block:'nearest'})
})
const password=ref(''),next=ref(''),confirm=ref(''),error=ref(''),notice=ref(''),q=ref('')
const records=ref<FormRow[]>([]),form=ref<FormRow|null>(null),counts=ref<Record<string,number>>({})
const options=ref<Record<string,FormRow[]>>({})
const identity=ref<Identity>()
const zone=ref('UTC'),selectedZone=ref('UTC')
const isEvent=computed(()=>['events','webinars'].includes(area.value))
const translating=ref(false),translationVersion=ref(0),translationNote=ref('')
const lastPublished=ref(''),originalPath=ref('')
const dateErrors=ref<Record<string,string>>({})
const editorZone=computed(()=>isEvent.value?String(form.value?.time_zone||zone.value):zone.value)
function setDate(k:string,input:HTMLInputElement){
  if(!form.value)return
  try{
    form.value[k]=toInstant(input.value,editorZone.value)
    delete dateErrors.value[k]
  }catch{dateErrors.value[k]='This time is skipped or repeated by daylight saving. Choose another time.'}
}
async function saveZone(){
  busy.value=true;error.value=''
  try{
    const data=await $fetch('/api/admin/timezone',{method:'POST',body:{zone:selectedZone.value}})
    zone.value=data.zone;notice.value='Time zone saved.'
  }catch(e){problem(e)}finally{busy.value=false}
}
async function autoTranslate(){
  const record=form.value
  if(!record||busy.value)return
  const replace=fieldGroups.value[1]?.some(k=>record[k]&&record[k]!==record[k.slice(0,-3)])?
    window.confirm('Replace existing Japanese text with a fresh translation? Choose Cancel to translate only missing fields.'):false
  translating.value=true;busy.value=true;error.value='';translationNote.value=''
  try{
    const result=await $fetch<Record<string,string>>('/api/admin/translate',{method:'POST',body:{section:area.value,record,replace}})
    if(form.value!==record)return
    Object.assign(record,result)
    translationVersion.value++
    translationNote.value=Object.keys(result).length?'Translation ready. Review the Japanese below before saving.':'No missing text to translate.'
  }catch(e){problem(e)}finally{busy.value=false;translating.value=false}
}
const username=ref('admin')
const allow=(k:string,a='view')=>can(identity.value,k,a)
const accessible=(k:string)=>allow(k)||allow(k,'create')
const expandedGroup=ref('')
watch(area,k=>{expandedGroup.value=groups.find(g=>Object.hasOwn(g.items,k))?.name||''},{immediate:true})
function toggleGroup(name:string){
  expandedGroup.value=expandedGroup.value===name?'':name
  nextTick(()=>document.querySelector('.studio nav button[aria-expanded="true"]')?.scrollIntoView({block:'nearest'}))
}
const menu=computed(()=>groups.map((g,i)=>({...g,icon:icons[i],items:Object.entries(g.items).filter(([k])=>accessible(k))})).filter(g=>g.items.length))
const team=computed(()=>['users','roles'].includes(area.value))
const addLabel=computed(()=>({roles:'role',users:'user',news:'news article',webinars:'webinar',events:'event',publications:'publication',podcasts:'podcast','case-studies':'case study',insights:'blog',locations:'location',job_posts:'job'} as Record<string,string>)[area.value]||'record')
const readonly=computed(()=>!!form.value?.locked||!!form.value?.id&&(!allow(area.value,'edit')||(['published','approved'].includes(String(form.value.status))&&!allow(area.value,'publish')))||baseReadOnly.value)
const baseReadOnly=computed(()=>[...inbox,'history','files','overview'].includes(area.value))
const fixed=computed(()=>!!settings[area.value])
const isContent=computed(()=>!standalone.includes(area.value))
const visible=computed(()=>records.value.filter(r=>!q.value||Object.values(r).join(' ').toLowerCase().includes(q.value.toLowerCase())))
const mailPage=computed(()=>['templates','smtp','timezone'].includes(area.value))
const trash=ref(false),checked=ref<string[]>([])
const removable=computed(()=>deletable(area.value)&&allow(area.value,'delete')&&allow(area.value))
const choicesShown=computed(()=>visible.value.filter(r=>!r.locked).map(r=>String(r.id)))
const allChecked=computed(()=>!!choicesShown.value.length&&checked.value.length===choicesShown.value.length)
const dialog=ref<HTMLDialogElement>()
const operation=ref<'trash'|'restore'|'purge'>('trash')
const targets=ref<string[]>([])
const verb=computed(()=>({trash:'Move to Trash',restore:'Restore',purge:'Delete permanently'})[operation.value])
watch(q,()=>{checked.value=[]})
function ask(action:typeof operation.value,r?:FormRow){
  operation.value=action
  targets.value=r?[String(r.id)]:[...checked.value]
  if(targets.value.length)dialog.value?.showModal()
}
async function execute(){
  if(busy.value)return
  busy.value=true
  const section=area.value
  try{
    const result=await $fetch('/api/admin/trash',{method:'POST',body:{section,action:operation.value,ids:targets.value}})
    await load()
    notice.value=result.count+' record'+(result.count===1?'':'s')+({trash:' moved to Trash.',restore:' restored.',purge:' permanently deleted.'})[operation.value]
  }catch(e){problem(e)}finally{dialog.value?.close();busy.value=false;window.scrollTo(0,0)}
}
const link=(k:string)=>k==='overview'?'/admin':'/admin/'+k
const title=(r:FormRow)=>String(r.name||[r.firstName,r.lastName].filter(Boolean).join(" ")||r.title||r.wording||r.reference||'Untitled')
function detail(r:FormRow){
  if(area.value==='roles')return String(r.permissions||'').split(',').filter(Boolean).length+' permissions'
  if(r.section==="history")return String(r.record_id); if(r.section)return [r.email,r.organization].filter(Boolean).join(' · ')
  if(area.value==='job_posts')return [r.team,options.value.locations?.find(l=>l.id===r.location)?.title].filter(Boolean).join(' · ')
  return String(r.country||r.summary||r.scope||r.type||r.slug||r.locale||'')
}
function display(value:unknown){
  return typeof value==='object'&&value?JSON.stringify(value,null,2):value??'—'
}
function readable(v:unknown){return v?new Date(isoTime(String(v))).toLocaleString('en',{timeZone:zone.value,month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}):''}
function problem(e:unknown){
  const ex=e as {statusCode?:number;data?:{statusMessage?:string}}
  if(ex.statusCode===401){session.value=false;records.value=[];form.value=null}
  error.value=ex.data?.statusMessage||'Unable to complete the request. Please try again.'
}
async function auth(action:string){
  error.value='';notice.value=''
  if(['change','setup'].includes(action)&&next.value!==confirm.value){error.value='Passwords do not match.';return}
  busy.value=true
  try{
    if(action!=='check')await $fetch('/api/admin/session',{method:'POST',body:{action,username:username.value,password:password.value,next:next.value}})
    const r=await $fetch<{authenticated:boolean;setup?:boolean;user?:Identity;zone:string}>('/api/admin/session')
    identity.value=r.user;zone.value=selectedZone.value=r.zone
    if(!r.authenticated)trash.value=false;session.value=r.authenticated;setup.value=!!r.setup
    password.value=next.value=confirm.value=''
    if(action==='change')notice.value='Password changed.'
    else if(session.value){
      if(!accessible(area.value))await navigateTo(link(menu.value.find(g=>g.name!=='Settings')?.items[0]?.[0]||menu.value[0]?.items[0]?.[0]||'security'),{replace:true})
      if(!loading.value)await load()
    }
    else {records.value=[];form.value=null;options.value={};counts.value={}}
  }catch(e){problem(e)}finally{busy.value=false;ready.value=true}
}
let serial=0
async function load(){
  const id=++serial;checked.value=[];lastPublished.value=originalPath.value=translationNote.value='';selectedZone.value=zone.value
  password.value=next.value=confirm.value=''
  if(!accessible(area.value)){
    form.value=null;records.value=[];options.value={};loading.value=false;error.value='Access denied';return
  }
  error.value='';form.value=null;q.value='';mobile.value=false;records.value=[];loading.value=true
  try{
    const data=await $fetch<{items:FormRow[];counts?:Record<string,number>;roles?:FormRow[];authors?:FormRow[];locations?:FormRow[];media?:FormRow[];files?:FormRow[]}>('/api/admin/records',{query:{section:area.value,trash:trash.value?'1':'0'}})
    if(id!==serial||!session.value)return
    records.value=data.items;counts.value=data.counts||{}
    options.value={authors:data.authors||[],roles:data.roles||[],locations:data.locations||[],media:data.media||[],files:data.files||[]}
    if(fixed.value)edit(records.value[0])
    else if(!trash.value&&route.query.id)edit(records.value.find(r=>String(r.id)===route.query.id))
  }catch(e){problem(e)}finally{if(id===serial)loading.value=false}
}
function edit(r?:FormRow){
  error.value='';notice.value=''
  dateErrors.value={};lastPublished.value='';translationNote.value=''
  originalPath.value=r?.status==='published'?publishedPath(area.value,String(r.slug||''),String(r.detail_workflow||r.detail_country||'')):''
  const now=Date.now()
  form.value=r?{...r}:team.value?{title:'',permissions:'',active:true,password:''}:{starts_at:new Date(now).toISOString(),publish_at:new Date(now).toISOString(),ends_at:isEvent.value?new Date(now+3600000).toISOString():null,detail_date:new Date(now).toISOString(),status:'draft',locale:'en',owner:'Local admin',time_zone:zone.value,rights:false,restricted:true}
  window.scrollTo(0,0)
}
async function save(file?:File){
  if(busy.value)return
  if(form.value&&Object.keys(dateErrors.value).length){error.value='Correct the highlighted dates before saving.';return}
  busy.value=true;error.value=''
  try{
    const currentArea=area.value
    let path=''
    if(file){const body=new FormData();body.append('file',file);await $fetch('/api/admin/upload',{method:'POST',body})}
    else {
      const result=await $fetch<{path?:string}>('/api/admin/records',{method:'POST',query:{section:area.value},body:form.value})
      path=result.path||''
    }
    if(area.value!==currentArea)return
    await load();lastPublished.value=path;window.scrollTo(0,0);notice.value=file?'File uploaded.':'Changes saved.'
  }catch(e){problem(e)}finally{busy.value=false}
}
const publicLink=computed(()=>form.value?originalPath.value:lastPublished.value)
const origin=import.meta.client?window.location.origin:''
const opts=(items:FormRow[]=[],key='id')=>items.map(i=>({value:String(i[key]),label:String(i.title)}))
function choices(k:string){
  if(k==='time_zone')return timeZones.map(value=>({value,label:value}))
  if(k==='status'&&!allow(area.value,'publish'))return ['draft'].map(value=>({value,label:'Draft'}))
  if(k==='status')return (area.value==='claims'?['draft','review','approved','archived']:['draft','published','closed']).map(value=>({value,label:fieldLabel(value)}))
  if(k==='location')return opts(options.value.locations)
  if(k==='media_id')return opts(options.value.media)
  if(['file_id','poster_id','captions_id'].includes(k))return opts(options.value.files,'uuid')
  if(['product','detail_product'].includes(k)||k==='slug'&&area.value==='product')return products.map(p=>({value:p.slug,label:p.name}))
  if(k==='domain'||k==='slug'&&area.value==='domain')return domains.map(d=>({value:d.slug,label:d.name.en}))
  const sets:Record<string,string[]>={locale:['en','ja'],detail_workflow:['cases','reports','signals'],detail_releaseStatus:['released','planned'],detail_country:['global','jp','eu']}
  return sets[k]?.map(value=>({value,label:value}))
}
const long=(k:string)=>['body','summary','description','address','transcript','wording','calculation','intro','hero'].includes(k.replace(/_ja$/,''))
const required=(k:string)=>['title','status','wording','file_id'].includes(k)||area.value==='job_posts'&&['team','location','description'].includes(k)||area.value==='locations'&&k==='country'
const hints:Record<string,string>={application_url:'Optional. Leave blank to use the website application form.',contact_url:'Optional HTTPS contact link.',location:'Only published locations display their jobs.',claim_ids:'Comma-separated claim IDs',related_ids:'Comma-separated resource IDs or translation keys',time_zone:'For example, Asia/Tokyo',slug:'Leave blank to generate from the title.',body:'Enter the full text here.'}
const fieldGroups=computed(()=>{
  const keys=fields(area.value).filter(k=>k!=='time_zone'||isEvent.value).filter(k=>identity.value?.admin||!(k==='owner'||k==='claim_ids'&&!allow('claims')||k==='media_id'&&!allow('media_register')))
  if(keys.includes('author')&&keys.includes('slug')){
    keys.splice(keys.indexOf('author'),1)
    keys.splice(keys.indexOf('slug')+1,0,'author')
  }
  return [keys.filter(k=>!k.endsWith('_ja')),fixed.value?keys.map(k=>k+'_ja'):isContent.value?keys.filter(translated).map(k=>k+'_ja'):keys.filter(k=>k.endsWith('_ja'))]
})
async function restore(r:FormRow){
  const key=String(r.section)
  if(!key||!r.data)return
  const snapshot=JSON.parse(String(r.data))
  await navigateTo(link(key));await nextTick();while(loading.value)await new Promise(resolve=>setTimeout(resolve,50));if(area.value===key)edit(snapshot)
}
onMounted(async()=>{await auth('check');await nextTick();document.querySelector('.studio nav .active')?.scrollIntoView({block:'nearest'})})
watch(()=>route.fullPath,()=>{trash.value=false;notice.value='';if(session.value)void load()})
</script>
<template>
<div class="studio" @keydown.esc="mobile && dismissMenu()">
  <div v-if="!session" class="studio-login" :class="{illustrated:previewArt}">
    <div v-if="!ready" class="studio-connecting" role="status"><BrandMark/> Checking session…</div>
    <form v-else @submit.prevent="auth(setup?'setup':'login')">
      <BrandMark/><h1>{{ setup?'Create your admin password':'Admin sign in' }}</h1>
      <p>{{ setup?'Choose a password for this local dashboard. Use at least 12 characters.':'Enter your password to manage the website.' }}</p>
      <label v-if="!setup">Username<input v-model="username" autocomplete="username" required></label>
      <label>{{ setup?'New password':'Password' }}<input v-if="setup" v-model="next" type="password" required minlength="12" autocomplete="new-password"><input v-else v-model="password" type="password" required autocomplete="current-password"></label>
      <label v-if="setup">Confirm password<input v-model="confirm" required type="password" autocomplete="new-password"></label>
      <p v-if="error" role="alert">{{ error }}</p><button class="button primary" :disabled="busy"><LockKeyhole :size="16"/>{{ setup?'Create password':'Sign in' }}</button>
      <a href="/">Return to website</a>
    </form>
  </div>
  <template v-else>
    <button v-if="mobile" class="studio-shade" aria-label="Close menu" tabindex="-1" @click="dismissMenu"/>
    <aside id="studio-nav" :class="{expanded:mobile}">
      <div class="studio-brand"><BrandMark/><button class="compact" ref="closeNav" aria-label="Close navigation" @click="dismissMenu"><X/></button></div>
      <nav aria-label="Administration">
        <div v-for="group in menu" :key="group.name">
          <h3><button type="button" :aria-expanded="expandedGroup===group.name" :aria-controls="'nav-'+group.name" @click="toggleGroup(group.name)">
            <component :is="group.icon" :size="18"/>{{ group.name }}<ChevronRight :size="16"/>
          </button></h3>
          <div v-show="expandedGroup===group.name" :id="'nav-'+group.name">
          <NuxtLink v-for="[key,label] in group.items" :key="key" :to="link(String(key))" :class="{active:area===key}">{{ label }}</NuxtLink>
          </div>
        </div>
      </nav>
      <div class="studio-user">{{ identity?.name }} · {{ identity?.role }}</div>
      <button class="studio-logout" @click="auth('logout')"><LogOut :size="16"/> Sign out</button>
    </aside>
    <main id="main-content" :inert="mobile">
      <div class="studio-top"><button class="compact" ref="openNav" aria-label="Open navigation" aria-controls="studio-nav" :aria-expanded="mobile" @click="mobile=true"><Menu/></button><LayoutDashboard :size="17"/> Admin <ChevronRight :size="14"/> <strong>{{ name }}</strong><a :href="publicLink||'/'" target="_blank" rel="noopener">{{ publicLink?'View page':'View website' }} <ArrowUpRight :size="16"/></a></div>
      <section class="studio-work">
        <button v-if="form&&!fixed" class="studio-back" @click="form=null;error=''"><ArrowLeft :size="16"/> Back to {{ name }}</button>
        <div class="studio-heading"><h1>{{ form&&!fixed?(readonly?'Record details':(form.id?'Edit ':'New ')+addLabel):area==='overview'?'Website overview':name }}</h1>
          <button v-if="!trash&&!mailPage&&!form&&allow(area,'create')&&!readonly&&area!=='security'&&!fixed" class="button primary" @click="edit()"><Plus :size="17"/> Add {{ addLabel }}</button>
          <label v-if="area==='files'&&!trash&&!form&&allow('files','create')" class="button primary">Upload file<input type="file" class="sr-only" accept=".pdf,.png,.jpg,.jpeg,.webp,.vtt,.mp4,.mp3" @change="save(($event.target as HTMLInputElement).files?.[0])"></label>
        </div>
        <div v-if="publicLink" class="permalinks studio-card">
          <strong>Public links</strong>
          <a v-for="lang in ['','/ja']" :key="lang" :href="origin+lang+publicLink" target="_blank" rel="noopener">{{ origin+lang+publicLink }} ↗</a>
        </div>
        <div v-if="removable" class="record-actions">
          <button v-if="!form&&identity?.admin" class="button secondary" @click="trash=!trash;notice='';load()"><Trash2 :size="16"/>{{ trash?'Back to active records':'Trash' }}</button>
          <button v-if="form?.id&&!form.locked" class="danger-link" @click="ask('trash',form)"><Trash2 :size="16"/> Move to Trash</button>
          <span v-if="trash">Trash · {{ name }}</span>
        </div>
        <dialog ref="dialog" class="studio-confirm" aria-labelledby="confirm-heading">
          <h2 id="confirm-heading">{{ verb }} · {{ targets.length }} {{ targets.length===1?'record':'records' }}</h2>
          <p>{{ operation==='trash'?'These records will leave active lists and public pages. An administrator can restore them.':operation==='restore'?'Records will return with their previous status. Published content will be visible again.':'This removes the selected records and their saved revisions. This cannot be undone.' }}</p>
          <div class="record-actions"><button class="button secondary" autofocus :disabled="busy" @click="dialog?.close()">Cancel</button><button class="button primary" :class="{destructive:operation!=='restore'}" :disabled="busy" @click="execute">{{ verb }}</button></div>
        </dialog>
        <p v-if="error" role="alert">{{ error }}</p><div v-if="notice" class="studio-feedback" role="status">{{ notice }}<button type="button" aria-label="Dismiss notification" @click="notice=''"><X :size="16"/></button></div>
        <div v-if="loading" class="studio-loading"><p>Loading…</p><i v-for="n in 4" :key="n" aria-hidden="true"/></div>
        <div v-else-if="!accessible(area)"/>
        <form v-else-if="area==='timezone'" class="studio-card studio-security" @submit.prevent="saveZone">
          <label>Global time zone<select v-model="selectedZone"><option v-for="tz in timeZones" :key="tz" :value="tz">{{ tz }}</option></select></label>
          <p>New posts and dashboard dates use this zone. Events and webinars can use their own. Changing the zone keeps existing publication times intact.</p>
          <button class="button primary" :disabled="busy">Save time zone</button>
        </form>
        <AdminMail v-else-if="mailPage" :zone="zone" :key="area" :area="area"/>
        <form v-else-if="area==='security'" class="studio-card studio-security" @submit.prevent="auth('change')">
          <label>Current password<input v-model="password" type="password" required autocomplete="current-password"></label>
          <label>New password<input v-model="next" type="password" minlength="12" required autocomplete="new-password"></label>
          <label>Confirm password<input v-model="confirm" type="password" required autocomplete="new-password"></label><button class="button primary" :disabled="busy">Change password</button>
        </form>
        <div v-else-if="form&&readonly" class="studio-card">
          <dl><template v-for="(v,k) in form" :key="k"><dt>{{ fieldLabel(String(k)) }}</dt><dd><RichBody v-if="typeof v==='string'&&v.startsWith(articlePrefix)" :value="v" preview/><template v-else>{{ display(v) }}</template></dd></template></dl>
          <button v-if="area==='history'&&form.data" class="button secondary" @click="restore(form)">Open this version for editing</button>
        </div>
        <form v-else-if="form" @submit.prevent="save()">
          <template v-if="team">
            <fieldset class="studio-card studio-fields">
              <legend>{{ area==='users'?'Account':'Role' }}</legend>
              <label>{{ area==='users'?'Username':'Role name' }}<input v-model="form.title" maxlength="60" required autocomplete="off"></label>
              <template v-if="area==='users'">
                <label>Role<select v-model="form.role" required><option v-for="r in options.roles" :key="String(r.id)" :value="r.id">{{ r.title }}</option></select></label>
                <label>Password<input v-model="form.password" type="password" autocomplete="new-password" minlength="12" maxlength="256" :required="!form.id&&!!form.active"><small>{{ form.id?'Leave blank to keep the existing password.':'Use at least 12 characters.' }}</small></label>
                <label>Public author name<input v-model="form.byline" maxlength="100" placeholder="Defaults to username"><small>Shown in the author picker and used on new bylines.</small></label>
                <label>Enabled<input v-model="form.active" type="checkbox"></label>
              </template>
            </fieldset>
            <AdminPermissions v-if="area==='roles'" :value="String(form.permissions||'')" @update="form.permissions=$event"/>
          </template>
          <template v-else>
          <p v-if="area==='claims'" class="studio-note">Save the wording, evidence, rights and expiry as a draft. A different account with publishing permission can then approve it. Editing evidence requires a new review.</p>
          <p v-if="area==='insights'" class="studio-note">Blogs appear under Insights. {{ allow(area,'publish')?'Publish to show the post on the website.':'Save your draft for editorial review.' }}</p>
          <p v-if="area==='product'" class="studio-note">Enter one workflow step per line. Use Body for additional content. Products follow the site registry.</p>
          <p v-if="area==='job_posts'" class="studio-note">Set the job and its location to Published for it to appear on Careers. <NuxtLink v-if="accessible('locations')" to="/admin/locations">Manage locations ↗</NuxtLink></p>
          <template v-for="(keys,index) in fieldGroups" :key="index">
            <div v-if="index===1&&keys.length" class="translation-actions">
              <button type="button" class="button secondary" :disabled="busy" @click="autoTranslate">{{ translating?'Translating…':'Auto translate' }}</button>
              <small>{{ translationNote||'English to Japanese · Missing translations are filled when publishing. You can edit them below.' }}</small>
            </div>
            <fieldset v-if="keys.length" :disabled="busy" class="studio-card studio-fields"><legend>{{ index?'Japanese translation':'Details' }}</legend>
              <template v-for="(key,position) in keys" :key="key">
                <PublishingOptions v-if="index===0&&position===2&&supportsDisplay(area)" cover :record="form" :section="area" :busy="busy" @update="(k,v)=>{if(form)form[k]=v}" @working="busy=$event"/>
                <span v-if="area==='claims'&&['author','reviewer'].includes(key)">{{ fieldLabel(key) }} · {{ form[key] || 'Recorded automatically' }}</span>
                <AuthorPicker v-else-if="key==='author'||key==='author_ja'" :label="fieldLabel(key)" :users="options.authors||[]" :value="String(form[key]||'')" @choose="value=>{if(form){const old=form[key];form[key]=value;if(key==='author'&&area!=='claims'&&(!form.author_ja||form.author_ja===old))form.author_ja=value}}"/>
                <LazyArticleEditor :key="index?translationVersion:0" v-else-if="articleField(key,area)" :label="fieldLabel(key)" :value="String(form[key]||'')" :section="area" :required="required(key)" @update="form[key]=$event"/>
                <label v-else :class="{span:long(key)}">{{ area==='product'&&key.startsWith('body')?'Workflow steps':fieldLabel(key) }}{{ required(key)?' *':'' }}
                <select v-if="choices(key)" v-model="form[key]" :required="required(key)"><option value="">Select…</option><option v-for="o in choices(key)" :key="o.value" :value="o.value">{{ o.label }}</option></select>
                <input v-else-if="['rights','restricted'].includes(key)" v-model="form[key]" type="checkbox">
                <textarea v-else-if="long(key)" :value="String(form[key] ?? '')" :rows="key.startsWith('body')?7:3" :required="required(key)" @input="form[key] = ($event.target as HTMLTextAreaElement).value"/>
                <input v-else-if="key.endsWith('_at')||key==='detail_date'" type="datetime-local" :value="form[key]?localDateTime(String(form[key]),editorZone):''" @change="setDate(key, $event.target as HTMLInputElement)">
                <input v-else v-model="form[key]" :placeholder="key==='slug'?slugify(String(form.title||'')):undefined" :type="key.endsWith('_url')?'url':'text'" :required="required(key)">
                <small v-if="dateErrors[key]" role="alert">{{ dateErrors[key] }}</small>
                <small v-else-if="hints[key]||key.endsWith('_at')||key==='detail_date'">{{ hints[key]||editorZone }}</small>
              </label>
              </template>
            </fieldset>
          </template>
          <PublishingOptions v-if="supportsDisplay(area)" :key="area" :record="form" :section="area" :busy="busy" @update="(k,v)=>{if(form)form[k]=v}" @working="busy=$event"/>
          </template>
          <div class="studio-actions"><button class="button primary save-record" :disabled="busy">{{ busy?(form.status==='published'?'Translating and saving…':'Saving…'):'Save changes' }}</button><button v-if="!fixed" type="button" class="button secondary" @click="form=null">Cancel</button></div>
          <p v-if="error" role="alert">{{ error }}</p>
        </form>
        <template v-else>
          <template v-if="area==='overview'">
            <div class="studio-metrics"><NuxtLink v-for="m in metrics" :key="m.k" :to="link(m.k)"><component :is="m.icon" :size="21"/><strong>{{ counts[m.k]||0 }}</strong><span>{{ m.k==='job_posts'?'Published jobs':sections[m.k] }}</span><ArrowUpRight :size="16"/></NuxtLink></div>
            <div class="studio-shortcuts"><NuxtLink v-for="k in ['job_posts','locations','webinars','events','homepage']" :key="k" :to="link(k)">{{ sections[k] }} <ChevronRight :size="15"/></NuxtLink></div>
          </template>
          <p v-if="area==='roles'" class="studio-note">Create a role, select its permissions, then assign it in Users. Changing a role signs out its users.</p>
          <p v-if="area==='users'" class="studio-note">The admin account has full access. Set a password before enabling a sample user.</p>
          <p v-if="!allow(area)" class="studio-card">You can add drafts here. Only users with viewing permission can browse existing records.</p>
          <section v-else class="studio-card studio-list">
            <div class="studio-toolbar"><h2>{{ area==='overview'?'Recent submissions':records.length+' '+(records.length===1?'record':'records') }}</h2><label><Search :size="17"/><input v-model="q" type="search" aria-label="Search records" placeholder="Search records"></label></div>
            <p v-if="area==='files'" class="studio-note">Upload images, audio, video, captions or PDFs up to 50 MB. Use Media register to manage access.</p>
            <p v-if="!visible.length" class="studio-empty"><FileText/>{{ q?'No matching records':'No records yet' }}</p>
            <div v-if="removable&&choicesShown.length" class="bulk-bar" :class="{recovering:trash}">
              <label><input type="checkbox" :checked="allChecked" :indeterminate="!!checked.length&&!allChecked" @change="checked=allChecked?[]:[...choicesShown]">{{ checked.length?checked.length+' selected':'Select all' }}</label>
              <button v-if="trash" :disabled="!checked.length" @click="ask('restore')"><RotateCcw :size="16"/>Restore</button>
              <button :disabled="!checked.length" class="danger-link" @click="ask(trash?'purge':'trash')"><Trash2 :size="16"/>{{ trash?'Delete permanently':'Move to Trash' }}</button>
            </div>
            <div v-for="r in visible" :key="String(r.id)" class="record-line" :class="{marked:checked.includes(String(r.id))}">
              <input v-if="removable" v-model="checked" :value="String(r.id)" type="checkbox" :disabled="!!r.locked" :aria-label="'Select '+title(r)">
              <button class="studio-row" :disabled="trash" @click="edit(r)">
              <span class="record-name"><img v-if="r.featured" :src="String(r.featured)" alt="" loading="lazy"><span><b>{{ title(r) }}</b><small>{{ detail(r) }}</small></span></span>
              <span v-if="r.section">{{ sections[String(r.section)] }}</span><span v-else-if="r.status" class="studio-status" :class="{live:r.status==='published'||r.status==='approved'}">{{ r.status }}</span>
              <span v-else>{{ r.type||r.section||'' }}</span>
              <small>{{ readable(r.received||r.saved||r.starts_at)||'#'+r.id }}</small><ChevronRight v-if="!trash" :size="17"/>
              </button>
              <button v-if="removable&&!r.locked" :aria-label="(trash?'Restore ':'Trash ')+title(r)" class="line-action" @click="ask(trash?'restore':'trash',r)"><component :is="trash?RotateCcw:Trash2" :size="17"/></button>
            </div>
          </section>
        </template>
      </section>
    </main>
  </template>
</div>
</template>




