import { resolve } from 'node:path'
import { readFileSync, writeFileSync } from 'node:fs'
import { getQuery, createError, setHeaders, type H3Event } from 'h3'
import { can,type Identity } from '../../shared/admin'
import { rows } from './cms'
export interface Picture {uuid:string;section:string;member:number;type:string}
export const pictureDir=resolve(process.env.RX_CMS_DIR||'.data','uploads','articles')
export function findPicture(uuid:string){
  if(!/^[a-f0-9-]{36}$/.test(uuid))return
  return rows<Picture>('article_images').find(p=>p.uuid===uuid)
}
export function visible(user:Identity,p:Picture){
  return can(user,p.section)||user.member===p.member&&can(user,p.section,'create')
}
export async function sendPicture(event:H3Event,p:Picture){
  setHeaders(event,{'content-type':p.type,'x-content-type-options':'nosniff','cache-control':'private, no-store','content-security-policy':"default-src 'none'; sandbox"})
  if(useRuntimeConfig(event).public.seededPreview){
    const assets=useStorage('assets:demo')
    const key='articles/'+p.uuid
    const card=getQuery(event).size==='card' ? await assets.getItemRaw<Uint8Array>(key+'.card.webp') : null
    const bytes=card ?? await assets.getItemRaw<Uint8Array>(key)
    if(!bytes)throw createError({statusCode:404})
    return bytes
  }
  const source=resolve(pictureDir,p.uuid)
  let original:Buffer
  try{original=readFileSync(source)}
  catch{throw createError({statusCode:404})}
  if(getQuery(event).size!=='card'||original.length<24000)return original
  // The public handler checks visibility before serving even an existing derivative.
  const path=source+'.card.webp'
  let card:Buffer
  try{card=readFileSync(path)}catch{
    try{
      const {default:sharp}=await import('sharp')
      card=await sharp(original,{limitInputPixels:40000000}).rotate().resize(640,360).webp({quality:78}).toBuffer()
      writeFileSync(path,card,{flag:'wx'})
    }catch{return original}
  }
  setHeaders(event,{'content-type':'image/webp'})
  return card
}
