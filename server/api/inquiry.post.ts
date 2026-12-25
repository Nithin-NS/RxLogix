import { queueMail,processMail } from '../services/mail'
import { inquirySchema } from '../../shared/inquiry'
import { isCurrentEvent } from '../../shared/resources'
import { readContent } from '../services/content'
import { getLeadStore, sessionSecret, signReceipt } from '../services/leads'
import { allowRequest, clientAddress } from '../services/request-guard'
export default defineEventHandler(async event => {
  const config = useRuntimeConfig(event)
  setHeader(event, 'Cache-Control', 'private, no-store')
  const origin = getHeader(event, 'origin')
  if (origin && origin !== getRequestURL(event).origin && origin !== new URL(config.public.siteUrl).origin) throw createError({ statusCode: 403 })
  if (Number(getHeader(event, 'content-length') || 0) > 12000) throw createError({ statusCode: 413 })
  if (!allowRequest(clientAddress(event, config.trustedProxy))) throw createError({ statusCode: 429 })
  const parsed = inquirySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 400 })
  if (parsed.data.kind === 'registration') {
    const item = (await readContent(config)).find(r => r.slug === parsed.data.resource)
    if (!item || !isCurrentEvent(item)) throw createError({ statusCode: 400, statusMessage: 'Registration closed' })
  }
  if (parsed.data.kind === 'careers') {
    const company = await $fetch('/api/company')
    if (!company.some((item: { kind: string; slug: string; details: { en: { open?: boolean } } }) =>
      item.kind === 'job' && item.slug === parsed.data.resource && item.details.en.open))
      throw createError({ statusCode: 400, statusMessage: 'Position closed' })
  }
  if (parsed.data.kind === 'document') {
    const company = await $fetch('/api/company')
    if (!company.some((item: { kind: string; slug: string }) => item.kind === 'document' && item.slug === parsed.data.resource))
      throw createError({ statusCode: 400, statusMessage: 'Document unavailable' })
  }
  try {
    const secret = sessionSecret(config.sessionSecret, config.public.environment)
    const { key, kind, ...payload } = parsed.data
    const lead = await getLeadStore(config).save(kind, key, payload)
    if(config.public.environment==='development'){
      try{
        queueMail(lead)
        void processMail(config.databaseUrl).catch(()=>console.warn('Email delivery deferred'))
      }catch{console.warn('Could not queue email')}
    }
    setCookie(event, 'rx-receipt', signReceipt(lead, secret), { httpOnly: true, secure: config.public.environment !== 'development', sameSite: 'lax', path: '/', maxAge: 86400 })
    return { reference: lead.reference }
  } catch (error) {
    if (error instanceof Error && error.message === 'IDEMPOTENCY_CONFLICT') throw createError({ statusCode: 409 })
    throw createError({ statusCode: 503 })
  }
})

