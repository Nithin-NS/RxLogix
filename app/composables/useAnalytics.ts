import type { AnalyticsEvent } from '~~/shared/analytics'
import { basePath } from '~~/shared/registry'
export function useAnalytics() {
  const { consent } = useConsent()
  const sent = useState<string[]>('sent-analytics', () => [])
  const route = useRoute()
  function track(event: AnalyticsEvent['event'], product = '') {
    if (!import.meta.client || consent.value !== 'accepted') return
    const page = basePath(route.path)
    const key = event + ':' + page + ':' + product
    if (sent.value.includes(key)) return
    sent.value.push(key)
    void $fetch('/api/events', { method: 'POST', body: { event, product, page } }).catch(() => {
      sent.value = sent.value.filter(v => v !== key)
    })
  }
  return { track }
}
