import type { LocalText } from './registry'

// Training records only. Never use these as customer evidence or product availability statements.
export const trainingCases: Record<string, LocalText> = {
  'human-health': {en:'A caller reports dizziness after taking sample product A. The reviewer asks when the dizziness started and logs the reply against the original report.',ja:'架空の製品Aの使用後にめまいが報告されました。担当者が発症日時を確認し、回答を元の報告に紐付けます。'},
  'animal-health': {en:'A veterinarian reports vomiting in a dog after a new treatment. The reviewer requests the batch number and records the timeline without assuming causation.',ja:'獣医師から治療後に犬が嘔吐したとの報告がありました。因果関係を推定せず、ロット番号と経過を確認します。'},
  'medical-devices': {en:'A training pump, model PX-42, stopped during a simulated infusion. The reviewer attaches the alarm log and asks whether the backup unit started.',ja:'模擬注入中に訓練用ポンプPX-42が停止しました。アラーム記録を添付し、予備機が作動したかを確認します。'},
  cosmetovigilance: {en:'Two users describe redness after applying the same sample face cream. The team compares batch codes and checks whether the reports describe distinct events.',ja:'試供品のフェイスクリームを使った二人から発赤の報告がありました。ロット番号を照合し、別の事象か確認します。'},
  'product-safety-complaints': {en:'A cracked vial raises a quality complaint and a separate report of a cut finger. The reviewer links both records to the same batch investigation.',ja:'ひび割れたバイアルの品質苦情と指の切り傷の報告を、同じロットの調査に紐付けます。'},
  'medical-affairs': {en:'Did the two groups report fatigue at different rates? The analyst compares 3 of 60 reports with 5 of 100. Both proportions are 5%.',ja:'疲労の報告割合に差があるか、60件中3件と100件中5件を比較します。どちらも5%です。'},
  'medical-inquiries': {en:'A caller asks about storage and mentions a rash. The team routes the storage question to medical information and flags the rash for safety follow-up.',ja:'保管方法の問い合わせで発疹にも言及がありました。保管の質問は医薬情報部門へ、発疹は安全性担当へ引き継ぎます。'},
  'medication-errors': {en:'A fictional incident log lists 5 mg as intended and 10 mg as reported. The reviewer checks the source record before counting the discrepancy.',ja:'架空の記録では予定量が5 mg、報告量が10 mgです。担当者が原資料を照合してから集計します。'},
}
