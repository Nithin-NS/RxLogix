import { test, expect } from '@playwright/test'

for (const prefix of ['', '/ja']) {
  test('compact menus and inline playback '+(prefix || 'en'),async ({page})=>{
    await page.goto(prefix+'/')
    await page.locator('html[data-hydrated=true]').waitFor()
    const panel = page.locator('#desktop-menu')
    const images = new Set()
    for(const trigger of await page.locator('.nav-trigger').all()){
      await trigger.hover()
      await expect(panel).toBeVisible()
      expect(await panel.evaluate(el=>el.clientWidth < innerWidth*.95 && el.scrollWidth<=el.clientWidth)).toBe(true)
      await expect(panel.locator('.menu-art')).toBeVisible()
      images.add(await panel.locator('.menu-art').evaluate(el=>el.outerHTML))
      await page.keyboard.press('Escape')
      await expect(panel).toBeHidden()
    }
    expect(images.size).toBe(5)
    await expect(page.locator('.hero-actions .secondary')).toHaveAttribute('href',prefix+'/solutions/')
    await page.setViewportSize({width:390,height:844})
    await page.locator('.film-poster').click()
    const player = page.locator('.inline-film video')
    await expect(player).toHaveAttribute('playsinline','')
    await expect.poll(()=>player.evaluate((v:HTMLVideoElement)=>v.currentTime)).toBeGreaterThan(0)
    await expect(page.locator('[role=dialog] video')).toHaveCount(0)
  })

  test('featured artwork loads '+(prefix || 'en'),async ({page})=>{
    for(const section of ['insights','news','case-studies','webinars','podcasts','events','publications','platform']){
      await page.goto(prefix+'/'+section+'/')
      const covers=page.locator('.editorial-art, .module-cover')
      await expect(covers.first()).toBeVisible()
      if(section==='platform'){
        const sources = await covers.locator('img').evaluateAll(nodes=>nodes.map(img=>img.getAttribute('src')))
        expect(new Set(sources).size).toBe(14)
      }
      await covers.locator('img').evaluateAll(async nodes=>{
        await Promise.all(nodes.map(async image=>{
          const img=image as HTMLImageElement
          img.loading='eager'
          await img.decode()
        }))
      })
      expect(await covers.evaluateAll(nodes=>nodes.every(el=>el.clientHeight>0 && el.clientWidth>0))).toBe(true)
    }
  })
}
