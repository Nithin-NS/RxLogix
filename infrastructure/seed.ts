import { initialized, put, rows, cms } from '../server/services/cms'
import { getResources } from '../shared/resources'
import { products, domains } from '../shared/registry'
import { developmentCompany } from '../shared/company'
import { seedExamples } from './seed-examples'

if (process.env.NUXT_PUBLIC_ENVIRONMENT === 'production') throw new Error('Development fixtures only')
if (initialized()) {
  console.log('Keeping existing website records.')
} else {
cms().exec('BEGIN IMMEDIATE')
try {
async function seedRecord(record: Record<string,unknown>){put('content_items',record)}
for (const r of getResources(true)) for (const locale of ['en','ja'] as const)
  await seedRecord({ translation_key: r.slug, slug: r.slug, kind: 'resource', locale, title: r.title[locale], summary: r.summary[locale], body: r.body[locale],
    status: 'published', owner: 'development', revision: 1, reviewed_at: '2025-01-01T00:00:00Z', publish_at: '2025-01-01T00:00:00Z',
    development: true, claim_ids: [], related_ids: [], details: r.details?.[locale] || {}, product: r.product, domain: r.domain, starts_at: r.date, ends_at: r.end || null,
    time_zone: r.timeZone, author: r.author[locale], format: r.format })
for (const p of products) for (const locale of ['en','ja'] as const)
  await seedRecord({ translation_key: p.slug, slug: p.slug, kind: 'product', locale, title: p.name, summary: p.benefit[locale], body: p.steps.map(s => s[locale]).join('\n'), status: 'draft', owner: 'Product', revision: 1, development: true })
for (const d of domains) for (const locale of ['en','ja'] as const)
  await seedRecord({ translation_key: d.slug, slug: d.slug, kind: 'domain', locale, title: d.name[locale], summary: d.description[locale], body: d.example[locale], status: 'draft', owner: 'Product', revision: 1, development: true, product: d.product })
for (const entry of developmentCompany) for (const locale of ['en','ja'] as const)
  await seedRecord({ translation_key: entry.slug, slug: entry.slug, kind: entry.kind, locale, title: entry.title[locale],
    summary: entry.title[locale], body: entry.body[locale], details: entry.details[locale], status: 'published',
    owner: 'Development', revision: 1, reviewed_at: '2025-01-01T00:00:00Z', development: true, claim_ids: [] })

for(const kind of ['office','job'])for(const e of developmentCompany.filter(v=>v.kind===kind)){
  const en=e.details.en, ja=e.details.ja
  put(kind==='job'?'job_posts':'locations',{title:e.title.en,title_ja:e.title.ja,description:e.body.en,description_ja:e.body.ja,
    legacy_slug:e.slug,status:'published',country:en.country,country_ja:ja.country,team:en.team,team_ja:ja.team,
    location:rows('locations').find(r=>r.country===en.country)?.id})
}
await seedExamples(seedRecord)
put('migration',{id:1})
cms().exec('COMMIT')
} catch(error){cms().exec('ROLLBACK');throw error}
}

import { atomic, getRow } from '../server/services/cms'
import { inbox, settings } from '../shared/admin'
import { ui } from '../shared/ui'
if(!getRow('dashboard_examples',1))atomic(()=>{
  const author=put('roles',{title:'Author',permissions:'insights.create'})
  put('roles',{title:'Careers editor',permissions:['locations','job_posts'].flatMap(k=>['view','create','edit','publish'].map(a=>k+'.'+a)).join(',')})
  put('roles',{title:'Blog editor',permissions:'insights.view,insights.create,insights.edit,insights.publish'})
  put('members',{username:'sample.author',role:author.id,active:false,hash:null})
  const topics:Record<string,string>={demo:'Explore PV Signal',registration:'Workflow review webinar',careers:'Workflow editor opening',partner:'Training partnership',support:'Sample account access',documentRequests:'Validation plan'}
  inbox.forEach((section,i)=>put('sample_inbox',{section,name:'Sample · '+topics[section],email:section.toLowerCase()+'@example.test',
    reference:'SAMPLE-'+(101+i),organization:'Example Training',message:topics[section],received:'2025-03-12T12:00:00Z',delivery:'Example only · never sent'}))
  for(const [section,keys] of Object.entries(settings)){
    if(getRow(section,1))continue
    const record:Record<string,unknown>={id:1}
    for(const lang of ['en','ja'] as const){
      const base:Record<string,unknown>={...ui(lang),trust:lang==='en'?'Trust Center':'トラストセンター',tagline:lang==='en'?'Technology for drug safety.':'医薬品の安全性を支える技術。',copyright:'© RxLogix'}
      for(const k of keys)record[k+(lang==='ja'?'_ja':'')]=base[k]
    }
    put(section,record)
  }
  for(const r of rows('content_items')){
    if(r.status!=='draft'||!r.development||r.revision!==1||r.owner!=='Product')continue
    const lang=r.locale==='ja'?'ja':'en'
    const product=products.find(p=>p.slug===r.slug)
    const domain=domains.find(d=>d.slug===r.slug)
    if((r.kind==='product'&&product&&r.summary===product.benefit[lang]&&r.body===product.steps.map(s=>s[lang]).join('\n'))||
       (r.kind==='domain'&&domain&&r.summary===domain.description[lang]&&r.body===domain.example[lang]))
      put('content_items',{...r,status:'published',reviewed_at:new Date().toISOString()})
  }
  put('dashboard_examples',{id:1})
})
