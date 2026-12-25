import { requireAdmin } from '../../../services/admin-auth'
import { findPicture,sendPicture,visible } from '../../../services/pictures'
export default defineEventHandler(event=>{
  const user=requireAdmin(event)
  const p=findPicture(getRouterParam(event,'id')||'')
  if(!p||!visible(user,p))throw createError({statusCode:404})
  return sendPicture(event,p)
})
