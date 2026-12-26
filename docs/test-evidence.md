# Local test evidence

The [latest verification](local-verification.md) records the expanded sample, isolated lifecycle tests and remaining release checks. Earlier entries below describe the versions tested at each phase.

## Automated checks

| Check | Outcome |
| --- | --- |
| Workbook comparison | All 113 IDs and all path, functionality and acceptance text match after whitespace normalization |
| TypeScript | `pnpm typecheck` passed |
| Lint | `pnpm lint` passed |
| Unit tests | `pnpm test` passed 8 tests for registry, search, ROI, publication, consent and local outbox checks |
| Production build | `pnpm build` and `pnpm exec tsx scripts/smoke-build.ts` passed in development, staging and default modes. SSR testing prompted client-only animation and a hydration-safe navigation fallback |
| Browser tests | `pnpm test:e2e` passed 14 tests against the production build, including consented events, no-JavaScript navigation and hydration |
| Browser matrix | Five projects passed in Chromium, Firefox, WebKit iPhone emulation, Chromium Pixel 7 emulation and installed Chrome |
| Cold load | All 126 localized routes passed the fixed 4G median target. See [performance evidence](performance.md) |
| Accessibility | Axe checks passed on the homepage and demo form for the configured WCAG A and AA tags |
| Compose | `docker compose --profile app --profile ops --profile restore config --quiet` passed |

The Docker daemon was unavailable. PostgreSQL, Directus, Meilisearch, MinIO, scheduled backups and restoration were not exercised together. The local SQLite and typed adapter tests do not establish Salesforce sandbox or production delivery.

## Browser coverage

The route test checks 54 public base paths plus the private receipt in both locales. Browser tests cover keyboard menus, form errors, stored receipts, concurrent requests, retry after a lost response, search, filters, language switching, history, playback failure, consent and hydration.

The compatibility checks use emulation for iOS and Android. Actual devices, Edge, screen readers and a human usability study remain unverified. The 720-pixel reflow check approximates a 200% layout at 1440 pixels. It does not replace a manual browser zoom test.

## Visual evidence

See [design review](design-review.md) and [screenshots](../output/playwright/screenshots/). Cold-load results are recorded separately in [performance](performance.md). Review [staging checks](staging-checklist.md) for remaining work.

## Nuxt admin verification

Type checking, lint, build, 8 unit tests and 14 Chromium website tests passed. The isolated Playwright run via node scripts/test-admin.mjs checked access control, 37 admin areas, screen widths of 1340, 820 and 390 pixels, publishing and closing a job, adding and renaming a location, editing a webinar, changing the public homepage and signing out. Separately verified both reported receipt references in their local SQLite inboxes. PostgreSQL inbox parity and remote administration were not tested.

## User roles and editable development examples

The isolated dashboard test checked 39 areas and nonempty lists where applicable. Playwright created a role and user, submitted an author draft, checked rejection of unauthorized reads, edits, uploads and publication, and verified that changing a role revoked the session. An administrator published the draft and changed a product title. Both appeared on the corresponding public pages. Reviewed permission forms at 360, 768, 1024 and 1440 pixels. The website suite passed all 14 tests. Development accounts and sample inboxes are local only.

## Rich body editing

The isolated Playwright suite checked formatting in jobs, locations and case studies and exercised an author draft with a heading, bold text, an image, alternative text and caption. Verified preview, publication, image decoding, reopening, section reuse and withdrawal. The public image URL returned 404 before publication and after closure. Reviewed editor screenshots at 360, 768, 1024 and 1440 pixels and corrected upscaling. Build, type checks, lint and 12 unit tests passed. The first parallel website run had a mobile navigation timeout and a failed concurrent submission assertion. All 14 website tests passed on the single-worker rerun including the six concurrent requests.

## Record selection, Trash and email delivery

The isolated dashboard run checked 41 areas and confirmed selection and restoration of multiple users, locked administrator protection, blocked deletion of a referenced location, all-or-nothing blog selection, bulk restoration and permanent deletion. A removed product returned HTTP 404 and restoration returned HTTP 200. Restricted author access to mail settings and deletion was denied.

