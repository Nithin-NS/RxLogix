import {it,expect,afterAll,vi} from 'vitest'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {save,formRows} from '../../server/services/admin-records'
import {cms,claimsMap} from '../../server/services/cms'
import {isPublic} from '../../shared/publication'
import {mapSalesforce} from '../../server/services/delivery'
import {SqliteLeadStore} from '../../server/services/leads'
import {summarizeOutcomes} from '../../shared/sales-report'
vi.mock('h3',()=>({createError:({statusMessage}:{statusMessage:string})=>new Error(statusMessage)}))
const dir=mkdtempSync(join(tmpdir(),'review-tests-'))
const previous=process.env.RX_CMS_DIR
process.env.RX_CMS_DIR=dir
afterAll(()=>{
  cms().close()
  if(previous)process.env.RX_CMS_DIR=previous
  else delete process.env.RX_CMS_DIR
  rmSync(dir,{recursive:true,force:true})
})
const author={admin:false,name:'author',member:1,permissions:['claims.publish'],role:'editor'}
const reviewer={...author,name:'reviewer',member:2}
const input={status:'draft',wording:'Ten training records',baseline:'Zero',calculation:'Count rows',scope:'Simulation',source:'Exercise register',rights:true,expires_at:'2099-01-01'}
it('binds claim review to a second account and invalidates stale or unsupported evidence',()=>{
 const {id}=save('claims',input,undefined,author)
 const approval={...input,id,status:'approved',author:'someone else',reviewer:'typed name'}
 expect(()=>save('claims',approval,undefined,author)).toThrow(/separate reviewer/)
 expect(()=>save('claims',{...approval,scope:'New'},undefined,reviewer)).toThrow(/draft/)
 expect(()=>save('claims',approval,undefined,{...reviewer,permissions:[]})).toThrow(/permission/)
 save('claims',approval,undefined,reviewer)
 expect(formRows('claims')[0]).toMatchObject({author:'author',reviewer:'reviewer'})
 const item={status:'published',owner:'reviewer',revision:1,reviewed_at:'2026-01-01',claim_ids:[String(id)]}
 expect(isPublic(item,claimsMap())).toBe(true)
 expect(isPublic(item,claimsMap(),false,Date.parse('2100-01-01'))).toBe(false)
 save('claims',{...input,id,source:''},undefined,author)
 expect(isPublic(item,claimsMap())).toBe(false)
 expect(()=>save('claims',{...approval,source:''},undefined,reviewer)).toThrow(/evidence/)
})
it('preserves territory, consent and optional fields from a campaign through a synthetic meeting',async()=>{
 const store=new SqliteLeadStore(':memory:')
 try{
  for(const country of ['US','IN','JP','NZ'])await store.save('demo',crypto.randomUUID(),{country,consent:country==='JP',utmSource:'workshop',utmCampaign:'signal-training'})
  const records=(await store.claim()).map(i=>mapSalesforce(i,{US:'US',IN:'India',JP:'Japan',fallback:'Global'}))
  expect(records.map(r=>r.queue).sort()).toEqual(['Global','India','Japan','US'])
  for(const r of records){
    expect(r.preserveExistingOwner).toBe(true)
    expect(r.domain).toBe('')
    expect(r.consentAt).toBe(r.country==='JP'?r.receivedAt:null)
  }
  const result=summarizeOutcomes(records.map(r=>({source:String(r.utmSource),campaign:String(r.utmCampaign),externalReference:r.externalReference,qualifiedMeeting:r.country==='JP',opportunityAmount:r.country==='JP'?25000:null,currency:'USD'})))
  expect(result).toEqual([{source:'workshop',campaign:'signal-training',requests:4,meetings:1,meetingsPer100:25,pipeline:{USD:25000}}])
 }finally{store.close()}
})
it('keeps partnership and support requests separate from demos',async()=>{
 const store=new SqliteLeadStore(':memory:')
 try{
  for(const kind of ['partner','support','careers','registration','document'] as const)await store.save(kind,crypto.randomUUID(),{email:'routing@example.test'})
  const destinations=(await store.claim()).map(r=>mapSalesforce(r).queue)
  expect(destinations.sort()).toEqual(['careers','document','partner','registration','support'])
 }finally{store.close()}
})
