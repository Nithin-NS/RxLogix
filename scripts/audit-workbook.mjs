import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {products,domains} from '../shared/registry.ts'
import {publicPaths} from '../shared/routes.ts'
import {rows} from '../server/services/cms.ts'
const origin=process.env.PLAYWRIGHT_BASE_URL||'http://127.0.0.1:3000'
const req=JSON.parse(readFileSync('docs/requirements-source.json','utf8').replace(/^\uFEFF/,''))
const checks=JSON.parse(readFileSync('docs/local-checks.json','utf8'))
const samples=JSON.parse(readFileSync('docs/demo-load.json','utf8')).results
const tracker=readFileSync('docs/requirements.md','utf8').split('\n').filter(l=>/^\| [A-Z]+-\d+ /.test(l)).map(l=>l.slice(2,-2).split(' | '))
assert.equal(new Set(req.map(r=>r.id)).size,113)
assert.equal(tracker.length,113)
const api=async path=>{
 const r=await fetch(origin+'/api/'+path)
 assert.equal(r.status,200,path)
 return r.json()
}
const resources=await api('content'),company=await api('company')
const listings=company.filter(e=>['job','office'].includes(e.kind)).map(e=>'/'+(e.kind==='job'?'careers':'locations')+'/'+e.slug+'/')
const pages=new Set([...publicPaths(resources),...listings,'/confirmation/',...req.map(r=>r.path).filter(p=>p.startsWith('/')&&p!=='/ja/')])
const paths=[...pages].flatMap(p=>[p,'/ja'+p])
const results=new Map()
const leads=[],links=new Set(),metadata=[]
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/&[a-z0-9#]+;/gi,' ').trim().replace(/\s+/g,' ')
const errors=[]
async function batch(list,check){
 const queue=[...list]
 await Promise.all(Array.from({length:3},async()=>{
   while(queue.length){
     const path=queue.shift()
     try{await check(path)}catch(e){errors.push([path,e.message.slice(0,160)])}
   }
 }))
}
await batch(paths,async path=>{
 const res=await fetch(origin+path)
 assert.equal(res.status,200,path)
 const html=await res.text()
 const head=html.split('</head>')[0]
 const prefix=path.replace(/^\/ja\//,'/')
 for(const lang of ['en','ja']){
   const tag=[...head.matchAll(/<link [^>]*>/g)].find(m=>m[0].includes('hreflang="'+lang+'"'))?.[0]
   assert.equal(new URL(tag?.match(/href="([^"]+)"/)?.[1]||origin).pathname,lang==='ja'?'/ja'+prefix:prefix,'alternate '+path)
 }
 const title=head.match(/<title[^>]*>(.*?)<\/title>/)?.[1]
 const description=head.match(/<meta [^>]*name="description"[^>]*content="([^"]+)"/)?.[1]
 const schemas=[...head.matchAll(/<script [^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(m=>JSON.parse(m[1]))
 if(!path.endsWith('/confirmation/'))assert.ok(schemas.some(s=>s['@type']==='WebPage'&&s.name&&new URL(s.url).pathname===path&&s.inLanguage===(path.startsWith('/ja/')?'ja':'en')),'WebPage schema')
 metadata.push({path,title,description,schemas:schemas.length,alternate:head.includes('hreflang="ja"')&&head.includes('hreflang="en"')})
 for(const a of html.matchAll(/<a [^>]*href="(\/[^"]*)"/g)){
   const url=new URL(a[1],origin)
   if(url.origin===origin&&!url.pathname.startsWith('/api/'))links.add(url.pathname)
 }
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1]||''
 assert.ok(main.includes('<h1'),path+' heading')
 const base=path.replace(/^\/ja\//,'/')
 if(!path.startsWith('/ja/')){
   for(const match of main.matchAll(/<(p|div) [^>]*class="[^"]*\blead\b[^"]*"[^>]*>([\s\S]*?)<\/\1>/g)){
     const intro=plain(match[2])
     if(intro)leads.push({path,words:intro.split(' ').length})
   }
 }
 const product=products.find(p=>base==='/platform/'+p.slug+'/')
 const domain=domains.find(d=>base==='/solutions/'+d.slug+'/')
 if(product){
   assert.ok(main.includes('request-a-demo/?product='+product.slug),'demo product')
   assert.ok(main.includes('workflow-step'),'workflow')
   assert.ok(main.includes('tour-title')&&main.includes('0:40'),'guided transcript')
 }
 if(domain){
   assert.ok(main.includes('request-a-demo/?domain='+domain.slug),'demo domain')
   assert.ok(main.includes('/platform/'+domain.product+'/'),'mapped module')
   assert.ok(main.includes('training record')||main.includes('架空の研修事例'),'regional example')
 }
 if(base==='/')assert.equal((main.match(/class="stat-link"/g)||[]).length,4)
 if(base==='/news/'||base==='/events/'){
   const dates=[...main.matchAll(/<time datetime="([^"]+)/g)].map(m=>Date.parse(m[1]))
   assert.ok(dates.length>1&&dates.slice(1).every((d,i)=>base==='/news/'?dates[i]>=d:dates[i]<=d),'date order')
 }
 if(base==='/request-a-demo/')assert.ok(!main.includes('type="file"')&&main.includes('type="email"'),'form fields')
 if(base.startsWith('/insights/demo-')||base.startsWith('/news/demo-'))assert.ok(main.includes('page-cover'),'featured image')
 results.set(path,true)
})
console.log('Checked',paths.length,'public URLs',errors.slice(0,5))
const extra=[...links].filter(p=>!results.has(p))
await batch(extra,async path=>{const res=await fetch(origin+path);assert.equal(res.status,200);await res.body?.cancel()})
assert.ok(leads.length>100 && leads.every(l=>l.words<=30),'Intro length')
assert.ok(metadata.every(m=>m.path.endsWith('/confirmation/') || m.title&&m.description&&m.schemas&&m.alternate),'SEO metadata')
const detail={leads,metadata,linkCount:links.size,extra,errors}
writeFileSync('output/crawl.json',JSON.stringify(detail,null,2))
console.log('Introductions',leads.length,leads.filter(l=>l.words>30).slice(0,5),'links',links.size,'extra',extra.slice(0,5),'errors',errors.slice(0,5))
console.log('Missing metadata',metadata.filter(m=>!m.title||!m.description||!m.alternate||!m.schemas).map(m=>m.path).slice(0,8))
const sitemap=await (await fetch(origin+'/sitemap.xml')).text()
assert.ok(sitemap.includes('<urlset')&&!sitemap.includes('/admin/')&&!sitemap.includes('/api/')&&!sitemap.includes('/confirmation/')&&!sitemap.includes('/preview/'))
assert.ok(resources.filter(r=>r.development).every(r=>!sitemap.includes('/'+r.slug+'/')))
const missing=await fetch(origin+'/platform/not-a-real-product/')
assert.equal(missing.status,404)
const files=resources.filter(r=>r.display?.image).map(r=>r.display.image)
const guides=resources.filter(r=>r.slug.startsWith('demo-publications-')).flatMap(r=>['en','ja'].map(l=>'/api/guide/'+r.slug+'?locale='+l))
await batch([...files,...guides],async p=>{
 const response=await fetch(origin+p)
 assert.equal(response.status,200)
 if(p.includes('/guide/'))assert.ok((await response.text()).includes('<main>'))
 else assert.ok((await response.arrayBuffer()).byteLength>100)
})
for(const term of ['PVR','PVCM','aggregate reporting','PV Reprots']){
 const matches=await api('search?locale=en&q='+encodeURIComponent(term))
 assert.ok(matches.slice(0,3).some(r=>r.path==='/platform/'+(term==='PVCM'?'pv-case-management':'pv-reports')+'/'),term)
}
const inventories={}
for(const r of rows('content_items').filter(r=>r.locale==='en'&&!['job','office'].includes(r.kind))){
 const k=r.format||r.kind
 const v=inventories[k]??=[0,0]
 v[0]++;if(r.status==='published')v[1]++
}
for(const k of ['locations','job_posts','files','media_register','members','roles','claims']){
 const all=rows(k)
 inventories[k]=[all.length,['locations','job_posts'].includes(k)?all.filter(r=>r.status==='published').length:'—']
}
for(const [k,list] of Object.entries(Object.groupBy(rows('sample_inbox'),r=>r.section)))inventories['Inbox · '+k]=[list.length,'—']
const lines=[],counts={}
for(const r of req){
 const t=tracker.find(v=>v[0]===r.id)
 assert.ok(t&&t[1]===r.feature&&t[2]===r.priority,r.id)
 const sources=t[3].split('; ').filter(p=>p.includes('/'))
 assert.ok(sources.length&&sources.every(p=>existsSync(p)),r.id+' source')
 const route=r.path.startsWith('/')?r.path.replace(/^\/ja\//,'/'):null
 let evidence=route?(results.has(route)&&results.has('/ja'+route)?'EN/JA pages and headings':'Route check failed'):r.path==='Unknown URL'?'HTTP 404 confirmed':'Source review only'
 if(route&&evidence==='Route check failed')errors.push([r.id,r.path])
 if(evidence.startsWith('EN/JA')){
  if(r.id.startsWith('MOD-'))evidence+=' + workflow and demo parameter'
  if(r.id.startsWith('DOM-'))evidence+=' + mapped product and demo parameter'
  if(['RES-04','RES-08'].includes(r.id))evidence+=' + date order'
  if(r.id==='RES-07')evidence+=' + '+guides.length+' localized HTML downloads'
 }
 if(['UTI-01','USA-08'].includes(r.id))evidence='Search ranking checked for four queries'
 if(checks[r.id])evidence=checks[r.id]
 if(r.id==='NAV-07')evidence=leads.length+' English lead paragraphs ≤30 words and keyboard disclosure test'
 if(r.id==='DEL-04')evidence=links.size+' distinct internal page and file paths'
 if(r.id==='DEL-03')evidence='Titles, descriptions, reciprocal language links, WebPage schema and sitemap exclusions'
 if(r.id==='DEL-07')evidence='Mobile load test, '+samples.filter(s=>s.pass).length+' of '+samples.length+' medians under 3 seconds'
 if(r.id==='NAV-06')evidence='Public layouts, motion and reduced motion tested'
 if(r.id==='PLA-05')evidence='14 product pages and demo parameters in both languages'
 if(r.id==='HOM-03')evidence+=' + four statistic links'
 if(r.id==='RES-06')evidence+=' + article covers'
 counts[t[5]]=(counts[t[5]]||0)+1
 lines.push('| '+[r.id,r.acceptance,evidence,t[5],t[7]].map(v=>v.replaceAll('|','/').replace(/\s+/g,' ')).join(' | ')+' |')
}
console.log({counts,inventories,errors})
assert.equal(errors.length,0)
writeFileSync('docs/workbook-audit.md',[
 '# Workbook verification','',
 'Source is the Requirements sheet in RxLogix_Website_Requirements.xlsx. The 113 IDs, priorities, feature names and implementation file references were checked against the [tracker](requirements.md). The workbook was opened read-only. The implementation status reflects local coverage. The evidence column names the scope of the automated or source check. It does not certify untested criteria or client acceptance. See [test evidence](test-evidence.md) for browser checks and limitations.','',
 'The local crawl checked '+paths.length+' English and Japanese pages, '+files.length+' image references, '+guides.length+' field guide downloads and an unknown route.','',
 ...Object.entries(counts).map(([k,v])=>'- '+k+' — '+v),'',
 '## Development inventory','','Counts are per record, excluding Trash and separate Japanese translations. Job and office counts use the current dashboard collections. The published column records editorial status. Additional publication gates remain in force. Inbox counts include only fictional messages.','',
 '| Collection | Records | Published |','|---|---:|---:|',...Object.entries(inventories).map(([k,v])=>'| '+k+' | '+v.join(' | ')+' |'),'',
 '## Requirement checks','','| ID | Workbook acceptance criterion | Local check | Implementation status | Remaining work |','|---|---|---|---|---|',...lines,''
].join('\n'))
