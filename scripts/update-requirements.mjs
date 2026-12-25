import { readFileSync, writeFileSync } from 'node:fs'
import { products, domains } from '../shared/registry.ts'

const rows = JSON.parse(readFileSync('docs/requirements-source.json', 'utf8').replace(/^\uFEFF/, ''))
if (rows.length !== 113 || new Set(rows.map(r => r.id)).size !== 113) throw new Error('Expected 113 unique IDs')
const groups = {
  NAV: ['app/components/SiteHeader.vue; app/components/SceneArt.vue; app/components/SiteFooter.vue; app/components/Breadcrumbs.vue; app/assets/css/main.css; app/assets/css/edition.css; app/plugins/scroll.client.ts', 'Keyboard and mobile menu test; visual review'],
  HOM: ['app/components/HomePage.vue; app/components/SafetyWindow.vue; app/components/WorkflowVisual.vue; app/components/SceneArt.vue; scripts/test-visuals.mjs; app/components/MediaDialog.vue', 'Homepage accessibility test; screenshot review'],
  PLA: ['app/components/PlatformPage.vue; app/components/ProductPage.vue; app/components/ProductGuide.vue; app/components/WorkflowTour.vue; shared/registry.ts', 'Registry unit test; route crawl; visual review'],
  MOD: ['app/components/ProductPage.vue; shared/examples.ts; shared/registry.ts', 'Registry unit test; route crawl; review example content'],
  SOL: ['app/components/SolutionsPage.vue; shared/scenarios.ts; shared/registry.ts', 'Registry unit test; route crawl; manual filter review'],
  DOM: ['app/components/SolutionsPage.vue; shared/scenarios.ts; shared/registry.ts', 'Route crawl; manual example and link review'],
  PVO: ['app/components/AiPage.vue; app/components/DecisionExample.vue', 'Route crawl; manual workflow review'],
  VAL: ['app/components/ValuePage.vue; app/components/ReviewExercise.vue; shared/demo.ts', 'ROI unit test; manual content review'],
  RES: ['app/components/ResourcePage.vue; app/components/ResourceList.vue; infrastructure/populate-demo.mjs; app/components/AuthorPicker.vue; shared/resources.ts', 'Filter/history and playback/failure browser tests'],
  COM: ['app/components/CompanyPage.vue; shared/company.ts; server/api/company.get.ts', 'Route crawl; manual company workflow review'],
  DEM: ['app/components/DemoForm.vue; server/api/demo.post.ts; server/services/leads.ts; server/services/mail.ts; server/services/mail-html.ts; app/components/AdminMail.vue; scripts/mailpit.mjs; scripts/test-management.mjs', 'Demo receipt browser test; validation and outbox unit tests'],
  UTI: ['app/components/UtilityPage.vue; app/components/SafetyPage.vue; shared/search.ts', 'Search/history and consent browser tests; search unit tests'],
  DEL: ['server/services/admin-records.ts; infrastructure/seed.ts; server/services/content.ts', 'See test evidence and staging checklist'],
  USA: ['app/components/SiteHeader.vue; app/components/HomePage.vue; app/components/DemoForm.vue', 'Browser journeys and screenshot review'],
}
const locations = {
  'NAV-04': 'app/components/Breadcrumbs.vue; app/plugins/navigation.client.ts',
  'NAV-05': 'app/components/SiteFooter.vue; app/components/PreferenceDialog.vue',
  'HOM-06': 'app/components/DecisionExample.vue; app/components/AiPage.vue',
  'HOM-07': 'app/components/HomePage.vue; app/components/ValuePage.vue',
  'HOM-08': 'app/components/ValuePage.vue; shared/publication.ts',
  'HOM-09': 'app/components/HomePage.vue; app/components/ResourcePage.vue; shared/resources.ts',
  'HOM-10': 'app/components/HomePage.vue; server/services/content.ts',
  'PLA-02': 'app/components/PlatformPage.vue; shared/registry.ts',
  'PVO-03': 'app/components/DecisionExample.vue; app/components/AiPage.vue',
  'RES-01': 'app/components/ResourcePage.vue; shared/resources.ts',
  'COM-05': 'app/components/CompanyPage.vue; app/components/InquiryForm.vue; server/api/inquiry.post.ts',
  'COM-06': 'app/components/CompanyPage.vue; app/components/SafetyPage.vue; server/api/inquiry.post.ts',
  'DEM-05': 'server/services/delivery.ts; tests/unit/core.test.ts',
  'DEM-06': 'server/services/delivery.ts; tests/unit/core.test.ts',
  'DEM-07': 'server/services/process-outbox.ts; worker/index.ts; tests/unit/core.test.ts',
  'UTI-01': 'shared/search.ts; server/api/search.get.ts',
  'UTI-02': 'shared/registry.ts; shared/ui.ts; app/components/DemoForm.vue',
  'UTI-03': 'app/components/PreferenceDialog.vue; app/composables/useConsent.ts',
  'UTI-04': 'app/components/SafetyPage.vue; server/services/safety.ts',
  'UTI-05': 'app/components/SitePage.vue',
  'DEL-01': 'server/services/admin-records.ts; server/services/translate.ts; shared/publishing.ts; app/components/PublishingOptions.vue; app/pages/admin/[[section]].vue; app/components/AuthorPicker.vue; server/services/display.ts; server/api/admin/trash.post.ts; infrastructure/seed.ts; app/components/ArticleEditor.client.vue; app/components/RichBody.vue; scripts/test-admin.mjs; scripts/test-publishing.mjs',
  'DEL-02': 'server/services/admin-records.ts; tests/unit/review.test.ts; shared/publication.ts; infrastructure/seed.ts; tests/unit/core.test.ts',
  'DEL-03': 'app/components/SitePage.vue; server/routes/sitemap.xml.get.ts; shared/routes.ts',
  'DEL-04': 'docs/redirects.csv; scripts/check-migration.ts',
  'DEL-05': 'tests/e2e/journey.spec.ts; app/assets/css/main.css',
  'DEL-06': 'scripts/inspect-ui.mjs; tests/e2e/matrix.spec.ts',
  'DEL-07': 'scripts/performance.mjs; scripts/verify-load.mjs; docs/performance.md',
  'DEL-08': 'app/plugins/vitals.client.ts; server/api/vitals.post.ts; scripts/performance-report.ts',
  'DEL-09': 'server/services/request-guard.ts; server/services/admin-auth.ts; server/services/admin-team.ts; scripts/test-admin.mjs; docs/operations.md',
  'DEL-10': 'scripts/snapshot.mjs; scripts/test-snapshot.mjs; infrastructure/ops/backup.sh; infrastructure/ops/restore.sh; compose.yaml',
  'DEL-11': 'shared/analytics.ts; app/composables/useAnalytics.ts; server/api/events.post.ts',
  'DEL-12': 'scripts/sales-report.ts; tests/unit/review.test.ts; server/services/delivery.ts; docs/operations.md',
  'DEL-13': 'docs/operations.md; docs/approvals.md',
  'DEL-14': 'docs/operations.md',
  'USA-08': 'shared/search.ts; tests/unit/core.test.ts',
  'USA-09': 'app/components/ResourcePage.vue; app/router.options.ts; tests/e2e/discovery.spec.ts',
  'USA-10': 'app/components/DemoForm.vue; tests/e2e/journey.spec.ts',
}
const partial = {
  'DEL-07': 'Verify the full template set on staging. See docs/demo-load.json for local results.',
  'NAV-01': 'Official logo and final brand approval',
  'NAV-06': 'Approved brand assets and design sign-off',
  'NAV-07': 'Maintain copy limits as editors add content',
  'HOM-01': 'Five-person first-visit test',
  'HOM-02': 'Approved film and rights; local film is synthetic',
  'HOM-07': 'Approved metrics, scope and evidence; section suppresses unapproved figures',
  'HOM-08': 'Current permissions and approved references; no unapproved logos shown',
  'HOM-09': 'Approved measured case study and attribution',
  'HOM-10': 'Published client content and CMS staging validation',
  'PLA-03': 'Product review of claims, evidence and AI dependencies',
  'PLA-04': 'Approved screenshots and media rights; illustrations use synthetic data',
  'SOL-02': 'Product review of domain availability',
  'PVO-01': 'Product review of AI use cases',
  'PVO-02': 'Approved agent inventory and release status',
  'PVO-03': 'Product review of synthetic model example',
  'VAL-01': 'Approved supporting references',
  'VAL-05': 'Approved customer baseline and result',
  'VAL-06': 'Authorized regulator wording and permissions',
  'VAL-07': 'Approved production release records',
  'VAL-08': 'Current certifications and reviewed restricted-document process',
  'RES-02': 'Approved measured case studies',
  'RES-03': 'Approved recordings and speakers; CMS staging test',
  'RES-04': 'Approved venue and meeting details; staging test',
  'RES-05': 'Approved podcast audio and guest details',
  'RES-07': 'Approved accessible files and metadata',
  'COM-01': 'Approved milestones and company facts',
  'COM-02': 'Approved profiles, portraits and permissions',
  'COM-03': 'Operations-approved office details',
  'COM-04': 'Approved recruitment feed and application destinations',
  'COM-05': 'Approved partner routing and sandbox verification',
  'COM-06': 'Approved safety procedure and destination',
  'UTI-02': 'Native Japanese review and Japan routing test',
  'UTI-03': 'Privacy-approved regional notices and retention',
  'UTI-04': 'Safety-lead approval and restricted handoff procedure',
  'DEL-01': 'Staging workflow rehearsal',
  'DEL-02': 'Legal review of production wording and rights',
  'DEL-03': 'External structured-data validation and production crawl',
  'DEL-04': 'Legacy URL, download, backlink and traffic exports',
  'DEL-05': 'Manual screen-reader, 200% zoom and WCAG audit',
  'DEL-06': 'Real-device and full browser matrix sign-off',
  'DEL-09': 'HTTPS, MFA, edge limits and staging security review',
  'DEL-10': 'Scheduled staging backup, restore and alert drill',
  'DEL-11': 'Consented events tested locally; retention approval and staging verification',
  'DEL-12': 'Salesforce sandbox opportunity and reporting integration',
}
const blocked = {
  'DEM-05': 'Salesforce sandbox credentials and field mapping approval',
  'DEM-06': 'Salesforce sandbox queues and existing-owner test',
  'DEM-07': 'Salesforce outage and Operations alert integration',
  'DEL-13': 'Client sign-off and staging rollback rehearsal',
  'DEL-14': 'Authorized launch and 24-hour verification',
}
for (const r of rows) {
  if (r.id.startsWith('DOM-')) partial[r.id] = 'Product approval of the proposed mapping'
  if (r.id.startsWith('USA-') && Number(r.id.slice(4)) >= 12) blocked[r.id] = 'Recruit and test first-time participants on staging'
}
const checks=JSON.parse(readFileSync('docs/local-checks.json','utf8'))
const escape = s => String(s || '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim()
const output = [
  '# Requirements tracker', '',
  'Workbook scope is authoritative. See [source data](requirements-source.json), [source comparison](source-comparison.md), [test evidence](test-evidence.md) and [progress](progress.md).',
  '', 'Implemented means a local implementation exists. Partial means local work or acceptance remains incomplete. Blocked requires external input or testing. Client acceptance has not been recorded. Tests listed are targeted checks, and the evidence document records what actually ran.', '',
  '| ID | Requirement | Priority | Implementation | Test | Status | Evidence | Open dependencies |',
  '| --- | --- | --- | --- | --- | --- | --- | --- |',
]
for (const r of rows) {
  const prefix = r.id.split('-')[0]
  let [location, test] = groups[prefix]
  location = locations[r.id] || location
  if (prefix === 'MOD') location += '; ' + products[Number(r.id.slice(4)) - 1]?.slug
  if (prefix === 'DOM') location += '; ' + domains[Number(r.id.slice(4)) - 1]?.slug
  if(checks[r.id])test=checks[r.id]
  const status = r.id === 'VAL-04' ? 'Deferred' : r.id === 'DEL-08' ? 'Monitoring prepared' : blocked[r.id] ? 'Blocked' : checks[r.id] ? 'Implemented locally' : partial[r.id] ? 'Partial' : 'Implemented locally'
  const dependency = blocked[r.id] || partial[r.id] || (r.id === 'DEL-08' ? 'Launch, consent approval and sufficient field samples' : r.id === 'VAL-04' ? 'Workbook marks Later' : 'Client acceptance')
  const evidence = r.id === 'DEL-07' ? '[Performance results](performance.md)' : checks[r.id] ? '[Local verification](local-verification.md)' :
    r.id.startsWith('USA-') && Number(r.id.slice(4)) >= 12 ? '[Study sheet](usability-study.md)' : '[Local evidence](test-evidence.md)'
  output.push('| ' + [r.id, r.feature, r.priority, location, test, status, evidence, dependency].map(escape).join(' | ') + ' |')
}
writeFileSync('docs/requirements.md', output.join('\n') + '\n')
console.log('Updated ' + rows.length + ' requirements')



