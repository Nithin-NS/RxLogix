import { existsSync } from 'node:fs'
import { getLeadStore } from '../server/services/leads'
import { localDelivery, SandboxSalesforceAdapter, type DeliveryAdapter } from '../server/services/delivery'
import { readContent } from '../server/services/content'
import { syncSearch } from '../server/services/search-index'
import { processOutbox } from '../server/services/process-outbox'
if (existsSync('.env')) process.loadEnvFile('.env')
const environment = process.env.NUXT_PUBLIC_ENVIRONMENT ||
  (process.env.NUXT_DATABASE_URL || process.env.NODE_ENV === 'production' ? 'staging' : 'development')
const mode = process.env.NUXT_LEAD_ADAPTER || 'local'
const store = getLeadStore({ databaseUrl: process.env.NUXT_DATABASE_URL || '', public: { environment } })
let adapter: DeliveryAdapter
if (mode === 'local' && environment === 'development') adapter = localDelivery()
else if (mode === 'salesforce-sandbox') {
  adapter = new SandboxSalesforceAdapter(process.env.NUXT_SALESFORCE_URL || '', process.env.NUXT_SALESFORCE_TOKEN || '',
    JSON.parse(process.env.SALESFORCE_QUEUES || '{}'))
} else throw new Error('Configure a local development adapter or approved Salesforce sandbox')
async function tick() {
  await processOutbox(store, adapter, (reference, attempts) => console.error(JSON.stringify({ event: 'delivery_retry_alert', reference, attempts })))
  if (process.env.NUXT_MEILI_URL && process.env.NUXT_MEILI_KEY) {
    const resources = await readContent({ public: { environment } })
    await syncSearch(process.env.NUXT_MEILI_URL, process.env.NUXT_MEILI_KEY, resources)
  }
}
if (process.argv.includes('--once')) await tick()
else {
  for (;;) {
    try { await tick() } catch { console.error(JSON.stringify({ event: 'worker_tick_failed' })) }
    await new Promise(resolve => setTimeout(resolve, 60000))
  }
}
