import { resourceKinds } from './admin'
import type { LocalText } from './registry'
export function supportsDisplay(section:string){
  return [...resourceKinds,'homepage','product','domain','locations','job_posts','profile','milestone','value','reference','document','certification','privacy','safety','ai-example','ai-agent'].includes(section)
}
export interface Display {
  image:string
  alt:LocalText
  title:LocalText
  description:LocalText
}
export interface Illustrated {display?:Display}
export function displayOf(entry:object):Illustrated{
  const data=entry as Record<string,string>
  if(!data.metaTitle&&!data.featured)return {}
  const pair=(k:string)=>({en:data[k]||'',ja:data[k+'Ja']||data[k]||''})
  return {display:{image:(data.featured||'').replace('/api/admin/pictures/','/api/pictures/'),alt:pair('featuredAlt'),title:pair('metaTitle'),description:pair('metaDescription')}}
}
