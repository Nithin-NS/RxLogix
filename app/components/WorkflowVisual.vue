<script setup lang="ts">
import { FileText, SearchCheck, Check, ArrowDownRight } from 'lucide-vue-next'
const { words, locale } = useSite()
</script>

<template>
  <figure class="workflow-visual" :aria-label="words.illustrative">
    <svg class="visual-grid" viewBox="0 0 660 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0V28" fill="none" class="grid-stroke" stroke-width="1" />
        </pattern>
      </defs>
      <rect width="660" height="520" fill="url(#grid)" />
      <g class="orbit-stroke" fill="none">
        <circle cx="508" cy="224" r="83" /><circle cx="508" cy="224" r="118" />
        <circle cx="508" cy="224" r="153" /><circle cx="508" cy="224" r="188" />
      </g>
      <g class="satellites" fill="#86dfec" stroke="#143b58" stroke-width="3">
        <circle cx="508" cy="106" r="7"/><circle cx="355" cy="224" r="6"/><circle cx="591" cy="224" r="6"/>
        <circle cx="508" cy="412" r="8"/><circle cx="425" cy="224" r="4"/>
      </g>
      <path class="signal-stroke" d="M-20 270H102L142 247 180 287 220 214 263 270H310L346 228 384 270H417L449 198 482 270H514L549 235 588 270H690" fill="none" stroke-width="4" stroke-linejoin="round" />
      <circle cx="449" cy="198" r="7" class="signal-fill" />
      <path class="orbit-stroke" d="M0 435H660M105 0V520" stroke-dasharray="4 6" />
    </svg>
    <div class="visual-caption"><span class="visual-caption-line" />{{ words.workflow }}</div>
    <div class="visual-paper">
      <div class="paper-icon"><FileText :size="23" /></div>
      <div><strong>{{ words.intake }}</strong><span>{{ locale === 'ja' ? '安全性報告' : 'Safety report' }}</span></div>
      <Check class="paper-check" :size="18" />
    </div>
    <div class="visual-detail">
      <div class="detail-heading"><SearchCheck :size="20" /> <strong>{{ words.missing }}</strong></div>
      <div class="detail-field">{{ words.detail }}</div>
    </div>
    <div class="visual-review">
      <ArrowDownRight :size="20" />
      <div><strong>{{ words.review }}</strong><span>{{ words.decision }}</span></div>
    </div>
    <figcaption>{{ words.illustrative }}</figcaption>
  </figure>
</template>
