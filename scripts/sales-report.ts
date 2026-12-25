import { existsSync } from 'node:fs'
import { z } from 'zod'
import { outcomeSchema, summarizeOutcomes, type SalesOutcome } from '../shared/sales-report'
if (existsSync('.env')) process.loadEnvFile('.env')
const month = process.argv[2]
if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('Supply a month in YYYY-MM format')
if(process.argv.includes('--example')){
  const {SqliteLeadStore}=await import('../server/services/leads')
  const {mapSalesforce}=await import('../server/services/delivery')
  const store=new SqliteLeadStore(':memory:')
  try{
    const examples:SalesOutcome[]=[]
    for(const source of ['webinar','event','webinar','event']){
      const receipt=await store.save('demo',crypto.randomUUID(),{utmSource:source,utmCampaign:'signal-review',country:'JP',locale:'ja',product:'pv-signal',consent:false})
      const lead=mapSalesforce((await store.claim())[0]!,{JP:'Japan'})
      await store.delivered(receipt.reference)
      const converted=examples.length===0
      examples.push(outcomeSchema.parse({externalReference:lead.externalReference,source:lead.utmSource,campaign:lead.utmCampaign,qualifiedMeeting:converted,opportunityAmount:converted?25000:null,currency:converted?'USD':null}))
    }
    console.log(JSON.stringify({simulation:true,month,groups:summarizeOutcomes(examples),meetingsPer100WhenEmpty:null},null,2))
  }finally{store.close()}
  process.exit(0)
}
const url = new URL(process.env.NUXT_SALESFORCE_REPORT_URL || '')
const token = process.env.NUXT_SALESFORCE_TOKEN || ''
if (url.protocol !== 'https:' || !url.hostname.endsWith('.sandbox.my.salesforce.com') || !token)
  throw new Error('A Salesforce sandbox report endpoint and token are required')
url.searchParams.set('month', month)
const records: SalesOutcome[] = []
for (let page = 0; page < 100; page++) {
  const response = await fetch(url, { headers: { Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw new Error('Sandbox report unavailable')
  const result = z.object({ records: z.array(outcomeSchema), nextCursor: z.string().nullable() }).parse(await response.json())
  records.push(...result.records)
  if (!result.nextCursor) {
    console.log(JSON.stringify({ month, groups: summarizeOutcomes(records), meetingsPer100WhenEmpty: records.length ? undefined : null }, null, 2))
    break
  }
  if (page === 99) throw new Error('Sandbox report exceeded page limit')
  url.searchParams.set('cursor', result.nextCursor)
}
