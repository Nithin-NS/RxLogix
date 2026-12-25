import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
const base = process.env.BASE_URL || 'http://127.0.0.1:3000'
const dir = 'output/playwright/screenshots'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}) })
for (const locale of ['en', 'ja']) {
  const prefix = locale === 'ja' ? '/ja' : ''
  for (const [width, height] of [[360, 800], [390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
    page.on('pageerror', error => console.error('PAGE ERROR', error.message))
    const routes = width === 390 ? [['signal', '/platform/pv-signal/']] :
      width === 1440 ? [['home', '/'], ['signal', '/platform/pv-signal/']] : [['home', '/']]
    for (const [name, route] of routes) {
      const response = await page.goto(base + prefix + route, { waitUntil: 'networkidle', timeout: 60000 })
      await page.locator('html[data-hydrated="true"]').waitFor()
      console.log(locale, name, width, response?.status(), 'overflow', await page.evaluate(() => document.documentElement.scrollWidth > innerWidth))
      await page.screenshot({ path: dir + '/' + locale + '-' + name + '-' + width + '.png', fullPage: name === 'home' })
    }
    await page.close()
  }
}
await browser.close()
