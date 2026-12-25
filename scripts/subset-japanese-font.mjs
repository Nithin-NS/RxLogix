import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import subsetFont from 'subset-font'

const source = process.argv[2]
if (!source) throw new Error('Pass the path to the Noto Sans JP variable TTF')
const characters = new Set()
for (let code = 0x20; code <= 0x7e; code++) characters.add(String.fromCodePoint(code))
async function collect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) await collect(path)
    else if (['.vue', '.ts'].includes(extname(path))) {
      for (const char of await readFile(path, 'utf8')) {
        const code = char.codePointAt(0)
        if ((code >= 0x3000 && code <= 0x9fff) || (code >= 0xff00 && code <= 0xffef)) characters.add(char)
      }
    }
  }
}
await collect('app')
await collect('shared')
const font = await subsetFont(await readFile(source), [...characters].join(''), {
  targetFormat: 'woff2', noHinting: true, variationAxes: { wght: { min: 400, max: 800 } },
})
await mkdir('public/fonts', { recursive: true })
await writeFile(process.argv[3] || 'public/fonts/rxlogix-japanese.woff2', font)
console.log(characters.size, 'characters,', font.length, 'bytes')
