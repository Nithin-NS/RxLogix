import { chromium, devices } from '@playwright/test'
const browser = await chromium.launch()
try {
  const context = await browser.newContext({ ...devices['Pixel 7'] })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150,
    downloadThroughput: 200000, uploadThroughput: 93750, connectionType: 'cellular4g' })
  await page.goto(process.env.PERFORMANCE_BASE_URL || 'http://127.0.0.1:3001', { waitUntil: 'load' })
  await page.waitForFunction(() => performance.getEntriesByType('navigation')[0]?.loadEventEnd > 0)
  const entries = await page.evaluate(() => ({
    navigation: performance.getEntriesByType('navigation')[0].toJSON(),
    resources: performance.getEntriesByType('resource').map(r => ({ name: r.name.split('/').pop().slice(0, 80),
      type: r.initiatorType, start: Math.round(r.startTime), end: Math.round(r.responseEnd), bytes: r.transferSize }))
      .sort((a, b) => b.end - a.end).slice(0, 30),
  }))
  console.log('Navigation', Math.round(entries.navigation.loadEventEnd), 'ms')
  console.table(entries.resources)
  await context.close()
} finally { await browser.close() }
