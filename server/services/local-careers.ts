import {displayOf} from '../../shared/display'
import { rows, initialized } from './cms'
import type { CompanyEntry } from '../../shared/company'

interface Entry {
  status: string
  id: number
  title: string
  title_ja: string | null
  description: string | null
  description_ja: string | null
  slug?:string
  legacy_slug: string | null
}
interface Office extends Entry {
  country: string
  country_ja: string | null
  address: string | null
  address_ja: string | null
  contact_url: string | null
}
interface Job extends Entry {
  team: string
  team_ja: string | null
  location: number
  application_url: string | null
}
function link(value: string | null) {
  return value && URL.canParse(value) && new URL(value).protocol === 'https:' ? value : undefined
}
function base(row: Entry, kind: 'job' | 'office') {
  return { ...displayOf(row), kind, slug: row.slug || row.legacy_slug || kind + '-' + row.id, development: true,
    title: { en: row.title, ja: row.title_ja || row.title },
    body: { en: row.description || '', ja: row.description_ja || row.description || '' } }
}
export async function localCareers(): Promise<CompanyEntry[] | undefined> {
  if (!initialized()) return
  const offices = rows<Office>('locations').filter(o => o.status === 'published')
  const jobs = rows<Job>('job_posts').filter(j => j.status === 'published').reverse()
  const entries: CompanyEntry[] = offices.map(o => ({
    ...base(o,'office'), details: {
      en: { country: o.country, address: o.address || undefined, contact: link(o.contact_url) },
      ja: { country: o.country_ja || o.country, address: o.address_ja || o.address || undefined, contact: link(o.contact_url) },
    },
  }))
  for (const j of jobs) {
    const office = offices.find(o => o.id === j.location)
    if (!office) continue
    const common = { application: link(j.application_url), open: true }
    entries.push({ ...base(j,'job'), details: {
      en: { ...common, team: j.team, country: office.country, location: office.title },
      ja: { ...common, team: j.team_ja || j.team, country: office.country_ja || office.country, location: office.title_ja || office.title },
    } })
  }
  return entries
}
