export type Locale = 'en' | 'ja'
export type Group = 'cases' | 'reports' | 'signals' | 'data'
export type LocalText = { en: string; ja: string }
export const t = (value: LocalText, locale: Locale) => value[locale]
const text = (en: string, ja: string): LocalText => ({ en, ja })

export const groups: Record<Group, LocalText> = {
  cases: text('Manage cases', '症例を管理'),
  reports: text('Prepare reports', '報告書を作成'),
  signals: text('Detect signals', 'シグナルを検出'),
  data: text('Shared data', '共有データ'),
}
export const groupKeys: Group[] = ['cases', 'reports', 'signals', 'data']
import type {Illustrated} from './display'
export interface Product extends Illustrated {
  slug: string
  name: string
  group: Group
  overview?:LocalText
  benefit: LocalText
  steps: LocalText[]
  related: string
}
const product = (slug: string, name: string, group: Group, benefit: LocalText, steps: LocalText[], related: string): Product =>
  ({ slug, name, group, benefit, steps, related })
export const products: Product[] = [
  product('pv-case-management', 'PV Case Management', 'cases',
    text('Move safety cases from initial receipt through follow-up and review in one workflow.', '初回受領から追加調査、レビューまで、安全性症例を一つのワークフローで管理します。'),
    [text('Receive a report with the event date missing.', '発生日が未記入の報告を受領します。'), text('Request the date and attach the response.', '日付を確認し、回答を添付します。'), text('Review the completed case and record the decision.', '症例を確認し、判断を記録します。')], 'pv-portal'),
  product('pv-triage', 'PV Triage', 'cases',
    text('Prioritize incoming safety reports and make the next action clear to the intake team.', '受信した安全性報告に優先順位を付け、次の対応を明確にします。'),
    [text('Report A needs an urgent review because its deadline is near.', '報告Aは期限が近いため、優先レビューが必要です。'), text('Report B enters the standard review queue.', '報告Bは通常のレビュー待ちに入ります。'), text('Assign each report to its next reviewer.', '各報告を担当レビュアーに割り当てます。')], 'pv-case-management'),
  product('pv-gateway', 'PV Gateway', 'cases',
    text('Track electronic safety data exchanges from sender to acknowledgement.', '電子的な安全性データ交換を送信から受領確認まで追跡します。'),
    [text('A partner sends a synthetic safety message.', 'パートナーが架空の安全性メッセージを送信します。'), text('The receiving system checks the message.', '受信システムがメッセージを確認します。'), text('An acknowledgement returns to the sender.', '受領確認が送信元に戻ります。')], 'pv-case-management'),
  product('pv-portal', 'PV Portal', 'cases',
    text('Collect missing case information through a focused follow-up request.', '追加調査の依頼を通じて不足情報を収集します。'),
    [text('A reviewer requests the event date.', 'レビュアーが発生日を確認します。'), text('The follow-up form collects the requested item.', '追加調査フォームで必要な項目を収集します。'), text('The response returns to case review.', '回答が症例レビューに戻ります。')], 'pv-case-management'),
  product('pv-reports', 'PV Reports', 'reports',
    text('Prepare periodic safety summaries and answer focused reporting questions from the same data.', '同じデータから定期安全性サマリーを作成し、個別の報告事項を確認します。'),
    [text('Create a periodic summary for the selected reporting period.', '指定期間の定期サマリーを作成します。'), text('Run an ad hoc query for a selected product.', '選択した製品について個別の照会を実行します。'), text('Review the result and prepare the report.', '結果を確認し、報告書を作成します。')], 'pv-publisher'),
  product('pv-central', 'PV Central', 'reports',
    text('See pending work and identify operational tasks that need attention.', '保留中の作業を把握し、対応が必要な業務を特定します。'),
    [text('Review the pending workload by team.', 'チーム別の保留作業を確認します。'), text('Identify a task approaching its due date.', '期限が近いタスクを特定します。'), text('Assign an owner and record the next action.', '担当者を割り当て、次の対応を記録します。')], 'pv-reports'),
  product('pv-quality', 'PV Quality', 'reports',
    text('Trace quality findings through ownership, corrective action and resolution.', '品質上の指摘を担当者、是正措置、解決まで追跡します。'),
    [text('Record a missing source reference as a finding.', '出典情報の不足を記録します。'), text('Assign the finding to the quality reviewer.', '品質レビュアーに割り当てます。'), text('Verify the correction and close the issue.', '修正を確認し、問題を完了します。')], 'pv-central'),
  product('pv-publisher', 'PV Publisher', 'reports',
    text('Connect source tables to authored report sections and final outputs.', '元の表を報告書のセクションと最終出力につなげます。'),
    [text('Select the approved input table.', '承認済みの入力表を選択します。'), text('Insert it into the report section.', '報告書のセクションに挿入します。'), text('Review and generate the final document.', '確認して最終文書を生成します。')], 'pv-reports'),
  product('pv-agreements', 'PV Agreements', 'reports',
    text('Track partner obligations, responsible roles and due dates in one place.', 'パートナーとの義務、担当者、期限を一元管理します。'),
    [text('Record the two parties and the agreement.', '当事者と契約を記録します。'), text('Assign the quarterly exchange to an owner.', '四半期ごとの交換業務を担当者に割り当てます。'), text('Review the due date and completion status.', '期限と完了状況を確認します。')], 'pv-central'),
  product('pv-signal', 'PV Signal', 'signals',
    text('Assess potential safety signals with supporting cases, a clear review workflow and a recorded decision.', '根拠となる症例を確認し、明確なレビュー手順と判断記録で安全性シグナルを評価します。'),
    [text('Open a sample alert and inspect its supporting cases.', 'サンプルアラートを開き、関連症例を確認します。'), text('Assess the evidence and document the review rationale.', '根拠を評価し、レビュー理由を記録します。'), text('Record the disposition for the next review.', '次のレビューに向けて判断を記録します。')], 'pv-risk-manager'),
  product('pv-risk-manager', 'PV Risk Manager', 'signals',
    text('Connect a documented safety risk to mitigation and follow-up measures.', '記録した安全性リスクを軽減策と追跡指標につなげます。'),
    [text('Record the risk and its review owner.', 'リスクとレビュー担当者を記録します。'), text('Define a mitigation action.', '軽減措置を定義します。'), text('Review the follow-up measure on schedule.', '予定に従って追跡指標を確認します。')], 'pv-signal'),
  product('pv-analytics', 'PV Analytics', 'signals',
    text('Explore scientific comparisons with a consistent population, period and result.', '対象集団、期間、結果を揃えて科学的比較を検討します。'),
    [text('Choose a synthetic study population and period.', '架空の対象集団と期間を選択します。'), text('Compare the selected groups in a chart.', '選択した群をグラフで比較します。'), text('Review the matching text summary.', 'グラフに対応する文章を確認します。')], 'pv-signal'),
  product('pv-clinical', 'PV Clinical', 'signals',
    text('Review trial safety events in the context of the study group and review question.', '試験群と確認事項の文脈で安全性イベントをレビューします。'),
    [text('Select a synthetic trial event.', '架空の試験イベントを選択します。'), text('Inspect its study group and review question.', '試験群と確認事項を調べます。'), text('Record the reviewer’s assessment.', 'レビュアーの評価を記録します。')], 'pv-signal'),
  product('pv-datahub', 'PV DataHub', 'data',
    text('Connect safety data sources to reporting and signal analysis workflows.', '安全性データソースを報告とシグナル分析のワークフローにつなげます。'),
    [text('Receive data from case and clinical sources.', '症例と臨床のデータを受け取ります。'), text('Align the fields in the shared data foundation.', '共有データ基盤で項目を整えます。'), text('Make the data available to PV Reports and PV Signal.', 'PV ReportsとPV Signalで利用できるようにします。')], 'pv-reports'),
]
export const productPath = (p: Product | string) => '/platform/' + (typeof p === 'string' ? p : p.slug) + '/'
export const findProduct = (slug: unknown) => products.find(p => p.slug === slug)

