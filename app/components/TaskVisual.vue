<script setup lang="ts">
import type { Group } from '~~/shared/registry'
defineProps<{ group: Group }>()
</script>

<template>
  <svg class="task-visual" viewBox="0 0 340 160" role="img" :aria-label="group">
    <g class="task-grid-lines" fill="none" stroke-width="1">
      <path v-for="n in 11" :key="'v'+n" :d="'M'+(n*28)+' 0V160'" />
      <path v-for="n in 5" :key="'h'+n" :d="'M0 '+(n*28)+'H340'" />
    </g>
    <g v-if="group === 'cases'" class="task-art" stroke-width="2" fill="none">
      <rect x="92" y="28" width="150" height="105" rx="7" class="art-paper" />
      <path d="M110 49h52M110 63h105M110 77h72M110 102h89" />
      <circle cx="219" cy="104" r="16" class="art-accent" />
      <path d="m212 104 5 5 9-11" class="art-white" />
    </g>
    <g v-else-if="group === 'reports'" class="task-art" stroke-width="2" fill="none">
      <path d="M103 24h108l22 22v90H103z" class="art-paper" />
      <path d="M211 24v22h22M120 53h65M120 65h86M120 119h95" />
      <path d="M127 109V89h16v20M155 109V78h16v31M183 109V85h16v24" class="art-accent" />
    </g>
    <g v-else class="task-art" stroke-width="2" fill="none">
      <circle cx="170" cy="80" r="50" class="art-paper" />
      <circle cx="170" cy="80" r="35" /><circle cx="170" cy="80" r="20" />
      <path d="M80 84h43l16-13 16 24 18-41 16 30h66" class="art-line" stroke-width="4" />
    </g>
  </svg>
</template>
