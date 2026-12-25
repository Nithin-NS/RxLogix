export type FormRow = Record<string, string | number | boolean | null>
export const groups: {name:string,items:Record<string,string>}[] = [
  {name:'Workspace', items:{overview:'Overview',demo:'Demo requests',registration:'Webinar registrations',careers:'Job inquiries',partner:'Partner inquiries',support:'Support requests',documentRequests:'Document requests'}},
  {name:'Company',items:{job_posts:'Jobs',locations:'Locations',profile:'Leadership',milestone:'Milestones'}},
  {name:'Resources',items:{webinars:'Webinars',events:'Events',podcasts:'Podcasts','case-studies':'Case studies',publications:'Publications',insights:'Blogs (Insights)',news:'News',film:'Brand film'}},
  {name:'Platform',items:{product:'Products',domain:'Domains','ai-agent':'AI agents','ai-example':'AI examples',value:'Value metrics',reference:'References',certification:'Certifications',document:'Documents'}},
  {name:'Library',items:{files:'Files',media_register:'Media register',claims:'Claims',history:'Revision history'}},
  {name:'Settings',items:{timezone:'Time zone',homepage:'Homepage',navigation:'Navigation',footer:'Footer',privacy:'Privacy notices',safety:'Safety guidance',templates:'Email templates',smtp:'SMTP settings',security:'My password'}},
  {name:'Access',items:{users:'Users',roles:'Roles & permissions'}},
]
export const sections:Record<string,string> = Object.assign({},...groups.map(g=>g.items))
export const inbox = Object.keys(groups[0]!.items).slice(1)
export const resourceKinds = Object.keys(groups[2]!.items)
export const settings:Record<string,string[]> = {
  homepage:['hero','intro','explore','film','tasks','taskIntro','domains','domainIntro','intelligence','aiIntro','latest','closing','closingText'],
  navigation:['platform','solutions','ai','interact','company','demo','search','language','menu','close'],
  footer:['tagline','copyright','contact','trust','privacy','cookies','safety'],
}
export const standalone = ['locations','job_posts','claims','media_register','files','history','security','overview',...inbox,...Object.keys(settings)]
export const details:Record<string,string[]> = {
  product:['overview'],profile:['role'],milestone:['date'],privacy:['country'],safety:['contact'],document:['scope'],
  value:['value','unit','scope','contact'],reference:['date','scope','contact'],certification:['date','scope','contact'],
  'ai-agent':['releaseStatus','workflow','product','trigger','input','output','reviewer'],
  'ai-example':['workflow','product','input','output','reviewer','correction','outcome','model','confidence'],
  'case-studies':['challenge','solution','outcome','scope','period','source'],events:['venue','meeting'],
  podcasts:['guest','duration'],news:['releaseStatus'],
}
export function fields(section:string):string[] {
  if(settings[section]) return settings[section]
  if(section==='job_posts') return ['title','status','slug','location','team','description','application_url','title_ja','team_ja','description_ja']
  if(section==='locations') return ['title','status','slug','country','address','description','contact_url','title_ja','country_ja','address_ja','description_ja']
  if(section==='claims') return ['wording','status','scope','baseline','calculation','source','author','reviewer','rights','expires_at']
  if(section==='media_register') return ['title','status','locale','file_id','alt_text','captions_id','poster_id','transcript','rights','restricted','expires_at']
  return ['title','status','slug','summary','body',...(resourceKinds.includes(section)?['author','starts_at','ends_at','time_zone','product','domain','related_ids']:section==='domain'?['product']:[]),
    ...(details[section]||[]).map(k=>'detail_'+k), 'media_id','alt_text','claim_ids','publish_at','expires_at','owner']
}
export const labels:Record<string,string>={detail_overview:'Body',job_posts:'Job',locations:'Location',application_url:'Application URL',contact_url:'Contact URL',hero:'Headline',intro:'Introduction',claim_ids:'Claims',related_ids:'Related resources',media_id:'Media',file_id:'File',poster_id:'Poster',captions_id:'Captions',slug:'URL slug',detail_country:'Region',starts_at:'Date and time',ends_at:'End date and time',time_zone:'Time zone',publish_at:'Publish on',expires_at:'Expires on',ai:'AI menu',demo:'Demo button',explore:'Platform button',film:'Film button'}
export function fieldLabel(key:string):string {
  if(key.endsWith('_ja')) return fieldLabel(key.slice(0,-3))+' (Japanese)'
  const s=key.replace(/^detail_/,'').replaceAll('_',' ').replace(/[A-Z]/g,v=>' '+v.toLowerCase())
  return labels[key]||s.charAt(0).toUpperCase()+s.slice(1)
}
export function translated(key:string) { return ['title','summary','body','author','alt_text'].includes(key) || key.startsWith('detail_') && !['detail_date','detail_product','detail_workflow','detail_country','detail_releaseStatus','detail_value','detail_confidence'].includes(key) }

export interface Identity {name:string; role:string; admin:boolean; permissions:string[]; member:number}
export const actions=['view','create','edit','publish','delete']
export function allowedActions(k:string){
  if(['timezone','smtp','templates','users','roles','overview','history','security'].includes(k))return []
  if(inbox.includes(k))return ['view','delete']
  if(settings[k])return ['view','edit']
  if(k==='files')return ['view','create','delete']
  return actions
}
export const assignable=Object.keys(sections).filter(k=>allowedActions(k).length)
export function can(user:Identity|undefined,section:string,action='view'){
  return !!user&&(user.admin||section==='security'||user.permissions.includes(section+'.'+action))
}

export function deletable(k:string){
  return Object.hasOwn(sections,k)&&!settings[k]&&!['history','security','overview','timezone','smtp','templates'].includes(k)
}
