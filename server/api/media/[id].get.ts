import { createReadStream, statSync } from 'node:fs'
import { getRow, rows } from '../../services/cms'
import { isPublicMedia } from '../../services/content'
export default defineEventHandler(event=>{
  const m=getRow('media_register',Number(getRouterParam(event,'id')))
  if(!isPublicMedia(m)||useRuntimeConfig(event).public.environment!=='development')throw createError({statusCode:404})
  const track=getQuery(event).track
  const uuid=track==='captions'?m.captions_id:track==='poster'?m.poster_id:m.file_id
  const file=rows('files').find(f=>f.uuid===uuid)
  if(!file||!/^[a-f0-9-]{36}\.[a-z0-9]+$/i.test(String(file.filename_disk)))throw createError({statusCode:404})
  const type=String(file.type)
  if(track==='poster'?!['image/png','image/jpeg','image/webp'].includes(type):type!==(track==='captions'?'text/vtt':m.media_type))throw createError({statusCode:404})
  const path='.data/uploads/'+file.filename_disk
  const size=statSync(path).size
  setHeaders(event,{'Content-Type':type,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'})
  const range=getHeader(event,'range')?.match(/^bytes=(\d+)-(\d*)$/)
  const start=Number(range?.[1]||0),end=Math.min(Number(range?.[2]||size-1),size-1)
  if(start>end)throw createError({statusCode:416})
  if(range){ setResponseStatus(event,206);setHeader(event,'Content-Range',`bytes ${start}-${end}/${size}`) }
  setHeader(event,'Content-Length',end-start+1)
  return sendStream(event,createReadStream(path,{start,end}))
})
