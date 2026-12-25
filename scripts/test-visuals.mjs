import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
try{
 const page=await browser.newPage({baseURL:process.env.PLAYWRIGHT_BASE_URL||'http://127.0.0.1:3000'})
 page.setDefaultTimeout(8000)
 page.on('pageerror',e=>console.log('page error',e.message.slice(0,100)))
 page.on('console',m=>{if(m.text().includes('mismatch'))console.log(m.text().slice(0,120))})
 for(const width of [1440,1024,768,390,360]){
   await page.setViewportSize({width,height:width===390?844:900})
   for(const [name,path] of Object.entries({home:'/',jobs:'/careers/',blog:'/insights/',product:'/platform/pv-signal/'})){
     const r=await page.goto(path)
     assert.equal(r.status(),200)
     await page.locator('main h1').first().waitFor()
     await page.waitForTimeout(850)
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+width)
     assert.ok(await page.locator('main svg').count())
     assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'smooth')
     await page.screenshot({path:'output/'+name+'-'+width+'.png'})
   }
   if(await page.locator('.nav-trigger').first().isVisible()){
     for(let i=0;i<5;i++){
       await page.locator('.nav-trigger').nth(i).click()
       await page.locator('.menu-art').waitFor()
       await page.waitForTimeout(550)
       assert.ok(await page.locator('.menu-content a svg').count())
       await page.screenshot({path:'output/menu'+i+'-'+width+'.png'})
       await page.keyboard.press('Escape')
       await page.locator('.menu-art').waitFor({state:'hidden'})
     }
   }else{
     await page.locator('.mobile-toggle').click()
     await page.locator('.mobile-art').waitFor()
     await page.waitForTimeout(550)
     await page.screenshot({path:'output/menu0-'+width+'.png'})
   }
   console.log('Verified',width)
 }
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('/careers/')
 assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'auto')
 console.log('Reduced motion verified')
}finally{await browser.close()}