export interface Domain extends Illustrated { slug: string; name: LocalText; description: LocalText; example: LocalText; product: string; icon: string }
const domain = (slug: string, name: LocalText, description: LocalText, example: LocalText, product: string, icon: string): Domain =>
  ({ slug, name, description, example, product, icon })
export const domains: Domain[] = [
  domain('human-health', text('Human Health', '人の健康'), text('Manage suspected adverse events and follow-up information.', '疑われる有害事象と追加調査を管理します。'), text('An event report lacks the onset date. The team requests the date for case review.', '発生日が不足した報告について、症例レビューのため日付を確認します。'), 'pv-case-management', 'human'),
  domain('animal-health', text('Animal Health', '動物の健康'), text('Review veterinary safety reports with species and reaction context.', '動物種と反応の情報を含む獣医安全性報告を確認します。'), text('A veterinary report identifies the species and a suspected reaction. The team records the follow-up.', '獣医報告の動物種と疑われる反応を確認し、追加調査を記録します。'), 'pv-case-management', 'animal'),
  domain('medical-devices', text('Medical Devices', '医療機器'), text('Prioritize device incident reports for review.', '機器のインシデント報告を優先順位に沿って確認します。'), text('A report names a device model and describes an incident. The team assigns a review priority.', '機器モデルとインシデントを確認し、レビューの優先度を設定します。'), 'pv-triage', 'device'),
  domain('cosmetovigilance', text('Cosmetovigilance', '化粧品安全性監視'), text('Assess reports of suspected cosmetic reactions.', '化粧品による反応が疑われる報告を評価します。'), text('A report identifies a cosmetic and a skin reaction. The team reviews the supporting reports.', '化粧品と皮膚反応を確認し、関連報告をレビューします。'), 'pv-signal', 'cosmetic'),
  domain('product-safety-complaints', text('Product Safety & Complaints', '製品安全性・苦情'), text('Connect quality complaints with associated safety concerns.', '品質苦情と関連する安全性の懸念を結び付けます。'), text('A defect complaint includes a safety concern. The quality reviewer records the finding and owner.', '欠陥に関する苦情と安全性の懸念を記録し、担当者を決めます。'), 'pv-quality', 'quality'),
  domain('medical-affairs', text('Medical Affairs', 'メディカルアフェアーズ'), text('Explore evidence behind scientific questions.', '科学的な問いを支える根拠を調べます。'), text('A scientific inquiry asks for a comparison across study groups. The team reviews the analysis.', '試験群の比較に関する科学的な問いについて、分析を確認します。'), 'pv-analytics', 'affairs'),
  domain('medical-inquiries', text('Medical Inquiries', '医学的問い合わせ'), text('Collect information requests and identify safety follow-up.', '情報要求を収集し、安全性の追加調査を特定します。'), text('An information request includes a potential safety issue. The team requests the missing context.', '情報要求に安全性の懸念が含まれるため、不足情報を確認します。'), 'pv-portal', 'inquiry'),
  domain('medication-errors', text('Medication Errors', '投薬エラー'), text('Summarize reported dosing errors for review.', '報告された投薬エラーを要約して確認します。'), text('A report records the intended and reported doses. The team includes the discrepancy in a summary.', '予定量と報告量の違いをサマリーに記録します。'), 'pv-reports', 'medication'),
]
export const domainPath = (d: Domain) => '/solutions/' + d.slug + '/'
export const localPath = (path: string, locale: Locale) => locale === 'ja' ? '/ja' + (path === '/' ? '/' : path) : path
export const basePath = (path: string) => (path.replace(/^\/ja(?=\/|$)/, '') || '/').replace(/\/?$/, '/')
export const coreProducts = products.filter(p => ['pv-case-management', 'pv-reports', 'pv-signal'].includes(p.slug))

