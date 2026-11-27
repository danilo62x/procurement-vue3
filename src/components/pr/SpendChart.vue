<template>
  <EmptyState v-if="!data.length" icon="chart" :title="t('dashboard.noSpend')" :description="t('dashboard.noSpendDesc')" />
  <ApexChart v-else type="bar" :height="height" :series="series" :options="options" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import ApexChart from '@/components/ui/ApexChart.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { formatCurrency } from '@/lib/format'
import type { CategorySpend } from '@/data/types'

/** Gasto por categoria dos pedidos emitidos. */
const props = withDefaults(
  defineProps<{
    data: CategorySpend[]
    height?: number
  }>(),
  { height: 320 }
)

const { t, locale } = useI18n()

const series = computed(() => [{ name: t('dashboard.spend'), data: props.data.map((d) => d.value) }])

const options = computed<ApexOptions>(() => ({
  chart: { type: 'bar', stacked: false },
  colors: props.data.map((d) => d.color),
  plotOptions: {
    bar: { horizontal: true, borderRadius: 6, distributed: true, barHeight: '62%' },
  },
  xaxis: {
    categories: props.data.map((d) => d.label),
    labels: {
      formatter: (val: string) => formatCurrency(Number(val), locale.value),
    },
  },
  legend: { show: false },
  tooltip: {
    y: { formatter: (val: number) => formatCurrency(val, locale.value) },
  },
  grid: { xaxis: { lines: { show: true } }, yaxis: { lines: { show: false } } },
}))
</script>
