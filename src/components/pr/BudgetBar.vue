<template>
  <div :class="compact ? '' : 'rounded-xl border border-themed p-4'">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <p class="text-sm font-medium text-heading">{{ costCenter.code }} · {{ costCenter.name }}</p>
      <p :class="`text-sm font-semibold ${state.over ? 'text-error-600 dark:text-error-500' : 'text-heading'}`">
        {{ formatCurrency(state.committed, locale) }}
        <span class="text-xs font-normal text-muted"> / {{ formatCurrency(state.budget, locale) }}</span>
      </p>
    </div>

    <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
      <div :class="`h-full rounded-full transition-all ${barColor}`" :style="{ width: `${pct}%` }" />
    </div>

    <div class="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-muted">
      <span>
        {{ t('budget.split', { requested: formatCurrency(state.requested, locale), ordered: formatCurrency(state.ordered, locale) }) }}
      </span>
      <span :class="state.over ? 'font-semibold text-error-600 dark:text-error-500' : ''">
        {{
          state.over
            ? t('budget.overBy', { value: formatCurrency(state.committed - state.budget, locale) })
            : t('budget.available', { value: formatCurrency(state.available, locale) })
        }}
      </span>
    </div>

    <p
      v-if="state.over"
      class="mt-3 flex items-start gap-2 rounded-lg bg-error-50 px-3 py-2 text-xs font-medium text-error-600 dark:bg-error-500/15 dark:text-error-500"
    >
      <IconBase name="alert-triangle" :size="14" class-name="mt-px" />
      {{ t('budget.alert', { code: costCenter.code }) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { formatCurrency } from '@/lib/format'
import type { BudgetState, CostCenter } from '@/data/types'

/**
 * Orçamento do centro de custo contra o comprometido — requisições aprovadas
 * ou em cotação mais os pedidos emitidos. Passou do teto, a barra avisa.
 */
const props = withDefaults(
  defineProps<{
    costCenter: CostCenter
    state: BudgetState
    compact?: boolean
  }>(),
  { compact: false }
)

const { t, locale } = useI18n()

const pct = computed(() => Math.min(100, Math.round(props.state.ratio * 100)))
const barColor = computed(() =>
  props.state.over ? 'bg-error-500' : props.state.ratio > 0.85 ? 'bg-warning-500' : 'bg-brand-500'
)
</script>
