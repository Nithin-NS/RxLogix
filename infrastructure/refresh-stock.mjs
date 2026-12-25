import {rows,put} from '../server/services/cms.ts'
import {getResources} from '../shared/resources.ts'
import {developmentCompany} from '../shared/company.ts'

const stock={
 'workflow-review-event':['From intake to handoff in one afternoon','受付から引継ぎまでの半日研修','Compare the intake notes and the review log, then decide who should resolve each outstanding question.','受付メモと確認記録を比較し、未解決の質問を担当者に割り当てます。'],
 'workflow-review-webinar':['Workflow review session','業務レビューセッション','Watch a reviewer document the reason for requesting a missing date and trace the response back to the original case.','日付の追加確認を依頼し、回答を元の症例に関連付ける手順を実演します。'],
 'connected-case-review':['How a missing event date became a traceable follow-up','発生日の不明な症例を追跡する','A review team received a follow-up without the event date. The case owner needed a way to connect the answer to the initial question.','発生日が不明な追加報告について、担当者は回答と最初の質問を結び付ける必要がありました。'],
 'reporting-conversation':['The reporting desk: from draft to review','報告担当者の対話：草案から確認まで','Two reviewers discuss how periodic and focused reports use the same case history for different questions.','定期報告と個別の評価で、同じ症例履歴をどう活用するかを話し合います。'],
 'workflow-review-session':['Workshop recap: a second look at intake','研修報告：受付内容の再確認','A second reviewer replayed the intake exercise using only the handoff record. Their questions shaped the next training session.','引継ぎ記録だけを使って受付を再現し、確認事項を次回の研修に反映しました。'],
 'safety-workflow-reference':['A desk guide to case intake, reporting and signals','症例受付・報告・シグナルの実務ガイド','Use this one-page guide to identify the source, reviewer and decision recorded at each stage.','各段階の情報源、確認者、判断内容を一枚の資料で確認できます。'],
 'development-site-update':['Resource library adds filters for product and domain','資料一覧に製品と領域の絞り込みを追加','Select a module and business area together to find relevant articles, recordings and field guides.','製品と業務領域を組み合わせて、記事や録画、実務ガイドを検索できます。'],
 'example-reviewer':['Aiko Tanaka','田中愛子','Aiko works with product teams to test whether a reviewer can reconstruct a decision from the original report and the follow-up history.','原報告と追加情報から判断の経緯を再現できるか、製品チームと検証しています。'],
 'sample-workshop':['First cross-regional reporting workshop','初の地域横断報告研修','Reporting teams compared two regional extracts and agreed on a common cutoff for the next rehearsal.','二つの地域の集計を比較し、次回の演習で使う共通の締切を決めました。'],
 'sample-validation-plan':['Validation plan for release review','リリース確認の検証計画','The plan lists the test owner, expected result and evidence needed to repeat each release check.','検証の担当者、期待する結果、再検証に必要な証跡をまとめた計画です。']
}
export function refreshStock(){
 const originals=[...getResources(true),...developmentCompany]
 for(const r of rows('content_items')){
  const s=stock[r.slug],source=originals.find(x=>x.slug===r.slug)
  if(!s||!source||!r.development||r.revision!==1||r.title!==source.title[r.locale]||r.body!==source.body[r.locale])continue
  const j=r.locale==='ja'?1:0
  const details={...r.details}
  if(r.slug==='workflow-review-event')details.venue=j?'研修スタジオ 2':'Training studio 2'
  if(r.slug==='reporting-conversation'){details.guest=j?'報告チーム':'Reporting desk';delete details.duration}
  if(r.slug==='connected-case-review')Object.assign(details,{outcome:j?'回答と依頼を一つの履歴に記録':'The reply and request appeared in one review history',scope:j?'架空の研修チーム':'Fictional training team',source:j?'研修記録':'Workshop notes'})
  put('content_items',{...r,title:s[j],summary:s[2+j],body:r.kind==='resource'?(j?'研修資料で確認する項目は、情報源、担当者、判断の根拠です。':'In the exercise, compare the original record with the reviewer’s note. Check which details changed, who reviewed them and where the decision was recorded.'):s[2+j],details,author:j?'編集チーム':'Editorial team'})
 }
 const roles=['news','events','webinars','case-studies','publications','podcasts','profile']
 const titles=['News editor','Events coordinator','Webinar producer','Case study editor','Publications editor','Podcast producer','Profile editor']
 for(const [i,k] of roles.entries())if(rows('roles').length<10&&!rows('roles').some(r=>r.title===titles[i]))put('roles',{title:titles[i],permissions:['view','create','edit'].map(v=>k+'.'+v).join(',')})
}
