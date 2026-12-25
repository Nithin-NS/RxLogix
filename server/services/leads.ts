import { createHash, randomBytes, randomUUID, timingSafeEqual, createHmac } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import pg from 'pg'
import type { DemoRequest } from '../../shared/demo'

export type InquiryKind = 'demo' | 'partner' | 'support' | 'careers' | 'registration' | 'document'
export interface StoredLead { reference: string; createdAt: string; kind: InquiryKind }
export interface OutboxItem extends StoredLead { payload: Record<string, unknown>; attempts: number }
export interface LeadStore {
  save(kind: InquiryKind, key: string, payload: Record<string, unknown>): Promise<StoredLead>
  claim(): Promise<OutboxItem[]>
  delivered(reference: string): Promise<void>
  failed(reference: string, attempts: number): Promise<void>
}
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const newLead = (kind: InquiryKind): StoredLead => ({ reference: randomUUID(), createdAt: new Date().toISOString(), kind })

export class SqliteLeadStore implements LeadStore {
  private db: DatabaseSync
  constructor(filename: string) {
    this.db = new DatabaseSync(filename)
    this.db.exec(`PRAGMA journal_mode=WAL;
      CREATE TABLE IF NOT EXISTS leads (reference TEXT PRIMARY KEY, idempotency_key TEXT UNIQUE NOT NULL, payload_hash TEXT NOT NULL, kind TEXT NOT NULL, payload TEXT NOT NULL, created_at TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS outbox (reference TEXT PRIMARY KEY REFERENCES leads(reference), status TEXT NOT NULL DEFAULT 'pending', attempts INTEGER NOT NULL DEFAULT 0, next_at TEXT NOT NULL DEFAULT '', lease_until TEXT NOT NULL DEFAULT '');`)
    const columns = this.db.prepare('PRAGMA table_info(outbox)').all().map(row => row.name)
    if (!columns.includes('next_at')) this.db.exec("ALTER TABLE outbox ADD COLUMN next_at TEXT NOT NULL DEFAULT ''")
    if (!columns.includes('lease_until')) this.db.exec("ALTER TABLE outbox ADD COLUMN lease_until TEXT NOT NULL DEFAULT ''")
  }
  async save(kind: InquiryKind, key: string, payload: Record<string, unknown>): Promise<StoredLead> {
    const hash = digest({ kind, payload })
    this.db.exec('BEGIN IMMEDIATE')
    try {
      const existing = this.db.prepare('SELECT reference, kind, created_at, payload_hash FROM leads WHERE idempotency_key = ?').get(key) as { reference: string; kind: InquiryKind; created_at: string; payload_hash: string } | undefined
      if (existing) {
        if (existing.payload_hash !== hash) throw new Error('IDEMPOTENCY_CONFLICT')
        this.db.exec('COMMIT')
        return { reference: existing.reference, kind: existing.kind, createdAt: existing.created_at }
      }
      const lead = newLead(kind)
      this.db.prepare('INSERT INTO leads VALUES (?, ?, ?, ?, ?, ?)').run(lead.reference, key, hash, kind, JSON.stringify(payload), lead.createdAt)
      this.db.prepare('INSERT INTO outbox (reference) VALUES (?)').run(lead.reference)
      this.db.exec('COMMIT')
      return lead
    } catch (error) { this.db.exec('ROLLBACK'); throw error }
  }
  async claim(): Promise<OutboxItem[]> {
    const now = new Date().toISOString()
    this.db.exec('BEGIN IMMEDIATE')
    let rows: { reference: string; kind: InquiryKind; created_at: string; payload: string; attempts: number }[]
    try {
      rows = this.db.prepare("SELECT l.reference,l.kind,l.created_at,l.payload,o.attempts FROM leads l JOIN outbox o ON l.reference=o.reference WHERE o.status='pending' AND o.next_at<=? AND o.lease_until<=? ORDER BY l.created_at LIMIT 100").all(now, now) as unknown as typeof rows
      const update = this.db.prepare('UPDATE outbox SET lease_until=? WHERE reference=?')
      for (const row of rows) update.run(new Date(Date.now() + 300000).toISOString(), row.reference)
      this.db.exec('COMMIT')
    } catch (error) { this.db.exec('ROLLBACK'); throw error }
    return rows.map(r => ({ reference: r.reference, kind: r.kind, createdAt: r.created_at, payload: JSON.parse(r.payload), attempts: r.attempts }))
  }
  async delivered(reference: string) { this.db.prepare("UPDATE outbox SET status='delivered' WHERE reference=?").run(reference) }
  async failed(reference: string, attempts: number) {
    this.db.prepare("UPDATE outbox SET attempts=attempts+1,next_at=?,lease_until='' WHERE reference=?").run(nextRetry(attempts), reference)
  }
  close() { this.db.close() }
}

