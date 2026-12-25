import { Temporal } from '@js-temporal/polyfill'
export const timeZones=[...new Set(['UTC','Asia/Kolkata',...Intl.supportedValuesOf('timeZone')])]
export function isoTime(value:string){
  // Legacy CMS timestamps were UTC, even when exported without a suffix.
  return /(?:Z|[+-]\d\d:\d\d)$/i.test(value)?value:(value.length===10?value+'T00:00:00Z':value+'Z')
}
export function localDateTime(instant:string,zone:string){
  if(!instant)return ''
  return Temporal.Instant.from(isoTime(instant)).toZonedDateTimeISO(zone).toPlainDateTime().toString({smallestUnit:'minute'})
}
export function toInstant(value:string,zone:string){
  if(!value)return ''
  return Temporal.PlainDateTime.from(value).toZonedDateTime(zone,{disambiguation:'reject'}).toInstant().toString()
}
export function slugify(title:string){
  return title.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').slice(0,95).replace(/^-+|-+$/g,'')||'post'
}
export function publishedPath(section:string,slug:string,workflow='cases'){
  if(['homepage','navigation','footer'].includes(section))return '/'
  if(!slug)return ''
  const directory:Record<string,string>={product:'platform',domain:'solutions',job_posts:'careers',locations:'locations'}
  const folder=directory[section]||(['insights','case-studies','webinars','events','news','podcasts','publications','film'].includes(section)?section:'')
  if(folder)return '/'+folder+'/'+encodeURIComponent(slug)+'/'
  const roots:Record<string,string>={profile:'/leadership/',milestone:'/company/',privacy:'/privacy/?region='+encodeURIComponent(workflow||'global'),safety:'/safety-reporting/',document:'/trust/',certification:'/trust/',value:'/why-rxlogix/',reference:'/regulatory-adoption/','ai-example':'/pvone-ai/','ai-agent':'/pvone-ai/agents/?workflow='+encodeURIComponent(workflow)}
  return roots[section]?roots[section]+(roots[section].includes('?')?'&':'?')+'entry='+encodeURIComponent(slug)+'#'+section+'-'+encodeURIComponent(slug):''
}
