import { cms } from './cms'
import type { LeadStore } from './leads'
import type { DeliveryAdapter } from './delivery'
export async function processOutbox(store: LeadStore, adapter: DeliveryAdapter, alert: (reference: string, attempts: number) => void) {
  for (const item of await store.claim()) {
    try {
      if(cms().prepare('SELECT 1 FROM bin WHERE ref=?').get(item.reference))continue
      await adapter.deliver(item)
      await store.delivered(item.reference)
    } catch {
      await store.failed(item.reference, item.attempts)
      if (item.attempts >= 2) alert(item.reference, item.attempts + 1)
    }
  }
}

