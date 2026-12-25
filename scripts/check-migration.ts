import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { publicPaths } from '../shared/routes'
import { localPath } from '../shared/registry'
const paths = new Set((['en','ja'] as const).flatMap(locale => publicPaths().map(p => localPath(p, locale))))
const inventory = new Set([...paths, '/confirmation/', '/ja/confirmation/'])
const file = 'docs/redirects.csv'
if (process.argv.includes('--write') && !existsSync(file)) {
  writeFileSync(file, 'source,action,target\n' + [...inventory].map(p => ',unverified,' + p).join('\n') + '\n')
}
if (!existsSync(file)) throw new Error('Missing migration inventory')
const lines = readFileSync(file, 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/)
if (lines.shift() !== 'source,action,target') throw new Error('Expected source,action,target header')
const redirects: { source: string; target: string }[] = []
const sources = new Set<string>()
let unverified = 0
for (const line of lines) {
  const [source = '', action = '', target = ''] = line.split(',')
  if (!['unverified','keep','redirect','retire'].includes(action)) throw new Error('Invalid action: ' + action)
  if (action === 'unverified') { unverified++; continue }
  if (!/^\/[a-z0-9/-]*$/.test(source) || sources.has(source)) throw new Error('Invalid or duplicate source: ' + source)
  sources.add(source)
  if (action !== 'retire' && !paths.has(target)) throw new Error('Unknown target: ' + target)
  if (action === 'keep' && source !== target) throw new Error('Keep must match target')
  if (action === 'redirect') {
    if (source === target || paths.has(source)) throw new Error('Redirect conflicts with a current route: ' + source)
    redirects.push({ source, target })
  }
}
if (redirects.some(r => redirects.some(other => other.source === r.target))) throw new Error('Redirect chain found')
if (process.argv.includes('--sync')) writeFileSync('shared/legacy-redirects.json', JSON.stringify(redirects, null, 2) + '\n')
console.log('Checked migration inventory. Unverified entries:', unverified, 'Redirects:', redirects.length)
if (process.argv.includes('--strict') && unverified) process.exitCode = 1
