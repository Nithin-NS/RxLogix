# Vercel and Neon

Vercel runs the Nuxt site and Nitro APIs. Neon stores inquiries, their delivery queue, visitor events and web vitals. The public site can run without a copy of the development database.

## Prepare a private preview

For a project already on Vercel, enable deployment protection, set `NUXT_PUBLIC_ENVIRONMENT=staging` and `RX_SEED_DEMO=1` in the environment used by that deployment, then build the updated commit without the previous cache. Keep the existing site URL and isolated Neon settings. There is no separate Neon seed command.

The Vercel build automatically seeds Preview deployments when `VERCEL_ENV=preview`. Set `RX_SEED_DEMO=0` to disable it. Other targets default to an unseeded build. Only enable the demo on a private review site. The build rejects a demo with `NUXT_PUBLIC_ENVIRONMENT=production`. Do not promote a demo artifact to a live site. Rebuild with the flag off.

1. Use an isolated Neon branch for previews. Copy its **pooled** PostgreSQL connection string from Connect. Keep TLS enabled. Use a separate database role with only the application permissions it needs.
2. For a new empty database only, run [leads.sql](../infrastructure/postgres/leads.sql) in the Neon SQL Editor on the intended branch. Skip this step for an existing schema. The Docker initialization file is for local use only.
3. Check the schema locally with `node --env-file=.env.production.local scripts/check-postgres.mjs` if the file points at the intended database. This checks column names in a read-only transaction. It does not test writes, constraints or delivery.
4. In Vercel, import the Git repository or open the existing project. Select the folder containing package.json and vercel.json. Choose Nuxt, Node 24.x and the default output directory. Remove any conflicting dashboard overrides. The repository runs `npm ci` and `npm run build:vercel`. Include package-lock.json in Git.
5. In Settings → Environment Variables, add the values below for Preview. Keep secret values out of Git. Local environment files are excluded from deployments.

| Variable | Value |
| --- | --- |
| NUXT_DATABASE_URL | Pooled Neon URL for this environment. Mark sensitive. |
| NUXT_SESSION_SECRET | Stable random secret of at least 32 characters, unique per environment. Mark sensitive. |
| NUXT_PUBLIC_SITE_URL | Full HTTPS origin for the preview, without a trailing slash |
| NUXT_PUBLIC_ENVIRONMENT | staging |
| RX_SEED_DEMO | 1 for the seeded private review site, 0 for a clean build |

6. Enable deployment protection and create a preview from a non-production branch. For the first rebuild after changing dependencies, redeploy without using the previous build cache. After changing variables, create a new deployment.
7. Check the homepage, /ja/, /request-a-demo/, /api/catalog, /api/content and /api/company. Inspect Vercel function logs for startup failures. Use synthetic test data only on an isolated preview with delivery disabled.

Keep Production variables separate. Use the approved site origin, production database and a distinct secret only after release approval. Never use development mode on Vercel.

## What remains local

- The demo runs both seed generators in a fresh temporary directory and bundles a read-only copy of the website sections and generated media. The reference date and selected public edits live in `infrastructure/demo-edition.json`. New local edits do not sync automatically. No local accounts, inboxes or database files are uploaded. The editor requires a local development server. Hosting the editor requires persistent database and object storage adapters plus authenticated remote access.
- The forms store a request and its outbox entry together. The delivery worker needs separate hosting and an approved adapter. Current delivery targets are local development or a Salesforce sandbox. Saving a request does not confirm delivery.
- The safety test endpoint is disabled outside development. Leave NUXT_SAFETY_DATABASE_URL unset on Vercel. Never send real safety reports to the test endpoint.
- Translation models remain local. Demo profiles, sample stories and illustrations are development-only and require approval or replacement before public use.

## Reproduce the runtime check

With Node 24 and npm 11, run these commands from the repository root in a clean checkout.

```sh
npm ci
npm run build
npm run build:vercel
node --no-experimental-require-module scripts/smoke-vercel.mjs
```

The last command runs the packaged function without local data or external credentials. It checks six GET routes with CommonJS loading of ES modules disabled. Windows builds skip per-route observability junctions. Linux builds retain the standard Vercel routing metadata.

For a seeded local build in PowerShell, run the following in a fresh shell.

```powershell
$env:RX_SEED_DEMO='1'
$env:NUXT_PUBLIC_ENVIRONMENT='staging'
npm run build:vercel
node --no-experimental-require-module scripts/smoke-vercel.mjs --seeded
```

See [Neon pooled connections](https://neon.com/docs/connect/connection-pooling) and [Vercel environment variables](https://vercel.com/docs/environment-variables).
