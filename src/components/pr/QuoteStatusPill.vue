<template>
  <Badge :color="QUOTE[status].color" :icon="QUOTE[status].icon">{{ t(`quoteStatus.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { QuoteStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

defineProps<{ status: QuoteStatus }>()

const { t } = useI18n()

const QUOTE: Record<QuoteStatus, { color: Color; icon: string }> = {
  aberta: { color: 'brand', icon: 'clock' },
  encerrada: { color: 'success', icon: 'trophy' },
  cancelada: { color: 'gray', icon: 'x-circle' },
}
</script>
