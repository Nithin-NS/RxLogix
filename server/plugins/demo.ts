import { loadDemoSnapshot, type Row } from '../services/cms'
import { demoContent } from '../../shared/demo'

export default defineNitroPlugin(app => {
  const config = useRuntimeConfig()
  if (!config.public.seededPreview || !demoContent(config)) return
  let ready: Promise<void> | undefined
  app.hooks.hook('request', async event => {
    setHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
    ready ??= useStorage('assets:demo').getItem<Record<string, Row[]>>('records.json').then(records => {
      if (!records?.content_items?.length) throw new Error('Missing preview seed')
      loadDemoSnapshot(records)
    })
    await ready
  })
})
