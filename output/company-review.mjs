import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const b=await chromium.launch()
try{
const p=await b.newPage({baseURL:process.env.PLAYWRIGHT_BASE_URL,reducedMotion:'reduce'})
p.setDefaultTimeout(4500)
for(const w of [1440,360,768,1024,390]){
 await p.setViewportSize({width:w,height:w===390?844:900})
 for(const [name,url,selector] of [['team','leadership','.people-grid'],['offices','locations','.offices'],['webinar','webinars/workflow-review-webinar','.booking'],['event','events/demo-events-duplicate-review','.booking'],['home','','.trust-feature']]){
 await p.goto('/'+url+(url?'/':''))
 await p.locator('html[data-hydrated=true]').waitFor()
 await p.locator(selector).first().waitFor()
 await p.evaluate(()=>document.fonts.ready)
 if(selector==='.booking')await p.locator('.booking button').first().click()
 for(const target of (name==='home'?['.trust-feature','.story-feature','.site-footer']:[selector])){
 await p.locator(target).evaluate(el=>scrollTo(0,scrollY+el.getBoundingClientRect().top-100))
 await p.waitForTimeout(260)
 await p.screenshot({path:'output/co-'+target.slice(1)+w+'.png'})
 }
 if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))console.log('Overflow',w,url)
 }
 console.log(w)
}
}finally{await b.close()}
