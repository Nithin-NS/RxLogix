import { z } from 'zod'
import { products } from './registry'
export const eventSchema = z.object({
  event: z.enum(['product_view', 'film_start', 'film_complete', 'demo_start', 'demo_submit']),
  product: z.string().refine(s => !s || products.some(p => p.slug === s)),
  page: z.string().max(150).regex(/^\/[a-z0-9\-/]*$/),
}).strict()
export type AnalyticsEvent = z.infer<typeof eventSchema>
