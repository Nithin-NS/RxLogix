import { chromium, devices } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { publicPaths } from '../shared/routes.ts'
import { getResources } from '../shared/resources.ts'
import { localPath } from '../shared/registry.ts'
const base = process.env.PERFORMANCE_BASE_URL || 'http://127.0.0.1:3001'
const routes = ['en', 'ja'].flatMap(locale => publicPaths(getResources(true)).map(path => localPath(path, locale)))
const browser = await chromium.launch()
const results = []
try {
  for (const path of routes) {
    const samples = []
    for (let run = 0; run < 3; run++) {
      const context = await browser.newContext({ ...devices['Pixel 7'] })
      const page = await context.newPage()
      const cdp = await context.newCDPSession(page)
      await cdp.send('Network.enable')
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150,
        downloadThroughput: 200000, uploadThroughput: 93750, connectionType: 'cellular4g' })
      const response = await page.goto(base + path, { waitUntil: 'load', timeout: 60000 })
      if (!response?.ok()) throw new Error('Failed route ' + path)
      await page.waitForFunction(() => (performance.getEntriesByType('navigation')[0]?.loadEventEnd || 0) > 0)
      samples.push(await page.evaluate(() => Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd)))
      await context.close()
    }
    const median = samples.slice().sort((a, b) => a - b)[1]
    results.push({ path, milliseconds: samples, median, underThreeSeconds: median < 3000 })
    console.log(path, samples.join(','), 'median', median)
  }
} finally {
  await browser.close()
  writeFileSync('docs/performance-results.json', JSON.stringify({ date: new Date().toISOString(),
    profile: 'Chromium Pixel 7 emulation, 150ms latency, 1.6Mbps down, 0.75Mbps up, cache disabled, new context per run',
    base, expectedRoutes: routes.length, results }, null, 2) + '\n')
}
