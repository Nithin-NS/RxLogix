export function useConsent() {
  const config = useRuntimeConfig()
  const cookie = useCookie<'accepted' | 'rejected' | null>('rx-consent', {
    sameSite: 'lax', maxAge: 31536000, secure: config.public.environment === 'production',
  })
  const consent = useState('cookie-consent', () => cookie.value)
  const attribution = useState<Record<string, string>>('attribution', () => ({}))
  function setConsent(value: 'accepted' | 'rejected') {
    consent.value = value
    cookie.value = value
    if (value === 'rejected') attribution.value = {}
  }
  return { consent, setConsent }
}
