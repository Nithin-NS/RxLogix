# Development progress

## Phase 1 — Inventory and structure

Read the plan, master prompt and workbook. Imported all 113 requirements without changing the workbook. The prompt and workbook have matching IDs and matching path, functionality and acceptance text after whitespace normalization. Created the shared registry, design tokens and project standards. No legacy exports or approved brand assets were supplied.

## Phase 2 — First working journey

Built the responsive header, footer, homepage, PV Signal page and contextual demo form. The form persists a request and outbox event before showing a private receipt. Reviewed desktop, tablet and mobile screenshots in English and Japanese. Corrected tablet header wrapping and responsive layouts.

## Phase 3 — Platform and solutions

Added 14 distinct product workflows, architecture, eight domain pages, AI examples and value pages. Domain links remain subject to Product review. ROI is tested. The interactive ownership calculator is deferred under VAL-04.

## Phase 4 — Publishing and discovery

Added resource and company templates, localized search, media playback and fallback, publication checks, preview, editorial snapshots and rollback, and Directus schema and seed. Added development-only captioned media. CMS and search service integration require a running Docker daemon for verification.

## Phase 5 — Integrations

Implemented transactional storage, idempotent retries, separate inquiry purposes, local delivery and a Salesforce sandbox adapter. Added consent-aware events, restricted synthetic safety intake and optional field monitoring. The sandbox, approved safety procedure and sales reporting remain unverified.

## Phase 6 — Acceptance and release

Added browser and unit tests, screenshot capture, performance profiling, CI, backup and restore scripts, migration checks and release runbooks. Local outcomes are recorded in [test evidence](test-evidence.md) and [performance](performance.md). External approvals, real-device checks, human studies, staging restore and launch verification remain open.

Production compression and a compact Japanese font subset resolved the initial cold-load failures. All 126 localized routes passed the fixed 4G test. The final browser suite and five-project browser matrix passed against the production build.

## Resume here

Read [requirements](requirements.md) for each ID and its dependency. Obtain the inputs in [approvals](approvals.md), run the infrastructure checks in [operations](operations.md), and update the tracker after each verified phase. Regenerate the tracker with `node scripts/update-requirements.mjs` after updating its status and evidence mappings.

## Local Nuxt administration

The same Nuxt server now handles /admin, separate content editors, settings and submission inboxes. Migrated 100 content rows, 18 revisions, 4 claims, 8 media entries, 15 files, 2 jobs and 2 locations. The previous database backup is retained privately. Use pnpm seed on a new workspace before running pnpm dev. The local password account is restricted to loopback development. Remote identity, role separation and production deployment remain pending.

## Dashboard roles and development samples

The existing administrator retains the username admin and the original password. Three editable starter roles and one disabled example user are available. Permissions are checked in the Nuxt API on each request. The site remains local development only. Inbox examples are synthetic and excluded from delivery. The role and user management update supersedes the single-account description above.

## Rich content editor

Added a shared Tiptap editor, structured document validation, section-specific image uploads, private previews and public rendering for English and Japanese. Existing text remains readable. The product workflow keeps its three structured steps. Remote deployment, content approval and production media storage remain open.

## Dashboard deletion and email

Added record selection, per-section Trash, administrator restoration and permanent deletion, dependency checks and role-level Delete. Email settings include twelve independent plain text templates for six forms, recipient overrides, TLS SMTP verification, test delivery and retry status. SMTP remains off until configured. No external email or CRM delivery was requested for testing.

## Publishing, localization and visual updates

Added global time zone settings, date defaults, local Japanese translation, unique slugs and bilingual links. Implemented the six follow-up updates across local Mailpit delivery, featured images, localized metadata, page motion, illustrated navigation and animated SVGs for key page types. Refreshed the 113-row tracker. Production mail, approved imagery, Japanese review and the ten-second first-visit usability study remain external release tasks.

## Email template library

Added named templates for all six forms and both recipients. Existing messages remain active. Administrators can create, duplicate, edit, select, activate and permanently delete inactive templates. Added Automatic, HTML and Plain text modes with isolated preview, variable escaping, filtered markup and multipart delivery. Refreshed all 113 tracker entries.

## Author selection, post images and responsive navigation

Added a searchable author selector for resource and claim editors, optional public bylines for users, and keyboard selection. Moved the featured image control under Title and Status and added thumbnails to dashboard rows. Removed repeated artwork from article lists when a post has no image. The sidebar opens one group at a time. Aligned public filters and dashboard controls and corrected a hidden upload input that widened the Files page. Refreshed the 113-row tracker.

