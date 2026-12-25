import { z } from 'zod'
export const claimSchema = z.object({
  id: z.string(), status: z.string(), wording: z.string().min(1), scope: z.string().min(1),
  baseline: z.string().min(1), calculation: z.string().min(1), source: z.string().min(1),
  rights: z.boolean(), author: z.string().min(1), reviewer: z.string().min(1), expires_at: z.string(),
})
export type Claim = z.infer<typeof claimSchema>
export function currentClaim(value: unknown, now = Date.now()) {
  const claim = claimSchema.safeParse(value)
  return claim.success && claim.data.status === 'approved' && claim.data.rights &&
    claim.data.author !== claim.data.reviewer && Number.isFinite(Date.parse(claim.data.expires_at)) &&
    Date.parse(claim.data.expires_at) > now
}
export interface Publication {
  status: string
  owner?: string | null
  revision?: number
  reviewed_at?: string | null
  publish_at?: string | null
  expires_at?: string | null
  development?: boolean
  claim_ids?: string[] | null
}
export function isPublic(record: Publication, claims: Map<string, unknown>, development = false, now = Date.now()) {
  if (record.status !== 'published' || (record.development && !development)) return false
  if (typeof record.owner !== 'string' || !record.owner.trim() || !Number.isInteger(record.revision) || Number(record.revision) < 1 ||
    typeof record.reviewed_at !== 'string' || !Number.isFinite(Date.parse(record.reviewed_at))) return false
  if (record.claim_ids != null && (!Array.isArray(record.claim_ids) || record.claim_ids.some(id => typeof id !== 'string'))) return false
  if (record.publish_at && (!Number.isFinite(Date.parse(record.publish_at)) || Date.parse(record.publish_at) > now)) return false
  if (record.expires_at && (!Number.isFinite(Date.parse(record.expires_at)) || Date.parse(record.expires_at) <= now)) return false
  return (record.claim_ids || []).every(id => currentClaim(claims.get(id), now))
}
