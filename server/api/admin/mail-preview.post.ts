import {z} from 'zod'
import {requireAdmin} from '../../services/admin-auth'
import {exampleMail,mailKinds} from '../../../shared/mail'
import {htmlMessage} from '../../services/mail-html'
export default defineEventHandler(async event=>{
  if(!requireAdmin(event).admin)throw createError({statusCode:403})
  const input=await readValidatedBody(event,z.object({kind:z.string(),body:z.string().max(100000)}).parse)
  return htmlMessage(input.body,{...exampleMail,request:mailKinds[input.kind]})
})
