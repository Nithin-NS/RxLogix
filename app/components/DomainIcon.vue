<script setup lang="ts">
import { HeartPulse, PawPrint, Stethoscope, Sparkles, ShieldCheck, Microscope, MessageSquareText, Pill } from 'lucide-vue-next'
defineProps<{ index: number }>()
const icons = [HeartPulse, PawPrint, Stethoscope, Sparkles, ShieldCheck, Microscope, MessageSquareText, Pill]
</script>
<template><component :is="icons[index]" class="domain-icon" :size="26" :stroke-width="1.7" aria-hidden="true" /></template>
