import { vitalSchema } from '../../shared/vitals'
import { publicPaths } from '../../shared/routes'
import { readContent } from '../services/content'
import { recordVital } from '../services/vitals'
import { allowRequest, clientAddress } from '../services/request-guard'
export default defineEventHandler(async event => {
  const config = useRuntimeConfig(event)
  setHeader(event, 'Cache-Control', 'private, no-store')
  if (!config.public.performanceMonitoring || getCookie(event, 'rx-consent') !== 'accepted') throw createError({ statusCode: 403 })
  if (!allowRequest(clientAddress(event, config.trustedProxy))) throw createError({ statusCode: 429 })
  const parsed = vitalSchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400 })
  const page = parsed.data.page.replace(/^\/ja(?=\/)/, '')
  if (!publicPaths(await readContent(config)).includes(page)) throw createError({ statusCode: 400 })
  if (!config.databaseUrl) throw createError({ statusCode: 503 })
  await recordVital(config.databaseUrl, parsed.data)
  return { recorded: true }
})
