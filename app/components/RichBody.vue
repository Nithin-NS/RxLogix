<script lang="ts">
import { defineComponent, h, type VNodeChild } from 'vue'
import { articlePrefix,parseArticle,type Block } from '~~/shared/article'
const tags:Record<string,string>={paragraph:'p',blockquote:'blockquote',horizontalRule:'hr',bulletList:'ul',orderedList:'ol',listItem:'li',hardBreak:'br',table:'table',tableRow:'tr',tableHeader:'th',tableCell:'td'}
const marks:Record<string,string>={bold:'strong',italic:'em',strike:'s',code:'code',underline:'u',highlight:'mark'}
export default defineComponent({
  props:{value:{type:String,default:''},preview:Boolean},
  setup(props){
    function render(n:Block):VNodeChild{
      const a=n.attrs||{}
      if(n.type==='text'){
        let text:VNodeChild=n.text
        for(const m of n.marks||[])text=m.type==='link'?h('a',{href:m.attrs?.href,rel:'noopener noreferrer'},[text]):h(marks[m.type]!,[text])
        return text
      }
      const children=n.content?.map(render)||[]
      if(n.type==='image'){
        const src=String(a.src)
        return h('figure',[h('img',{src:props.preview?src:src.replace('/admin/','/'),alt:a.alt,width:a.width,loading:'lazy'}),a.title?h('figcaption',String(a.title)):null])
      }
      if(n.type==='codeBlock')return h('pre',[h('code',children)])
      if(n.type==='table')return h('div',{class:'article-scroll'},[h('table',[h('tbody',children)])])
      if(n.type==='doc')return children
      return h(n.type==='heading'?'h'+a.level:tags[n.type]!,{
        style:a.textAlign?{textAlign:a.textAlign}:undefined,colspan:a.colspan,rowspan:a.rowspan,start:a.start
      },children)
    }
    return ()=>{
      if(!props.value.startsWith(articlePrefix))return h('p',{style:{whiteSpace:'pre-line'}},props.value)
      try{return h('div',{class:'article-copy'},parseArticle(props.value).content!.map(render))}
      catch{return h('p','Content unavailable')}
    }
  }
})
</script>
<style>
.article-copy{max-width:100%;min-width:0;font-size:1.05rem;line-height:1.75;color:inherit;overflow-wrap:anywhere}
.article-copy :is(p,ul,ol,pre,blockquote,figure,table){margin:0 0 1em;font-size:inherit;line-height:inherit}
.article-copy :is(h2,h3,h4){font-size:1.55em;font-weight:650;letter-spacing:-.02em;line-height:1.25;margin:1.2em 0 .55em}
.article-copy h3{font-size:1.3em}.article-copy h4{font-size:1.1em}
.article-copy > :first-child{margin-top:0}
.article-copy strong{font-weight:700}.article-copy em{font-style:italic}
.article-copy ul{list-style:disc;padding-left:1.6em}.article-copy ol{list-style:decimal;padding-left:1.6em}
.article-copy li p{margin:0}.article-copy li{margin:.25em 0}
.article-copy a{color:#145598;text-decoration:underline;text-underline-offset:.16em}
.article-copy blockquote{border-left:3px solid #f56627;padding:.5em 1em;background:#f5f8fb}
.article-copy blockquote p:last-child{margin-bottom:0}
.article-copy pre,.article-copy code{background:#edf2f7;color:#162e47;border-radius:5px;padding:.1em .3em}
.article-copy pre{padding:1em;overflow:auto}
.article-copy hr{border:0;border-top:1px solid #c6d2dd;margin:1.4em 0}
.article-copy img[width]{width:100%;aspect-ratio:16/9;object-fit:contain}
.article-copy img[width="960"]{max-width:min(100%,960px)}
.article-copy img[width="720"]{max-width:min(100%,720px)}
.article-copy img[width="480"]{max-width:min(100%,480px)}
.article-copy img[width="320"]{max-width:min(100%,320px)}
.article-copy img{display:block;max-width:100%;height:auto;margin:1.2em auto .4em;border-radius:6px}
.article-copy figcaption{font-size:.87em;text-align:center;color:#546677}
.article-copy table{width:100%;border-collapse:collapse;table-layout:fixed}
.article-copy :is(td,th){border:1px solid #b9cad8;padding:.55em;vertical-align:top;min-width:4em;text-align:left}
.article-copy th{background:#eef3f7}.article-copy :is(td,th) p{margin:0}
.article-scroll{overflow:auto}
</style>
