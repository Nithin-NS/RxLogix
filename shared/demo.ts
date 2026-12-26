import { z } from 'zod'
import { products, domains } from './registry'
export const demoSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254),
  organization: z.string().trim().min(1).max(160),
  country: z.string().regex(/^[A-Z]{2}$/),
  product: z.string().refine(v => products.some(p => p.slug === v) || v === 'general'),
  domain: z.string().refine(v => !v || domains.some(d => d.slug === v)),
  locale: z.enum(['en', 'ja']),
  consent: z.boolean(),
  source: z.string().max(200).regex(/^(?:\/[a-z0-9\-/]*)?$/),
  campaign: z.string().max(100).regex(/^[\w .-]*$/),
  utmSource: z.string().max(100).regex(/^[\w .-]*$/),
  utmMedium: z.string().max(100).regex(/^[\w .-]*$/),
  utmCampaign: z.string().max(100).regex(/^[\w .-]*$/),
  key: z.uuid(),
})
export type DemoRequest = z.infer<typeof demoSchema>
export function calculateRoi(benefit: number, cost: number): number | null {
  if (!Number.isFinite(benefit) || !Number.isFinite(cost) || benefit < 0 || cost <= 0) return null
  return ((benefit - cost) / cost) * 100
}
export const countryCodes = 'AF AL DZ AS AD AO AI AQ AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BQ BA BW BV BR IO BN BG BF BI CV KH CM CA KY CF TD CL CN CX CC CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF TF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HM VA HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF MK MP NO OM PK PW PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA GS SS ES LK SD SR SJ SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UM UY UZ VU VE VN VG VI WF EH YE ZM ZW'.split(' ')

// Presentation only. Never use this to enable local authentication, delivery or test endpoints.
export function demoContent(config: { public: { environment: string, seededPreview?: boolean } }) {
  return config.public.environment === 'development' ||
    (config.public.environment === 'staging' && config.public.seededPreview === true)
}
