import { z } from 'zod'
import { requireAdmin } from '../../services/admin-auth'
import { can,sections,standalone,settings } from '../../../shared/admin'
import { japanese } from '../../services/translate'
export default defineEventHandler(async event=>{
  const user=requireAdmin(event)
  const {section,record,replace}=z.object({section:z.string(),record:z.record(z.string(),z.union([z.string(),z.boolean(),z.number(),z.null()])),replace:z.boolean()}).parse(await readBody(event))
  if(!Object.hasOwn(sections,section)||standalone.includes(section)&&!['job_posts','locations'].includes(section)&&!settings[section]||!can(user,section,record.id?'edit':'create'))throw createError({statusCode:403})
  return (await japanese(section,record,replace)).out
})
