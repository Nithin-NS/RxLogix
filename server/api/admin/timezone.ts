import { requireAdmin } from '../../services/admin-auth'
import { siteZone } from '../../services/site-zone'
import { put } from '../../services/cms'
export default defineEventHandler(async event=>{
  if(!requireAdmin(event).admin)throw createError({statusCode:403})
  if(event.method==='POST'){
    const zone=String((await readBody(event))?.zone||'')
    try{new Intl.DateTimeFormat('en',{timeZone:zone})}catch{throw createError({statusCode:400,statusMessage:'Invalid time zone'})}
    put('site_zone',{id:1,zone})
  }else if(event.method!=='GET')throw createError({statusCode:405})
  return {zone:siteZone()}
})
