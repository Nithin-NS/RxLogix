# Operations and release runbook

## Environments

Development uses synthetic content and local delivery. Staging should use isolated databases, buckets, search indexes and approved sandbox integrations. Set `NUXT_PUBLIC_ENVIRONMENT=staging` to exclude development fixtures. Production settings and credentials require IT approval.

Production builds default to staging behavior. Set the environment explicitly for each deployment. The local delivery adapter is restricted to development.

Set server secrets through the hosting secret manager. Never place secrets in public runtime configuration or source control. Configure a PostgreSQL URL, a separate safety database, a session secret of at least 32 characters and the HTTPS site URL. Use distinct read-only CMS, editorial and search identities. Keep the web process off the public network behind the trusted ingress.

The Nginx example in `infrastructure/nginx/site.conf.example` supplies TLS, headers, body limits and rate limiting. Enable `NUXT_TRUSTED_PROXY` only when the ingress replaces forwarded headers and the web port is private. Before enabling any remote dashboard, configure SSO with individual MFA, restrict preview and editorial routes, and validate the policy with IT. The example CSP permits inline Nuxt and motion styles and scripts. Tighten it with a tested nonce policy during staging.

## Storage and delivery

Apply `infrastructure/postgres/leads.sql` and `safety.sql` to their separate databases. Existing installations need the numbered migration after a reviewed backup. The Compose initialization runs only on a new data volume. Use separate database roles for CMS, inquiries and safety.

The worker claims leased outbox entries, retries with backoff and emits a reference-only alert after repeated failures. Connect `delivery_retry_alert` and `worker_tick_failed` logs to an approved on-call destination. Monitor queue age and failures. The local adapter writes a synthetic sink. The sandbox adapter uses a HTTPS `*.sandbox.my.salesforce.com` endpoint and an idempotent PUT keyed by the original reference. Configure `SALESFORCE_QUEUES` and the approved sandbox token. The endpoint must implement the payload contract in `server/services/delivery.ts`, preserve existing owners and route each inquiry kind independently.

Verify US, India, Japan and fallback routing, consent timestamps, blank optional fields, duplicate retries and an outage recovery in the sandbox. The adapter deliberately rejects live Salesforce hosts. Production delivery needs separately approved implementation and verification.

Keep safety records in the restricted database. The development test endpoint accepts only synthetic references. The site displays published, approved safety handoff links when configured. Safety staff must approve the actual channel and procedure before release.

## Backups and restoration

The Compose `ops` profile runs database and media snapshots every 24 hours. Health checks look for recent success markers. Connect unhealthy containers and failed job logs to IT alerting. Local backup volumes are unencrypted development storage. Staging needs encrypted, access-controlled, off-host retention and independent monitoring.

```powershell
docker compose --profile ops up -d backup media-backup
docker compose ps
```

Restore only into a new staging database. Choose the actual snapshot timestamp and a new database name. The restore script refuses existing databases and never drops them.

```powershell
$env:RESTORE_DATABASE = 'restore_rxlogix_drill'
$env:RESTORE_FILE = '/backups/<timestamp>/rxlogix.dump'
docker compose --profile restore run --rm restore
```

Repeat for safety in separate new databases. Restore media into a new private staging bucket. Compare a page, an image, a form configuration and row counts. Verify a failed backup reaches the on-call channel. Record the snapshot, time, operator and outcome. Never restore over a live database during a drill.

## Release and rollback

1. Obtain Brand, Product, Legal, Privacy, Safety, IT and Revenue Operations sign-off. Review the [approval checklist](approvals.md).
2. Import the legacy URL, download, backlink and traffic exports into `docs/redirects.csv`. Mark each source keep, redirect or retire. Run `npm exec -- tsx scripts/check-migration.ts --strict --sync`. Confirm each redirect is a single 301 and review retired URLs separately.
3. Run CI, the browser matrix, accessibility checks, native review, the human study and a staging restore. Validate structured data and the public sitemap.
4. Back up the current site and configuration. Record the prior deploy artifact, database version, certificate, DNS plan, owners and rollback criteria. Rehearse restoring the prior site and test a sandbox demo receipt before any authorized DNS change.
5. After an authorized release, verify key pages, redirects, search, both languages and sandbox delivery. Record receipt IDs and repeat at 24 hours. Escalate unresolved lead loss and use the rehearsed rollback.

No release, DNS change or live lead delivery has been authorized or performed here.

## Monitoring

Enable `NUXT_PUBLIC_PERFORMANCE_MONITORING` only after privacy approval. The Web Vitals client sends LCP, INP and CLS after optional consent. Run `npm exec -- tsx scripts/performance-report.ts` against the approved database for mobile 28-day p75 results. Fewer than 30 samples per metric is insufficient data. Targets are LCP 2.5 seconds, INP 200 milliseconds and CLS 0.1. Assign an owner to missed targets.

Review event retention and aggregate campaign-to-opportunity reporting in Salesforce with Revenue Operations. The read-only `npm exec -- tsx scripts/sales-report.ts YYYY-MM` command uses an approved sandbox report endpoint. It returns source and campaign totals, qualified meetings per 100 requests, and pipeline amounts grouped by currency. The endpoint contract returns paginated `records` and a nullable `nextCursor` with fields defined in `shared/sales-report.ts`. No sales outcome is claimed before the sandbox trace is verified.

## Local dashboard backup

Stop the Nuxt server and worker before copying the complete private .data directory including the SQLite databases, journals and uploads. Store it securely. The PostgreSQL backup job does not include SQLite. Restore into a separate development workspace and verify the jobs, uploads and submissions.

### Local Japanese translation

Run `npm run setup:translation` once after installing packages on a new machine. The pinned Xenova M2M100 418M quantized model requires roughly 632 MB of downloads. Drafts and manually completed translations work without a model. The local CPU worker loads on first use and exits after three idle minutes. No content is sent to a translation service. Start the server from the project root or set RX_TRANSLATOR_ROOT to the absolute directory containing scripts/translate.mjs, node_modules and .data/translation. A standalone .output copy alone lacks these files.

If translation fails, the editor retains the unsaved form. Check the model installation, retry, or complete Japanese manually. Translation requests allow 50,000 characters of unique English text and a four-minute processing window. Review translations before public release.

### Windows development mail

For a fresh Windows x64 checkout run `./scripts/install-mailpit.ps1` from PowerShell. It verifies the pinned v1.35.1 archive. Run `npm run mailpit` or `npm run dev` to start the local service. SMTP binds to 127.0.0.1 port 1025 and the inbox to 127.0.0.1 port 8025. The development server defaults to this unauthenticated loopback connection when no SMTP settings have been saved. Other SMTP servers still require TLS.

The service runs independently and stores up to 500 messages in .data/mailpit.db. Use synthetic submissions. To verify email after building, run `$env:TEST_MAILPIT='1'` then `node scripts/test-admin.mjs` in PowerShell. This test uses a temporary site database and leaves test messages in the local inbox.
