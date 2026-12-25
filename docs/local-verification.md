# Local verification and launch dependencies

The workbook has 113 requirement IDs. This pass moved 40 of the previous 53 partial items to implemented locally. The updated totals are 89 local implementations, 13 partial, nine blocked, one deferred and one prepared for monitoring. The [workbook audit](workbook-audit.md) lists every criterion. The [tracker](requirements.md) retains production dependencies even for locally implemented features.

Local implementation means the feature can be exercised with development fixtures. It does not imply that RxLogix has approved a claim, market, certification, release date, reference, film or translation. Synthetic demonstrations must remain outside production. The [40-item checklist](local-checks.json) identifies the local evidence for the changed rows.

## What the site owner can provide for the nine blocked rows

| ID | Needed from the owner | How to verify |
|---|---|---|
| DEM-05 | Salesforce sandbox upsert URL, a test integration account provisioned securely, field mapping, campaign fields and the unique external reference field | Compare one form against the saved record, including consent timestamp and empty optional fields. |
| DEM-06 | Queue IDs for US, India, Japan and fallback, territory rules and one existing test contact with a known owner | Test all four routes and confirm the existing owner remains unchanged. |
| DEM-07 | Operations test alert destination, named responder and a sandbox outage window | Pause delivery, capture the alert and resume. Confirm one record with the original receipt time. |
| DEL-13 | Staging URL, current site export or backup, DNS and TLS contacts, rollback authority and content, privacy, IT and sales sign-off owners | Restore the prior site on staging and test a demo before any DNS change. |
| DEL-14 | Explicit launch authorization, production URL, launch time, monitoring owner and access to verified Salesforce receipt IDs | Run checks at launch and 24 hours later. Escalate missing leads to the rollback owner. |
| USA-12 | Five new desktop visitors and five new mobile visitors, consent and a staging session schedule | Record device, first click, task time, completion and wrong turns. Use the same participants for the next three tasks. |
| USA-13 | The ten participants and a staging homepage with the final navigation | Reach PV Reports unaided in 20 seconds. |
| USA-14 | The same participants and a playable signal detection webinar on staging | Start the matching replay unaided in 30 seconds. |
| USA-15 | The same participants, test contact details and sandbox receipt lookup | From PV Signal open the form in one action and finish within 60 seconds. Confirm one receipt. |

Use the [study sheet](usability-study.md). The threshold is four successes out of five on each device class for each task. Provision credentials through a secret manager or server environment. Keep credentials out of chat, the repository and screenshots. No live launch, CRM delivery or human study was performed.

## Thirteen partial rows

| Rows | What is available locally | Remaining evidence |
|---|---|---|
| NAV-06, HOM-01 | Responsive layouts, short headline and reduced motion | Approved visual reference and a ten-second first-visit recognition study |
| VAL-06, VAL-08 | Fictional reference exercise, permission and expiry gates, dates, scope, document request | Authorized reference wording and dates, current evidence and review of the restricted-document process |
| UTI-02, UTI-03 | Language switching, Japan queue mapping, consent choices and withdrawal | Native-language review, sandbox handoff, regional policy and retention validation |
| DEL-03, DEL-04 | Metadata checks, reciprocal alternates, WebPage schema and internal crawl | Production validation, old URL, download, traffic and backlink inventories |
| DEL-05, DEL-06 | Chromium, axe, keyboard, reduced motion, mobile and desktop layouts | Screen-reader, manual zoom and real-device browser matrix |
| DEL-09, DEL-10 | Role restrictions, local throttling, snapshot integrity and failure signal | Hosting, HTTPS, MFA, edge controls, staging schedule, restore and IT alert test |
| DEL-12 | Local campaign and opportunity simulation | Sandbox report endpoint, real opportunity mapping and reporting checks |

## Reproducing the checks

- With the seeded development server on port 3000 run `node --import tsx scripts/audit-workbook.mjs`, `node scripts/test-acceptance.mjs`, `node scripts/test-motion.mjs`, `node scripts/test-visuals.mjs` and `npm run test:e2e -- --workers=1`. The crawl checked 318 paths, 320 distinct internal destinations, 140 English introductions, 21 images and 20 localized guide downloads. The two confirmation routes intentionally omit public structured data.
- `npm run test` covers review identity and publication gates, consent, territories, outbox recovery and sales aggregation. `node --import tsx scripts/sales-report.ts 2026-12 --example` runs a four-request exercise in memory with a synthetic USD 25,000 opportunity. No sales data is sent to Salesforce.
- After `npm run build`, run `node scripts/test-admin.mjs` and `node --import tsx scripts/test-lifecycle.mjs`. The first exercises 42 areas, revision restore, search suppression, permissions, images, deletion and local TLS mail. The second uses an isolated database to exercise rights withdrawal, expiry, draft removal, closed events, retired media and partnership routing. See [mobile load results](performance.md).
- The product tours use timed illustrations, text captions and transcripts. The added podcast interviews are transcript editions. The existing sample audio and film support playback tests. The restricted training queue accepts artificial references only. A local acknowledgment is simulated, with no transfer to a live safety team.

## Local snapshot drill

`node scripts/test-snapshot.mjs` tests a disposable database, sample page, image and form configuration, checksum mismatch, overwrite prevention and a failed snapshot. For a local installation use `node scripts/snapshot.mjs save <data-folder> <private-backup-folder>`, then `node scripts/snapshot.mjs restore <snapshot-folder> <new-empty-path>`. The restore path must not exist. Keep the backup destination outside the site and restrict access. Use an encrypted volume because these files can include form data and account records. Stop writes during the copy for consistency across files. The command includes website, leads, analytics and uploads. The restricted safety store is excluded. The script emits RXLOGIX_SNAPSHOT_FAILED and exits nonzero on error. It does not install a schedule or notify IT. Those depend on the staging environment.
