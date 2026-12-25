import { queueMail,processMail } from '../services/mail'
import { demoSchema, countryCodes } from '../../shared/demo'
import { demoPayload, getLeadStore, sessionSecret, signReceipt } from '../services/leads'
import { allowRequest, clientAddress } from '../services/request-guard'
import { publicPaths } from '../../shared/routes'
export default defineEventHandler(async event => {
  const config = useRuntimeConfig(event)
  setHeader(event, 'Cache-Control', 'private, no-store')
  const origin = getHeader(event, 'origin')
  if (origin && origin !== getRequestURL(event).origin && origin !== new URL(config.public.siteUrl).origin)
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  if (Number(getHeader(event, 'content-length') || 0) > 12000) throw createError({ statusCode: 413 })
  if (!allowRequest(clientAddress(event, config.trustedProxy))) throw createError({ statusCode: 429 })
  const parsed = demoSchema.safeParse(await readBody(event))
  if (!parsed.success || !countryCodes.includes(parsed.data.country)) throw createError({ statusCode: 400, statusMessage: 'Invalid request' })
  if (parsed.data.source && !publicPaths().includes(parsed.data.source)) throw createError({ statusCode: 400, statusMessage: 'Invalid source' })
  try {
    const secret = sessionSecret(config.sessionSecret, config.public.environment)
    const lead = await getLeadStore(config).save('demo', parsed.data.key, demoPayload(parsed.data))
    if(config.public.environment==='development'){
      try{
        queueMail(lead)
        void processMail(config.databaseUrl).catch(()=>console.warn('Email delivery deferred'))
      }catch{console.warn('Could not queue email')}
    }
    setCookie(event, 'rx-receipt', signReceipt(lead, secret), {
      httpOnly: true, secure: config.public.environment !== 'development', sameSite: 'lax', path: '/', maxAge: 86400,
    })
    return { reference: lead.reference }
  } catch (error) {
    if (error instanceof Error && error.message === 'IDEMPOTENCY_CONFLICT') throw createError({ statusCode: 409, statusMessage: 'Request conflict' })
    throw createError({ statusCode: 503, statusMessage: 'Request could not be saved' })
  }
})

