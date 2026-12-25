import { basePath } from '~~/shared/registry'
import { publicPaths } from '~~/shared/routes'
export default defineNuxtPlugin(nuxtApp => {
  const source = useState('navigation-source', () => '')
  const attribution = useState<Record<string, string>>('attribution', () => ({}))
  const { consent } = useConsent()
  const router = useRouter()
  let focusPage = false
  function focusTarget(selector: string) {
    let element: HTMLElement | null
    try { element = selector.startsWith('#') && !selector.includes(' ') && !selector.includes(':') ?
      document.getElementById(decodeURIComponent(selector.slice(1))) : document.querySelector<HTMLElement>(selector) }
    catch { return }
    if (!element) return
    if (!element.hasAttribute('tabindex')) element.tabIndex = -1
    element.focus({ preventScroll: true })
  }
  function capture(query: Record<string, unknown>) {
    if (consent.value !== 'accepted') { attribution.value = {}; return }
    for (const key of ['campaign','utm_source','utm_medium','utm_campaign']) {
      const value = query[key]
      if (typeof value === 'string') attribution.value[key] = value.replace(/[^\w .-]/g, '').slice(0, 100)
    }
  }
  nuxtApp.hook('app:mounted', () => capture(router.currentRoute.value.query))
  router.afterEach((to, from) => {
    const path = basePath(from.path)
    if (publicPaths().includes(path)) source.value = path
    capture(to.query)
    if (to.path !== from.path) focusPage = true
    else if (to.hash && to.hash !== from.hash) nextTick(() => focusTarget(to.hash))
  })
  nuxtApp.hook('page:finish', () => {
    if (!focusPage) return
    focusPage = false
    requestAnimationFrame(() => {
      const hash = router.currentRoute.value.hash
      focusTarget(hash || '#main-content h1')
    })
  })
})
