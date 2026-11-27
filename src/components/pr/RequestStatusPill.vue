<template>
  <Badge :color="REQ[status].color" :icon="REQ[status].icon">{{ t(`reqStatus.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { ReqStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

defineProps<{ status: ReqStatus }>()

const { t } = useI18n()

const REQ: Record<ReqStatus, { color: Color; icon: string }> = {
  rascunho: { color: 'gray', icon: 'edit' },
  'aguardando-aprovacao': { color: 'warning', icon: 'clock' },
  aprovada: { color: 'success', icon: 'check-circle' },
  recusada: { color: 'error', icon: 'x-circle' },
  'em-cotacao': { color: 'brand', icon: 'scale' },
  atendida: { color: 'success', icon: 'package' },
}
</script>
