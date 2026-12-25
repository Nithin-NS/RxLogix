import { chromium } from '@playwright/test'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

// Run the workbook crawl first so both checks use the same published inventory.
const routes=JSON.parse(readFileSync('output/crawl.json','utf8')).metadata.map(m=>m.path)
const pending=[...routes]
const browser=await chromium.launch()
const issues=[]
const widths=[360,768,1024,1440]
async function review(){
  const page=await browser.newPage({baseURL:process.env.PLAYWRIGHT_BASE_URL||'http://127.0.0.1:3000',reducedMotion:'reduce',javaScriptEnabled:false})
  while(pending.length){
    const route=pending.shift()
    const r=await page.goto(route,{waitUntil:'domcontentloaded'})
    if(!r.ok())issues.push({route,status:r.status()})
    await page.evaluate(()=>document.fonts.ready)
    for(const width of widths){
      await page.setViewportSize({width,height:900})
      const outside=await page.locator('main :is(h1,h2,h3,a,button,input,img),.header-inner a,.header-inner button,.site-footer a').evaluateAll(els=>els.filter(e=>{
        const rect=e.getBoundingClientRect()
        return rect.width && (rect.left < -1 || rect.right > innerWidth+1) && !e.closest('[hidden],.article-scroll,.sr-only')
      }).map(e=>e.tagName+'.'+e.className).slice(0,3))
      if(outside.length)issues.push({route,width,outside})
    }
  }
}
try{
  await Promise.all(Array.from({length:5},review))
  writeFileSync('output/page-bounds.json',JSON.stringify({count:routes.length,widths,issues},null,2))
  console.log(routes.length,'server-rendered pages reviewed at',widths,issues.length,'findings',issues.slice(0,3))
  assert.equal(issues.length,0)
}finally{await browser.close()}
