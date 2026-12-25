import {fork,type ChildProcess} from 'node:child_process'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {createError} from 'h3'
import {articlePrefix,parseArticle,encodeArticle,type Block} from '../../shared/article'
import {fields,settings,standalone,translated,type FormRow} from '../../shared/admin'

let worker:ChildProcess|undefined
let idle:ReturnType<typeof setTimeout>|undefined
let serial=0
let chain=Promise.resolve()
const digest=(text:string)=>createHash('sha256').update(text).digest('hex')
function infer(parts:string[]){
  if(!parts.length)return Promise.resolve<string[]>([])
  const job=chain.then(()=>new Promise<string[]>((ok,fail)=>{
    clearTimeout(idle)
    const root=process.env.RX_TRANSLATOR_ROOT||process.cwd()
    const proc=worker??=fork(resolve(root,'scripts/translate.mjs'),[],{cwd:root,execArgv:[],stdio:['ignore','ignore','inherit','ipc']})
    const id=++serial
    function clean(){
      clearTimeout(timeout)
      proc.off('error',cancel);proc.off('exit',cancel);proc.off('message',receive)
    }
    function cancel(){
      clean();worker=undefined;proc.kill()
      fail(createError({statusCode:503,statusMessage:'Local translation failed. Retry or enter Japanese manually before publishing.'}))
    }
    function receive(data:{id:number;result:string[]}){
      if(data.id!==id)return
      if(!data.result||data.result.length!==parts.length)return cancel()
      clean()
      idle=setTimeout(()=>{proc.kill();worker=undefined},180000)
      ok(data.result)
    }
    const timeout=setTimeout(cancel,240000)
    proc.on('message',receive);proc.once('exit',cancel);proc.once('error',cancel)
    proc.send({id,parts})
  }))
  chain=job.then(()=>{},()=>{})
  return job
}
export function translatable(section:string){
  const keys=fields(section)
  if(settings[section])return keys
  if(standalone.includes(section))return keys.filter(k=>k.endsWith('_ja')).map(k=>k.slice(0,-3))
  return keys.filter(k=>translated(k)&&!['detail_date','detail_contact','detail_meeting'].includes(k))
}
export async function japanese(section:string,record:FormRow,replace=false,prior?:FormRow){
  const source=new Set<string>()
  const setters:((translations:Map<string,string>)=>void)[]=[]
  const out:Record<string,string>={}
  const generated:Record<string,string>=JSON.parse(String(prior?.auto_ja||'{}'))
  function plan(text:string,set:(s:string)=>void){
    const chunks=text.split(/(\r?\n|https?:\/\/[^\s]+|[\w.+-]+@[\w.-]+\.[A-Za-z]+|(?<=[.!?])\s+)/g).flatMap(part=>{
      if(!part.trim()||/^(https?:|\S+@\S+)/.test(part))return [part]
      return part.match(/.{1,280}(?:\s+|$)|.{1,280}/gu)||[]
    })
    for(const part of chunks){
      const t=part.trim()
      if(/[a-zA-Z]/.test(t)&&!/^https?:|^\S+@\S+$/.test(t))source.add(t)
    }
    setters.push(map=>set(chunks.map(s=>s.replace(/^(\s*)(.*?)(\s*)$/s,(_,a,t,b)=>a+(map.get(t)??t)+b)).join('')))
  }
  function walk(n:Block){
    if(n.type==='codeBlock'||n.marks?.some(m=>m.type==='code'))return
    if(n.text)plan(n.text,s=>n.text=s)
    if(n.type==='image')for(const key of ['alt','title']){
      const text=n.attrs?.[key]
      if(typeof text==='string'&&text)plan(text,s=>n.attrs![key]=s)
    }
    n.content?.forEach(walk)
  }
  for(const k of translatable(section)){
    const field=k+'_ja'
    const en=String(record[k]||'').trim()
    const ja=String(record[field]||'').trim()
    if(k==='author'&&ja&&!replace)continue
    const previous=String(prior?.[k]||'').trim()
    const auto=generated[k]===digest(ja)||(!generated[k]&&previous===ja)
    if(!replace&&ja&&ja!==en&&!(auto&&previous!==en))continue
    if(!en){if(auto&&previous)out[field]='';continue}
    if(en.startsWith(articlePrefix)){
      const tree=parseArticle(en)
      walk(tree)
      setters.push(()=>out[field]=encodeArticle(tree))
    }else plan(en,s=>out[field]=s)
  }
  const parts=[...source]
  if(parts.join('').length>50000)throw createError({statusCode:400,statusMessage:'Translate sections of up to 50000 characters at a time or enter Japanese manually'})
  const result=await infer(parts)
  const translations=new Map(parts.map((p,i)=>[p,result[i]!]))
  setters.forEach(set=>set(translations))
  for(const [k,v] of Object.entries(out))generated[k.slice(0,-3)]=digest(v)
  return {out,metadata:JSON.stringify(generated)}
}
