import { demoContent } from '../../../shared/demo'
import { findPicture,sendPicture } from '../../services/pictures'
import { resourceKinds } from '../../../shared/admin'
import { articlePrefix,parseArticle,pictureIds } from '../../../shared/article'
export default defineEventHandler(async event=>{
  if(!demoContent(useRuntimeConfig(event)))throw createError({statusCode:404})
  const p=findPicture(getRouterParam(event,'id')||'')
  if(!p)throw createError({statusCode:404})
  // Check the same public projections as the website on every request, including expiry and office visibility.
  const bodies:unknown[]=[]
  const featured=(entry:import('../../../shared/display').Illustrated)=>entry.display?.image==='/api/pictures/'+p.uuid
  if(p.section==='homepage'){
    const home=await event.$fetch('/api/site-settings')
    if(home.featured==='/api/admin/pictures/'+p.uuid)return sendPicture(event,p)
  }else if(p.section==='product'||p.section==='domain'){
    const data=await event.$fetch('/api/catalog')
    if([...data.products,...data.domains].some(featured))return sendPicture(event,p)
    bodies.push(...data.products.map(r=>r.overview),...data.domains.map(r=>r.example))
  }else if(resourceKinds.includes(p.section)){
    const data=await event.$fetch('/api/content')
    if(data.some(featured))return sendPicture(event,p)
    bodies.push(...data.map(r=>r.body))
  }else{
    const data=await event.$fetch('/api/company')
    if(data.some(featured))return sendPicture(event,p)
    bodies.push(...data.map(r=>r.body))
  }
  const linked=bodies.some(b=>b&&Object.values(b).some(v=>typeof v==='string'&&v.startsWith(articlePrefix)&&pictureIds(parseArticle(v)).includes(p.uuid)))
  if(!linked)throw createError({statusCode:404})
  return sendPicture(event,p)
})
