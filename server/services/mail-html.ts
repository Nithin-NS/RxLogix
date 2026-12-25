import sanitize from 'sanitize-html'
import {convert} from 'html-to-text'
import {renderMail} from '../../shared/mail'

const styles=['background','background-color','color','font','font-family','font-style','font-size','font-weight','letter-spacing','line-height','text-align','text-decoration','text-transform','vertical-align','white-space','display','width','min-width','max-width','height','max-height','border-collapse','border-spacing','border-radius','opacity','word-break','overflow-wrap']
for(const side of ['','-top','-bottom','-left','-right'])for(const prop of ['padding','margin','border'])styles.push(prop+side)
const safeValue=/^(?!.*(?:url|expression|image-set|var)\s*\()[\w\s#%.,'"()+/-]+$/i
const attrs=['style','title','align','valign','bgcolor','width','height','dir','lang','role']
const options:sanitize.IOptions={
  allowedTags:[...sanitize.defaults.allowedTags,'img','center','font','hr','u','s','span','small'],
  allowedAttributes:{'*':attrs,a:['href','target','rel'],img:['src','alt','border'],font:['face','color','size'],table:['border','cellspacing','cellpadding'],td:['colspan','rowspan'],th:['colspan','rowspan','scope']},
  allowedSchemes:['https','http','mailto','tel'],allowedSchemesByTag:{img:['https']},allowProtocolRelative:false,
  allowedStyles:{'*':Object.fromEntries(styles.map(k=>[k,[safeValue]]))},
  nonTextTags:['script','style','textarea','option','noscript','iframe','object','svg','head'],
  transformTags:{a:sanitize.simpleTransform('a',{rel:'noopener noreferrer'})}
}
export function htmlMessage(body:string,data:Record<string,unknown>){
  const escaped=Object.fromEntries(Object.entries(data).map(([k,v])=>[k,String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')]))
  const html=sanitize(renderMail(body,escaped),options)
  return {html,text:convert(html,{wordwrap:false,selectors:[{selector:'img',options:{ignoreHref:true}}]})}
}
