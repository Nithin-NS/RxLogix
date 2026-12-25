import { z } from 'zod'
import { DatabaseSync } from 'node:sqlite'
import { existsSync,unlinkSync } from 'node:fs'
import pg from 'pg'
import { cms, atomic, rows, type Row } from '../../services/cms'
import { can,deletable,inbox,standalone } from '../../../shared/admin'
import { requireAdmin } from '../../services/admin-auth'
import { fail, formRows, submissions } from '../../services/admin-records'
import { teamRows } from '../../services/admin-team'

function all(table:string):Row[]{
  return cms().prepare('SELECT data FROM records WHERE section=?').all(table).map(r=>JSON.parse(String(r.data)))
}
async function eraseLeads(refs:string[],url:string){
  if(!refs.length)return
  if(url){
    const client=new pg.Client({connectionString:url})
    await client.connect()
    try{
      await client.query('BEGIN')
      await client.query('DELETE FROM outbox WHERE reference=ANY($1::uuid[])',[refs])
      await client.query('DELETE FROM leads WHERE reference=ANY($1::uuid[])',[refs])
      await client.query('COMMIT')
    }catch(e){await client.query('ROLLBACK');throw e}finally{await client.end()}
  }else{
    const db=new DatabaseSync('.data/leads.sqlite')
    try{
      db.exec('BEGIN IMMEDIATE')
      for(const ref of refs){
        db.prepare('DELETE FROM outbox WHERE reference=?').run(ref)
        db.prepare('DELETE FROM leads WHERE reference=?').run(ref)
      }
      db.exec('COMMIT')
    }finally{db.close()}
  }
  if(existsSync('.data/sandbox-deliveries.sqlite')){
    const db=new DatabaseSync('.data/sandbox-deliveries.sqlite')
    try{for(const ref of refs)db.prepare('DELETE FROM deliveries WHERE reference=?').run(ref)}finally{db.close()}
  }
}
export default defineEventHandler(async event=>{
  requireAdmin(event)
  const body=z.object({section:z.string(),action:z.enum(['trash','restore','purge']),ids:z.array(z.string().min(1).max(80)).min(1).max(10000)}).safeParse(await readBody(event))
  if(!body.success||!deletable(body.data.section))fail('Invalid selection')
  const {section,action}=body.data
  const ids=[...new Set(body.data.ids)]
  const user=requireAdmin(event)
  if(!user.admin&&(action!=='trash'||!can(user,section,'delete')||!can(user,section)))throw createError({statusCode:403})
  const db=cms(),url=useRuntimeConfig(event).databaseUrl
  const leads=inbox.includes(section)
  const receipts=leads&&action==='trash'?(await submissions(url)).filter(r=>r.section===section):[]
  const entries=ids.map(id=>db.prepare('SELECT * FROM bin WHERE area=? AND ref=?').get(section,id))
  if(action!=='trash'&&entries.some(r=>!r))fail('Selection changed. Refresh this list.')
  if(action==='purge'&&leads)await eraseLeads(entries.filter(e=>e?.source==='leads').map(e=>String(e!.ref)),url)
  const files:string[]=[]
  atomic(()=>{
    if(action==='trash'){
      const table=section==='users'?'members':!standalone.includes(section)&&section!=='roles'?'content_items':section
      const list:Row[]=leads?receipts:['users','roles'].includes(section)?teamRows(section):formRows(section)
      const content=table==='content_items'?rows(table):[]
      for(const ref of ids){
        const item=list.find(r=>String(r.id)===ref)
        if(!item||item.locked||!item.id)fail('This record cannot be deleted')
        let source=table
        let keys=[Number(item.id)]
        if(leads){
          const sample=rows('sample_inbox').find(r=>r.reference===ref&&r.section===section)
          source=sample?'sample_inbox':'leads'
          keys=sample?[Number(sample.id)]:[]
        }else if(table==='content_items'){
          keys=content.filter(r=>r.translation_key===item.translation_key&&r.kind===item.kind&&r.format===item.format).map(r=>Number(r.id))
          if(!keys.includes(Number(item.id)))fail('Content changed. Refresh the list.')
        }
        if(table==='roles'&&all('members').some(m=>m.role===item.id))fail('Reassign or permanently remove users of this role first')
        if(table==='locations'&&all('job_posts').some(j=>j.location===item.id))fail('Reassign or permanently remove jobs at this location first')
        if(table==='files'&&all('media_register').some(m=>[m.file_id,m.poster_id,m.captions_id].includes(item.uuid)))fail('This file is in the media register')
        if(table==='media_register'&&all('content_items').some(c=>String(c.media_id)===ref))fail('Remove this media from content first')
        if(table==='claims'&&all('content_items').some(c=>Array.isArray(c.claim_ids)&&c.claim_ids.includes(ref)))fail('Remove this claim from content first')
        if(table==='members')db.prepare('DELETE FROM member_sessions WHERE member=?').run(Number(item.id))
        db.prepare('INSERT INTO bin VALUES(?,?,?,?,?,?)').run(section,ref,String(item.title||item.name||item.wording||item.reference||ref),new Date().toISOString(),source,JSON.stringify(keys))
      }
      return
    }
    for(const entry of entries){
      const {ref,source}=entry!
      const keys:number[]=JSON.parse(String(entry!.ids))
      if(action==='purge'){
        for(const id of keys){
          const table=String(source)
          if(table==='files'){
            const file=all(table).find(r=>r.id===id)
            if(file&&/^[0-9a-f-]{36}\.[a-z0-9]+$/i.test(String(file.filename_disk)))files.push('.data/uploads/'+file.filename_disk)
          }
          if(table==='content_items')db.prepare("DELETE FROM records WHERE section='content_revisions' AND CAST(json_extract(data,'$.content_id') AS TEXT)=?").run(String(id))
          db.prepare('INSERT INTO highwater VALUES (?,?) ON CONFLICT(section) DO UPDATE SET n=max(n,excluded.n)').run(table,id)
          db.prepare('DELETE FROM records WHERE section=? AND id=?').run(table,id)
          db.prepare('DELETE FROM history WHERE section=? AND record_id=?').run(section,id)
        }
        if(leads)db.prepare('DELETE FROM email_jobs WHERE reference=?').run(String(ref))
      }else{
        const original=all(String(source)).find(r=>r.id===keys[0])
        if(source==='members'&&rows('members').some(r=>r.username===original?.username))fail('Username already in use')
        if(source==='roles'&&rows('roles').some(r=>String(r.title).toLowerCase()===String(original?.title).toLowerCase()))fail('Role name already in use')
        if(source==='content_items'&&formRows(section).some(r=>r.slug===original?.slug||r.translation_key===original?.translation_key))fail('Change the conflicting URL slug before restoring')
      }
      db.prepare('DELETE FROM bin WHERE area=? AND ref=?').run(section,String(ref))
    }
  })
  for(const path of files)if(existsSync(path))unlinkSync(path)
  return {count:ids.length}
})
