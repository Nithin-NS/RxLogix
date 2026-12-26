import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  modules: ['@nuxtjs/i18n'],
  i18n: {
    strategy: 'prefix_except_default',
    defaultLocale: 'en',
    locales: [{ code: 'en', language: 'en-US' }, { code: 'ja', language: 'ja-JP' }],
    detectBrowserLanguage: false,
  },
  css: ['~/assets/css/main.css', '~/assets/css/edition.css'],
  // The Nuxt and Tailwind packages can resolve distinct Vite type versions.
  vite: { plugins: [tailwindcss() as never] },
  typescript: { strict: true, typeCheck: false },
  nitro: {
    // Local Windows builds cannot always create Nitro's per-route observability junctions.
    // Keep the normal routing metadata on Vercel's Linux builders.
    ...(process.platform === 'win32' ? { compatibilityDate: { default: '2026-12-01', vercel: '2025-07-14' } } : {}),
    // Bundle each parser with its consumer so serverless tracing cannot substitute a different module format.
    externals: {
      inline: ['sanitize-html', 'html-to-text', '@selderee/plugin-htmlparser2', 'htmlparser2', 'domhandler', 'domutils', 'dom-serializer', 'domelementtype', 'entities', 'escape-string-regexp'],
    },
    compressPublicAssets: { gzip: true, brotli: true },
    serverAssets: [
      { baseName: 'development-media', dir: './infrastructure/fixtures/media' },
      ...(process.env.RX_PREVIEW_ASSETS ? [{ baseName: 'demo', dir: process.env.RX_PREVIEW_ASSETS }] : []),
    ],
  },
  runtimeConfig: {
    databaseUrl: '',
    safetyDatabaseUrl: '',
    leadAdapter: 'local',
    sessionSecret: '',
    trustedProxy: false,
    salesforceUrl: '',
    salesforceToken: '',
    editorialSecret: '',
    previewSecret: '',
    meiliUrl: '',
    meiliKey: '',
    cmsWebhookSecret: '',
    public: { siteUrl: 'http://localhost:3000', environment: 'staging', performanceMonitoring: false,
      seededPreview: Boolean(process.env.RX_PREVIEW_ASSETS) },
  },
  $development: { runtimeConfig: { public: { environment: 'development' } } },
  routeRules: {
    '/admin/**': { cache: false, headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex', 'x-frame-options': 'DENY' } },
    '/api/**': { cache: false, headers: { 'cache-control': 'private, no-store' } },
    '/confirmation': { cache: false },
    '/ja/confirmation': { cache: false },
    '/preview/**': { cache: false, headers: { 'x-robots-tag': 'noindex, nofollow' } },
  },
})
