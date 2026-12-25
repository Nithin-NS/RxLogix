import { z } from 'zod'
export const inquirySchema = z.object({
  kind: z.enum(['partner', 'support', 'careers', 'registration', 'document']),
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254),
  organization: z.string().trim().max(160),
  resource: z.string().max(100).regex(/^[a-z0-9-]*$/),
  locale: z.enum(['en', 'ja']),
  key: z.uuid(),
})
export type Inquiry = z.infer<typeof inquirySchema>
