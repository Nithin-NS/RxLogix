<script setup lang="ts">
import { demoContent } from '../../shared/demo'
import { valuePages } from '~~/shared/registry'
import { calculateRoi } from '~~/shared/demo'
import { products } from '~~/shared/registry'
import type { CompanyEntry } from '~~/shared/company'
import { resourcePath } from '~~/shared/resources'
const { current, locale, words, path } = useSite()
const slug = computed(() => current.value.split('/')[1] || '')
const title = computed(() => valuePages.find(v => v.slug === slug.value)?.name[locale.value] || '')
const company = useState<CompanyEntry[]>('company-content', () => [])
const references = computed(() => company.value.filter(c => c.kind === 'reference'))
const certificates = computed(() => company.value.filter(c => c.kind === 'certification'))
const documents = computed(() => company.value.filter(c => c.kind === 'document'))
const values = computed(() => company.value.filter(c => c.kind === 'value'))
const development=demoContent(useRuntimeConfig())
const requested = ref('')
const releaseProduct = ref('')
const resources = useResources()
const releases = computed(() => resources.value.filter(r => r.format === 'news' && r.details?.en.releaseStatus &&
  (!releaseProduct.value || r.product === releaseProduct.value)).slice().sort((a, b) => Date.parse(b.date) - Date.parse(a.date)))
