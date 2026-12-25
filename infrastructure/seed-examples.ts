import { readFileSync } from 'node:fs'
import scenes from './fixtures/media-scenes.json'

type Row = Record<string, unknown>
import { put, rows } from '../server/services/cms'
import { mkdirSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { resolve } from 'node:path'
export async function seedExamples(save: (item: Row) => Promise<void>) {
  const locales = ['en', 'ja'] as const
  const expires_at = '2035-01-01T00:00:00Z'
  const claims = rows('claims')
  const ids = new Map<string, string>()
  for (const [key, wording, baseline, calculation] of [
    ['value', 'Sample inventory counts three workflow groups.', 'One sample catalog', 'Count distinct groups in the development registry'],
    ['reference', 'Fictional evaluation of an intake workflow.', 'One training scenario', 'Review the scenario steps'],
    ['certification', 'Training checklist for certificate review. No certification is asserted.', 'No evidence submitted', 'Check issuer, scope and expiry before publication'],
    ['ai', 'Sample alert requires a reviewer decision.', 'One synthetic alert', 'Compare suggested action and recorded review'],
  ] as const) {
    const source = 'Development fixture · ' + key
    const record = claims.find(c => c.source === source) || put('claims', {
      wording, scope: 'Development only', baseline, calculation, source, rights: false,
      author: 'Sample editor', status: 'draft', expires_at,
    })
    ids.set(key, String(record.id))
  }

  async function draft(slug: string, kind: string, title: string[], body: string[], details: Row[], claim?: string) {
    for (const [index, locale] of locales.entries()) {
      await save({ slug, translation_key: slug, kind, locale, title: (index ? 'サンプル · ' : 'Sample · ') + title[index],
        summary: body[index], body: body[index], status: 'draft', development: true, revision: 1, owner: 'Development',
        claim_ids: claim ? [ids.get(claim)] : [], details: details[index], expires_at })
    }
  }
  await draft('sample-safety', 'safety', ['Reporting handoff', '報告の引き継ぎ'],
    ['Training only. Route fictional reference TEST-001 to the restricted review queue. No live reporting channel is configured.',
      '研修用です。架空の参照番号TEST-001を専用のレビュー待ちに移します。実際の報告窓口は未設定です。'],
    [{ scope: 'Training' }, { scope: '研修' }])
  await draft('sample-value', 'value', ['Workflow coverage', '業務範囲'],
    ['Count the distinct workflows in the sample catalog.', 'サンプル一覧の業務区分を集計します。'],
    [{ value: 3, unit: 'groups', scope: 'Demo catalog' }, { value: 3, unit: '区分', scope: 'デモ一覧' }], 'value')
  await draft('sample-reference', 'reference', ['Training deployment', '研修環境'],
    ['A fictional team reviews a follow-up request in a training environment.', '架空のチームが研修環境で追加調査の依頼を確認します。'],
    [{ scope: 'Training environment' }, { scope: '研修環境' }], 'reference')
  await draft('sample-certificate', 'certification', ['Evidence checklist', '証明資料の確認'],
    ['Verify issuer, dates and scope. No certificate has been issued.', '発行者、日付、範囲を確認します。証明書は発行されていません。'],
    [{ scope: 'Training checklist' }, { scope: '研修用チェックリスト' }], 'certification')
  for (const [workflow, product, title, input, output, reviewer] of [
    ['cases', 'pv-case-management', ['Intake review', '受付確認'], ['Incomplete report', '不完全な報告'], ['Request event date', '発生日を確認'], ['Case reviewer', '症例担当者']],
    ['reports', 'pv-reports', ['Report preparation', '報告書作成'], ['Selected reporting period', '対象期間'], ['Draft summary', '概要の下書き'], ['Report reviewer', '報告担当者']],
    ['signals', 'pv-signal', ['Alert review', 'アラート確認'], ['Sample alert S01', '架空のアラートS01'], ['Check supporting cases', '関連症例を確認'], ['Signal reviewer', 'シグナル担当者']],
  ] as const) {
    const details = locales.map((_, i) => ({ workflow, product, trigger: title[i], input: input[i], output: output[i], reviewer: reviewer[i] }))
    await draft('sample-agent-' + workflow, 'ai-agent', [...title], [...output], details, 'ai')
    if (workflow === 'cases') await draft('example-01', 'ai-example', ['Missing date review', '発生日の確認'],
      [...input], details.map((d,i) => ({ ...d, model: 'Synthetic v1', confidence: 0.78, correction: output[i],
        outcome: i ? '追加調査を記録' : 'Follow-up recorded' })), 'ai')
  }
  for (const locale of locales) {
    const title = locale === 'en' ? 'Sample film · Drug safety workflows' : '映像サンプル · 医薬品安全性業務'
    await save({ translation_key: 'sample-film', slug: 'sample-film', kind: 'resource', format: 'film', locale, title,
      summary: title, body: scenes.film.map(s => s[locale]).join('\n'), status: 'draft', owner: 'Development',
      starts_at: '2025-03-12T12:00:00Z', time_zone: 'UTC', revision: 1, development: true })
  }

  const files = rows('files')
  const register = rows('media_register')
  async function upload(name: string, type: string, locale?: string) {
    const title = 'RxLogix sample · ' + name + (locale ? ' · ' + locale : '')
    const bytes = readFileSync('infrastructure/fixtures/media/' + name)
    let file = files.find(f=>f.title===title)
    if(!file){
      const dir=resolve(process.env.RX_CMS_DIR||'.data','uploads')
      mkdirSync(dir,{recursive:true})
      const uuid=randomUUID(), filename_disk=uuid+'.'+name.split('.').pop()
      writeFileSync(resolve(dir,filename_disk),bytes)
      file=put('files',{title,uuid,filename_disk,filename_download:name,filesize:bytes.length,type})
      files.push({...file,uuid,title})
    }
    return { file_id: files.find(f=>f.title===title)!.uuid, file_size: bytes.length, media_type: type }
  }
  const poster = await upload('film-poster.svg', 'image/svg+xml')
  for (const locale of locales) {
    for (const [key, name, type] of [
      ['film', 'development-film.mp4', 'video/mp4'], ['webinar', 'signal-webinar.mp4', 'video/mp4'],
      ['podcast', 'development-podcast.mp3', 'audio/mpeg'], ['reference', 'workflow-reference-' + locale + '.html', 'text/html'],
    ] as const) {
      const title = 'Sample · ' + key + ' · ' + locale
      if (register.some(r => r.title === title)) continue
      const asset = await upload(name, type, key === 'reference' ? undefined : locale)
      const track = key === 'reference' ? {} : {
        transcript: scenes[key].map(s => s[locale]).join('\n'),
        captions_id: (await upload(key + '-' + locale + '.vtt', 'text/vtt')).file_id,
        ...(type === 'video/mp4' ? { poster_id: poster.file_id } : {}),
      }
      put('media_register', { ...asset, ...track, title, locale, rights: false, restricted: true,
        status: 'draft', expires_at, alt_text: locale === 'en' ? 'Development workflow example' : '開発用の業務例' })
    }
  }
  const revisions = rows('content_revisions')
  const samples = rows('content_items')
  for (const item of samples.filter(s => s.status === 'published' && s.revision === 1 && s.kind === 'resource')) {
    const content_id = String(item.id)
    if (revisions.some(r => String(r.content_id) === content_id)) continue
    const snapshot = { ...item }
    for (const field of ['id', 'revision', 'status', 'reviewed_at']) delete snapshot[field]
    put('content_revisions', { content_id, revision: 1, snapshot,
      saved_at: new Date().toISOString(), reviewer: 'Development snapshot' })
  }

}
