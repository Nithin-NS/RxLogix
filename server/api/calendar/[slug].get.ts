import { readContent } from '../../services/content'
export default defineEventHandler(async event => {
  const slug = getRouterParam(event, 'slug') || ''
  const config = useRuntimeConfig(event)
  const item = (await readContent(config)).find(r => r.slug === slug && ['events','webinars'].includes(r.format))
  if (!item?.end) throw createError({ statusCode: 404 })
  const escape = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')
  const stamp = (s: string) => new Date(s).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const locale = getQuery(event).locale === 'ja' ? 'ja' : 'en'
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//RxLogix//Website//EN','BEGIN:VEVENT',
    'UID:' + item.slug + '@' + new URL(config.public.siteUrl).hostname,
    'DTSTAMP:' + stamp(new Date().toISOString()), 'DTSTART:' + stamp(item.date), 'DTEND:' + stamp(item.end),
    'SUMMARY:' + escape(item.title[locale]), 'DESCRIPTION:' + escape(item.summary[locale]),
    ...(item.details?.[locale].venue ? ['LOCATION:' + escape(item.details[locale].venue!)] : []),
    'END:VEVENT','END:VCALENDAR','']
  setHeader(event, 'Content-Type', 'text/calendar; charset=utf-8')
  setHeader(event, 'Content-Disposition', 'attachment; filename="' + item.slug + '.ics"')
  setHeader(event, 'Cache-Control', 'private, no-store')
  return lines.join('\r\n')
})