export const formats = [
  { slug: 'case-studies', name: text('Case Studies', '事例') },
  { slug: 'webinars', name: text('Webinars', 'ウェビナー') },
  { slug: 'podcasts', name: text('Podcasts', 'ポッドキャスト') },
  { slug: 'events', name: text('Events', 'イベント') },
  { slug: 'publications', name: text('Publications', '刊行物') },
  { slug: 'insights', name: text('Insights', 'インサイト') },
  { slug: 'news', name: text('News', 'ニュース') },
]
export const companyPages = [
  { slug: 'leadership', name: text('Leadership', 'リーダーシップ') },
  { slug: 'locations', name: text('Locations', '拠点') },
  { slug: 'careers', name: text('Careers', '採用情報') },
  { slug: 'partners', name: text('Partners', 'パートナー') },
  { slug: 'contact', name: text('Contact', 'お問い合わせ') },
]
export const valuePages = [
  { slug: 'why-rxlogix', name: text('Why RxLogix', 'RxLogixについて') },
  { slug: 'build-vs-buy', name: text('Build vs. Buy', '構築と導入の比較') },
  { slug: 'ownership-costs', name: text('Ownership Costs', '保有コスト') },
  { slug: 'roi', name: text('ROI', '投資収益率') },
  { slug: 'regulatory-adoption', name: text('Regulatory Adoption', '規制当局の導入事例') },
  { slug: 'innovation', name: text('Innovation', 'イノベーション') },
  { slug: 'trust', name: text('Trust Center', 'トラストセンター') },
]
