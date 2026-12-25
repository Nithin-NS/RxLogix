import { chromium } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
try {
  const context = await browser.newContext({baseURL:process.env.PLAYWRIGHT_BASE_URL||'http://127.0.0.1:3000',reducedMotion:'reduce'})
  const page = await context.newPage()
  page.setDefaultTimeout(12000)
  const issues=[]
  page.on('pageerror',error=>issues.push(error.message))
  const routes=['/platform/','/solutions/','/solutions/human-health/','/platform/pv-signal/','/careers/','/news/','/ja/platform/pv-reports/','/insights/']
  for (const width of [1440,1024,768,390,360]) {
    await page.setViewportSize({width,height:900})
    for(const route of routes){
      assert.equal((await page.goto(route)).status(),200)
      await page.locator('html[data-hydrated=true]').waitFor()
      await page.evaluate(()=>document.fonts.ready)
      const outside = await page.locator('main :is(h1,h2,h3,a,button,img)').evaluateAll(nodes=>nodes.filter(el=>{
        const box=el.getBoundingClientRect()
        return box.width && (box.left < -1 || box.right>innerWidth+1)
      }).map(el=>el.outerHTML.slice(0,95)))
      if(outside.length) issues.push({route,width,outside:outside.slice(0,3)})
      if(width===1440){
        const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
        for(const v of result.violations) issues.push([route,v.id,v.nodes[0].target,v.nodes[0].failureSummary])
      }
      if(route==='/careers/'){
        await page.locator('.work-band a').first().click()
        await page.waitForURL(/team=.*#openings/)
        await page.locator('.openings .company-listing').first().waitFor()
      }
      if(route==='/solutions/human-health/'){
        await page.locator('.guide-questions summary').first().click()
        assert.equal(await page.locator('.guide-questions details[open]').count(),1)
      }
    }
    for(const route of ['/','/ja/']){
      await page.goto(route)
      await page.locator('html[data-hydrated=true]').waitFor()
      await page.evaluate(async()=>{
        await document.fonts.ready
        await Promise.all([...document.images].map(img=>{ img.loading='eager';return img.decode() }))
      })
      await page.screenshot({path:'output/edition-'+(route==='/'?'en':'ja')+'-'+width+'.png',fullPage:true})
    }
    console.log('Reviewed',width)
  }
  console.log(JSON.stringify(issues,null,1))
  assert.equal(issues.length,0)
} finally { await browser.close() }

