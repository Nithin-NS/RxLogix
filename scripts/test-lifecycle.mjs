import {DatabaseSync} from 'node:sqlite'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join} from 'node:path'
import {tmpdir} from 'node:os'
import {mkdtempSync,rmSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'rx-lifecycle-'))
process.env.RX_CMS_DIR=dir
const {put,cms}=await import('../server/services/cms.ts')
const base='http://127.0.0.1:3036'
const server=spawn(process.execPath,[resolve('.output/server/index.mjs')],{cwd:dir,env:{...process.env,PORT:'3036',HOST:'127.0.0.1',NUXT_PUBLIC_ENVIRONMENT:'development',NUXT_DATABASE_URL:'',NUXT_PUBLIC_SITE_URL:base,NUXT_LEAD_ADAPTER:'local'}})
try{
 await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Startup failed')})])
 put('migration',{id:1})
 const past='2020-01-01T00:00:00Z',future='2099-01-01T00:00:00Z'
 const claim={id:1,status:'approved',wording:'Training register',scope:'Synthetic fixture',author:'a',reviewer:'b',calculation:'count',baseline:'1',source:'test',rights:true,expires_at:future}
 put('claims',claim)
 const pair=(id,slug,format,details={},overrides={})=>{
  for(const [n,locale] of ['en','ja'].entries()){
    put('content_items',{id:id+n,locale,translation_key:slug,kind:format?'resource':'certification',format,slug,
      title:slug,body:'Training',summary:'Training',revision:1,owner:'test',reviewed_at:past,starts_at:past,expires_at:future,
      status:'published',development:true,claim_ids:['1'],details,...overrides})
  }
 }
 pair(1,'simulated-certificate',null,{scope:'Test only',date:past})
 pair(3,'archived-workshop','events',{meeting:'https://example.test/closed'},{ends_at:'2021-01-01T00:00:00Z'})
 pair(5,'test-replay','webinars',{}, {ends_at:past})
 pair(7,'sample-result','case-studies',{outcome:'Fictional result'})
 pair(9,'retired-document','publications',{}, {media_id:'123'})
 const html=async p=>{const r=await fetch(base+p);assert.equal(r.status,200);return (await r.text()).split('<main')[1].split('</main>')[0]}
 const api=async p=>(await fetch(base+p)).json()
 const home=await html('/')
 assert.ok(home.includes('sample-result')&&home.includes('simulated-certificate'))
 assert.ok(!(await html('/events/archived-workshop/')).includes('https://example.test/closed'))
 assert.ok(!(await api('/api/content')).some(r=>r.slug==='retired-document'))
 const submit=(kind,resource)=>fetch(base+'/api/inquiry',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind,resource,locale:'en',name:'Training',organization:'Test',email:'review@example.test',key:crypto.randomUUID()})})
 assert.equal((await submit('registration','test-replay')).status,400)
 pair(7,'sample-result','case-studies',{outcome:'Fictional result'},{status:'draft'})
 assert.ok(!(await html('/')).includes('sample-result'))
 for(const patch of [{rights:false},{expires_at:past}]){
  put('claims',{...claim,...patch})
  assert.ok(!(await html('/')).includes('simulated-certificate'))
 }
 const response=await submit('partner','')
 assert.ok(response.ok)
 const {reference}=await response.json()
 assert.ok(reference)
 const db=new DatabaseSync(join(dir,'.data','leads.sqlite'),{readOnly:true})
 assert.equal(db.prepare('SELECT kind FROM leads WHERE reference=?').get(reference).kind,'partner')
 assert.equal(db.prepare("SELECT count(*) AS n FROM leads WHERE kind='demo'").get().n,0)
 db.close()
 console.log('Trust expiry, rights withdrawal, draft suppression, closed booking, retired file and partner-only receipt passed')
}finally{
 if(server.exitCode===null){const closed=once(server,'close');server.kill();await closed}
 cms().close()
 rmSync(dir,{recursive:true,force:true,maxRetries:3})
}
