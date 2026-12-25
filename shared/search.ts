import { products, domains, formats, companyPages, valuePages, productPath, domainPath, type Locale } from './registry'
import { resourcePath, type Resource } from './resources'
export interface SearchEntry { path: string; title: string; keywords: string }
const extras: Record<string, [string, string, string]> = {
  '/': ['Home', 'ホーム', 'drug safety platform'],
  '/platform/': ['Platform', 'プラットフォーム', 'products modules'],
  '/platform/architecture/': ['Architecture', '構成', 'connections data'],
  '/solutions/': ['Solutions', 'ソリューション', 'domains'],
  '/pvone-ai/': ['PVOne.AI', 'PVOne.AI', 'artificial intelligence'],
  '/pvone-ai/agents/': ['AI agents', 'AIエージェント', 'workflow'],
  '/pvone-ai/governance/': ['Decision history', '判断履歴', 'AI governance'],
  '/interact/': ['Interact', 'コンテンツ', 'resources webinars'],
  '/company/': ['Company', '企業情報', 'about'],
  '/request-a-demo/': ['Request a Demo', 'デモを依頼', 'contact sales'],
  '/contact/': ['Contact', 'お問い合わせ', 'support help'],
  '/privacy/': ['Privacy', 'プライバシー', 'cookies consent'],
  '/safety-reporting/': ['Safety reporting', '安全性報告', 'adverse event report'],
}
const synonyms: Record<string, string> = {
  'pvr': 'pv-reports', 'pvcm': 'pv-case-management', 'aggregate reporting': 'pv-reports',
  'aggregate safety report': 'pv-reports', 'periodic report': 'pv-reports',
  'case management': 'pv-case-management', 'manage cases': 'pv-case-management',
  'signal detection': 'pv-signal', 'detect signals': 'pv-signal',
  '集積報告': 'pv-reports', '症例管理': 'pv-case-management', 'シグナル検出': 'pv-signal',
}
export function searchEntries(locale: Locale, resources: Resource[] = []): SearchEntry[] {
  const entries = [
    ...Object.entries(extras).map(([path, [en, ja, keywords]]) => ({ path, title: locale === 'ja' ? ja : en, keywords })),
    ...products.map(p => ({ path: productPath(p), title: p.name, keywords: p.slug + ' ' + (p.slug === 'pv-reports' ? 'PVR aggregate reporting periodic report' : p.slug === 'pv-case-management' ? 'PVCM manage cases' : p.slug === 'pv-signal' ? 'signal detection detect signals' : '') })),
    ...domains.map(d => ({ path: domainPath(d), title: d.name[locale], keywords: d.slug })),
    ...[...formats, ...companyPages, ...valuePages].map(p => ({ path: '/' + p.slug + '/', title: p.name[locale], keywords: p.slug })),
    ...resources.filter(r => r.format !== 'film').map(r => ({ path: resourcePath(r), title: r.title[locale], keywords: r.summary[locale] })),
  ]
  const seen = new Set<string>()
  return entries.filter(e => {
    if (seen.has(e.path)) return false
    seen.add(e.path)
    return true
  })
}
const normalize = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
export function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : 0))
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i]![j] = Math.min(d[i-1]![j]! + 1, d[i]![j-1]! + 1, d[i-1]![j-1]! + (a[i-1] === b[j-1] ? 0 : 1))
    if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) d[i]![j] = Math.min(d[i]![j]!, d[i-2]![j-2]! + 1)
  }
  return d[a.length]![b.length]!
}
export function search(query: string, entries: SearchEntry[]): SearchEntry[] {
  const q = normalize(query.slice(0, 120))
  if (!q) return []
  const target = synonyms[q]
  return entries.map(entry => {
    const title = normalize(entry.title)
    const hay = normalize(entry.title + ' ' + entry.keywords + ' ' + entry.path)
    const typo = q.length >= 4 && q.length < 50 ? distance(q, title) : 100
    const score = target && entry.path.includes(target) ? 100 : title === q ? 90 : title.includes(q) ? 75 : hay.includes(q) ? 50 : typo <= 2 ? 35 - typo : 0
    return { entry, score }
  }).filter(r => r.score > 0).sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title)).map(r => r.entry)
}
