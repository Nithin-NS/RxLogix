import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
const page=await browser.newPage({baseURL:'http://127.0.0.1:3000'})
page.setDefaultTimeout(10000)
const main=page.locator('main')
const errors=[]
page.on('pageerror',e=>errors.push(e.message.slice(0,80)))
async function go(path){
 const response=await page.goto(path)
 assert.equal(response.status(),200,path)
 await page.locator('html[data-hydrated=true]').waitFor()
}
try{
 const items=await (await page.request.get('/api/content')).json()
 const company=await (await page.request.get('/api/company')).json()
 await go('/')
 assert.ok((await main.locator('h1').innerText()).trim().split(/\s+/).length<=10)
 assert.ok(await main.locator('#review-log a').count())
 const story=items.find(r=>r.format==='case-studies'&&r.details?.en.outcome)
 assert.ok((await main.innerText()).includes(story.details.en.outcome))
 for(const a of await main.locator('.resource-row').all()){
   const target=await a.getAttribute('href')
   assert.ok(items.some(r=>target==='/'+r.format+'/'+r.slug+'/'&&r.status==='published'))
 }
 console.log('Home, study attribution, published links')
 await go('/platform/pv-signal/')
 const tour=main.locator('.tour')
 await tour.locator('button').click()
 await page.waitForFunction(()=>document.querySelector('.tour input').value>0)
 await tour.locator('button').click()
 await tour.locator('input').press('End')
 await tour.locator('button').filter({hasText:'Replay'}).waitFor()
 await tour.locator('summary').click()
 assert.ok((await tour.locator('details p').count())===3)
 const summary=main.locator('details').last().locator('summary')
 await summary.scrollIntoViewIfNeeded()
 await page.waitForTimeout(500)
 const pos=await page.evaluate(()=>scrollY)
 await summary.press('Enter')
 await summary.press('Enter')
 assert.ok(Math.abs(pos-await page.evaluate(()=>scrollY))<4)
 await go('/pvone-ai/agents/')
 const filter=main.locator('.filter-bar button')
 for(let i=0;i<3;i++){
   await filter.nth(i).click()
   await main.locator('select').selectOption('1')
   assert.ok((await main.locator('.decision-example').innerText()).includes('Unreleased'))
   assert.equal(await main.locator('.decision-example a').getAttribute('href'),'/platform/'+['pv-case-management','pv-reports','pv-signal'][i]+'/')
 }
 console.log('Guided playback, seek, transcript, keyboard disclosure, three AI workflows')
 await go('/roi/')
 assert.match(await main.locator('[role=status]').innerText(),/50.0%/)
 await page.locator('#cost').fill('0')
 assert.match(await main.locator('[role=status]').innerText(),/Unavailable/)
 await go('/innovation/')
 const releases=items.filter(r=>r.format==='news'&&r.details?.en.releaseStatus)
 assert.ok(releases.length>1)
 const dates=await main.locator('time').evaluateAll(els=>els.map(el=>Date.parse(el.dateTime)))
 assert.equal(dates.length,releases.length)
 assert.deepEqual(dates,[...dates].sort((a,b)=>b-a))
 await main.locator('select').selectOption(releases[0].product)
 assert.equal(await main.locator('time').count(),releases.filter(r=>r.product===releases[0].product).length)
 for(const link of await main.locator('.connection-row a').all()){const href=await link.getAttribute('href');assert.ok(releases.some(r=>'/news/'+r.slug+'/'===href))}
 console.log('ROI scenarios and filtered release dates')
 await go('/leadership/')
 const triggers=main.getByRole('button',{name:'View profile'})
 const profiles=company.filter(c=>c.kind==='profile')
 await triggers.first().waitFor()
 assert.equal(await triggers.count(),profiles.length)
 for(let i=0;i<profiles.length;i++){
   const trigger=triggers.nth(i)
   const name=await trigger.evaluate(e=>e.closest('.connection-row').querySelector('h2').innerText)
   await trigger.click()
   const dialog=page.getByRole('dialog')
   await dialog.waitFor()
   assert.ok((await dialog.innerText()).includes(name))
   await page.keyboard.press('Escape')
   await dialog.waitFor({state:'hidden'})
   await page.waitForFunction(()=>document.activeElement?.textContent?.includes('View profile'))
   assert.ok(await trigger.evaluate(el=>el===document.activeElement))
 }
 await go('/locations/')
 for(const country of new Set(company.filter(r=>r.kind==='office').map(r=>r.details.en.country))){
   await main.locator('select').selectOption(country)
   await page.waitForURL(url=>url.searchParams.get('location')===country)
   await page.waitForFunction(n=>document.querySelectorAll('.company-listing').length===n,company.filter(r=>r.kind==='office'&&r.details.en.country===country).length)
   for(const row of await main.locator('.company-listing').all())assert.ok((await row.innerText()).includes(country))
 }
 await go('/careers/?team=nonexistent')
 assert.equal(await main.locator('.company-listing').count(),0)
 await main.locator('.filter-bar button').click()
 await main.locator('.company-listing').first().waitFor()
 for(const job of company.filter(c=>c.kind==='job')){
   const row=main.locator('.company-listing').filter({has:page.locator('a[href="/careers/'+job.slug+'/"]')})
   assert.equal(await row.locator('a.inline-link').getAttribute('href'),job.details.en.application||'/careers/?role='+job.slug)
 }
 await go('/contact/')
 assert.deepEqual(await main.locator('a.directory-row').evaluateAll(els=>els.map(e=>e.getAttribute('href'))),['/request-a-demo/','/contact/?purpose=support','/careers/','/partners/','/safety-reporting/'])
 console.log('Profile focus, regions, job links and contact routes')
 for(const path of ['/platform/pv-reports/','/pvone-ai/agents/','/solutions/medical-devices/','/trust/','/ja/roi/','/innovation/']){
   await go(path)
   for(const width of [1440,1024,768,360]){
     await page.setViewportSize({width,height:900})
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+width)
   }
 }
 assert.deepEqual(errors,[])
 console.log('Responsive sample passed')
}finally{await browser.close()}
