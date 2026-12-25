import { z } from 'zod'
import type { LocalText } from './registry'

export const companyKind = z.enum(['profile', 'office', 'job', 'milestone', 'safety', 'privacy', 'value', 'reference', 'certification', 'document', 'ai-example', 'ai-agent'])
export const companyDetails = z.object({
  role: z.string().max(120).optional(),
  country: z.string().max(100).optional(),
  location: z.string().max(160).optional(),
  team: z.string().max(100).optional(),
  address: z.string().max(400).optional(),
  contact: z.string().url().refine(v => v.startsWith('https://')).optional(),
  application: z.string().url().refine(v => v.startsWith('https://')).optional(),
  date: z.string().optional(),
  open: z.boolean().optional(),
  scope: z.string().max(400).optional(),
  unit: z.string().max(80).optional(),
  value: z.number().finite().optional(),
  product: z.string().optional(),
  workflow: z.enum(['cases','reports','signals']).optional(),
  input: z.string().optional(),
  output: z.string().optional(),
  reviewer: z.string().optional(),
  model: z.string().optional(),
  confidence: z.number().min(0).max(1).optional(),
  correction: z.string().optional(),
  outcome: z.string().optional(),
  releaseStatus: z.enum(['planned','released']).optional(),
  trigger: z.string().optional(),
})
import type {Illustrated} from './display'
export interface CompanyEntry extends Illustrated {
  slug: string
  kind: z.infer<typeof companyKind>
  title: LocalText
  body: LocalText
  details: Record<'en' | 'ja', z.infer<typeof companyDetails>>
  development: boolean
  expires?: string
  image?: string
  imageAlt?: LocalText
}
const text = (en: string, ja: string): LocalText => ({ en, ja })
export const developmentCompany: CompanyEntry[] = [
  ...['global', 'jp', 'eu'].map(country => ({
    slug: 'sample-privacy-' + country, kind: 'privacy' as const, development: true,
    title: text('Sample privacy notice · ' + country.toUpperCase(), 'プライバシー通知例 · ' + country.toUpperCase()),
    body: text('Development preview. Use Cookie choices to change analytics preferences. Use fictional contact details for form testing.',
      '開発用の例です。Cookie設定からアクセス解析の設定を変更できます。フォームには架空の連絡先を入力してください。'),
    details: { en: { country }, ja: { country } },
  })),
  { slug: 'sample-workshop', kind: 'milestone', development: true,
    title: text('Sample milestone · Workflow workshop', 'マイルストーン例 · 業務研修'),
    body: text('In this fictional workshop, three teams reviewed the same case from intake to signal assessment.',
      '架空の研修で、三つのチームが受付からシグナル評価まで一つの症例を確認しました。'),
    details: { en: { date: '2025-03-12' }, ja: { date: '2025-03-12' } } },
  { slug: 'sample-validation-plan', kind: 'document', development: true,
    title: text('Sample validation plan', 'バリデーション計画書の例'),
    body: text('Request a review of the fictional test plan for case intake and follow-up.', '症例受付と追加調査に関する架空のテスト計画のレビューを依頼します。'),
    details: { en: { scope: 'Case intake' }, ja: { scope: '症例受付' } } },
  { slug: 'example-reviewer', kind: 'profile', title: text('Example platform reviewer', 'プラットフォームレビュアーの例'),
    body: text('Reviews the example platform workflows and records the outcome.', 'プラットフォームの例を確認し、結果を記録します。'),
    details: { en: { role: 'Platform review' }, ja: { role: 'プラットフォームレビュー' } }, development: true },
  { slug: 'example-japan-office', kind: 'office', title: text('Japan office example', '日本拠点の例'),
    body: text('Synthetic office listing. Address awaits approval.', '架空の拠点一覧です。住所は承認待ちです。'),
    details: { en: { country: 'Japan' }, ja: { country: '日本' } }, development: true },
  { slug: 'example-india-office', kind: 'office', title: text('India office example', 'インド拠点の例'),
    body: text('Synthetic office listing. Address awaits approval.', '架空の拠点一覧です。住所は承認待ちです。'),
    details: { en: { country: 'India' }, ja: { country: 'インド' } }, development: true },
  { slug: 'workflow-editor', kind: 'job', title: text('Example workflow editor', 'ワークフロー編集者の例'),
    body: text('Review the clarity of example workflow content.', 'ワークフローの例の説明を確認します。'),
    details: { en: { country: 'Japan', team: 'Content', open: true }, ja: { country: '日本', team: 'コンテンツ', open: true } }, development: true },
  { slug: 'platform-reviewer', kind: 'job', title: text('Example platform reviewer', 'プラットフォームレビュアーの例'),
    body: text('Review example product workflows.', '製品ワークフローの例を確認します。'),
    details: { en: { country: 'India', team: 'Product', open: true }, ja: { country: 'インド', team: '製品', open: true } }, development: true },
]
