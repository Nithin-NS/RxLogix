import { randomUUID } from 'node:crypto'
import { mkdirSync,writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { requireAdmin } from '../../../services/admin-auth'
import { pictureDir } from '../../../services/pictures'
import { put } from '../../../services/cms'
import { sections,can } from '../../../../shared/admin'
import {supportsDisplay} from '../../../../shared/display'
export default defineEventHandler(async event=>{
  const section=String(getQuery(event).section)
  const user=requireAdmin(event)
  if(!Object.hasOwn(sections,section)||!supportsDisplay(section)||
    !(can(user,section,'create')||can(user,section,'edit')))throw createError({statusCode:403})
  const size=Number(getHeader(event,'content-length'))
  if(!size||size>8388608)throw createError({statusCode:413,statusMessage:'Choose an image smaller than 8 MB'})
  const file=(await readMultipartFormData(event))?.[0]
  const head=file?.data.subarray(0,12).toString('hex')||''
  const type=head.startsWith('89504e470d0a1a0a')?'image/png':head.startsWith('ffd8ff')?'image/jpeg':
    /^52494646.{8}57454250$/.test(head)?'image/webp':''
  if(!type||!file||type!==file.type)throw createError({statusCode:400,statusMessage:'Choose a PNG, JPEG or WebP image'})
  const uuid=randomUUID()
  mkdirSync(pictureDir,{recursive:true})
  writeFileSync(resolve(pictureDir,uuid),file.data,{flag:'wx'})
  put('article_images',{uuid,section,type,member:user.member})
  return {src:'/api/admin/pictures/'+uuid}
})
