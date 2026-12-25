import { readFileSync, writeFileSync } from 'node:fs'
const rows = JSON.parse(readFileSync('docs/requirements-source.json', 'utf8').replace(/^\uFEFF/, ''))
const prompt = readFileSync('RxLogix-Codex-Prompt.md', 'utf8')
const matches = [...prompt.matchAll(/^\*\*([A-Z]+-\d{2}) ·[^\n]*\*\*/gm)]
if (matches.length !== rows.length) throw new Error('Prompt and workbook ID counts differ')
const clean = s => String(s).replace(/\s+/g, ' ').trim()
const differences = []
for (const [i, match] of matches.entries()) {
  const row = rows.find(r => r.id === match[1])
  if (!row) throw new Error('Missing workbook ID ' + match[1])
  const section = prompt.slice(match.index, matches[i + 1]?.index ?? prompt.length).split(/\r?\n/).map(s => s.trim()).filter(Boolean)
  const path = section[1]?.match(/^`([^`]+)`/)?.[1] || ''
  const functionality = section[2] || ''
  const acceptance = (section[3] || '').replace(/^\*\*Verify\*\*\s*—\s*/, '')
  for (const [field, value] of Object.entries({ path, functionality, acceptance })) {
    if (clean(row[field]) !== clean(value)) differences.push({ id: row.id, field, workbook: row[field], prompt: value })
  }
}
const escape = s => clean(s).replace(/\|/g, '\\|')
const lines = ['# Workbook and prompt comparison', '',
  'All 113 workbook IDs occur in the master prompt. The workbook controls scope. The prompt supplies implementation guidance and proposed paths. The original workbook remains unchanged.', '',
  differences.length ? 'Text differences after whitespace normalization are listed below.' : 'No differences in path, functionality or acceptance text after whitespace normalization.', '']
if (differences.length) {
  lines.push('| ID | Field | Workbook | Prompt |', '| --- | --- | --- | --- |')
  for (const d of differences) lines.push('| ' + [d.id, d.field, d.workbook, d.prompt].map(escape).join(' | ') + ' |')
}
writeFileSync('docs/source-comparison.md', lines.join('\n') + '\n')
console.log('Compared ' + rows.length + ' IDs, found ' + differences.length + ' text differences')
