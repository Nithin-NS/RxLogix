import { randomUUID } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { can } from '../../../shared/admin'
import { requireAdmin } from '../../services/admin-auth'
import { put } from '../../services/cms'
const types:Record<string,string>={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','video/mp4':'mp4','audio/mpeg':'mp3','text/vtt':'vtt','application/pdf':'pdf'}
export default defineEventHandler(async event=>{
  if(!can(requireAdmin(event),'files','create')) throw createError({statusCode:403})
  if(!Number(getHeader(event,'content-length'))||Number(getHeader(event,'content-length'))>52428800)throw createError({statusCode:413})
  const file=(await readMultipartFormData(event))?.[0]
  if(!file?.type||!Object.hasOwn(types,file.type)||!file.filename)throw createError({statusCode:400,statusMessage:'Unsupported file type'})
  const uuid=randomUUID(), filename_disk=uuid+'.'+types[file.type]
  mkdirSync('.data/uploads',{recursive:true})
  writeFileSync('.data/uploads/'+filename_disk,file.data,{flag:'wx'})
  return put('files',{uuid,filename_disk,filename_download:file.filename,title:file.filename,type:file.type,filesize:file.data.length})
})
