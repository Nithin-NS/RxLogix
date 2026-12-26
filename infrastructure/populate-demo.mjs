import {refreshStock} from './refresh-stock.mjs'
import {randomUUID} from 'node:crypto'
import {copyFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {atomic,cms,getRow,put,rows,initialized} from '../server/services/cms.ts'
import {inbox} from '../shared/admin.ts'
import {products} from '../shared/registry.ts'
import {displayFields} from '../server/services/display.ts'
import {topics,people} from './demo-topics.mjs'
import {cover} from './demo-covers.mjs'

if(['production','staging'].includes(process.env.NUXT_PUBLIC_ENVIRONMENT)||process.env.NODE_ENV==='production')throw Error('Local development only')
if(!initialized())throw Error('Run npm run seed first')
const root=resolve(process.env.RX_CMS_DIR||'.data')
const directory=resolve(root,'uploads/articles')
const edition='editorial_demo_v1'
const now=new Date(process.env.RX_DEMO_DATE || Date.now())
const date=days=>new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+days,14)).toISOString()
const formats=['insights','news','events','webinars','case-studies','publications','podcasts']
const names=['Case matching','Periodic reporting','Signal monitoring','Device service history','Exchange monitoring','Quality sampling','Product mapping','Review queues','Document publishing','Partner calendars']
const jpNames=['症例照合','定期報告','シグナル監視','機器の修理履歴','送受信の確認','品質サンプリング','製品名の対応付け','確認待ちリスト','文書発行','提携先カレンダー']
const changes=['Linked source view','Cutoff timestamp export','Regional trend filter','Service ticket lookup','Receipt status dashboard','Sampling rule history','Local label search','Assignee filter','Appendix comparison','Holiday calendar overlay']
const changesJa=['原資料の関連表示','締切日時の出力','地域別推移フィルター','修理記録検索','受領状況の一覧','抽出条件の履歴','現地製品名検索','担当者フィルター','付録比較','休日の重ね合わせ']
const expires_at=date(730)
const orgs=['Juniper','Fieldstone','Northwind','Brookmere','Seabright','Willowbank','Clearwater','Maple Hill','Oakridge','Silver Creek']
const local=(a,b)=>[a,b]
function render(i,format,ja){
 const [,product,,en,jp]=topics[i]
 const [title,problem,review,result,question]=(ja?jp:en).split('|')
 const topic=(ja?jpNames:names)[i],change=(ja?changesJa:changes)[i]
 const p=products.find(p=>p.slug===product).name
 const person=people[i][+ja],city=people[i][ja?3:2]
 const guest=people[(i+1)%10][+ja]
 const session=ja?'実習では架空の記録を使い、判断の理由と引継ぎの内容を確認します。':'Bring the review team to compare two fictional records. We will walk through the decision and leave time for questions.'
 const take=ja?'振り返り':'For your next review'
 const data={
 insights:[title,problem,[question,review,result,take+'\n'+(ja?'同僚に判断の根拠を説明し、元の記録から手順を再現できるか確認します。':'Ask a colleague to repeat the check from the saved record. If they need an explanation, add the missing context to the handoff.')]],
 news:[ja?p+' の更新情報：'+change:p+' update: '+change,ja?topic+'の研修用環境に新しい操作例を追加しました。':'The training workspace now includes a '+change.toLowerCase()+' exercise for '+topic.toLowerCase()+'.',[problem,review,ja?'研修用の例であり、製品の提供予定を示すものではありません。':'This exercise is part of the fictional release calendar. It does not describe a commercial product release.'],{releaseStatus:'released'}],
 events:[ja?city+'で学ぶ'+topic:city+' workshop: '+topic,question,[session,problem,review],{venue:city+(ja?'・研修センター':' training studio')}],
 webinars:[ja?topic+'のオンライン実演':'Live review: '+topic,problem,[session,review,(ja?'進行：':'Led by ')+person+' · '+p]],
 'case-studies':[ja?topic+'の改善事例':orgs[i]+' team: '+topic,problem,[question,ja?'本事例は架空のチームによる研修記録です。':'The team tested the change with a second reviewer before describing it in their handover notes.'],{challenge:problem,solution:review,outcome:result,scope:ja?'研修チーム':'Fictional review team',period:ja?'4週間':'Four weeks',source:ja?'研修記録':'Simulation notes'}],
 publications:[ja?topic+'の確認手順':topic+' field guide',question,[problem,'1. '+review,'2. '+(ja?'判断の根拠となる原資料と担当者を記録します。':'Record the source, the decision and the person who checked it.'),'3. '+(ja?'次の結果と比較します。':'Compare your decision with the worked example.'),result]],
 podcasts:[ja?topic+'を語る：'+guest:'In conversation with '+guest+' on '+topic.toLowerCase(),question,[person+' — '+problem,guest+' — '+review,person+' — '+question,guest+' — '+result],{guest,duration:ja?'書き起こし版':'Transcript edition'}]
 }
 const [headline,summary,paragraphs,details={}]=data[format]
 return {title:headline,summary,body:paragraphs.join('\n\n'),details,author:person}
}
function populate(images){
 refreshStock()
 const existing=rows('content_items')
 const seen=new Set(cms().prepare('SELECT data FROM records WHERE section=?').all('content_items').map(r=>JSON.parse(r.data).translation_key))
 const total=k=>existing.filter(r=>r.locale==='en'&&(r.format||r.kind)===k).length
 const add=(k,i)=>i<Math.min(10,15-total(k))
 function pair(kind,slug,parts,extra={}){
  if(seen.has(slug))return
  const [en,ja]=parts
  const meta=displayFields({...en,title_ja:ja.title,summary_ja:ja.summary,body_ja:ja.body,...extra})
  parts.forEach((part,index)=>put('content_items',{translation_key:slug,slug,kind,locale:index?'ja':'en',summary:part.title,body:'',details:{},revision:1,owner:'Editorial studio',development:true,status:'published',claim_ids:[],reviewed_at:now.toISOString(),publish_at:date(-365),...part,...extra,...meta}))
  seen.add(slug)
 }
 const role=rows('roles').find(r=>r.title==='Author')
 const members=rows('members').length
 const counts=Object.fromEntries(['locations','job_posts','claims','media_register'].map(k=>[k,rows(k).length]))
 const baseline=rows('sample_inbox')
 for(const [i,[key,product,domain,en,jp]] of topics.entries()){
  const [name,jaName,city,jaCity,country,jaCountry,job,jaJob,team,jaTeam]=people[i]
  const productName=products.find(p=>p.slug===product).name
  const short=names[i].toLowerCase()
  const citySlug=city.toLowerCase()
  const user='demo.'+name.toLowerCase().replace(' ','.')
  if(role&&members+i<15&&!rows('members').some(m=>m.username===user))put('members',{username:user,byline:name,role:role.id,hash:null,active:false})
  let office=rows('locations').find(o=>o.slug==='studio-'+citySlug)
  if(!office&&counts.locations+i<15)office=put('locations',{title:city+' studio',title_ja:jaCity+'拠点',country,country_ja:jaCountry,slug:'studio-'+citySlug,development:true,status:'published',address:city+', '+country,address_ja:jaCountry+'・'+jaCity,
   description:'The '+city+' team coordinates '+short+' workshops and remote onboarding for '+productName+'. Visits are by appointment in this training scenario.',
   description_ja:jaCity+'チームは'+jpNames[i]+'の研修とオンライン導入支援を担当します。架空の研修拠点です。'})
  if(office&&counts.job_posts+i<15&&!rows('job_posts').some(j=>j.slug===key+'-specialist'))put('job_posts',{slug:key+'-specialist',title:job,title_ja:jaJob,location:office.id,team,team_ja:jaTeam,development:true,status:'published',
    description:'Full time · Hybrid · '+city+'\n\nJoin the '+team+' team to manage '+short+' for '+productName+'. Your first project will address a familiar problem. '+en.split('|')[1]+'\n\nWhat you will do\n'+en.split('|')[2]+' Share your findings in the weekly team review.\n\nExperience\nBring experience in '+short+', clear written communication and a practical example of working across teams.',
    description_ja:'正社員・ハイブリッド勤務・'+jaCity+'\n\n'+jaTeam+'チームで'+productName+'の'+jpNames[i]+'を担当します。'+jp.split('|')[1]+'\n\n担当業務\n'+jp.split('|')[2]+'週次会議で結果を共有します。\n\n応募条件\n'+jpNames[i]+'の経験、文書作成能力、部門間の協働経験を求めます。'})
  for(const [j,format] of formats.entries()){
   if(!add(format,i))continue
   const event=['events','webinars'].includes(format)
   const starts_at=date(event?5+i*12+j*3:-(2+i*8+j))
   const parts=[render(i,format,false),render(i,format,true)]
   const media={}
   if(['insights','news'].includes(format)){
    const uuid=randomUUID()
    if(process.env.RX_DEMO_DATE){
     // Keep the reference artwork and cached thumbnails identical across Windows and Linux.
     const base=resolve('infrastructure/fixtures/demo-art','demo-'+format+'-'+key)
     copyFileSync(base+'.webp',resolve(directory,uuid))
     copyFileSync(base+'.card.webp',resolve(directory,uuid+'.card.webp'))
    }else writeFileSync(resolve(directory,uuid),images[i][format],{flag:'wx'})
    put('article_images',{uuid,section:format,type:'image/webp',member:0})
    media.featured='/api/admin/pictures/'+uuid
    media.featuredAlt=names[i]+' · '+productName
    media.featuredAltJa=jpNames[i]+'・'+productName
   }
   pair('resource','demo-'+format+'-'+key,parts,{format,product,domain,starts_at,publish_at:event?date(-14):starts_at,
     ends_at:event?new Date(Date.parse(starts_at)+3600000).toISOString():null,time_zone:'UTC',...media})
  }
  const parts=local(en,jp).map((s,j)=>{
   const [,problem,review,result,question]=s.split('|')
   const topic=j?jpNames[i]:names[i],person=j?jaName:name,position=j?jaJob:job
   const group=products.find(p=>p.slug===product).group
   const workflow=group==='data'?'reports':group
   const details={workflow,product:group==='data'?'pv-reports':product,input:problem,output:review,reviewer:position}
   return {
    profile:{title:person,body:j?jaCity+'で'+topic+'を担当し、研修チームとともに業務の改善を進めています。':person+' leads '+short+' training in '+city+'. The team’s current workshop asks a practical question. '+question,details:{role:position}},
    milestone:{title:(2016+i)+' · '+(j?jaCity+'で'+topic+'研修を開始':city+' launched a '+short+' workshop'),body:result,details:{date:(2016+i)+'-06-01'}},
    document:{title:topic+(j?'の検証計画':' validation plan'),body:review,details:{scope:productName}},
    'ai-agent':{title:topic+(j?'支援':' review assistant'),body:question,details:{...details,trigger:problem}},
    'ai-example':{title:topic+(j?'の判断記録':' decision record'),body:question,details:{...details,model:'Training model 1.'+i,confidence:0.7+i/100,correction:review,outcome:result}},
    value:{title:topic+(j?'のレビュー件数':' review volume'),body:question,details:{scope:productName,unit:j?'研修記録':'training records',value:12+i}},
    reference:{title:orgs[i]+' · '+topic,body:result,details:{scope:j?'架空の評価演習':'Fictional evaluation exercise'}},
    certification:{title:topic+(j?'の証跡確認':' evidence checklist'),body:j?'対象範囲と発行者を確認します。認証取得を示すものではありません。':'Check issuer, validity period and applicable scope for '+short+'. No certification is asserted.',details:{scope:productName}},
    privacy:{title:topic+(j?'のデータ取扱い':' data handling'),body:j?'演習に必要な項目と保管期間を確認します。':'Review which fields the '+short+' exercise needs and who can access the training records.',details:{country:['global','jp','eu'][i%3]}},
    safety:{title:topic+(j?'の引継ぎ訓練':' handoff rehearsal'),body:j?'架空の参照番号のみを使用して引継ぎを確認します。':'Rehearse the '+short+' handoff with a fictional reference. Keep patient information out of the training system.',details:{}}
   }
  })
  for(const kind of Object.keys(parts[0])){
   const draft=!['profile','milestone','document'].includes(kind)
   if(add(kind,i))pair(kind,'demo-'+kind+'-'+key,parts.map(v=>v[kind]),draft?{status:'draft',expires_at}:{})
  }
  if(counts.claims+i<15)put('claims',{wording:names[i]+' review volume in the training exercise',scope:productName,baseline:'One training batch',calculation:'Count unique reviewed records by batch',source:'Training ledger '+key,rights:false,author:name,reviewer:people[(i+1)%10][0],status:'draft',expires_at})
  if(i<2&&counts.media_register+i<15){
   const file=rows('files').find(f=>f.type==='text/vtt'&&f.filename_download==='webinar-'+(i?'ja':'en')+'.vtt')
   if(file)put('media_register',{title:'Signal review captions · '+(i?'Japanese':'English'),locale:i?'ja':'en',file_id:file.uuid,media_type:file.type,file_size:file.filesize,rights:false,restricted:true,status:'draft',expires_at})
  }
  for(const [idx,section] of inbox.entries()){
   if(baseline.filter(r=>r.section===section).length+i>=15)continue
   const message=['Could you demonstrate '+short+' in '+productName+'?','Please reserve a place for the '+short+' webinar.','I am interested in the '+job+' role in '+city+'.','Can we host a joint workshop on '+short+'?','Our training workspace needs access to '+productName+'.','Please share the '+short+' validation plan.'][idx]
   put('sample_inbox',{section,name,email:user+'@example.test',organization:orgs[i]+' Training',reference:'DEMO-'+section.toUpperCase()+'-'+(101+i),message,received:date(-1-i*3-idx),delivery:'Simulation · never sent'})
  }
 }
 put(edition,{id:1,created:now.toISOString()})
}
if(!getRow(edition,1)){
 mkdirSync(directory,{recursive:true})
 const images=[]
 if(!process.env.RX_DEMO_DATE)for(let i=0;i<topics.length;i++)images.push({insights:await cover(i,false),news:await cover(i,true)})
 const backup=resolve(root,'before-demo-'+Date.now()+'.sqlite')
 cms().prepare('VACUUM INTO ?').run(backup)
 console.log('Local snapshot',backup)
 atomic(()=>{if(!getRow(edition,1))populate(images)})
}else console.log('Demo edition already installed. Keeping edits and deletions.')
console.log('Active content by section')
console.log(Object.fromEntries(Object.entries(Object.groupBy(rows('content_items').filter(r=>r.locale==='en'),r=>r.format||r.kind)).map(([k,v])=>[k,v.length])))
for(const s of ['job_posts','locations','media_register','claims','members','files'])console.log(s,rows(s).length)
