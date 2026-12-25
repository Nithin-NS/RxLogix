import { test, expect } from '@playwright/test'

for (const prefix of ['', '/ja']) {
  test('company directories and session actions '+(prefix || 'en'), async ({page})=>{
    const visit=async (path:string)=>{
      await page.goto(prefix+path)
      await page.locator('html[data-hydrated=true]').waitFor()
    }
    await visit('/leadership/')
    const columns=()=>page.locator('.people-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)
    expect(await columns()).toBe(2)
    await page.locator('.person button').first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await page.setViewportSize({width:360,height:800})
    expect(await columns()).toBe(1)
    await visit('/locations/')
    await page.locator('.offices select').selectOption('Japan')
    await expect(page).toHaveURL(/location=Japan/)
    await page.locator('.offices button').first().click()
    await expect(page).not.toHaveURL(/location=Japan/)
    await page.locator('.office h2 a').first().click()
    await expect(page.locator('.office')).toHaveCount(1)
    for(const path of ['/webinars/workflow-review-webinar/','/events/demo-events-duplicate-review/']){
      await visit(path)
      const actions=page.locator('.booking-actions')
      const calendar=actions.locator('a')
      const response=await page.request.get((await calendar.getAttribute('href'))!)
      expect(await response.text()).toContain('BEGIN:VEVENT')
      await actions.locator('button').click()
      await expect(page.locator('#inquiry-name')).toBeVisible()
      await page.locator('#booking-form button').click()
      await expect(page.locator('#inquiry-name')).toBeFocused()
      const gap=await actions.evaluate(el=>parseFloat(getComputedStyle(el).gap))
      expect(gap).toBeGreaterThanOrEqual(12)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    }
  })
}
