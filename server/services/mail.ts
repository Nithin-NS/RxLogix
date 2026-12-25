import { createCipheriv,createDecipheriv,randomBytes } from 'node:crypto'
import { readFileSync,writeFileSync,existsSync } from 'node:fs'
import { resolve } from 'node:path'
import nodemailer from 'nodemailer'
import { cms,put,getRow,atomic } from './cms'
import {htmlMessage} from './mail-html'
import { defaultTemplate,mailKinds,renderMail,isHtml,type Template,type Library,type Smtp } from '../../shared/mail'
import type { StoredLead } from './leads'
import { submissions } from './admin-records'

const defaults:Smtp={enabled:false,host:'',port:587,secure:false,username:'',from:'',sender:'RxLogix',admin:''}
const mailpit:Smtp={...defaults,enabled:true,host:'127.0.0.1',port:1025,from:'website@rxlogix.test',admin:'admin@rxlogix.test'}
export function smtp(){
  const data=getRow('smtp_config',1)
  return {settings:(data?.settings||(useRuntimeConfig().public.environment==='development'?mailpit:defaults)) as Smtp,hasPassword:!!data?.password}
}
function key(){
  const path=resolve(process.env.RX_CMS_DIR||'.data','smtp.key')
  if(!existsSync(path))writeFileSync(path,randomBytes(32),{flag:'wx',mode:0o600})
  return readFileSync(path)
}
function encrypt(value:string){
  const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key(),iv)
  const text=Buffer.concat([cipher.update(value,'utf8'),cipher.final()])
  return Buffer.concat([iv,cipher.getAuthTag(),text]).toString('base64')
}
function decrypt(text:string){
  if(!text)return ''
  const b=Buffer.from(text,'base64')
  const cipher=createDecipheriv('aes-256-gcm',key(),b.subarray(0,12))
  cipher.setAuthTag(b.subarray(12,28))
  return Buffer.concat([cipher.update(b.subarray(28)),cipher.final()]).toString('utf8')
}
export function configure(settings:Smtp,password:string,clear:boolean){
  const old=getRow('smtp_config',1)
  const previous=smtp().settings
  const same=previous.host===settings.host&&previous.username===settings.username
  const stored=password?encrypt(password):!clear&&same?old?.password:''
  if(settings.enabled&&settings.username&&!stored)throw createError({statusCode:400,statusMessage:'Enter the SMTP password for this account'})
  put('smtp_config',{id:1,settings,password:stored||'',since:previous.enabled&&settings.enabled?old?.since:Date.now()})
}
export function library():Library{
  const row=getRow('mail_templates',1)
  const saved=row?.items as Record<string,Template>|undefined
  const groups=row?.groups as Library|undefined
  return Object.fromEntries(Object.keys(mailKinds).flatMap(kind=>['client','admin'].map(a=>{
    const k=kind+'.'+a
    const legacy=saved?.[k]
    return [k,groups?.[k]||{active:'original',variants:[{...defaultTemplate(kind,a),...legacy,format:legacy?.format||(legacy?'text':'auto'),id:'original',name:'Default'}]}]
   }))) as Library
}
export function templates(groups=library()){
  return Object.fromEntries(Object.entries(groups).map(([k,g])=>[k,g.variants.find(v=>v.id===g.active)!]))
}
function transport(s:Smtp){
  const password=decrypt(String(getRow('smtp_config',1)?.password||''))
  return nodemailer.createTransport({host:s.host,port:s.port,secure:s.secure,requireTLS:!(s.host==='127.0.0.1'&&s.port===1025&&!s.username&&!s.secure&&useRuntimeConfig().public.environment==='development'),
    auth:s.username?{user:s.username,pass:password}:undefined,
    connectionTimeout:10000,greetingTimeout:10000,socketTimeout:20000,disableFileAccess:true,disableUrlAccess:true})
}
export async function checkMail(send:boolean){
  const {settings:s}=smtp()
  if(!s.host||!s.from||!s.admin)throw createError({statusCode:400,statusMessage:'Save SMTP settings first'})
  try{
    const t=transport(s)
    if(send)await t.sendMail({from:{name:s.sender,address:s.from},to:s.admin,subject:'RxLogix SMTP test',text:'This test message was requested in the RxLogix dashboard.'})
    else await t.verify()
  }catch{throw createError({statusCode:400,statusMessage:'SMTP failed. Check server, port, TLS, sender and credentials.'})}
}
export function queueMail(lead:StoredLead){
  const db=cms()
  if(!smtp().settings.enabled||Date.parse(lead.createdAt)<Number(getRow('smtp_config',1)?.since))return
  const items=templates()
  atomic(()=>{
    for(const a of ['client','admin']){
      const state=items[lead.kind+'.'+a]?.enabled?'pending':'skipped'
      db.prepare('INSERT OR IGNORE INTO email_jobs(reference,audience,kind,state,created,updated) VALUES(?,?,?,?,?,?)')
        .run(lead.reference,a,lead.kind,state,lead.createdAt,Date.now())
    }
  })
}
let running=false
export async function processMail(url:string){
  if(running||!smtp().settings.enabled)return
  running=true
  try{
    const db=cms()
    const jobs=db.prepare(`SELECT * FROM email_jobs WHERE
      (state='pending' OR (state='sending' AND updated<?) OR (state='failed' AND attempts<3 AND updated<?))
      AND reference NOT IN (SELECT ref FROM bin WHERE source='leads') ORDER BY updated LIMIT 20`).all(Date.now()-300000,Date.now()-60000)
    if(!jobs.length)return
    const leads=await submissions(url)
    for(const job of jobs){
      const s=smtp().settings
      if(!s.enabled)break
      const reference=String(job.reference),audience=String(job.audience),kind=String(job.kind)
      const claim=db.prepare("UPDATE email_jobs SET state='sending',updated=?,attempts=attempts+1 WHERE reference=? AND audience=? AND updated=? AND state=? AND reference NOT IN (SELECT ref FROM bin WHERE source='leads')").run(Date.now(),reference,audience,Number(job.updated),String(job.state))
      if(!claim.changes)continue
      const done=(state:string,error='')=>db.prepare('UPDATE email_jobs SET state=?,error=?,updated=? WHERE reference=? AND audience=?').run(state,error,Date.now(),reference,audience)
      const t=templates()[kind+'.'+audience]
      const lead=leads.find(r=>r.reference===reference)
      if(!t?.enabled||!lead){done('skipped');continue}
      const data={...lead,request:mailKinds[String(kind)],date:lead.received}
      try{
        const to=audience==='client'?String(lead.email):t.recipient||s.admin
        await transport(s).sendMail({from:{name:s.sender,address:s.from},to,
          subject:renderMail(t.subject,data).replace(/[\r\n]/g,' '),...(isHtml(t)?htmlMessage(t.body,data):{text:renderMail(t.body,data)})})
        done('accepted')
      }catch{done('failed','Check SMTP settings and recipient')}
    }
  }finally{running=false}
}

