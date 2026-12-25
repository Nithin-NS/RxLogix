<script setup lang="ts">
import { mailKinds,defaultTemplate,renderMail,tokens,exampleMail,type Smtp,type Library,type Variant,isHtml } from '~~/shared/mail'
const props=defineProps<{area:string;zone:string}>()
type Job={reference:string;kind:string;audience:'client'|'admin';state:string;attempts:number;updated:number;error:string}
type Data={settings:Smtp;hasPassword:boolean;groups:Library;log:Job[]}
const state=ref<Data>(),password=ref(''),clear=ref(false),busy=ref(false),error=ref(''),notice=ref('')
const token=(name:string)=>'{{'+name+'}}'
const kind=ref('demo'),audience=ref('client')
const key=computed(()=>kind.value+'.'+audience.value)
const group=computed(()=>state.value?.groups[key.value])
const item=ref<Variant>()
const current=computed(()=>group.value?.variants.find(v=>v.id===item.value?.id))
const changed=computed(()=>JSON.stringify(current.value)!==JSON.stringify(item.value))
const activeName=computed(()=>group.value?.variants.find(v=>v.id===group.value?.active)?.name)
function select(id?:string){
  const v=group.value?.variants.find(v=>v.id===(id||group.value?.active))
  item.value=v?{...v}:undefined
  notice.value='';error.value=''
}
function allowSwitch(){return !changed.value||window.confirm('Discard unsaved template changes?')}
function change(event:Event,field:'kind'|'audience'|'variant'){
  const target=event.target as HTMLSelectElement
  if(!allowSwitch()){target.value=field==='variant'?item.value?.id||'':field==='kind'?kind.value:audience.value;return}
  if(field==='kind')kind.value=target.value
  if(field==='audience')audience.value=target.value
  select(field==='variant'?target.value:undefined)
}
function create(copy=false){
  if(!copy&&!allowSwitch())return
  const source=copy&&item.value?item.value:defaultTemplate(kind.value,audience.value)
  item.value={...source,id:'',name:copy?((item.value?.name||'Template')+' copy'):'',...(!copy?{subject:'',body:''}:{})}
  notice.value='';error.value=''
}
const preview=ref(''),previewError=ref('')
watch(()=>[item.value?.body,item.value?.format,kind.value],(_,__,cleanup)=>{
  previewError.value='';preview.value=''
  if(!item.value||!isHtml(item.value))return
  const controller=new AbortController()
  const timer=setTimeout(async()=>{
    try{
      const result=await $fetch('/api/admin/mail-preview',{method:'POST',signal:controller.signal,body:{kind:kind.value,body:item.value?.body}})
      if(!controller.signal.aborted)preview.value=result.html
    }catch{if(!controller.signal.aborted)previewError.value='Preview unavailable. Check your HTML and try again.'}
  },250)
  cleanup(()=>{clearTimeout(timer);controller.abort()})
})
const previewPolicy=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src https:; base-uri 'none'; form-action 'none'"><meta name="referrer" content="no-referrer"><style>body{font:16px/1.5 Arial,sans-serif;overflow-wrap:anywhere}img{max-width:100%}a{pointer-events:none}</style>`
const example=computed(()=>({...exampleMail,request:mailKinds[kind.value]}))
const last=ref('')
const dirty=computed(()=>!!state.value&&(!!password.value||clear.value||JSON.stringify(state.value.settings)!==last.value))
async function run(action:string,job?:Job){
  if(busy.value)return
  if(action==='delete'&&!window.confirm('Permanently delete “'+item.value?.name+'”?'))return
  if(action==='test'&&!window.confirm('Send one test email to '+state.value?.settings.admin+'?'))return
  busy.value=true;error.value='';notice.value=''
  try{
    const body=['activate','delete'].includes(action)?{action,key:key.value,id:item.value?.id}:action==='template'?{action,key:key.value,item:item.value}:action==='configure'?{action,settings:state.value?.settings,password:password.value,clear:clear.value}:{action,reference:job?.reference,audience:job?.audience}
    const result=await $fetch<Data>('/api/admin/mail',action==='load'?{}:{method:'POST',body})
    const savedName=item.value?.name.trim()
    state.value=result
    if(props.area==='templates')select(action==='template'?group.value?.variants.find(v=>v.name===savedName)?.id:undefined)
    last.value=JSON.stringify(result.settings)
    password.value='';clear.value=false
    notice.value=({activate:'Active template changed.',delete:'Template deleted.',template:'Template saved.',configure:'SMTP settings saved.',verify:'Connection verified.',test:'Test accepted by the SMTP server.',retry:'Retry processed.'} as Record<string,string>)[action]||''
  }catch(e){error.value=(e as {data?:{statusMessage?:string}}).data?.statusMessage||'Request failed. Sign in again and retry.'}
  finally{busy.value=false;if(action!=='load'&&action!=='retry')window.scrollTo(0,0)}
}
watch(key,()=>{notice.value='';error.value=''})
onMounted(()=>run('load'))
</script>
<template>
  <div class="mail">
    <p v-if="error" role="alert">{{ error }}</p><p v-if="notice" role="status">{{ notice }}</p>
    <p v-if="!state&&busy">Loading…</p>
    <template v-if="state">
      <p v-if="!state.settings.enabled" class="studio-note">Email delivery is off. <NuxtLink v-if="props.area==='templates'" to="/admin/smtp">Set up SMTP</NuxtLink></p>
      <form v-if="props.area==='templates'&&item" @submit.prevent="run('template')">
        <fieldset class="studio-card studio-fields" :disabled="busy">
          <legend>Choose a notification</legend>
          <label>Form<select :value="kind" @change="change($event,'kind')"><option v-for="(label,k) in mailKinds" :key="k" :value="k">{{ label }}</option></select></label>
          <label>Send to<select :value="audience" @change="change($event,'audience')"><option value="client">Client confirmation</option><option value="admin">Admin notification</option></select></label>
          <label class="span">Saved templates<select :value="item.id" @change="change($event,'variant')">
            <option v-if="!item.id" value="">Unsaved template</option>
            <option v-for="v in group?.variants" :key="v.id" :value="v.id">{{ v.name }}{{ v.id===group?.active?' · Active':'' }}</option>
          </select></label>
          <div class="span variants">
            <button type="button" class="button secondary" @click="create()">New template</button>
            <button type="button" class="button secondary" @click="create(true)">Duplicate</button>
            <button v-if="item.id&&item.id!==group?.active" type="button" class="button primary" :disabled="changed" @click="run('activate')">Make active</button>
            <button v-if="item.id&&item.id!==group?.active" type="button" class="button secondary remove" @click="run('delete')">Delete template</button>
          </div>
          <small class="span">Active template · {{ activeName }}. Save a new version and make it active before deleting the previous one.</small>
        </fieldset>
        <fieldset class="studio-card studio-fields" :disabled="busy">
          <legend>{{ item.id?'Edit template':'New template' }}</legend>
          <label>Template name<input v-model="item.name" maxlength="80" required></label>
          <label>Message format<select v-model="item.format"><option value="auto">Automatic</option><option value="html">HTML</option><option value="text">Plain text</option></select></label>
          <label class="check"><input v-model="item.enabled" type="checkbox">Enable this notification</label>
          <label v-if="audience==='admin'">Recipient override<input v-model.trim="item.recipient" type="email" :placeholder="state.settings.admin||'Use default admin address'"></label>
          <label class="span">Subject<input v-model="item.subject" required maxlength="200"></label>
          <label class="span">Message<textarea v-model="item.body" rows="10" :class="{code:isHtml(item)}" maxlength="100000" required/></label>
          <small class="span">{{ isHtml(item)?'HTML preview uses inline styles. Use HTTPS image URLs. Scripts and embedded stylesheets are removed.':'Paste HTML in Automatic mode or select HTML to format this message.' }}</small>
          <div class="span"><small>Insert a variable at the end of the message, or copy it into the subject.</small>
            <div class="variables"><button v-for="t in tokens" :key="t" type="button" @click="item.body+='{{'+t+'}}'">{{ token(t) }}</button></div>
          </div>
          <div class="span preview"><small>Preview with sample data</small><h2>{{ renderMail(item.subject,example) }}</h2><template v-if="isHtml(item)"><p v-if="previewError" role="alert">{{ previewError }}</p><iframe v-else title="HTML email preview" sandbox="" referrerpolicy="no-referrer" :srcdoc="previewPolicy+preview"/></template><p v-else>{{ renderMail(item.body,example) }}</p></div>
        </fieldset>
        <div class="studio-actions"><button class="button primary" :disabled="busy">Save template</button><button type="button" class="button secondary" @click="Object.assign(item,defaultTemplate(kind,audience))">Load default</button><button v-if="changed" type="button" class="button secondary" @click="select(item.id)">Cancel changes</button></div>
      </form>
      <template v-else>
        <form @submit.prevent="run('configure')">
          <fieldset class="studio-card studio-fields" :disabled="busy">
            <legend>Outgoing email</legend>
            <label class="span check"><input v-model="state.settings.enabled" type="checkbox">Enable delivery for new submissions</label>
            <label>SMTP server<input v-model.trim="state.settings.host" placeholder="smtp.example.com" :required="state.settings.enabled"></label>
            <label>Port<input v-model.number="state.settings.port" type="number" min="1" max="65535" required></label>
            <p v-if="state.settings.host==='127.0.0.1'&&state.settings.port===1025&&!state.settings.username&&!state.settings.secure" class="span">Mailpit captures messages locally. <a href="http://127.0.0.1:8025/" target="_blank" rel="noopener">Open test inbox ↗</a></p>
            <label v-else class="span">Encryption<select v-model="state.settings.secure" @change="state.settings.port=state.settings.secure?465:587"><option :value="false">STARTTLS (usually 587)</option><option :value="true">TLS (usually 465)</option></select></label>
            <label>Username<input v-model.trim="state.settings.username" autocomplete="off"></label>
            <label>SMTP password or app password<input v-model="password" type="password" autocomplete="new-password" :placeholder="state.hasPassword?'Saved · leave blank to keep':''"><small>Re-enter after changing server or username.</small></label>
            <label v-if="state.hasPassword" class="span check"><input v-model="clear" type="checkbox">Remove saved password</label>
            <label>Sender name<input v-model="state.settings.sender"></label>
            <label>From address<input v-model.trim="state.settings.from" type="email" :required="state.settings.enabled"></label>
            <label class="span">Default admin address<input v-model.trim="state.settings.admin" type="email" :required="state.settings.enabled"></label>
          </fieldset>
          <div class="studio-actions"><button class="button primary" :disabled="busy">Save settings</button>
            <button type="button" class="button secondary" :disabled="busy||dirty" @click="run('verify')">Verify connection</button>
            <button type="button" class="button secondary" :disabled="busy||dirty" @click="run('test')">Send test email</button>
          </div>
        </form>
        <section class="studio-card">
          <div class="record-actions"><h2>Delivery log</h2><button class="button secondary" :disabled="dirty||busy" @click="run('load')">Refresh</button></div>
          <small>Accepted means the SMTP server took the message. Inbox delivery can still depend on the receiving server. Failed messages retry up to three attempts.</small>
          <p v-if="!state.log.length">No emails queued yet.</p>
          <div v-for="job in state.log" :key="job.reference+job.audience" class="job"><div><strong>{{ mailKinds[job.kind] }} · {{ job.audience }}</strong><br><small>{{ job.reference }} · {{ new Date(job.updated).toLocaleString('en',{timeZone:zone,timeZoneName:'short'}) }}</small></div><span>{{ job.state }} {{ job.error }}</span><button v-if="job.state==='failed'" class="button secondary" :disabled="dirty||busy" @click="run('retry',job)">Retry</button></div>
        </section>
      </template>
    </template>
  </div>
</template>
<style scoped>
.variants{display:flex;gap:10px;flex-wrap:wrap}
.variants .remove{color:#a02d13}
.mail textarea.code{font:14px/1.6 Consolas,monospace}
.preview iframe{width:100%;height:340px;background:white;border:1px solid var(--line);margin-top:14px;border-radius:6px}
.mail .check,.variables,.job{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
.mail .studio-actions{flex-wrap:wrap;position:static}
.variables button{background:#e9f1fa;color:#163c64;border-radius:5px;padding:5px 8px;font-size:13px}
.variables{margin-top:10px}
.preview{padding:20px;background:#f5f8fc;border-radius:9px;overflow-wrap:anywhere}
.preview p{white-space:pre-wrap;margin-top:14px}
.preview h2{margin-top:10px}
.job{overflow-wrap:anywhere;justify-content:space-between;padding:14px 0;border-bottom:1px solid var(--line)}
button:disabled{opacity:.55;cursor:default}
</style>

