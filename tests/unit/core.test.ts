import { describe, expect, it, vi } from 'vitest'
import { randomUUID } from 'node:crypto'
import { products, domains, groupKeys, coreProducts, basePath, localPath } from '../../shared/registry'
import { publicPaths } from '../../shared/routes'
import { examples } from '../../shared/examples'
import { calculateRoi, demoSchema } from '../../shared/demo'
import { search, searchEntries } from '../../shared/search'
import { currentClaim, isPublic } from '../../shared/publication'
import { getResources, isCurrentEvent } from '../../shared/resources'
import { SqliteLeadStore, signReceipt, verifyReceipt } from '../../server/services/leads'
import { mapSalesforce, territory, LocalDeliveryAdapter } from '../../server/services/delivery'
import { processOutbox } from '../../server/services/process-outbox'
import { eventSchema } from '../../shared/analytics'
import { summarizeOutcomes } from '../../shared/sales-report'

describe('registry and discovery', () => {
  it('has 55 base paths including the private receipt and correct module counts', () => {
    expect(publicPaths()).toHaveLength(54)
    expect(new Set(publicPaths()).size).toBe(54)
    expect(groupKeys.map(g => products.filter(p => p.group === g).length)).toEqual([4, 5, 4, 1])
    expect(coreProducts).toHaveLength(3)
    expect(domains).toHaveLength(8)
    for (const p of products) expect(examples[p.slug]).toHaveLength(3)
    expect(basePath('/ja/platform/pv-signal/')).toBe('/platform/pv-signal/')
    expect(localPath('/platform/', 'ja')).toBe('/ja/platform/')
  })
  it('ranks tasks, abbreviations and transposed spellings', () => {
    const entries = searchEntries('en', getResources(true))
    for (const q of ['aggregate reporting', 'PVR', 'PV Reprots']) {
      expect(search(q, entries).slice(0, 3).some(e => e.path === '/platform/pv-reports/')).toBe(true)
    }
    expect(search('PVCM', entries)[0]?.path).toBe('/platform/pv-case-management/')
    expect(getResources()).toHaveLength(0)
    expect(isCurrentEvent(getResources(true).find(r => r.slug === 'signal-review-walkthrough')!, Date.parse('2026-01-01'))).toBe(false)
  })
  it('calculates ROI and validates inputs without marketing consent', () => {
    expect(calculateRoi(150, 100)).toBe(50)
    expect(calculateRoi(150, 0)).toBeNull()
    expect(calculateRoi(-1, 100)).toBeNull()
    const request = { name: 'Test Person', email: 'test@example.test', organization: 'Example', country: 'JP',
      product: 'pv-signal', domain: '', locale: 'ja', consent: false, source: '', campaign: '', utmSource: '', utmMedium: '', utmCampaign: '', key: randomUUID() }
    expect(demoSchema.safeParse(request).success).toBe(true)
    expect(demoSchema.safeParse({ ...request, email: 'invalid' }).success).toBe(false)
    expect(demoSchema.safeParse({ ...request, product: 'unknown' }).success).toBe(false)
  })
})

describe('publication and consent', () => {
  it('rejects drafts, expiry, missing rights and self-approved claims', () => {
    const claim = { id: '1', status: 'approved', wording: 'Example', scope: 'Example', baseline: 'Example', calculation: 'Example',
      source: 'Example', rights: true, author: 'a', reviewer: 'b', expires_at: '2030-01-01T00:00:00Z' }
    const now = Date.parse('2026-01-01T00:00:00Z')
    const item = { status: 'published', owner: 'editor', revision: 1, reviewed_at: '2025-01-01T00:00:00Z', claim_ids: ['1'] }
    expect(currentClaim(claim, now)).toBe(true)
    expect(currentClaim({ ...claim, reviewer: 'a' }, now)).toBe(false)
    expect(currentClaim({ ...claim, rights: false }, now)).toBe(false)
    expect(isPublic(item, new Map([['1', claim]]), false, now)).toBe(true)
    expect(isPublic(item, new Map(), false, now)).toBe(false)
    expect(isPublic({ ...item, status: 'draft' }, new Map([['1', claim]]), false, now)).toBe(false)
    expect(isPublic({ ...item, expires_at: '2025-01-01' }, new Map([['1', claim]]), false, now)).toBe(false)
    expect(eventSchema.safeParse({ event: 'demo_submit', product: 'pv-signal', page: '/', email: 'test@example.test' }).success).toBe(false)
  })
})

