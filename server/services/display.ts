import {parseArticle,type Block} from '../../shared/article'
import type {FormRow} from '../../shared/admin'
function text(node:Block):string{
  return node.text||node.content?.map(text).join(node.type==='paragraph'?'':' ')||''
}
export function displayFields(data:FormRow){
  const out:FormRow={featured:String(data.featured||'')}
  for(const lang of ['','Ja']){
    const get=(k:string)=>String(data[k+(lang?'_ja':'')]||data[k]||'').trim()
    const title=get('title')||get('hero')
    const body=get('summary')||get('intro')||get('description')||get('detail_overview')||get('body')||get('address')||title
    const plain=text(parseArticle(body)).replace(/\s+/g,' ').trim()
    for(const key of ['seoTitle','seoDescription','featuredAlt']){
      out[key+lang]=String(data[key+lang]||'').trim()
    }
    out['metaTitle'+lang]=out['seoTitle'+lang]||title+' | RxLogix'
    out['metaDescription'+lang]=out['seoDescription'+lang]||[...plain].slice(0,160).join('')||title
  }
  return out
}
