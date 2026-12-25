import { z } from 'zod'
export const outcomeSchema = z.object({
  externalReference: z.string().min(1), source: z.string(), campaign: z.string(),
  qualifiedMeeting: z.boolean(), opportunityAmount: z.number().nonnegative().nullable(),
  currency: z.string().regex(/^[A-Z]{3}$/).nullable(),
})
export type SalesOutcome = z.infer<typeof outcomeSchema>
export function summarizeOutcomes(records: SalesOutcome[]) {
  const unique = [...new Map(records.map(r => [r.externalReference, r])).values()]
  const groups = new Map<string, { source: string; campaign: string; requests: number; meetings: number; pipeline: Record<string, number> }>()
  for (const r of unique) {
    const key = JSON.stringify([r.source, r.campaign])
    const group = groups.get(key) || { source: r.source, campaign: r.campaign, requests: 0, meetings: 0, pipeline: {} }
    group.requests++; group.meetings += Number(r.qualifiedMeeting)
    if (r.currency && r.opportunityAmount !== null) group.pipeline[r.currency] = (group.pipeline[r.currency] || 0) + r.opportunityAmount
    groups.set(key, group)
  }
  return [...groups.values()].map(g => ({ ...g, meetingsPer100: g.requests ? g.meetings / g.requests * 100 : null }))
}
