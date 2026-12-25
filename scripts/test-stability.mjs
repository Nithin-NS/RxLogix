import { chromium } from '@playwright/test'
import { spawn,execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync,rmSync,writeFileSync,mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'
const out='output/stability-'+(process.argv[2]==='before'?'before':'after')
mkdirSync(out,{recursive:true})
const dir=mkdtempSync(resolve(tmpdir(),'rx-stability-'))
const baseURL='http://127.0.0.1:3027'
const env={...process.env,RX_CMS_DIR:dir,NUXT_PUBLIC_ENVIRONMENT:'development',NUXT_DATABASE_URL:'',HOST:'127.0.0.1',PORT:'3027',NUXT_PUBLIC_SITE_URL:baseURL}
execFileSync(process.execPath,['--import','tsx','infrastructure/seed.ts'],{env})
const server=spawn(process.execPath,[resolve('.output/server/index.mjs')],{cwd:dir,env})
server.stderr.pipe(process.stderr)
try{
 await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server unavailable')})])
 const browser=await chromium.launch()
 try{
 const auth=await browser.newPage({baseURL})
 await auth.goto('/admin')
 const pw=crypto.randomUUID()
 await auth.locator('input[type=password]').first().waitFor()
 for(const input of await auth.locator('input[type=password]').all())await input.fill(pw)
 await auth.locator('form button').click()
 await auth.locator('.studio-metrics').waitFor()
 const storageState=await auth.context().storageState()
 await auth.close()
 const routes=['/','/admin','/admin/job_posts','/careers/','/platform/pv-signal/','/insights/','/ja/','/solutions/human-health/','/request-a-demo/','/news/','/admin/insights','/admin/login']
 const jobs=routes.flatMap(route=>[390,1440].map(width=>({route,width})))
 const results=[]
 async function worker(){
 while(jobs.length){
 const {route,width}=jobs.shift()
 const viewport={width,height:width===390?844:900}
 const name=(route.replaceAll('/','-')||'home')+width
 const context=await browser.newContext({baseURL,viewport,isMobile:width===390,hasTouch:width===390,storageState:route==='/admin/login'?undefined:storageState,recordVideo:{dir:out,size:viewport}})
 const page=await context.newPage()
 await page.addInitScript(()=>{
 window.shifts=[]
 new PerformanceObserver(list=>{for(const e of list.getEntries())window.shifts.push({v:e.value,t:Math.round(e.startTime),input:e.hadRecentInput,n:e.sources.map(s=>[s.node?.nodeName,s.node?.className?.toString().slice(0,40),s.previousRect.y,s.currentRect.y])})}).observe({type:'layout-shift',buffered:true})
 })
 const cdp=await context.newCDPSession(page)
 await cdp.send('Network.enable')
 await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:562.5,downloadThroughput:180000,uploadThroughput:84375})
 if(width===390)await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
 const r=await page.goto(route==='/admin/login'?'/admin':route,{timeout:90000})
 if(!r.ok())throw Error(route+' '+r.status())
 await page.waitForLoadState('networkidle')
 await page.waitForTimeout(3000)
 const shifts=await page.evaluate(()=>window.shifts)
 const sum=shifts.filter(s=>!s.input).reduce((a,s)=>a+s.v,0)
 console.log(name,sum.toFixed(4),JSON.stringify(shifts.slice(0,2)).slice(0,320))
 await page.screenshot({path:out+'/'+name+'.png'})
 const video=page.video()
 await context.close()
 await video.saveAs(out+'/'+name+'.webm')
 await video.delete()
 results.push({route,width,sum,shifts})
 writeFileSync(out+'/results.json',JSON.stringify(results,null,2))
 }}
 await Promise.all(Array.from({length:4},worker))
 }finally{await browser.close()}
}finally{if(server.exitCode===null){server.kill();await once(server,'exit')}rmSync(dir,{recursive:true,force:true})}
