import { z } from 'zod'
import { requireAdmin } from '../../services/admin-auth'
import { cms,put } from '../../services/cms'
import {htmlMessage} from '../../services/mail-html'
import { templates,library,smtp,configure,checkMail,processMail } from '../../services/mail'
import { tokens,isHtml,exampleMail } from '../../../shared/mail'
import { fail } from '../../services/admin-records'

const address=z.email().max(254)
const optionalEmail=address.or(z.literal(''))
const line=z.string().trim().max(200).regex(/^[^\r\n]*$/)
const settings=z.object({host:z.string().trim().max(253).regex(/^[a-zA-Z0-9.-]*$/),port:z.number().int().min(1).max(65535),
  secure:z.boolean(),username:line,sender:line,from:optionalEmail,admin:optionalEmail,enabled:z.boolean()})
const template=z.object({id:z.string().max(50),name:line.max(80).min(1),format:z.enum(['auto','html','text']),enabled:z.boolean(),subject:line,body:z.string().trim().min(1).max(100000),recipient:optionalEmail})
const command=z.discriminatedUnion('action',[
  z.object({action:z.literal('configure'),settings,password:z.string().max(1024),clear:z.boolean()}),
  z.object({action:z.literal('template'),key:z.string(),item:template}),
  z.object({action:z.literal('activate'),key:z.string(),id:z.string()}),
  z.object({action:z.literal('delete'),key:z.string(),id:z.string()}),
  z.object({action:z.literal('verify')}),z.object({action:z.literal('test')}),
  z.object({action:z.literal('retry'),reference:z.uuid(),audience:z.enum(['client','admin'])})
])
export default defineEventHandler(async event=>{
  if(!requireAdmin(event).admin)throw createError({statusCode:403})
  if(event.method==='POST'){
    const parsed=command.safeParse(await readBody(event))
    if(!parsed.success)fail('Check required fields, email addresses and port number')
    const d=parsed.data
    if(d.action==='configure'){
      if(d.settings.enabled&&(!d.settings.host||!d.settings.from||!d.settings.admin))fail('Enter the server, sender and admin addresses')
      configure(d.settings,d.password,d.clear)
    }else if(d.action==='template'||d.action==='activate'||d.action==='delete'){
      const groups=library()
      const group=groups[d.key]
      if(!Object.hasOwn(groups,d.key)||!group)fail('Choose a notification')
      const id=d.action==='template'?d.item.id:d.id
      const index=group.variants.findIndex(v=>v.id===id)
      if(index<0&&(id||d.action!=='template'))fail('Template no longer exists. Refresh and try again.')
      if(d.action==='activate')group.active=id
      else if(d.action==='delete'){
        if(group.active===id)fail('Activate another template first.')
        group.variants.splice(index,1)
      }else{
        if(!d.item.subject)fail('Enter a subject')
        const rest=(d.item.subject+d.item.body).replace(/{{\s*(\w+)\s*}}/g,(v,k)=>tokens.includes(k)?'':v)
        if(rest.includes('{{')||rest.includes('}}'))fail('Use the available template variables')
        if(group.variants.some(v=>v.id!==id&&v.name.toLowerCase()===d.item.name.toLowerCase()))fail('Choose a different template name.')
        if(isHtml(d.item)&&!htmlMessage(d.item.body,{...exampleMail,request:'Example'}).html.trim())fail('Enter supported email HTML.')
        if(id)group.variants[index]=d.item
        else group.variants.push({...d.item,id:crypto.randomUUID()})
      }
      put('mail_templates',{id:1,groups})
    }else if(d.action==='retry'){
      if(!smtp().settings.enabled)fail('Enable SMTP first')
      cms().prepare("UPDATE email_jobs SET state='pending',attempts=0 WHERE state='failed' AND reference=? AND audience=?").run(d.reference,d.audience)
      await processMail(useRuntimeConfig(event).databaseUrl)
    }else await checkMail(d.action==='test')
  }else if(event.method!=='GET')throw createError({statusCode:405})
  const log=cms().prepare("SELECT * FROM email_jobs WHERE reference NOT IN (SELECT ref FROM bin WHERE source='leads') ORDER BY updated DESC LIMIT 100").all()
  const groups=library()
  return {...smtp(),groups,items:templates(groups),log}
})
