import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import edition from '../infrastructure/demo-edition.json' with { type: 'json' }

const env = { ...process.env }
delete env.RX_PREVIEW_ASSETS
const preview = env.RX_SEED_DEMO === '1' || (env.VERCEL_ENV === 'preview' && env.RX_SEED_DEMO !== '0')
if (preview && env.NUXT_PUBLIC_ENVIRONMENT === 'production') {
  throw new Error('Demo content requires staging. Set RX_SEED_DEMO=0 for a live build.')
}
const root = preview ? mkdtempSync(join(tmpdir(), 'rx-demo-')) : undefined
try {
  if (root) {
    // Both generators operate only on a new temporary database, never the developer's CMS.
    const seedEnv = { ...env, RX_CMS_DIR: root, NODE_ENV: 'development', NUXT_PUBLIC_ENVIRONMENT: 'development',
      RX_DEMO_DATE: edition.created, NUXT_DATABASE_URL: '', NUXT_SAFETY_DATABASE_URL: '' }
    for (const script of ['infrastructure/seed.ts', 'infrastructure/populate-demo.mjs']) {
      execFileSync(process.execPath, ['--import', 'tsx', script], { env: seedEnv, stdio: 'inherit' })
    }
    const db = new DatabaseSync(join(root, 'website.sqlite'), { readOnly: true })
    const sections = ['content_items', 'locations', 'job_posts', 'claims', 'media_register', 'files',
      'article_images', 'homepage', 'navigation', 'footer', 'site_zone']
    const query = db.prepare('SELECT data FROM active_records WHERE section=? ORDER BY id')
    const records = Object.fromEntries(sections.map(section => [section, query.all(section).map(row => JSON.parse(row.data))]))
    db.close()
    // Reproduce only the public changes made after the original local demo was generated.
    Object.assign(records.homepage[0], edition.homepage)
    for (const section of ['locations', 'job_posts', 'content_items']) {
      for (const edit of edition[section]) {
        const target = records[section].find(row => edit.legacy_slug
          ? row.legacy_slug === edit.legacy_slug
          : row.slug === edit.slug && row.locale === edit.locale)
        if (!target) throw new Error('Missing demo entry in ' + section)
        Object.assign(target, edit)
      }
    }
    env.RX_PREVIEW_ASSETS = join(root, 'uploads')
    writeFileSync(join(env.RX_PREVIEW_ASSETS, 'records.json'), JSON.stringify(records))
  }
  execFileSync(process.execPath, ['node_modules/@nuxt/cli/bin/nuxi.mjs', 'build', '--preset', 'vercel'], { env, stdio: 'inherit' })
} finally {
  if (root) rmSync(root, { recursive: true, force: true, maxRetries: 3 })
}
