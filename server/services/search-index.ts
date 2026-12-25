import { searchEntries } from '../../shared/search'
import type { Resource } from '../../shared/resources'
export async function syncSearch(url: string, key: string, resources: Resource[]) {
  const base = url.replace(/\/$/, '')
  const headers = { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }
  async function request(path: string, method: string, body?: unknown) {
    const response = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
    if (!response.ok) throw new Error('Search service unavailable')
    return await response.json() as { taskUid: number; status?: string }
  }
  async function wait(task: number) {
    for (let i = 0; i < 120; i++) {
      const response = await fetch(base + '/tasks/' + task, { headers })
      const state = await response.json() as { status: string }
      if (state.status === 'succeeded') return
      if (state.status === 'failed' || state.status === 'canceled') throw new Error('Search indexing failed')
      await new Promise(resolve => setTimeout(resolve, 500))
    }
    throw new Error('Search indexing timed out')
  }
  for (const locale of ['en', 'ja'] as const) {
    const index = 'rx_' + locale
    const entries = searchEntries(locale, resources).map(e => ({ ...e, id: Buffer.from(e.path).toString('base64url') }))
    await wait((await request('/indexes/' + index + '/settings', 'PATCH', { searchableAttributes: ['title', 'keywords', 'path'] })).taskUid)
    // Rebuild through a temporary index so removed records cannot remain public.
    const temp = index + '_next'
    const deleted = await request('/indexes/' + temp, 'DELETE').catch(() => null)
    if (deleted) await wait(deleted.taskUid)
    await wait((await request('/indexes', 'POST', { uid: temp, primaryKey: 'id' })).taskUid)
    await wait((await request('/indexes/' + temp + '/settings', 'PATCH', { searchableAttributes: ['title', 'keywords', 'path'] })).taskUid)
    await wait((await request('/indexes/' + temp + '/documents', 'POST', entries)).taskUid)
    await wait((await request('/swap-indexes', 'POST', [{ indexes: [index, temp] }])).taskUid)
    await wait((await request('/indexes/' + temp, 'DELETE')).taskUid)
  }
}
