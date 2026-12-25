import {chromium,devices} from '@playwright/test'
import {spawn} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {once} from 'node:events'
const base='http://127.0.0.1:3028'
const routes=['/','/platform/','/platform/architecture/','/platform/pv-signal/','/solutions/','/solutions/human-health/','/pvone-ai/','/pvone-ai/agents/','/why-rxlogix/','/interact/','/insights/','/insights/demo-insights-duplicate-review/','/company/','/careers/','/careers/duplicate-review-specialist/','/contact/','/request-a-demo/','/confirmation/','/site-search/','/privacy/','/safety-reporting/','/ja/','/ja/insights/','/ja/leadership/','/ja/platform/pv-signal/']
const server=spawn(process.execPath,['.output/server/index.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:'3028',NUXT_PUBLIC_ENVIRONMENT:'development',NUXT_DATABASE_URL:''}})
const results=[]
const browser=await chromium.launch()
try{
 if(server.exitCode!==null)throw Error('Could not launch local server')
 for(let i=0;i<30;i++){
  try{if((await fetch(base+'/')).ok)break}catch{ /* Retry while the server starts. */ }
  await new Promise(r=>setTimeout(r,300))
 }
 const content=await (await fetch(base+'/api/content')).json()
 const company=await (await fetch(base+'/api/company')).json()
 const unique=new Set(routes)
 for(const path of ['/pvone-ai/governance/','/innovation/','/regulatory-adoption/','/build-vs-buy/','/ownership-costs/','/roi/','/trust/','/leadership/','/locations/','/partners/'])unique.add(path)
 for(const format of ['case-studies','webinars','events','news','podcasts','publications']){
   const item=content.find(i=>i.format===format)
   unique.add('/'+format+'/')
   if(item)unique.add('/'+format+'/'+item.slug+'/')
 }
 unique.add('/locations/'+company.find(i=>i.kind==='office').slug+'/')
 unique.add('/webinars/signal-review-walkthrough/')
 unique.add('/podcasts/reporting-conversation/')
 const pending=[...unique]
 await Promise.all(Array.from({length:4},async()=>{
  while(pending.length){
   const path=pending.shift(),samples=[]
   for(let run=0;run<3;run++){
    const page=await browser.newPage({...devices['Pixel 7']})
    try{
     const cdp=await page.context().newCDPSession(page)
     await cdp.send('Network.enable')
     await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
     await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular4g'})
     const response=await page.goto(base+path,{waitUntil:'load'})
     if(!response.ok())throw Error(path+' '+response.status())
     await page.waitForFunction(()=>performance.getEntriesByType('navigation')[0].loadEventEnd>0)
     samples.push(await page.evaluate(()=>Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd)))
    }finally{await page.close()}
   }
   const median=samples.slice().sort((a,b)=>a-b)[1]
   results.push({path,samples,median,pass:median<3000})
   console.log(path,median)
  }
 }))
 writeFileSync('docs/demo-load.json',JSON.stringify({profile:'Mobile Chromium, Pixel 7, 150 ms latency, 1.6 Mbps down, 750 kbps up, four parallel pages with independent throttling, three uncached loads per URL, milliseconds',results},null,2))
 console.log('Passed',results.filter(r=>r.pass).length,'of',unique.size)
}finally{
 await browser.close()
 if(server.exitCode===null){const closed=once(server,'close');server.kill();await closed}
}
