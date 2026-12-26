import { DatabaseSync } from 'node:sqlite'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

export type Row = Record<string, unknown>
let snapshot: Record<string, Row[]> | undefined
export function loadDemoSnapshot(records: Record<string, Row[]>) {
  snapshot = records
}
let connection: DatabaseSync | undefined
export function cms() {
  if (!connection) {
    const root = resolve(process.env.RX_CMS_DIR || '.data')
    mkdirSync(root,{recursive:true})
    connection = new DatabaseSync(resolve(root,'website.sqlite'))
    connection.exec(`PRAGMA busy_timeout=3000; PRAGMA journal_mode=WAL;
      CREATE TABLE IF NOT EXISTS records (section TEXT, id INTEGER, data TEXT NOT NULL, PRIMARY KEY(section,id));
      CREATE TABLE IF NOT EXISTS bin (area TEXT,ref TEXT,title TEXT,deleted TEXT,source TEXT,ids TEXT,PRIMARY KEY(area,ref));
      CREATE TABLE IF NOT EXISTS highwater (section TEXT PRIMARY KEY,n INTEGER);
      CREATE VIEW IF NOT EXISTS active_records AS SELECT r.* FROM records r WHERE NOT EXISTS
        (SELECT 1 FROM bin b,json_each(b.ids) i WHERE b.source=r.section AND i.value=r.id);
      CREATE TABLE IF NOT EXISTS email_jobs (reference TEXT, audience TEXT, kind TEXT, state TEXT, created TEXT, updated INTEGER, attempts INTEGER DEFAULT 0, error TEXT,PRIMARY KEY(reference,audience));
      CREATE TABLE IF NOT EXISTS account (id INTEGER PRIMARY KEY CHECK(id=1), hash TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, expires INTEGER);
      CREATE TABLE IF NOT EXISTS member_sessions (digest TEXT PRIMARY KEY, member INTEGER, expires INTEGER);
      CREATE TABLE IF NOT EXISTS history (id INTEGER PRIMARY KEY, section TEXT, record_id INTEGER, data TEXT, saved TEXT);`)
  }
  return connection
}
export function rows<T = Row>(section: string): T[] {
  if (snapshot) return structuredClone(snapshot[section] || []) as T[]
  return cms().prepare('SELECT data FROM active_records WHERE section=? ORDER BY id').all(section).map(r=>JSON.parse(String(r.data)))
}
export function getRow(section: string,id: number): Row | undefined {
  if (snapshot) return structuredClone(snapshot[section]?.find(row => row.id === id))
  const r = cms().prepare('SELECT data FROM active_records WHERE section=? AND id=?').get(section,id)
  return r ? JSON.parse(String(r.data)) : undefined
}
export function put(section: string, data: Row) {
  const db = cms()
  const id = Number(data.id || db.prepare('SELECT max(coalesce(max(id),0),coalesce((SELECT n FROM highwater WHERE section=?),0))+1 n FROM records WHERE section=?').get(section,section)!.n)
  const row = {...data,id}
  db.prepare('INSERT OR REPLACE INTO records VALUES (?,?,?)').run(section,id,JSON.stringify(row))
  return row
}
export function atomic<T>(fn:()=>T) {
  const db=cms()
  db.exec('BEGIN IMMEDIATE')
  try { const result=fn(); db.exec('COMMIT'); return result }
  catch (error) { db.exec('ROLLBACK'); throw error }
}
export function initialized() {
  if (snapshot) return true
  // Public requests on a read-only serverless deployment must not create a local database.
  if (!connection && !existsSync(resolve(process.env.RX_CMS_DIR || '.data', 'website.sqlite'))) return false
  return Boolean(getRow('migration',1))
}
export function claimsMap() {
  return new Map(rows('claims').map(c => [String(c.id), { ...c, id: String(c.id) }]))
}

