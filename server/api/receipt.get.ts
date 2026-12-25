import { sessionSecret, verifyReceipt } from '../services/leads'
export default defineEventHandler(event => {
  const config = useRuntimeConfig(event)
  setHeader(event, 'Cache-Control', 'private, no-store')
  try { return verifyReceipt(getCookie(event, 'rx-receipt') || '', sessionSecret(config.sessionSecret, config.public.environment)) }
  catch { return null }
})
