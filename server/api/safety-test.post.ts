import { z } from 'zod'
import { recordSafetyTest } from '../services/safety'
import { allowRequest, clientAddress } from '../services/request-guard'
export default defineEventHandler(async event => {
  const config = useRuntimeConfig(event)
  setHeader(event, 'Cache-Control', 'private, no-store')
  if (config.public.environment !== 'development') throw createError({ statusCode: 404 })
  if (!allowRequest(clientAddress(event, config.trustedProxy))) throw createError({ statusCode: 429 })
  const input = z.object({ reference: z.string().regex(/^TEST-[A-Z0-9]{1,30}$/) }).strict().safeParse(await readBody(event))
  if (!input.success) throw createError({ statusCode: 400 })
  if (config.databaseUrl && !config.safetyDatabaseUrl) throw createError({ statusCode: 503 })
  return await recordSafetyTest(config.safetyDatabaseUrl, config.public.environment, input.data.reference)
})
