import { createHash } from 'node:crypto'
import type { H3Event } from 'h3'
const buckets = new Map<string, { count: number; until: number }>()
export function clientAddress(event: H3Event, trustedProxy = false) {
  return getRequestIP(event, { xForwardedFor: trustedProxy }) || 'local'
}
export function allowRequest(address: string, now = Date.now()) {
  const key = createHash('sha256').update(address).digest('hex')
  const bucket = buckets.get(key)
  if (!bucket || bucket.until <= now) {
    if (buckets.size > 10000) for (const [k, b] of buckets) if (b.until <= now) buckets.delete(k)
    buckets.set(key, { count: 1, until: now + 60000 })
    return true
  }
  return ++bucket.count <= 30
}
