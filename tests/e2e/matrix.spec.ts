import { test, expect } from '@playwright/test'
test('responsive navigation and contextual demo', async ({ page }) => {
  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await page.locator('html[data-hydrated="true"]').waitFor()
    await expect(page.getByRole('heading', { name: 'You discover medicines. We power drug safety.' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), String(width)).toBe(true)
    if (width <= 960) {
      await page.getByRole('button', { name: 'Menu' }).click()
      await page.locator('#mobile-menu').getByRole('link', { name: 'PV Signal', exact: true }).click()
    } else {
      await page.getByRole('button', { name: 'Platform', exact: true }).click()
      await page.locator('#desktop-menu').getByRole('link', { name: 'PV Signal', exact: true }).click()
    }
    await expect(page).toHaveURL(/\/platform\/pv-signal\//)
    await page.getByRole('link', { name: 'Request a Demo' }).last().click()
    await expect(page.getByLabel('Product interest')).toHaveValue('pv-signal')
  }
})
