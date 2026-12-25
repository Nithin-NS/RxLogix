# RxLogix website

This repository contains the Nuxt 4 website, a local content and search stack, a durable inquiry queue, and acceptance documentation. The workbook remains the scope authority. All supplied examples and generated media are development material awaiting client review.

## Local website

Use Node 24 and pnpm 11.25.0.

```powershell
pnpm install --frozen-lockfile
pnpm seed
pnpm demo:populate  # optional bilingual development samples
pnpm setup:translation
pnpm dev
```

Open http://localhost:3000. The default development mode uses SQLite under `.data`, with no external credentials. Visit PV Signal, select Request a Demo, enter synthetic contact details and inspect the private receipt. The worker writes deliveries to a separate local SQLite sink.

```powershell
pnpm worker --once
pnpm typecheck
pnpm lint
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
pnpm build
```

Keep `.data` private. Do not enter real patient or customer information. Browser tests create synthetic requests.

For a cold-load audit, serve `.output/server/index.mjs` on port 3001 and run `pnpm test:performance`. Results are written to [performance results](docs/performance-results.json).

The Japanese first-load font is a variable Noto Sans JP subset. Its [SIL license](public/fonts/OFL-NotoSansJP.txt) is included. After changing Japanese copy, download the [Noto Sans JP variable TTF](https://github.com/google/fonts/blob/main/ofl/notosansjp/NotoSansJP%5Bwght%5D.ttf) and run `node scripts/subset-japanese-font.mjs path/to/NotoSansJP.ttf`. The script selects characters used in the application and shared content. Other characters use the full Noto Sans JP fallback.

## Local Nuxt admin

Run `pnpm seed` once for a fresh development database, then `pnpm dev`. Visit [Admin](http://127.0.0.1:3000/admin) to set your local password. Existing records are preserved. See the [editing guide](docs/editor-guide.md). The admin and SQLite form inboxes run in the local development server. Docker is optional for PostgreSQL and Meilisearch.

Run the isolated dashboard checks with `pnpm build` followed by `node scripts/test-admin.mjs` on a free port 3015.

## Structure

| Location | Purpose |
| --- | --- |
| `app/` | Nuxt pages, layouts, components, styles, composables and plugins |
| `shared/` | Typed product and domain registry, schemas, publication rules and search |
| `server/` | Nitro APIs, storage adapters, redirects and publication checks |
| `worker/` | Durable delivery and search synchronization |
| `infrastructure/` | SQLite fixtures, seed, PostgreSQL migrations, backups and hosting examples |
| `tests/` | Unit, browser, accessibility and compatibility checks |
| `docs/` | Requirements, progress, approvals, evidence and operating instructions |

## Content and integrations

Read the [editor guide](docs/editor-guide.md), [approval checklist](docs/approvals.md) and [operations runbook](docs/operations.md). Product, domain and AI statements are provisional. The public publication filter suppresses expired content and claims. The site cannot deliver to live Salesforce. The sandbox adapter requires an explicitly configured sandbox endpoint.

The [requirements tracker](docs/requirements.md) covers all 113 IDs. [Progress](docs/progress.md) and [test evidence](docs/test-evidence.md) record local work and remaining acceptance checks. No deployment, DNS change or client approval has been performed.

