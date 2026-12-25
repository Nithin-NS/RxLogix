import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import pg from 'pg'
export async function recordSafetyTest(databaseUrl: string, environment: string, testReference: string) {
  if (environment !== 'development' || !/^TEST-[A-Z0-9]{1,30}$/.test(testReference)) throw new Error('Development test references only')
  const reference = randomUUID(), received = new Date().toISOString()
  if (databaseUrl) {
    const pool = new pg.Pool({ connectionString: databaseUrl })
    try { await pool.query('INSERT INTO safety_intake (reference,test_reference,received_at,status) VALUES ($1,$2,$3,$4)', [reference, testReference, received, 'restricted-pending']) }
    finally { await pool.end() }
  } else {
    const dir = resolve(process.cwd(), '.data')
    mkdirSync(dir, { recursive: true })
    const db = new DatabaseSync(resolve(dir, 'restricted-safety.sqlite'))
    try {
      db.exec('CREATE TABLE IF NOT EXISTS safety_intake (reference TEXT PRIMARY KEY,test_reference TEXT,received_at TEXT,status TEXT)')
      db.exec('CREATE TABLE IF NOT EXISTS training_handoff (reference TEXT PRIMARY KEY, transferred TEXT NOT NULL, acknowledged TEXT NOT NULL)')
      db.exec('BEGIN IMMEDIATE')
      const transferred=new Date().toISOString()
      db.prepare('INSERT INTO safety_intake VALUES (?,?,?,?)').run(reference,testReference,received,'simulation-acknowledged')
      const acknowledged=new Date().toISOString()
      db.prepare('INSERT INTO training_handoff VALUES (?,?,?)').run(reference,transferred,acknowledged)
      db.exec('COMMIT')
      return {reference, received, transferred, acknowledged, status:'simulation-acknowledged'}
    } finally { db.close() }
  }
  return { reference, received, status: 'restricted-pending' }
}
