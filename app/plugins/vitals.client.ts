export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  if (!config.public.performanceMonitoring) return
  const { consent } = useConsent()
  let started = false
  watch(consent, async value => {
    if (value !== 'accepted' || started) return
    started = true
    const page = window.location.pathname.replace(/\/?$/, '/')
    const { onLCP, onINP, onCLS } = await import('web-vitals')
    const send = (metric: { name: string; value: number }) => {
      if (consent.value !== 'accepted') return
      const body = JSON.stringify({ name: metric.name, value: metric.value, page,
        device: window.matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop' })
      navigator.sendBeacon('/api/vitals', new Blob([body], { type: 'application/json' }))
    }
    onLCP(send); onINP(send); onCLS(send)
  }, { immediate: true })
})
