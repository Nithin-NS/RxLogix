import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import pg from 'pg'
import type { AnalyticsEvent } from '../../shared/analytics'
let local: DatabaseSync | undefined
let pool: pg.Pool | undefined
export async function recordEvent(event: AnalyticsEvent, url: string, environment: string) {
  if (url) {
    pool ||= new pg.Pool({ connectionString: url })
    await pool.query('INSERT INTO visitor_events (event,product,page) VALUES ($1,$2,$3)', [event.event, event.product, event.page])
  } else {
    if (environment !== 'development') throw new Error('PostgreSQL required')
    if (!local) {
      const dir = resolve(process.cwd(), '.data')
      mkdirSync(dir, { recursive: true })
      local = new DatabaseSync(resolve(dir, 'analytics.sqlite'))
      local.exec("CREATE TABLE IF NOT EXISTS visitor_events (event TEXT,product TEXT,page TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP)")
    }
    local.prepare('INSERT INTO visitor_events (event,product,page) VALUES (?,?,?)').run(event.event, event.product, event.page)
  }
}
