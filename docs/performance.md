# Performance evidence

## Expanded editorial data

The [mobile sample](demo-load.json) covers 50 route variants with three uncached Chromium loads each at 150 ms latency, 1.6 Mbps down and 750 kbps up. All 50 medians were below three seconds, ranging from 1.945 to 2.856 seconds. With smaller card images, public HTML compression and native Japanese fonts where available, the English and Japanese blog indexes improved from 9.700 and 13.336 seconds to 2.529 and 2.253 seconds. Run `node scripts/verify-load.mjs` after building to repeat the sample. Check the full template set on staging and include devices that require the fallback Japanese webfont.

## Historical cold-load test before sample expansion

The [recorded results](performance-results.json) cover 126 public route variants, including development resource details, across English and Japanese. Each route used three fresh browser contexts with the cache disabled. All 126 medians were below the 3,000 ms target.

| Locale | Routes | Slowest median load event |
| --- | ---: | ---: |
| English | 63 | 1,873 ms |
| Japanese | 63 | 2,798 ms |

The fixed profile uses Chromium with Pixel 7 emulation, 150 ms latency, 1.6 Mbps download and 0.75 Mbps upload. The measured value is the browser navigation load event end. The server ran locally from the production build with development content enabled. These measurements do not establish real-device or field performance.

Production assets are precompressed with gzip and Brotli. Japanese pages preload a compact, variable Noto Sans JP subset, with the full font available as a fallback. The first uncompressed run exceeded the target, and the original Japanese font subsets also required too many requests. The final results reflect the corrected build.

The full run preceded the final safe-environment default and responsive portrait changes. A subsequent waterfall check of the Japanese Company page on the final build recorded 2,678 ms.

Run `npm run build`, start `node .output/server/index.mjs` on port 3001 with `NUXT_PUBLIC_ENVIRONMENT=development`, then run `npm run test:performance`. The test writes a new results file. Set `PERFORMANCE_BASE_URL` to use another local origin. Use `node scripts/performance-profile.mjs` to inspect an individual waterfall.

## Field monitoring

Field targets remain pending launch and privacy approval. See [operations](operations.md) for the consented Web Vitals reporting process and minimum sample guidance.
