import { defineConfig, devices } from '@playwright/test'
export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/matrix.spec.ts',
  timeout: 45000,
  use: { baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3000', trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox-desktop', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit-iphone-emulation', use: { ...devices['iPhone 13'] } },
    { name: 'chromium-android-emulation', use: { ...devices['Pixel 7'] } },
    ...(process.env.PLAYWRIGHT_EDGE === '1' ? [{ name: 'edge-desktop', use: { ...devices['Desktop Edge'], channel: 'msedge' } }] : []),
    ...(process.env.PLAYWRIGHT_CHROME === '1' ? [{ name: 'chrome-desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } }] : []),
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : { command: 'npm run dev', url: 'http://127.0.0.1:3000', reuseExistingServer: true, timeout: 120000 },
})
