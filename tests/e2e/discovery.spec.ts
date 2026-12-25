import { test, expect } from '@playwright/test'
import { publicPaths } from '../../shared/routes'
import { localPath } from '../../shared/registry'
import { getResources, resourcePath } from '../../shared/resources'
test('all base routes and localized resources respond correctly', async ({ request }) => {
  test.setTimeout(180000)
  const paths = [...publicPaths(getResources(true)), '/confirmation/']
  for (const locale of ['en', 'ja'] as const) {
    for (let i = 0; i < paths.length; i += 5) {
      await Promise.all(paths.slice(i, i + 5).map(async path => {
        const response = await request.get(localPath(path, locale))
        expect(response.status(), path).toBe(200)
        expect(await response.text()).not.toContain('Failed to resolve component')
      }))
    }
    const missing = await request.get(localPath('/platform/not-a-product/', locale))
    expect(missing.status()).toBe(404)
  }
})
test('search, filters, history and locale retain context', async ({ page }) => {
  await page.goto('/site-search/?q=PV%20Reprots')
  await page.locator('html[data-hydrated="true"]').waitFor()
  await expect(page.getByRole('link', { name: /PV Reports/ }).first()).toBeVisible()
  await page.goto('/interact/?format=webinars&product=pv-signal')
  await page.locator('html[data-hydrated="true"]').waitFor()
  await expect(page.getByRole('link', { name: /Signal review walkthrough/ })).toBeVisible()
  await page.getByRole('link', { name: /Signal review walkthrough/ }).click()
  await expect(page).toHaveURL(/\/webinars\/signal-review-walkthrough\//)
  await page.goBack()
  await expect(page).toHaveURL(/format=webinars&product=pv-signal/)
  await page.getByRole('link', { name: '日本語' }).click()
  await expect(page).toHaveURL(/\/ja\/interact\/\?format=webinars&product=pv-signal/)
})
test('recording playback and failure leave transcript available', async ({ page }) => {
  const replay = getResources(true).find(r => r.slug === 'signal-review-walkthrough')!
  await page.goto(resourcePath(replay))
  await page.locator('html[data-hydrated="true"]').waitFor()
  await page.getByRole('button', { name: 'Watch' }).click()
  const video = page.locator('video')
  await expect(video).toBeVisible()
  await video.evaluate(async (el: HTMLVideoElement) => { await el.play() })
  await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Watch' })).toBeFocused()
  await page.route('**/media/signal-webinar.mp4', route => route.abort())
  await page.getByRole('button', { name: 'Watch' }).click()
  await page.locator('video').evaluate((el: HTMLVideoElement) => { void el.play().catch(() => {}) })
  await expect(page.getByText('Media could not load. The transcript remains available.')).toBeVisible()
  await page.getByText('Transcript', { exact: true }).last().click()
})
test('optional consent gates analytics', async ({ page }) => {
  const events: string[] = []
  page.on('request', req => { if (req.url().includes('/api/events')) events.push(req.postData() || '') })
  await page.goto('/')
  await page.locator('html[data-hydrated="true"]').waitFor()
  await page.getByRole('button', { name: 'Cookie choices' }).click()
  await page.getByRole('button', { name: 'Accept optional cookies' }).click()
  await page.getByRole('button', { name: 'Close', exact: true }).click()
  await page.getByRole('link', { name: /Detect signals.*PV Signal/ }).click()
  await expect.poll(() => events.length).toBeGreaterThan(0)
  expect(events.join()).toContain('product_view')
  expect(events.join()).not.toContain('email')
})

test('consented film and demo events exclude form values', async ({ page }) => {
  const events: Record<string, string>[] = []
  page.on('request', req => {
    if (req.url().endsWith('/api/events')) events.push(JSON.parse(req.postData() || '{}'))
  })
  await page.goto('/')
  await page.locator('html[data-hydrated="true"]').waitFor()
  await page.getByRole('button', { name: 'Cookie choices' }).click()
  await page.getByRole('button', { name: 'Accept optional cookies' }).click()
  await page.getByRole('button', { name: 'Close', exact: true }).click()
  await page.getByRole('button', { name: 'Play RxLogix overview' }).click()
  await page.locator('video').evaluate(async (video: HTMLVideoElement) => {
    await video.play()
    video.currentTime = Math.max(0, video.duration - 0.2)
  })
  await expect.poll(() => events.some(e => e.event === 'film_complete')).toBe(true)
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: /Detect signals.*PV Signal/ }).click()
  await page.getByRole('link', { name: 'Request a Demo' }).last().click()
  await page.locator('#name').fill('Synthetic Tester')
  await page.locator('#email').fill('events@example.test')
  await page.locator('#organization').fill('Example')
  await page.locator('#country').selectOption('US')
  await page.getByRole('button', { name: 'Send request' }).click()
  await expect.poll(() => events.map(e => e.event).sort()).toEqual(['demo_start', 'demo_submit', 'film_complete', 'film_start', 'product_view'])
  expect(JSON.stringify(events)).not.toContain('events@example.test')
})
