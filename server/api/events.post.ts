import { eventSchema } from '../../shared/analytics'
import { publicPaths } from '../../shared/routes'
import { recordEvent } from '../services/analytics'
import { readContent } from '../services/content'
import { allowRequest, clientAddress } from '../services/request-guard'
export default defineEventHandler(async event => {
  setHeader(event, 'Cache-Control', 'private, no-store')
  if (getCookie(event, 'rx-consent') !== 'accepted') throw createError({ statusCode: 403 })
  const config = useRuntimeConfig(event)
  if (!allowRequest(clientAddress(event, config.trustedProxy))) throw createError({ statusCode: 429 })
  const input = eventSchema.safeParse(await readBody(event))
  if (!input.success || !publicPaths(await readContent(config)).includes(input.data.page)) throw createError({ statusCode: 400 })
  await recordEvent(input.data, config.databaseUrl, config.public.environment)
  return { recorded: true }
})
