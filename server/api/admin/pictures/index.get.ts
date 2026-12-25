import { requireAdmin } from '../../../services/admin-auth'
import { visible,type Picture } from '../../../services/pictures'
import { rows } from '../../../services/cms'
export default defineEventHandler(event=>{
  const user=requireAdmin(event)
  const section=String(getQuery(event).section)
  return rows<Picture>('article_images').filter(p=>p.section===section&&visible(user,p)).reverse()
    .map(p=>({src:'/api/admin/pictures/'+p.uuid}))
})
