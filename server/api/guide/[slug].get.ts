import { demoContent } from '../../../shared/demo'
import {readContent} from '../../services/content'
import {parseArticle,type Block} from '../../../shared/article'
function words(node:Block):string{return node.text||node.content?.map(words).join(node.type==='paragraph'?'':'\n')||''}
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export default defineEventHandler(async event=>{
  const slug=getRouterParam(event,'slug')||''
  const config=useRuntimeConfig(event)
  if(!demoContent(config)||!/^demo-publications-[a-z0-9-]+$/.test(slug))throw createError({statusCode:404})
  const r=(await readContent(config)).find(r=>r.slug===slug&&r.format==='publications'&&r.development)
  if(!r)throw createError({statusCode:404})
  const l=getQuery(event).locale==='ja'?'ja':'en'
  setHeaders(event,{'content-type':'text/html; charset=utf-8','content-disposition':'attachment; filename="'+slug+'-'+l+'.html"','cache-control':'no-store','content-security-policy':"default-src 'none'; sandbox"})
  const title=escape(r.title[l])
  return '<!doctype html><html lang="'+l+'"><meta charset="utf-8"><title>'+title+'</title><main><h1>'+title+'</h1><p>'+escape(r.summary[l])+'</p>'+words(parseArticle(r.body[l])).split(/\n+/).map(p=>'<p>'+escape(p)+'</p>').join('')+'<footer>'+(l==='ja'?'研修用の架空の資料':'Fictional training guide')+'</footer></main></html>'
})