it('aggregates campaign outcomes without combining currencies or duplicate requests', () => {
  const base = { externalReference: 'one', source: 'search', campaign: 'example', qualifiedMeeting: true, opportunityAmount: 100, currency: 'USD' }
  const groups = summarizeOutcomes([base, base, { ...base, externalReference: 'two', qualifiedMeeting: false }, { ...base, externalReference: 'three', currency: 'JPY' }])
  expect(groups).toHaveLength(1)
  expect(groups[0]).toMatchObject({ requests: 3, meetings: 2, pipeline: { USD: 200, JPY: 100 } })
  expect(summarizeOutcomes([])).toEqual([])
})

describe('durable outbox', () => {
  it('deduplicates retries after a simulated lost response and protects receipts', async () => {
    const store = new SqliteLeadStore(':memory:')
    const key = randomUUID(), payload = { email: 'test@example.test', country: 'US', consent: false }
    const receipts = await Promise.all(Array.from({ length: 20 }, () => store.save('demo', key, payload)))
    expect(new Set(receipts.map(r => r.reference)).size).toBe(1)
    await expect(store.save('demo', key, { ...payload, country: 'JP' })).rejects.toThrow('IDEMPOTENCY_CONFLICT')
    const receipt = signReceipt(receipts[0]!, 'test-secret')
    expect(verifyReceipt(receipt, 'test-secret')?.reference).toBe(receipts[0]!.reference)
    expect(verifyReceipt(receipt + 'x', 'test-secret')).toBeNull()
    expect(await store.claim()).toHaveLength(1)
    expect(await store.claim()).toHaveLength(0)
    store.close()
  })
  it('maps territories and preserves the original reference and time on delivery', async () => {
    const store = new SqliteLeadStore(':memory:')
    await store.save('demo', randomUUID(), { name: 'Test', email: 'test@example.test', country: 'JP', consent: true, locale: 'ja' })
    const item = (await store.claim())[0]!
    const mapped = mapSalesforce(item, { US: 'us', IN: 'india', JP: 'japan', fallback: 'other' })
    expect(mapped.queue).toBe('japan')
    expect(mapped.preserveExistingOwner).toBe(true)
    expect(mapped.consentAt).toBe(item.createdAt)
    expect(mapped.externalReference).toBe(item.reference)
    expect(territory('XX', { fallback: 'other' })).toBe('other')
    const local = new LocalDeliveryAdapter(':memory:')
    await local.deliver(item)
    await local.deliver(item)
    await store.delivered(item.reference)
    expect(await store.claim()).toHaveLength(0)
    local.close(); store.close()
  })
  it('keeps failures queued and alerts without exposing submitted data', async () => {
    const store = new SqliteLeadStore(':memory:')
    await store.save('partner', randomUUID(), { email: 'test@example.test' })
    const alert = vi.fn()
    await processOutbox(store, { deliver: async () => { throw new Error('outage') } }, alert)
    expect(await store.claim()).toHaveLength(0)
    expect(alert).not.toHaveBeenCalled()
    store.close()
    const failed = { claim: async () => [{ reference: 'opaque', attempts: 2 }], failed: vi.fn(), delivered: vi.fn() }
    await processOutbox(failed as never, { deliver: async () => { throw new Error('outage') } }, alert)
    expect(alert).toHaveBeenCalledWith('opaque', 3)
  })
})