const benefit = ref(150), cost = ref(100)
const roi = computed(() => calculateRoi(Number(benefit.value), Number(cost.value)))
const categories = computed(() => locale.value === 'ja' ? ['人員', 'インフラ', '統合', '検証', '更新', '運用費'] : ['Staffing', 'Infrastructure', 'Integration', 'Validation', 'Upgrades', 'Operating fees'])
const compare = computed(() => locale.value === 'ja' ? [
  ['費用', '構築と保守の人員、インフラ、検証の工数を見積もります。', '導入費用、継続料金、統合と検証の工数を見積もります。'],
  ['継続作業', '更新と監視の担当者を決めます。', '更新時の責任分担を確認します。'],
  ['AI運用', 'モデルの運用、評価、監督を計画します。', '提供範囲、評価、監督の責任を確認します。'],
] : [
  ['Cost', 'Estimate build staffing, infrastructure and validation work.', 'Estimate implementation, subscriptions, integration and validation.'],
  ['Ongoing work', 'Assign ownership for maintenance, upgrades and monitoring.', 'Confirm responsibilities for updates, integration and support.'],
  ['AI operations', 'Plan model operation, evaluation and human oversight.', 'Review service scope, evaluation and oversight responsibilities.'],
])
const trustTopics = computed(() => locale.value === 'ja' ? [
  ['ホスティング', 'データの所在地、アクセス管理、運用責任を確認します。'],
  ['統合と移行', '接続先、データ移行、照合の範囲を確認します。'],
  ['検証', '検証計画、試験記録、変更管理の担当を確認します。'],
  ['セキュリティレビュー', '必要な証拠と閲覧権限を担当チームに確認します。'],
] : [
  ['Hosting', 'Review data location, access controls and operational responsibilities.'],
  ['Integration and migration', 'Confirm connected systems, migration scope and reconciliation.'],
  ['Validation', 'Review the validation plan, test records and change ownership.'],
  ['Security review', 'Request the evidence and access appropriate to the review.'],
])
</script>
<template>
  <div class="shell inner-page">
    <Breadcrumbs :parent="locale === 'ja' ? 'RxLogixについて' : 'Why RxLogix' " parent-path="/why-rxlogix/" :title="title" />
    <PageHeading>{{ title }}</PageHeading>
    <template v-if="slug === 'why-rxlogix'">
      <p class="lead">{{ locale === 'ja' ? '導入、事業価値、信頼性の検討事項をご覧ください。' : 'Explore platform scope, implementation choices and evidence for review.' }}</p>
      <div class="simple-links"><NuxtLink :to="path('/platform/')">{{ words.platform }}</NuxtLink>
        <NuxtLink :to="path('/regulatory-adoption/')">{{ locale === 'ja' ? '規制当局の導入事例' : 'Regulatory adoption' }}</NuxtLink>
        <NuxtLink :to="path('/innovation/')">{{ locale === 'ja' ? 'イノベーション' : 'Innovation' }}</NuxtLink></div>
      <div class="directory-list"><NuxtLink v-for="v in valuePages.filter(v => v.slug !== slug)" :key="v.slug" :to="path('/' + v.slug + '/')" class="directory-row"><span>{{ words.details }}</span><h3>{{ v.name[locale] }}</h3><span>↗</span></NuxtLink></div>
      <ReviewExercise />
      <div v-for="v in values" :id="v.kind+'-'+v.slug" :key="v.slug" class="connection-row"><h2>{{ v.title[locale] }}</h2><RichBody :value="v.body[locale]"/>
        <p>{{ v.details[locale].value }} {{ v.details[locale].unit }} · {{ v.details[locale].scope }}</p>
        <a :href="v.details[locale].contact" class="inline-link">{{ words.details }}</a></div>
    </template>
    <template v-else-if="slug === 'build-vs-buy'">
      <p class="lead">{{ locale === 'ja' ? '同じ項目で構築と導入を比較します。' : 'Compare build and buy using the same categories.' }}</p>
      <details v-for="row in compare" :key="row[0]" class="content-detail"><summary>{{ row[0] }}</summary>
        <div class="comparison"><div><h3>{{ locale === 'ja' ? '構築' : 'Build' }}</h3><p>{{ row[1] }}</p></div><div><h3>{{ locale === 'ja' ? '導入' : 'Buy' }}</h3><p>{{ row[2] }}</p></div></div>
      </details>
      <div class="simple-links"><NuxtLink :to="path('/ownership-costs/')"> {{ locale === 'ja' ? '保有コスト' : 'Ownership costs' }} </NuxtLink>
        <NuxtLink :to="path('/webinars/')">{{ locale === 'ja' ? 'ウェビナー' : 'Webinars' }}</NuxtLink></div>
    </template>
    <template v-else-if="slug === 'ownership-costs'">
      <p class="lead">{{ locale === 'ja' ? '初期費用と継続費用を分けて確認します。' : 'Separate one-time and recurring costs for both options.' }}</p>
      <div class="comparison"><div><h3>{{ locale === 'ja' ? '初期費用' : 'One-time costs' }}</h3><p>{{ categories.slice(0, 4).join('、') }}</p></div>
        <div><h3>{{ locale === 'ja' ? '継続費用' : 'Recurring costs' }}</h3><p>{{ categories.join(', ') }}</p></div></div>
      <div class="comparison"><div><h3>{{ locale === 'ja' ? '構築' : 'Build' }}</h3><p>{{ locale === 'ja' ? '開発、インフラ、検証、更新の人員を見積もります。' : 'Estimate development, infrastructure, validation and upgrade staffing.' }}</p></div>
        <div><h3>{{ locale === 'ja' ? '導入' : 'Buy' }}</h3><p>{{ locale === 'ja' ? '導入、統合、検証、継続料金を見積もります。' : 'Estimate implementation, integration, validation and recurring fees.' }}</p></div></div>
      <p class="form-note">{{ locale === 'ja' ? '架空の例：3年間、米ドル。初期100、年20。合計160。' : 'Synthetic example: 3 years, USD. One-time 100 plus 20 per year totals 160.' }}</p>
    </template>
    <template v-else-if="slug === 'roi'">
      <p class="lead">{{ locale === 'ja' ? '架空の便益と費用で投資収益率を確認します。' : 'Explore the calculation using a synthetic benefit and cost.' }}</p>
      <p>{{ locale === 'ja' ? '架空の例：基準費用200米ドル、1年間の便益150米ドル、費用100米ドル。' : 'Synthetic example: baseline USD 200, benefit USD 150 and cost USD 100 over one year.' }}</p>
      <ReviewExercise />
      <div class="demo-form inquiry-form">
        <p class="form-note">{{ words.draft }}</p>
        <div class="field"><label for="benefit">{{ locale === 'ja' ? '便益' : 'Benefit' }}</label><input id="benefit" v-model.number="benefit" type="number" min="0"></div>
        <div class="field"><label for="cost">{{ locale === 'ja' ? '費用' : 'Cost' }}</label><input id="cost" v-model.number="cost" type="number" min="0"></div>
        <p role="status">ROI: {{ roi === null ? (locale === 'ja' ? '算出不可' : 'Unavailable') : roi.toFixed(1) + '%' }}</p>
      </div>
    </template>
    <template v-else-if="slug === 'trust'">
      <p class="lead">{{ locale === 'ja' ? 'セキュリティと検証の確認事項をご覧ください。' : 'Review security, hosting and validation considerations.' }}</p>
      <div v-for="item in trustTopics" :key="item[0]" class="connection-row"><h3>{{ item[0] }}</h3><p>{{ item[1] }}</p></div>
      <div v-for="c in certificates" :id="c.kind+'-'+c.slug" :key="c.slug" class="connection-row"><h2>{{ c.title[locale] }}</h2><RichBody :value="c.body[locale]"/>
        <p>{{ c.details[locale].scope }} · {{ c.details.en.date?.slice(0,10) }} – {{ c.expires?.slice(0,10) }}</p><a v-if="c.details[locale].contact" :href="c.details[locale].contact" class="inline-link">{{ words.details }}</a></div>
      <div v-for="d in documents" :id="d.kind+'-'+d.slug" :key="d.slug" class="connection-row"><h2>{{ d.title[locale] }}</h2><RichBody :value="d.body[locale]"/>
        <button class="button secondary" @click="requested = requested === d.slug ? '' : d.slug">{{ locale === 'ja' ? '文書を依頼' : 'Request document' }}</button>
        <InquiryForm v-if="requested === d.slug" kind="document" :resource="d.slug" /></div>
      <NuxtLink :to="path('/contact/?purpose=support')" class="button secondary">{{ words.contact }}</NuxtLink>
    </template>
    <template v-else-if="slug === 'regulatory-adoption'">
      <p class="lead">{{ locale === 'ja' ? '承認済みの参照事例をご覧ください。' : 'Review authorized references and their deployment scope.' }}</p>
      <div v-for="r in references" :id="r.kind+'-'+r.slug" :key="r.slug" class="connection-row"><h2>{{ r.title[locale] }}</h2><RichBody :value="r.body[locale]"/><p>{{ r.details[locale].scope }} · {{ r.details.en.date?.slice(0,10) }}</p>
        <a v-if="r.details[locale].contact" :href="r.details[locale].contact" class="inline-link">{{ words.details }}</a></div>
      <div v-if="!references.length && development" class="connection-row">
        <p class="example-note">{{ locale==='ja'?'架空の評価例・推奨を意味しません':'Fictional evaluation · no endorsement' }}</p>
        <h2>{{ locale==='ja'?'模擬受付試験':'Intake review exercise' }}</h2>
        <p>{{ locale==='ja'?'2026年6月の研修では、架空の評価者が二つの受付記録と元の参照番号を照合しました。':'In June 2026 a simulated review team traced two intake records back to the original references. The exercise covered duplicate handling only.' }}</p>
        <ReviewExercise/>
      </div>
    </template>
    <template v-else-if="slug === 'innovation'">
      <p class="lead">{{ locale === 'ja' ? '製品更新を製品別に確認します。' : 'Review dated product updates by module.' }}</p>
      <div class="filter-bar"><label>{{ words.product }} <select v-model="releaseProduct" class="filter-control">
        <option value="">{{ words.all }}</option><option v-for="p in products" :key="p.slug" :value="p.slug">{{ p.name }}</option></select></label>
        <button @click="releaseProduct = ''">{{ words.reset }}</button></div>
      <div v-for="r in releases" :key="r.slug" class="connection-row"><time :datetime="r.date">{{ r.date.slice(0, 10) }}</time>
        <h2>{{ r.title[locale] }}</h2><p>{{ r.details?.[locale].releaseStatus === 'planned' ? (locale === 'ja' ? '予定' : 'Planned') : (locale === 'ja' ? 'リリース済み' : 'Released') }}</p>
        <NuxtLink :to="path(resourcePath(r))" class="inline-link">{{ words.details }}</NuxtLink></div>
      <p v-if="!releases.length">{{ words.noResults }}</p>
    </template>
    <template v-else>
      <p class="lead">{{ slug === 'innovation' ? (locale === 'ja' ? '製品更新の記録を確認します。' : 'Review product updates by module.') : (locale === 'ja' ? '承認済みの参照情報は確認待ちです。' : 'Approved references are pending client review.') }}</p>
      <div v-if="slug === 'innovation'" class="simple-links"><NuxtLink :to="path('/news/')">{{ locale === 'ja' ? 'ニュースと更新' : 'News and updates' }}</NuxtLink></div>
    </template>
    <div class="simple-links"><NuxtLink :to="path('/request-a-demo/')">{{ words.demo }}</NuxtLink></div>
  </div>
</template>
