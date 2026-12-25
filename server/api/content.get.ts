import { readContent } from '../services/content'
export default defineEventHandler(async event => {
  setHeader(event, 'Cache-Control', 'no-store')
  return (await readContent(useRuntimeConfig(event))).sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
})
