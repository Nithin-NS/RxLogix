import pg from 'pg'

const expected = {
  leads: 'reference idempotency_key payload_hash kind payload created_at',
  outbox: 'reference status attempts next_at lease_until',
  visitor_events: 'id event product page created_at',
  web_vitals: 'id name value page device created_at',
}
const connectionString = process.env.NUXT_DATABASE_URL
if (!connectionString) throw new Error('Set NUXT_DATABASE_URL first')
const client = new pg.Client({ connectionString, connectionTimeoutMillis: 8000, query_timeout: 8000 })
try {
  await client.connect()
  await client.query('BEGIN READ ONLY')
  for (const [table, columns] of Object.entries(expected)) {
    const { rows } = await client.query(
      'SELECT attname FROM pg_attribute WHERE attrelid = to_regclass($1) AND attnum > 0 AND NOT attisdropped', [table])
    const missing = columns.split(' ').filter(name => !rows.some(row => row.attname === name))
    if (missing.length) process.exitCode = 1
    console.log(table, !rows.length ? 'table missing' : missing.length ? 'missing ' + missing.join(', ') : 'columns present')
  }
  await client.query('ROLLBACK')
} catch (error) {
  console.error('PostgreSQL check failed', error.code || error.name)
  process.exitCode = 1
} finally {
  await client.end()
}
