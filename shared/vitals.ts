import { z } from 'zod'
export const vitalSchema = z.object({
  name: z.enum(['LCP', 'INP', 'CLS']),
  value: z.number().finite().min(0).max(600000),
  page: z.string().max(200).regex(/^\/[a-z0-9/-]*$/),
  device: z.enum(['mobile', 'desktop']),
}).strict()
export type Vital = z.infer<typeof vitalSchema>
