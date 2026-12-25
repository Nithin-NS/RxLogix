import pg from 'pg'
import type { Vital } from '../../shared/vitals'
let pool: pg.Pool | undefined
export async function recordVital(url: string, metric: Vital) {
  pool ||= new pg.Pool({ connectionString: url })
  await pool.query('INSERT INTO web_vitals (name,value,page,device) VALUES ($1,$2,$3,$4)',
    [metric.name, metric.value, metric.page, metric.device])
}
