import type { LocalText } from './registry'
import { z } from 'zod'
export const resourceDetails = z.object({
  challenge: z.string().optional(), solution: z.string().optional(), outcome: z.string().optional(),
  scope: z.string().optional(), period: z.string().optional(), source: z.string().optional(),
  guest: z.string().optional(), duration: z.string().optional(), venue: z.string().optional(),
  meeting: z.string().url().refine(v => v.startsWith('https://')).optional(),
  releaseStatus: z.enum(['released', 'planned']).optional(),
})
import type {Illustrated} from './display'
export interface Resource extends Illustrated {
  slug: string
  format: string
  title: LocalText
  summary: LocalText
  date: string
  end?: string
  timeZone: string
  product: string
  domain: string
  author: LocalText
  body: LocalText
  status: 'published' | 'draft'
  development: boolean
  media?: { url: string; captions?: string; poster?: string; type: string; size?: number }
  details?: Record<'en' | 'ja', z.infer<typeof resourceDetails>>
  related?: string[]
}
const l = (en: string, ja: string): LocalText => ({ en, ja })
const fixtures: Resource[] = [
  {
    slug: 'workflow-review-webinar', format: 'webinars',
    title: l('Workflow review session', 'ワークフローレビューセッション'),
    summary: l('A development session on documenting a safety review.', '安全性レビューの記録に関する開発用セッションです。'),
    date: '2030-04-15T14:00:00Z', end: '2030-04-15T15:00:00Z', timeZone: 'UTC', product: 'pv-reports', domain: 'medical-affairs',
    author: l('Development editorial team', '開発編集チーム'),
    body: l('Registration is available for this synthetic upcoming session.', 'この架空の予定セッションに登録できます。'),
    status: 'published', development: true,
  },
  {
    slug: 'workflow-review-event', format: 'events',
    title: l('Safety workflow workshop', '安全性ワークフロー演習'),
    summary: l('A development workshop for reviewing connected workflows.', '連携したワークフローを確認する開発用演習です。'),
    date: '2030-05-20T09:00:00Z', end: '2030-05-20T10:00:00Z', timeZone: 'UTC', product: 'pv-signal', domain: 'human-health',
    author: l('Development editorial team', '開発編集チーム'),
    body: l('This synthetic event uses the local registration queue.', 'この架空のイベントはローカル登録キューを使用します。'),
    details: { en: { venue: 'Example workshop room' }, ja: { venue: '架空の演習会場' } },
    status: 'published', development: true,
  },
  {
    slug: 'signal-review-walkthrough', format: 'webinars',
    title: l('Signal review walkthrough', 'シグナルレビューの解説'),
    summary: l('Follow a synthetic alert from supporting cases to a recorded review decision.', '架空のアラートについて、関連症例から判断の記録までを確認します。'),
    date: '2025-04-15T14:00:00Z', end: '2025-04-15T15:00:00Z', timeZone: 'UTC', product: 'pv-signal', domain: 'human-health',
    author: l('Development editorial team', '開発編集チーム'),
    body: l('Open the alert, inspect the supporting cases, record the assessment and save the disposition. This demonstration uses synthetic information.', 'アラートを開き、関連症例を確認し、評価と判断を記録します。この解説は架空の情報を使用しています。'),
    status: 'published', development: true,
  },
  {
    slug: 'reporting-workflow-notes', format: 'insights',
    title: l('From case data to a periodic report', '症例データから定期報告書へ'),
    summary: l('A practical look at the steps in a reporting workflow.', '報告書作成ワークフローの手順をご紹介します。'),
    date: '2025-04-10T10:00:00Z', timeZone: 'UTC', product: 'pv-reports', domain: 'human-health',
    author: l('Development editorial team', '開発編集チーム'),
    body: l('Define the reporting period, select the relevant data, review the summary and prepare the output for review.', '報告期間を定義し、関連データを選択して、サマリーを確認し、レビュー用の出力を準備します。'),
    status: 'published', development: true,
  },
  {
    slug: 'connected-case-review', format: 'case-studies',
    title: l('A connected case review example', '連携した症例レビューの例'),
    summary: l('A fictional example of a follow-up moving into case review.', '追加調査の結果が症例レビューに反映される架空の例です。'),
    date: '2025-04-08T10:00:00Z', timeZone: 'UTC', product: 'pv-case-management', domain: 'human-health',
    author: l('Development editorial team', '開発編集チーム'),
    body: l('A report arrives without an event date. A follow-up supplies the date, and the reviewer records the completed case. No measured customer result is claimed.', '発生日が未記入の報告を受領します。追加調査で日付を確認し、症例の完了を記録します。顧客の測定結果を示すものではありません。'),
    details: { en: { challenge: 'Missing event date', solution: 'Follow-up and case review', outcome: 'Completed example case', scope: 'Synthetic case', period: 'Illustrative review cycle', source: 'Development example' },
      ja: { challenge: '発生日の不足', solution: '追加調査と症例レビュー', outcome: '症例例の完了', scope: '架空の症例', period: '例示用レビュー期間', source: '開発用の例' } },
    related: ['reporting-workflow-notes'],
    status: 'published', development: true,
  },
  {
    slug: 'reporting-conversation', format: 'podcasts',
    title: l('Reporting workflow conversation', '報告ワークフローの対話'),
    summary: l('A synthetic audio discussion of periodic and focused reporting.', '定期報告と個別報告に関する架空の音声解説です。'),
    date: '2025-04-05T10:00:00Z', timeZone: 'UTC', product: 'pv-reports', domain: 'medical-affairs',
    author: l('Development editorial team', '開発編集チーム'),
    body: l('A periodic summary covers a defined period. A focused query answers a narrower question using selected data.', '定期サマリーは指定期間を対象とします。個別の照会では選択したデータを使って特定の問いを確認します。'),
    details: { en: { guest: 'Development reviewer', duration: 'Synthetic audio discussion' }, ja: { guest: '開発用レビュアー', duration: '架空の音声解説' } },
    status: 'published', development: true,
  },
  {
    slug: 'workflow-review-session', format: 'events',
    title: l('Workflow review session', 'ワークフローレビュー会'),
    summary: l('A past development session on connected safety workflows.', '連携した安全性ワークフローに関する過去の開発用セッションです。'),
    date: '2025-03-20T09:00:00Z', end: '2025-03-20T10:00:00Z', timeZone: 'UTC', product: 'pv-signal', domain: 'human-health',
    author: l('Development editorial team', '開発編集チーム'),
    body: l('The session reviews an illustrative alert and the decision record. Registration is closed.', '説明用のアラートと判断記録を確認します。登録は終了しています。'),
    status: 'published', development: true,
  },
  {
    slug: 'safety-workflow-reference', format: 'publications',
    title: l('Safety workflow reference', '安全性ワークフローの参考資料'),
    summary: l('An accessible development reference for the three core workflows.', '三つの中核ワークフローをまとめた開発用の参考資料です。'),
    date: '2025-03-12T10:00:00Z', timeZone: 'UTC', product: 'pv-datahub', domain: 'human-health',
    author: l('Development editorial team', '開発編集チーム'),
    body: l('Case management, reporting and signal review use a shared data foundation. Review each workflow through its own product page.', '症例管理、報告、シグナルレビューは共有データ基盤を利用します。各製品ページで手順を確認できます。'),
    status: 'published', development: true,
  },
  {
    slug: 'development-site-update', format: 'news',
    title: l('Development site update', '開発サイトの更新'),
    summary: l('The development site includes a searchable resource directory.', '開発サイトに検索可能な資料一覧を追加しました。'),
    date: '2025-03-01T10:00:00Z', timeZone: 'UTC', product: 'pv-signal', domain: 'human-health',
    author: l('Development editorial team', '開発編集チーム'),
    body: l('Use format, product and domain filters to find the development examples.', '形式、製品、領域のフィルターで開発用の例を検索できます。'),
    details: { en: { releaseStatus: 'released' }, ja: { releaseStatus: 'released' } },
    status: 'published', development: true,
  },
]
export const isCurrentEvent = (r: Resource, now = Date.now()) => Boolean(r.end && Date.parse(r.end) > now)
export function getResources(development = false): Resource[] {
  return fixtures.filter(r => r.status === 'published' && (!r.development || development))
    .slice().sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
}
export const resourcePath = (r: Resource) => '/' + r.format + '/' + r.slug + '/'
