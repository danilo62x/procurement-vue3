<template>
  <Badge :color="ORDER[status].color" :icon="ORDER[status].icon">{{ t(`orderStatus.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { OrderStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

defineProps<{ status: OrderStatus }>()

const { t } = useI18n()

const ORDER: Record<OrderStatus, { color: Color; icon: string }> = {
  emitido: { color: 'brand', icon: 'file-text' },
  parcial: { color: 'warning', icon: 'inbox' },
  recebido: { color: 'success', icon: 'check-circle' },
  atrasado: { color: 'error', icon: 'alert-triangle' },
  cancelado: { color: 'gray', icon: 'x-circle' },
}
</script>