A loopback SMTP server using a temporary TLS certificate and test credentials received both client and admin messages from synthetic support and demo forms. The saved client template was rendered with its receipt reference and name. A replay of the support request produced no duplicate email. The SMTP password was absent from the settings response. A synthetic support record was moved to Trash and purged. No external delivery, PostgreSQL purge or recipient inbox placement was tested. Production build, type check, lint and 12 unit tests passed.

## Publishing and six follow-up checks

- Production build, typecheck, lint, 15 unit tests and 14 Chromium journeys passed. The initial scroll fade failed contrast checks. Removed the fade on text and reran axe successfully.
- The isolated admin run covered 42 areas, Tokyo time defaults, English-only publication, local Japanese generation, manual changes, slug collisions and public URLs.
- Mailpit v1.35.1 captured an SMTP test plus admin and client copies of a synthetic request. The separate TLS SMTP test also passed.
- The publishing test uploaded a featured PNG, checked anonymous access before and after publishing, and checked the generated and manually overridden HTML title and description.
- Reviewed screenshots at 360, 390, 768, 1024 and 1440 pixels. The visual script checked four routes, menu illustrations, icons, overflow, smooth scrolling and reduced motion. Corrected spacing below desktop menu artwork and split the long last group at tablet landscape width. Rechecked output/menu-final.png.
- No external email deliveries or first-time visitor studies were performed.

## Email template library checks

All 18 unit tests passed, including three email tests. Build, typecheck and lint passed. In an isolated dashboard database, Playwright duplicated, edited, saved, activated and reloaded a support confirmation, restored the original and deleted the alternate. Mailpit received separate client and admin messages. Checked the personalized subject, HTML, inline color, script removal and text fallback. Reviewed the rendered preview at 360, 768 and 1440 pixels. External mailbox rendering was not tested.

## Author picker and image checks

The isolated dashboard test passed mouse selection on a blog and keyboard search on news. Verified separate images, reopening the saved news post, selecting a replacement, removing it, and confirming the blog image still served. Verified one expandable sidebar group at a time on desktop and mobile. Reviewed the editor and navigation screenshots in output/news-editor-*.png and output/nav-mobile.png. A second run with TEST_LAYOUTS=1 checked all 42 dashboard routes at 1440, 768 and 360 pixels. After fixing the hidden upload input on Files, all 126 checks passed without horizontal page overflow.

The public visual script passed at 1440, 1024, 768, 390 and 360 pixels. All 14 public Chromium journeys and 18 unit tests passed. Build, typecheck and lint passed.

## Expanded content and motion

The [workbook audit](workbook-audit.md) distinguishes source references, route checks and browser evidence. `node scripts/compare-requirements.mjs` matched 113 IDs with zero text differences. `node --import tsx scripts/audit-workbook.mjs` checks the running development site and local database. It covers English and Japanese pages, product and domain links, contextual demo parameters, sample search queries, downloads and image references. A successful route does not establish editorial accuracy, approval or usability with first-time participants.

`node scripts/test-motion.mjs` recorded 16 scroll positions for a 480 px wheel movement on each of five representative routes. It verified heading animation, button and arrow feedback, reduced motion, and the dimensions of listing and article images at 1440, 768, 390 and 360 px. The tablet screenshot confirmed that the reset button now fits beside the three filters. The [load report](performance.md) documents the separately throttled browser test.

## Editorial redesign

- The production build, typecheck, lint, 21 unit tests and 18 Chromium journey tests passed. The desktop and mobile navigation test distinguishes the new contextual directory and footer links from the short menu labels.
- Chromium checks at 360, 390, 768, 1024 and 1440 pixels covered homepage, career, library and product layouts. The motion test checked scrolling, reduced motion, hover feedback and 16:9 listing and detail images. The desktop accessibility checks include the homepage and demo form.
- The additional script `node scripts/test-edition.mjs` checks eight routes at five widths, including the Japanese product layout. It opens a question, follows team links, checks visible controls against viewport edges and runs axe A and AA rules at 1440 pixels. These are browser emulations.
- The isolated dashboard run covered all 42 areas at 1440, 768 and 360 pixels. A separate workflow run covered permissions, restoring a revision, editor publishing, translation, featured image independence, bulk actions and local TLS SMTP. The publishing fixture now captures the careers graphic and the company illustration.
- The workbook audit checked 318 public URLs and reported zero errors. Both confirmation routes are excluded from the schema and metadata assertions. The existing approval and launch dependencies remain open.

