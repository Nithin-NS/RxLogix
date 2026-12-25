import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import type { OutboxItem } from './leads'
export interface DeliveryAdapter { deliver(item: OutboxItem): Promise<void> }
export function territory(country: string, owners: Record<string, string> = {}) {
  return owners[country] || owners.fallback || 'fallback'
}
export function mapSalesforce(item: OutboxItem, queues: Record<string, string> = {}) {
  const p = item.payload
  return {
    externalReference: item.reference, receivedAt: item.createdAt, inquiryType: item.kind,
    name: p.name || '', email: p.email || '', account: p.organization || '', country: p.country || '',
    product: p.product || '', domain: p.domain || '', resource: p.resource || '', sourcePage: p.source || '', campaign: p.campaign || '',
    utmSource: p.utmSource || '', utmMedium: p.utmMedium || '', utmCampaign: p.utmCampaign || '',
    consent: p.consent === true, consentAt: p.consent === true ? item.createdAt : null,
    locale: p.locale || 'en', queue: item.kind === 'demo' ? territory(String(p.country || ''), queues) : queues[item.kind] || item.kind,
    preserveExistingOwner: true,
  }
}
export class LocalDeliveryAdapter implements DeliveryAdapter {
  private db: DatabaseSync
  constructor(filename: string) {
    this.db = new DatabaseSync(filename)
    this.db.exec('CREATE TABLE IF NOT EXISTS deliveries (reference TEXT PRIMARY KEY, payload TEXT NOT NULL)')
  }
  async deliver(item: OutboxItem) {
    const payload = mapSalesforce(item, { US: 'US', IN: 'India', JP: 'Japan', fallback: 'fallback' })
    this.db.prepare('INSERT OR IGNORE INTO deliveries VALUES (?,?)').run(item.reference, JSON.stringify(payload))
  }
  close() { this.db.close() }
}
export class SandboxSalesforceAdapter implements DeliveryAdapter {
  constructor(private endpoint: string, private token: string, private queues: Record<string, string>) {
    const url = new URL(endpoint)
    if (url.protocol !== 'https:' || !url.hostname.endsWith('.sandbox.my.salesforce.com') || !token)
      throw new Error('A Salesforce sandbox endpoint and token are required')
  }
  async deliver(item: OutboxItem) {
    const response = await fetch(this.endpoint.replace(/\/$/, '') + '/' + encodeURIComponent(item.reference), {
      method: 'PUT', headers: { Authorization: 'Bearer ' + this.token, 'Content-Type': 'application/json', 'Idempotency-Key': item.reference },
      body: JSON.stringify(mapSalesforce(item, this.queues)), signal: AbortSignal.timeout(20000),
    })
    if (!response.ok) throw new Error('Sandbox delivery failed')
  }
}
export function localDelivery() {
  const dir = resolve(process.cwd(), '.data')
  mkdirSync(dir, { recursive: true })
  return new LocalDeliveryAdapter(resolve(dir, 'sandbox-deliveries.sqlite'))
}
