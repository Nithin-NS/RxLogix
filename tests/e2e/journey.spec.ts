import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { randomUUID } from 'node:crypto'
test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.locator('html[data-hydrated="true"]').waitFor()
})

test('PV Signal contextual demo and receipt', async ({ page }) => {
  await page.getByRole('link', { name: /Detect signals.*PV Signal/ }).click()
  await expect(page.getByRole('heading', { name: 'PV Signal', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Request a Demo' }).last().click()
  await expect(page.locator('#product')).toHaveValue('pv-signal')
  await page.getByRole('button', { name: 'Send request' }).click()
  await expect(page.locator('#name')).toBeFocused()
  await page.locator('#name').fill('Development Tester')
  await page.locator('#email').fill('invalid')
  await page.locator('#organization').fill('Synthetic Organization')
  await page.locator('#country').selectOption('US')
  await page.getByRole('button', { name: 'Send request' }).click()
  await expect(page.locator('#email')).toBeFocused()
  await page.locator('#email').fill('tester@example.test')
  await page.getByRole('button', { name: 'Send request' }).click()
  await expect(page).toHaveURL(/\/confirmation\//)
  await expect(page.getByRole('heading', { name: 'Request received' })).toBeVisible()
  const reference = await page.locator('.receipt-reference strong').textContent()
  await page.reload()
  await expect(page.locator('.receipt-reference strong')).toHaveText(reference || '')
})

test('menus support keyboard and mobile access', async ({ page }) => {
  const platform = page.getByRole('button', { name: 'Platform', exact: true })
  await platform.click()
  await expect(page.getByRole('link', { name: 'PV Signal', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(platform).toBeFocused()
  await page.setViewportSize({ width: 360, height: 800 })
  await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.getByRole('link', { name: 'PV Signal', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused()
})

test('accessibility homepage and demo form', async ({ page }) => {
  for (const path of ['/', '/request-a-demo/']) {
    await page.goto(path)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    expect(results.violations).toEqual([])
  }
})

test('concurrent submissions share one reference', async ({ request }) => {
  const body = { name: 'Synthetic Tester', email: 'concurrent@example.test', organization: 'Example',
    country: 'JP', product: 'pv-signal', domain: '', locale: 'ja', consent: false,
    source: '', campaign: '', utmSource: '', utmMedium: '', utmCampaign: '', key: randomUUID() }
  const responses = await Promise.all(Array.from({ length: 6 }, () => request.post('/api/demo', { data: body })))
  expect(responses.every(r => r.ok())).toBe(true)
  const references = await Promise.all(responses.map(r => r.json().then(v => v.reference)))
  expect(new Set(references).size).toBe(1)
  const conflict = await request.post('/api/demo', { data: { ...body, country: 'US' } })
  expect(conflict.status()).toBe(409)
})

test('retry after a lost response returns the saved request', async ({ page }) => {
  let saved = ''
  await page.route('**/api/demo', async route => {
    if (saved) { await route.continue(); return }
    const response = await route.fetch()
    saved = (await response.json()).reference
    await route.abort()
  })
  await page.goto('/request-a-demo/?product=pv-signal')
  await page.locator('html[data-hydrated="true"]').waitFor()
  await page.locator('#name').fill('Synthetic Tester')
  await page.locator('#email').fill('retry@example.test')
  await page.locator('#organization').fill('Example')
  await page.locator('#country').selectOption('US')
  await page.getByRole('button', { name: 'Send request' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByRole('button', { name: 'Send request' }).click()
  await expect(page.locator('.receipt-reference strong')).toHaveText(saved)
})

test('reflow and reduced motion preserve the demo journey', async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 450 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/platform/pv-signal/')
  await page.locator('html[data-hydrated="true"]').waitFor()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('link', { name: 'Request a Demo' }).last().click()
  await expect(page.locator('#product')).toHaveValue('pv-signal')
  await page.getByRole('button', { name: 'Send request' }).click()
  await expect(page.locator('#name')).toBeFocused()
})

test('navigation remains available without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    await page.goto(process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3000')
    await page.locator('.no-script-nav summary').click()
    await page.locator('.no-script-nav').getByRole('link', { name: 'PV Signal', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'PV Signal', exact: true })).toBeVisible()
    await page.getByRole('link', { name: 'Request a Demo' }).last().click()
    await expect(page.locator('#product')).toHaveValue('pv-signal')
  } finally { await context.close() }
})

test('public pages hydrate without mismatches', async ({ page }) => {
  const mismatches: string[] = []
  page.on('console', message => {
    if (/hydration|mismatch/i.test(message.text())) mismatches.push(message.text())
  })
  for (const route of ['/', '/platform/pv-signal/', '/ja/']) {
    await page.goto(route)
    await page.locator('html[data-hydrated="true"]').waitFor()
  }
  expect(mismatches).toEqual([])
})
