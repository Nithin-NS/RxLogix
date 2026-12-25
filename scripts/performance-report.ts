import { existsSync } from 'node:fs'
import pg from 'pg'
if (existsSync('.env')) process.loadEnvFile('.env')
if (!process.env.NUXT_DATABASE_URL) throw new Error('Configure NUXT_DATABASE_URL')
const pool = new pg.Pool({ connectionString: process.env.NUXT_DATABASE_URL })
try {
  const result = await pool.query(`SELECT name, count(*)::int AS samples,
    CASE WHEN count(*) >= 30 THEN percentile_cont(0.75) WITHIN GROUP (ORDER BY value) ELSE NULL END AS p75
    FROM web_vitals WHERE device='mobile' AND created_at >= now()-interval '28 days' GROUP BY name ORDER BY name`)
  console.log(JSON.stringify({ period: '28 days', minimumSamples: 30, metrics: result.rows }, null, 2))
} finally { await pool.end() }
