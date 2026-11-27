<template>
  <div class="min-w-[120px]">
    <div class="h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
      <div :class="`h-full rounded-full transition-all ${color}`" :style="{ width: `${pct}%` }" />
    </div>
    <p v-if="showNumbers" class="mt-1 text-xs text-muted">
      {{ t('orders.receivedOf', { received: formatNumber(progress.received, locale), ordered: formatNumber(progress.ordered, locale) }) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatNumber } from '@/lib/format'
import type { OrderProgress } from '@/data/types'

const props = withDefaults(
  defineProps<{
    progress: OrderProgress
    showNumbers?: boolean
  }>(),
  { showNumbers: true }
)

const { t, locale } = useI18n()

const pct = computed(() => Math.round(props.progress.ratio * 100))
const color = computed(() =>
  props.progress.complete ? 'bg-success-500' : props.progress.late ? 'bg-error-500' : 'bg-warning-500'
)
</script>
