import {japanese} from '../../services/translate'
import { articleField,articlePrefix,encodeArticle,parseArticle,pictureIds } from '../../../shared/article'
import {findPicture,visible} from '../../services/pictures'
import { requireAdmin } from '../../services/admin-auth'
import { sections, inbox, settings, can, fields } from '../../../shared/admin'
import { fail, save, submissions, formRows } from '../../services/admin-records'
import { teamRows, saveTeam } from '../../services/admin-team'
import { cms,rows } from '../../services/cms'
import { z } from 'zod'

export default defineEventHandler(async event=>{
  const section=String(getQuery(event).section||'overview')
  const forbidden=():never=>{throw createError({statusCode:403,statusMessage:'Access denied'})}
  requireAdmin(event)
  if(!Object.hasOwn(sections,section))fail('Unknown area')
  const team=['users','roles'].includes(section)
  if(['timezone','smtp','templates'].includes(section)){
    if(!requireAdmin(event).admin||event.method!=='GET')forbidden()
    return {items:[]}
  }
  if(event.method==='POST'){
    const input=z.record(z.string(),z.union([z.string(),z.number(),z.boolean(),z.null()])).safeParse(await readBody(event))
    if(!input.success)fail('Invalid form')
    const user=requireAdmin(event)
    const data=input.data
    const editing=!!data.id||!!settings[section]
    if(!can(user,section,editing?'edit':'create'))forbidden()
    if(team){
      if(!user.admin)forbidden()
      saveTeam(section,data)
    }else{
      if(!user.admin){
        const prior=editing?formRows(section).find(r=>r.id===Number(data.id)):undefined
        if(editing&&!prior)forbidden()
        const live=(status:unknown)=>['published','approved'].includes(String(status))
        if((live(prior?.status)||live(data.status))&&!can(user,section,'publish'))forbidden()
        if(data.media_id&&!can(user,'media_register')&&data.media_id!==prior?.media_id)forbidden()
        if(data.claim_ids&&!can(user,'claims')&&data.claim_ids!==prior?.claim_ids)forbidden()
        data.owner=user.name
      }
      if(data.featured){
        const image=findPicture(String(data.featured).split('/').pop()||'')
        if(!image||data.featured!=='/api/admin/pictures/'+image.uuid||image.section!==section||!visible(user,image))fail('Choose a featured image from this section')
      }
      for(const [key,value] of Object.entries(data)){
        if(!articleField(key,section)||typeof value!=='string'||!value.startsWith(articlePrefix))continue
        try{
          if(value.length>500000)fail('Article too long')
          const tree=parseArticle(value)
          for(const id of pictureIds(tree)){
            const p=findPicture(id)
            if(!p||p.section!==section||!visible(user,p))throw Error('Image unavailable')
          }
          data[key]=encodeArticle(tree)
        }catch{fail('Check the article formatting, links and images before saving')}
      }
      const prior=editing?formRows(section).find(r=>r.id===Number(data.id)):undefined
      if(data.status==='published'&&!['claims','media_register'].includes(section)){
        // Preserve manually supplied translations. Never publish the English fallback on a failed translation.
        const result=await japanese(section,data,false,prior)
        Object.assign(data,result.out)
        if(requireAdmin(event).member!==user.member)forbidden()
        return save(section,data,result.metadata)
      }
      return save(section,data,undefined,user)
    }
    return {ok:true}
  }
  if(event.method!=='GET')throw createError({statusCode:405})
  const user=requireAdmin(event)
  const view=can(user,section)
  if(!view&&!can(user,section,'create'))forbidden()
  if(getQuery(event).trash==='1'){
    if(!user.admin)forbidden()
    return {items:cms().prepare('SELECT ref AS id,title,deleted AS saved FROM bin WHERE area=? ORDER BY deleted DESC').all(section)}
  }
  if(team){
    if(!user.admin)forbidden()
    return {items:teamRows(section),roles:rows('roles')}
  }
  const leads=inbox.includes(section)||section==='overview'?await submissions(useRuntimeConfig(event).databaseUrl):[]
  if(inbox.includes(section))return {items:leads.filter(r=>r.section===section)}
  if(section==='overview'){
    const counts=Object.fromEntries([...inbox,'job_posts','locations','webinars','events'].map(k=>[k,inbox.includes(k)?leads.filter(r=>r.section===k).length:formRows(k).filter(r=>r.status==='published').length]))
    return {counts,items:leads.slice(0,8)}
  }
  const options=(table:string)=>rows(table).map(({id,title,uuid})=>({id,title,uuid}))
  return {items:view?formRows(section):[],
    authors:fields(section).includes('author')&&(can(user,section,'edit')||can(user,section,'create'))
      ?[{id:0,title:'admin'},...rows('members').map(m=>({id:m.id,title:String(m.byline||String(m.username).split('@')[0])}))]:[],
    locations:section==='job_posts'?options('locations'):[],
    files:section==='media_register'&&can(user,'files')?options('files'):[],
    media:can(user,'media_register')?options('media_register'):[]}
})
