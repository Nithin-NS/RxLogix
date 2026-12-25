import {siteZone} from '../../services/site-zone'
import { z } from 'zod'
import { access, authenticate } from '../../services/admin-auth'
export default defineEventHandler(async event=>{
  const {authenticated,account,user}=access(event)
  if(event.method==='GET') return {authenticated,user,zone:siteZone(),setup:!account}
  if(event.method!=='POST') throw createError({statusCode:405})
  const data=z.object({action:z.enum(['setup','login','change','logout']),username:z.string().max(60).default('admin'),password:z.string().max(256).default(''),next:z.string().max(256).default('')}).parse(await readBody(event))
  return authenticate(event,data.action,data.password,data.next,data.username)
})
