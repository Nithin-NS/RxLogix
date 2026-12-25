import type { RouterConfig } from '@nuxt/schema'
export default <RouterConfig>{
  scrollBehavior(to, from, saved) {
    const smooth=import.meta.client&&!matchMedia('(prefers-reduced-motion: reduce)').matches
    if (saved) return {...saved,behavior:'instant'}
    if (to.hash) return { el: to.hash, top: to.path.startsWith('/admin') ? 16 : 96, behavior:smooth?'smooth':'instant' }
    if (to.path === from.path) return false
    return { top: 0,behavior:'instant' }
  },
}
