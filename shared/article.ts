// Persist only a constrained document tree. Old unmarked strings remain plain text.
export const articlePrefix='rx-doc:1:'
export const picturePattern=/^\/api\/admin\/pictures\/([a-f0-9-]{36})$/
export function validLink(url:string){
  if(Array.from(url).some(c=>c.charCodeAt(0)<=32||c.charCodeAt(0)===92))return false
  return /^\/(?!\/)/.test(url)||/^#[\w-]+$/.test(url)||(/^(https?:\/\/|mailto:|tel:)/i.test(url)&&URL.canParse(url))
}
export interface Block {
  type:string
  text?:string
  content?:Block[]
  attrs?:Record<string,string|number>
  marks?:{type:string;attrs?:Record<string,string>}[]
}
const supported=['doc','paragraph','heading','blockquote','horizontalRule','bulletList','orderedList','listItem','codeBlock','text','hardBreak','image','table','tableRow','tableCell','tableHeader']
export function parseArticle(value:string):Block{
  if(!value.startsWith(articlePrefix)){
    return {type:'doc',content:value.split(/\r?\n/).map(text=>({type:'paragraph',content:text?[{type:'text',text}]:[]}))}
  }
  let count=0
  function clean(raw:Block,depth:number):Block{
    if(!raw||depth>24||++count>15000||!supported.includes(raw.type))throw Error('Invalid document')
    const {type}=raw
    const out:Block={type}
    const attrs=raw.attrs||{}
    if(type==='text'){
      if(typeof raw.text!=='string'||!raw.text)throw Error('Invalid text')
      out.text=raw.text
      if(raw.marks)out.marks=raw.marks.map(mark=>{
        if(mark.type==='link'){
          const href=mark.attrs?.href
          if(!href||!validLink(href))throw Error('Invalid link')
          return {type:'link',attrs:{href}}
        }
        if(!['bold','italic','underline','strike','highlight','code'].includes(mark.type))throw Error('Invalid format')
        return {type:mark.type}
      })
    }else if(type==='image'){
      const {src,alt,title,width}=attrs
      if(typeof src!=='string'||!picturePattern.test(src)||typeof alt!=='string'||!alt.trim()||alt.length>500)throw Error('Invalid image')
      out.attrs={src,alt,title:typeof title==='string'?title.slice(0,500):'',width:[320,480,720].includes(Number(width))?Number(width):960}
    }else{
      if(type==='heading')out.attrs={level:[2,3,4].includes(Number(attrs.level))?Number(attrs.level):2}
      if(['paragraph','heading'].includes(type)&&['left','right','center','justify'].includes(String(attrs.textAlign)))out.attrs={...out.attrs,textAlign:String(attrs.textAlign)}
      if(type==='orderedList'&&Number.isSafeInteger(attrs.start))out.attrs={start:Number(attrs.start)}
      if(type==='tableCell'||type==='tableHeader')out.attrs={colspan:Math.min(20,Math.max(1,Number(attrs.colspan)||1)),rowspan:Math.min(100,Math.max(1,Number(attrs.rowspan)||1))}
      if(raw.content)out.content=raw.content.map(n=>clean(n,depth+1))
    }
    return out
  }
  const doc=clean(JSON.parse(value.slice(articlePrefix.length)),0)
  if(doc.type!=='doc'||!doc.content?.length)throw Error('Empty document')
  return doc
}
export function encodeArticle(doc:unknown){
  const tree=parseArticle(articlePrefix+JSON.stringify(doc))
  if(!tree.content?.some(n=>n.type!=='paragraph'||n.content?.length))return ''
  return articlePrefix+JSON.stringify(tree)
}
export function articleField(k:string,section:string){
  const key=k.replace(/_ja$/,'')
  return (key==='body'&&section!=='product')||key==='description'||key==='detail_overview'
}
export function pictureIds(doc:Block):string[]{
  if(doc.type==='image')return [String(doc.attrs?.src).split('/').pop()!]
  return doc.content?.flatMap(pictureIds)||[]
}

