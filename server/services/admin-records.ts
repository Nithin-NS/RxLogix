import {currentClaim} from '../../shared/publication'
import type {Identity} from '../../shared/admin'
import {slugify,publishedPath} from '../../shared/publishing'
import {displayFields} from './display'
import {supportsDisplay} from '../../shared/display'
import {siteZone} from './site-zone'
import pg from 'pg'
import { DatabaseSync } from 'node:sqlite'
import { existsSync } from 'node:fs'
import { createError } from 'h3'
import { atomic, cms, getRow, put, rows, type Row } from './cms'
import { translated, fields, inbox, resourceKinds, settings, standalone, sections, type FormRow } from '../../shared/admin'
import { ui } from '../../shared/ui'
import { products, domains } from '../../shared/registry'

export function fail(message:string):never {throw createError({statusCode:400,statusMessage:message})}
function sectionFor(r:Row) { return String(r.kind==='resource'?r.format:r.kind) }
function flatten(r:Row):FormRow {
  const result:FormRow={}
  for(const [k,v] of Object.entries(r)){
    if(k==='details'&&v) for(const [key,val] of Object.entries(v))result['detail_'+key]=String(val)
    else result[k]=Array.isArray(v)?v.join(', '):v as FormRow[string]
  }
  return result
}
export function formRows(section:string):FormRow[] {
  if(settings[section]){
    const data:FormRow={id:1}
    for(const lang of ['en','ja'] as const){
      const defaults:Row={...ui(lang),trust:lang==='ja'?'トラストセンター':'Trust Center',tagline:lang==='en'?'Technology for drug safety.':'医薬品の安全性を支える技術。',copyright:'© RxLogix'}
      for(const key of fields(section))data[key+(lang==='ja'?'_ja':'')]=String(defaults[key]||'')
    }
    return [{...data,...flatten(getRow(section,1)||{})}]
  }
  if(section==='history'){
    const history=cms().prepare('SELECT * FROM history ORDER BY id DESC LIMIT 200').all().map(r=>({...r,title:sections[String(r.section)]+' · '+(JSON.parse(String(r.data)).title||r.record_id),data:JSON.stringify(JSON.parse(String(r.data)),null,2)}))
    return [...history,...rows('content_revisions').map(r=>({...r,id:'legacy-'+r.id,title:'Imported revision '+r.content_id,snapshot:JSON.stringify(r.snapshot,null,2)}))] as FormRow[]
  }
  if(standalone.includes(section))return rows(section).map(r=>{
    const flat=flatten(r)
    if(section==='job_posts'||section==='locations')flat.slug=String(r.slug||r.legacy_slug||(section==='job_posts'?'job-':'office-')+r.id)
    return flat
  }).reverse()
  const list=rows('content_items').filter(r=>sectionFor(r)===section)
  return list.filter(r=>r.locale==='en').map(r=>{
    const ja=list.find(j=>j.locale==='ja'&&j.translation_key===r.translation_key)
    const form=flatten(r)
    if(ja)for(const [k,v] of Object.entries(flatten(ja)))form[k+'_ja']=v
    return form
  }).reverse()
}
const inboxQuery='SELECT l.reference,l.created_at,l.kind,l.payload,o.status FROM leads l LEFT JOIN outbox o ON l.reference=o.reference ORDER BY l.created_at DESC'
let pool:pg.Pool|undefined
export async function submissions(databaseUrl?:string):Promise<FormRow[]> {
  let records:Row[]=[]
  if(databaseUrl){
    pool??=new pg.Pool({connectionString:databaseUrl})
    records=(await pool.query(inboxQuery)).rows
  }else if(existsSync('.data/leads.sqlite')){
    const db=new DatabaseSync('.data/leads.sqlite',{readOnly:true})
    try {records=db.prepare(inboxQuery).all()} finally{db.close()}
  }
  const actual=records.flatMap(r=>{
    const p=typeof r.payload==='string'?JSON.parse(r.payload):r.payload
    if(r.kind==='demo'&&/^(tester|events|retry|concurrent)@example\.test$/.test(p.email))return []
    return [{...p,id:r.reference,reference:r.reference,received:r.created_at,section:r.kind==='document'?'documentRequests':r.kind,delivery:r.status}]
  })
  const deleted=new Set(cms().prepare("SELECT ref FROM bin WHERE source='leads'").all().map(r=>r.ref))
  return [...actual.filter(r=>!deleted.has(r.reference)),...rows<FormRow>('sample_inbox').map(r=>({...r,id:r.reference}))]
}
export function save(section:string,input:FormRow,metadata?:string,actor?:Identity){
  if(!Object.hasOwn(sections,section)||inbox.includes(section)||['overview','history','files','security'].includes(section))fail('Invalid section')
  const content=!standalone.includes(section)
  const table=content?'content_items':section
  const id=settings[section]?1:Number(input.id||0)
  const old=id?getRow(table,id):undefined
  if(id&&!settings[section]&&(!old||content&&sectionFor(old)!==section))fail('Record not found')
  const f=fields(section)
  const values:Row={}
  for(const k of f){
    const v=input[k]
    if(typeof v==='string'&&v.length>500000)fail('Text too long')
    if(v&&['application_url','contact_url','detail_application','detail_contact','detail_meeting'].includes(k)&&(!URL.canParse(String(v))||new URL(String(v)).protocol!=='https:'))fail('Enter a valid HTTPS link')
    if(k.endsWith('_at')&&v&&!Number.isFinite(Date.parse(String(v))))fail('Invalid date')
    values[k]=typeof v==='string'?v.trim():v??null
  }
  if(!settings[section]&&!String(values.title||values.wording||'').trim())fail('Enter a title or claim')
  if(supportsDisplay(section))Object.assign(values,displayFields(input))
  if(metadata)values.auto_ja=metadata
  if(section==='locations'&&!values.country)fail('Country is required')
  if(section==='job_posts'){
    values.location=Number(values.location)
    if(!getRow('locations',Number(values.location))||!values.team||!values.description)fail('Select a location and enter the team and description')
  }
  if(!settings[section]&&!['draft','published','closed','approved','review','archived'].includes(String(values.status)))fail('Choose a status')
  if(section==='media_register'){
    const file=rows('files').find(x=>x.uuid===values.file_id)
    if(!file)fail('Choose a file')
    values.media_type=file.type
    values.file_size=Number(file.filesize)
  }
  if(section==='claims'){
    if(!actor)fail('Sign in to review claims')
    const reviewing=values.status==='approved'
    const previous=Array.isArray(old?.contributors)?old.contributors:[]
    const changes=['wording','scope','baseline','calculation','source','rights','expires_at']
    if(reviewing){
      if(!actor.admin&&!actor.permissions.includes('claims.publish'))fail('Approval permission required')
      if(!old||!previous.length||changes.some(key=>values[key]!==old[key]))fail('Save the complete evidence as a draft before approval')
      if(previous.includes(actor.member))fail('A separate reviewer must approve this claim')
      values.author=old.author
      values.reviewer=actor.name
      if(values.rights!==true||!currentClaim({...values,id:String(id)}))fail('Provide evidence, scope, baseline, calculation, rights and a future expiry')
    }else{
      values.author=actor.name
      values.reviewer=''
      values.contributors=[...new Set([...previous,actor.member])]
    }
  }
  if(settings[section])for(const key of f)values[key+'_ja']=input[key+'_ja']||values[key]
  return atomic(()=>{
    if(old)cms().prepare('INSERT INTO history(section,record_id,data,saved) VALUES(?,?,?,?)').run(section,id,JSON.stringify(formRows(section).find(r=>r.id===id)),new Date().toISOString())
    let slug=String(values.slug||'')
    if(f.includes('slug')){
      const others=cms().prepare('SELECT data FROM records WHERE section=? AND id<>?').all(table,id).map(r=>JSON.parse(String(r.data)) as Row)
        .filter(r=>!content||r.locale==='en'&&sectionFor(r)===section)
      const taken=new Set(others.map(r=>String(r.slug||r.legacy_slug||(section==='job_posts'?'job-':'office-')+r.id)))
      if(!slug){
        const base=slugify(String(values.title))
        slug=base
        let n=2
        while(taken.has(slug))slug=base+'-'+n++
      }
      if(!/^[a-z0-9-]+$/.test(slug)||slug.length>100)fail('Use a lowercase URL slug with letters, digits and hyphens')
      if(taken.has(slug))fail('This URL slug is already in use or in Trash')
      values.slug=slug
    }
    const path=settings[section]||values.status==='published'?publishedPath(section,slug,String(values.detail_workflow||values.detail_country||'')):''
    if(!content){
      const record=put(section,{...old,...values,...(id?{id}:{})})
      return {ok:true,path,slug,id:record.id}
    }
    if(!id)values.publish_at||=new Date().toISOString()
    if(section==='product'&&(!products.some(p=>p.slug===slug)||String(values.body).split('\n').filter(Boolean).length!==3))fail('Use a registered product and three workflow lines')
    if(section==='domain'&&(!domains.some(d=>d.slug===slug)||!products.some(p=>p.slug===values.product)))fail('Choose a registered domain and product')
    const all=rows(table)
    if(all.some(r=>r.locale==='en'&&r.slug===slug&&sectionFor(r)===section&&r.id!==id))fail('This URL slug is already in use')
    const baseKey=section+'-'+slug
    const translation_key=old?.translation_key||(all.some(r=>r.translation_key===baseKey)?baseKey+'-'+crypto.randomUUID():baseKey)
    if(resourceKinds.includes(section)){
      values.starts_at||=new Date().toISOString()
      if(['webinars','events'].includes(section)&&(!values.ends_at||Date.parse(String(values.ends_at))<=Date.parse(String(values.starts_at))))fail('End time must follow start time')
      values.time_zone||=siteZone()
      try{new Intl.DateTimeFormat('en',{timeZone:String(values.time_zone)})}catch{fail('Invalid time zone')}
    }
    for(const k of ['claim_ids','related_ids'])values[k]=String(values[k]||'').split(',').map(s=>s.trim()).filter(Boolean)
    let savedId=id
    for(const locale of ['en','ja']){
      const prior=locale==='en'?old:all.find(r=>r.locale===locale&&r.translation_key===translation_key&&sectionFor(r)===section)
      const row:Row={...prior,...values,locale,translation_key,kind:resourceKinds.includes(section)?'resource':section,
        format:resourceKinds.includes(section)?section:null,owner:values.owner||'Local admin',development:true,
        revision:Number(prior?.revision||0)+1,reviewed_at:new Date().toISOString()}
      const details:Row={...(prior?.details as Row||{})}
      for(const key of f){
        if(locale==='ja'&&translated(key)) row[key]=input[key+'_ja']||values[key]
        if(key.startsWith('detail_')){
          const k=key.slice(7)
          if(row[key])details[k]=['value','confidence'].includes(k)?Number(row[key]):row[key]
          else delete details[k]
          delete row[key]
        }
      }
      row.details=details
      row.body||=''
      row.summary||=''
      row.media_id=row.media_id?String(row.media_id):null
      const saved=put(table,row)
      if(locale==='en')savedId=saved.id
    }
    return {ok:true,path,slug,id:savedId}
  })
}




