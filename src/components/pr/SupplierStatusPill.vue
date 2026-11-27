<template>
  <Badge :color="SUPPLIER[status].color" :icon="SUPPLIER[status].icon">{{ t(`supplierStatus.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { SupplierStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

defineProps<{ status: SupplierStatus }>()

const { t } = useI18n()

const SUPPLIER: Record<SupplierStatus, { color: Color; icon: string }> = {
  pendente: { color: 'warning', icon: 'clock' },
  homologado: { color: 'success', icon: 'shield-check' },
  suspenso: { color: 'error', icon: 'alert-triangle' },
}
</script>