## Expanded bilingual demo and workbook verification

Compared 113 workbook rows, refreshed the [tracker](requirements.md) and recorded [acceptance criteria, inventory and local evidence](workbook-audit.md). Added development scenarios across the library, company, careers and dashboard. Retained the specified product and domain counts. Added 16:9 cards, consistent action styling, heading and icon feedback and wheel easing. Preserved native touch, small trackpad gestures, nested scroll areas and reduced motion. Corrected tablet filter wrapping and duplicate countries in office summaries. Added HTML compression and on-demand image derivatives for large article thumbnails.

## Local completion and release evidence

Reimported the workbook, reconciled all 113 IDs and expanded the browser, publication and backup checks. Added timed tours for 14 products, eight domain training records, six selectable AI tasks, a linked review-time calculation and simulated restricted handoff. Bound claim approval to a separate signed-in reviewer. Gated expired booking links and retired files. Verified webinar revision recovery, user permissions and partner routing. The [local verification report](local-verification.md) records the evidence, 13 remaining partial rows and inputs for all nine blockers. Build, typecheck, lint, 21 unit tests and 18 browser tests passed.

## Editorial redesign

Adapted the ten supplied reference captures to the bilingual RxLogix site. The workbook palette remains white, ink and orange. The additional shades distinguish workflow groups. The homepage uses a poster for the existing film, a linked product index, photographic task cards and illustrated workflow examples. Product and domain pages share tabs, previews, related cards and questions. The library uses editorial rows and article navigation. Careers lists jobs by team. The dashboard shares the typography, focus treatment and palette.

Anton (Latin, SIL OFL, license under public/fonts) supplements Inter and the Japanese font stack. The development-only reviewer and laboratory images under public/media are generated illustrations of fictional people. They are neither staff portraits nor customer endorsements. Replace them with approved media before public use. Product windows illustrate example records and do not represent screenshots of production software. The official mark and client review are still pending.

## Frontend and dashboard stability review

Reviewed all 23 installed design skills and documented applicable web guidance in DESIGN.md. Refined the condensed headline, navigation, photography, controls and footer against the supplied Reevo references while retaining RxLogix orange. Stabilized font loading, image space, tour captions, login, dashboard metrics and bulk actions. Improved drawer focus, interruptible wheel scrolling and reduced motion. See docs/test-evidence.md for coverage. The 113 workbook items retain their previous status.

## Navigation, editorial artwork and homepage playback

Replaced the full-width desktop flyout with floating panels sized by section. Added pointer previews and retained keyboard, touch, Escape and no-script links. The homepage now links to solutions alongside the platform action. Its poster starts inline playback with native controls, captions, analytics and a transcript fallback. Other video pages retain their own player.

Created 40 patterned artwork variants and 14 product covers. Rebuild them with `node --import tsx scripts/render-covers.mjs`. These are illustrative interfaces using fictional records. They do not establish product claims. Updated the demo generator and refreshed 20 local originals and their thumbnails only where the originals matched the previous generator. The backup is under output/cover-backups. Custom uploads remain in storage. The library applies editorial framing to custom covers. No workbook status changed.

## Company pages, registration and homepage features

Leadership uses two cards per row above 680 px. Supplied portraits and featured images take priority over generated images. The 11 fictional headshots in public/media/demo-team-*.webp apply only to development profiles with known demo slugs. Use approved photos and biographies for real leaders. Offices use a country filter and linked cards with full details on individual pages.

Upcoming webinars and events share the registration form, calendar download and separate related links. The homepage now shows images for the value and trust links and a featured case study with a breakdown of the challenge, solution and outcome. The site footer uses charcoal. No change to workbook status or approvals.

## npm and Vercel verification

Standardized the project on npm and Node 24. Updated dependencies within compiler and runtime compatibility, restored the Nuxt CLI and bundled HTML parsers with their consumers. The hosted build excludes demo initialization and local translation setup. Fixed two editor textarea type errors and the Windows Vercel junction failure. Added the [Neon setup guide](vercel-neon.md) and a packaged function check to CI. The 113 requirement statuses and external approvals remain unchanged. Hosted CMS storage, remote admin access and live delivery remain open.

## Seeded Vercel previews

The Vercel build now supports the local demo edition on staging. It runs both generators in isolation and packages a read-only selection of content and images. The demo edition fixes the original reference date and reproduces selected changes to public copy, settings and artwork. The staging flag does not enable local administration, the safety simulator or local delivery. No database migration, customer contact or deployment occurred. No change to the 113 requirement statuses or external approvals.
