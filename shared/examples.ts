import type { LocalText } from './registry'
const l = (en: string, ja: string): LocalText => ({ en, ja })
export const examples: Record<string, { label: LocalText; value: LocalText }[]> = {
  'pv-case-management': [
    { label: l('Receipt', '受領'), value: l('Case C-01 · event date missing', '症例C-01・発生日未記入') },
    { label: l('Follow-up', '追加調査'), value: l('Date confirmed in response F-01', '回答F-01で日付を確認') },
    { label: l('Review', 'レビュー'), value: l('Reviewer records completed case', '担当者が症例の完了を記録') },
  ],
  'pv-triage': [
    { label: l('Report A', '報告A'), value: l('Priority review · deadline approaching', '優先レビュー・期限が近い') },
    { label: l('Report B', '報告B'), value: l('Standard review · complete intake', '通常レビュー・受領完了') },
    { label: l('Next action', '次の対応'), value: l('Assign both to the review queue', '両方をレビュー待ちに割り当て') },
  ],
  'pv-gateway': [
    { label: l('Sender', '送信元'), value: l('Example partner A', '例示パートナーA') },
    { label: l('Recipient', '受信先'), value: l('Safety intake B · message G-01', '安全性受領B・メッセージG-01') },
    { label: l('Acknowledgement', '受領確認'), value: l('Receipt returned to sender', '受領確認を送信元に返送') },
  ],
  'pv-portal': [
    { label: l('Request', '依頼'), value: l('Follow-up F-02 · event date', '追加調査F-02・発生日') },
    { label: l('Response', '回答'), value: l('Requested date supplied', '必要な日付を回答') },
    { label: l('Return', '返送'), value: l('Response attached to case C-02', '回答を症例C-02に添付') },
  ],
  'pv-reports': [
    { label: l('Periodic summary', '定期サマリー'), value: l('Period A · selected case records', '期間A・選択した症例記録') },
    { label: l('Ad hoc query', '個別照会'), value: l('Product B · cases within period A', '製品B・期間Aの症例') },
    { label: l('Result', '結果'), value: l('Filtered case list ready for review', '絞り込み済み症例一覧を確認') },
  ],
  'pv-central': [
    { label: l('Workload', '作業量'), value: l('Pending review queue', 'レビュー待ちキュー') },
    { label: l('Attention', '要対応'), value: l('Task T-01 approaching due date', 'タスクT-01の期限が近い') },
    { label: l('Owner', '担当'), value: l('Assigned to reporting lead', '報告責任者に割り当て') },
  ],
  'pv-quality': [
    { label: l('Finding', '指摘'), value: l('Source reference missing', '出典情報が不足') },
    { label: l('Owner', '担当'), value: l('Quality reviewer', '品質レビュアー') },
    { label: l('Resolution', '解決'), value: l('Reference added and verified', '出典を追加して確認') },
  ],
  'pv-publisher': [
    { label: l('Input', '入力'), value: l('Table T-01 · period summary', '表T-01・期間サマリー') },
    { label: l('Section', 'セクション'), value: l('Report section 2', '報告書セクション2') },
    { label: l('Output', '出力'), value: l('Reviewed report document', '確認済み報告書') },
  ],
  'pv-agreements': [
    { label: l('Parties', '当事者'), value: l('Example partner A and team B', '例示パートナーAとチームB') },
    { label: l('Obligation', '義務'), value: l('Quarterly exchange · due at period end', '四半期ごとの交換・期末期限') },
    { label: l('Owner', '担当'), value: l('Agreement coordinator', '契約コーディネーター') },
  ],
  'pv-signal': [
    { label: l('Alert', 'アラート'), value: l('S-01 · supporting cases A and B', 'S-01・関連症例AとB') },
    { label: l('Assessment', '評価'), value: l('Review question and evidence recorded', '確認事項と根拠を記録') },
    { label: l('Disposition', '判断'), value: l('Follow-up requested by reviewer', '担当者が追加調査を依頼') },
  ],
  'pv-risk-manager': [
    { label: l('Risk', 'リスク'), value: l('Example risk R-01', 'リスク例R-01') },
    { label: l('Mitigation', '軽減策'), value: l('Assign a review action', 'レビュー対応を割り当て') },
    { label: l('Follow-up', '追跡'), value: l('Check action completion at next review', '次回レビューで完了を確認') },
  ],
  'pv-analytics': [
    { label: l('Population', '対象集団'), value: l('Synthetic groups A and B', '架空の群AとB') },
    { label: l('Period', '期間'), value: l('Example period 1', '例示期間1') },
    { label: l('Result', '結果'), value: l('Comparison available for review', '比較結果をレビュー可能') },
  ],
  'pv-clinical': [
    { label: l('Event', 'イベント'), value: l('Synthetic trial event E-01', '架空の試験イベントE-01') },
    { label: l('Study group', '試験群'), value: l('Example study group A', '試験群Aの例') },
    { label: l('Question', '確認事項'), value: l('Does the record need follow-up?', '追加調査が必要か') },
  ],
  'pv-datahub': [
    { label: l('Sources', 'ソース'), value: l('Case and clinical records', '症例と臨床記録') },
    { label: l('Foundation', '基盤'), value: l('Shared fields in PV DataHub', 'PV DataHubの共有項目') },
    { label: l('Consumers', '利用先'), value: l('PV Reports and PV Signal', 'PV ReportsとPV Signal') },
  ],
}