## Frontend and dashboard stability review

- Local Chromium on isolated production builds with copied public data and a separate seeded admin database. Viewports were emulated.
- scripts/test-page-bounds.mjs checked 318 server-rendered English and Japanese pages with JavaScript disabled at 360, 768, 1024 and 1440 px. No horizontal overflow detected for the sampled heading, control, navigation and image selectors across 1,272 layouts. See output/page-bounds.json.
- scripts/test-stability.mjs sampled 12 public and admin routes at 390 and 1440 px with cold caches, throttled networking and mobile CPU throttling. Non-input layout shifts fell from 39 events across 22 samples to zero across all 24 samples. See output/stability-before and output/stability-after for recordings and results. This test does not measure field CLS.
- Motion checks passed for wheel easing and interruption, menu reopening, tour alignment, reduced motion, image ratios and control animation. All 42 admin areas fit at 360, 768 and 1440 px. Drawer focus and stable bulk actions passed.
- Production build, lint, typecheck, 21 unit tests, 18 browser tests, visual and edition checks and workbook audit passed. Admin workflow tests covered permissions, publishing, revisions, translation, images, SEO, bulk actions and local TLS SMTP. The isolated Windows SMTP harness used a temporary .NET test certificate in place of the unavailable OpenSSL executable.

## Floating navigation, artwork and inline film

The production build, type check, ESLint, 21 unit tests and 22 Chromium tests passed locally. The browser suite used an isolated copy of the development content. New bilingual checks cover hover and Escape across five menus, mobile inline playback, the solutions link, artwork loading in seven resource libraries and 14 distinct platform images. The film test also checks captions, play progress, absence of a dialog and transcript availability when the MP4 fails.

The visual and motion scripts passed. The responsive edition check reported no findings at 360, 390, 768, 1024 and 1440 CSS pixels. Screenshots include output/menu0-1440.png, output/review-platform.png, output/review-case-studies.png, output/review-news.png and output/review-webinars.png. These are emulated viewports, with no physical-device or production deployment checks.

## npm and hosted runtime checks

On Windows with Node 24.22.3, typecheck, lint, 21 unit tests, both Nuxt builds and 24 Chromium tests passed. The browser suite used an isolated development copy and included English and Japanese company pages, registration, navigation, media failure, reduced motion, forms and accessibility. Local Japanese translation returned text. The existing development server returned HTTP 200 on /, /leadership/, /locations/ and /admin/.

The packaged Vercel function served six routes with and without Node require(ESM) support from an empty working directory. A read-only Neon catalog check found all expected columns in leads, outbox, visitor_events and web_vitals. No remote writes, delivery checks or Vercel deployment were performed. The local Vercel build skipped Windows-only junction creation. Nuxt emitted a CSS source map deprecation warning.

## Staging demo comparison

The seeded Vercel build passed the six-route runtime check with require(ESM) disabled, plus the seeded content, image, range response, noindex and disabled safety checks. An explicit production environment with demo seeding failed closed as intended. Compared an isolated copy of the local CMS with the packaged preview. The 79 resources, 60 company entries, 14 products, 8 domains and 64 settings matched after allowing for fresh picture identifiers. All 20 original images and 20 listing thumbnails matched byte for byte.

Full-page Chromium screenshots at 1440 × 900 with reduced motion and warm fonts matched on the English and Japanese homepages, leadership, locations, insights, news, the workflow review webinar and duplicate review event. The first cold homepage comparison showed a 47 px difference in total height before the warm font check. Comparison logs are in output/preview-warm.log and output/preview-final.log. Typecheck, lint, 21 unit tests, the regular build and 24 browser tests passed during this phase. No hosted deployment was inspected.