export class PostgresLeadStore implements LeadStore {
  private pool: pg.Pool
  constructor(url: string) { this.pool = new pg.Pool({ connectionString: url }) }
  async save(kind: InquiryKind, key: string, payload: Record<string, unknown>): Promise<StoredLead> {
    const client = await this.pool.connect()
    const hash = digest({ kind, payload })
    const lead = newLead(kind)
    try {
      await client.query('BEGIN')
      const inserted = await client.query('INSERT INTO leads (reference,idempotency_key,payload_hash,kind,payload,created_at) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (idempotency_key) DO NOTHING RETURNING reference', [lead.reference, key, hash, kind, JSON.stringify(payload), lead.createdAt])
      if (!inserted.rowCount) {
        const existing = (await client.query('SELECT reference,kind,created_at,payload_hash FROM leads WHERE idempotency_key=$1', [key])).rows[0]
        if (existing.payload_hash !== hash) throw new Error('IDEMPOTENCY_CONFLICT')
        await client.query('COMMIT')
        return { reference: existing.reference, kind: existing.kind, createdAt: new Date(existing.created_at).toISOString() }
      }
      await client.query('INSERT INTO outbox (reference) VALUES ($1)', [lead.reference])
      await client.query('COMMIT')
      return lead
    } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
  }
  async claim(): Promise<OutboxItem[]> {
    const { rows } = await this.pool.query(`WITH leased AS (
      UPDATE outbox SET lease_until=now()+interval '5 minutes'
      WHERE reference IN (SELECT reference FROM outbox WHERE status='pending' AND next_at<=now() AND lease_until<=now() ORDER BY next_at FOR UPDATE SKIP LOCKED LIMIT 100)
      RETURNING reference,attempts)
      SELECT l.reference,l.kind,l.created_at,l.payload,o.attempts FROM leads l JOIN leased o USING(reference)`)
    return rows.map(r => ({ reference: r.reference, kind: r.kind, createdAt: new Date(r.created_at).toISOString(), payload: r.payload, attempts: r.attempts }))
  }
  async delivered(reference: string) { await this.pool.query("UPDATE outbox SET status='delivered' WHERE reference=$1", [reference]) }
  async failed(reference: string, attempts: number) {
    await this.pool.query("UPDATE outbox SET attempts=attempts+1,next_at=$2,lease_until=to_timestamp(0) WHERE reference=$1", [reference, nextRetry(attempts)])
  }
}
function nextRetry(attempts: number) { return new Date(Date.now() + Math.min(3600000, 15000 * 2 ** Math.min(attempts, 8))).toISOString() }
let store: LeadStore | undefined
export function getLeadStore(config: { databaseUrl?: string; public: { environment: string } }): LeadStore {
  if (store) return store
  if (config.databaseUrl) store = new PostgresLeadStore(config.databaseUrl)
  else {
    if (config.public.environment !== 'development') throw new Error('PostgreSQL is required outside development')
    const dir = resolve(process.cwd(), '.data')
    mkdirSync(dir, { recursive: true })
    store = new SqliteLeadStore(resolve(dir, 'leads.sqlite'))
  }
  return store
}
export const demoPayload = ({ key: _key, ...data }: DemoRequest): Record<string, unknown> => data

const devSecret = randomBytes(32).toString('hex')
export function sessionSecret(secret: string, environment: string) {
  if (secret.length >= 32) return secret
  if (environment === 'development') return devSecret
  throw new Error('A session secret is required')
}
export function signReceipt(lead: StoredLead, secret: string) {
  const payload = Buffer.from(JSON.stringify({ reference: lead.reference, kind: lead.kind, expires: Date.now() + 86400000 })).toString('base64url')
  return payload + '.' + createHmac('sha256', secret).update(payload).digest('base64url')
}
export function verifyReceipt(token: string, secret: string): { reference: string; kind: InquiryKind } | null {
  try {
    const [payload, signature] = token.split('.')
    if (!payload || !signature) return null
    const expected = createHmac('sha256', secret).update(payload).digest()
    const actual = Buffer.from(signature, 'base64url')
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null
    const value = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { reference: string; kind: InquiryKind; expires: number }
    return value.expires > Date.now() ? { reference: value.reference, kind: value.kind } : null
  } catch { return null }
}
