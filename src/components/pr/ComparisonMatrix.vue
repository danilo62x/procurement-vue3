<template>
  <div v-if="!map.columns.length" class="surface-card rounded-xl border p-8 text-center">
    <IconBase name="table" :size="28" class-name="mx-auto text-gray-400" />
    <p class="mt-3 text-sm text-muted">{{ t('map.noSuppliers') }}</p>
  </div>

  <div v-else class="surface-card overflow-hidden rounded-xl border">
    <div class="flex flex-col gap-2 border-b border-themed px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 class="text-sm font-semibold text-heading">{{ t('map.title') }}</h3>
        <p class="text-xs text-muted">{{ t('map.subtitle', { count: map.columns.length }, map.columns.length) }}</p>
      </div>
      <p class="text-xs text-muted">
        <IconBase name="chevron-right" :size="12" class-name="mr-1 inline" />
        {{ t('map.scrollHint') }}
      </p>
    </div>

    <!-- O mapa é largo de propósito: ele rola dentro deste contêiner e nunca
         empurra a página no celular. -->
    <div class="overflow-x-auto">
      <table class="w-full min-w-max border-collapse text-sm">
        <thead>
          <tr class="border-b border-themed">
            <th class="sticky left-0 z-10 min-w-[220px] px-4 py-3 text-left align-bottom text-xs font-semibold tracking-wide text-muted uppercase surface-card">
              {{ t('map.item') }}
            </th>
            <th
              v-for="col in map.columns"
              :key="col.supplierId"
              :class="`min-w-[190px] border-l border-themed px-4 py-3 text-left align-bottom ${
                col.supplierId === quote.winnerId ? 'bg-brand-50 dark:bg-brand-500/10' : ''
              }`"
            >
              <span class="block text-sm font-semibold text-heading">{{ supplierById(suppliers, col.supplierId)?.name ?? '—' }}</span>
              <span class="mt-1.5 flex flex-wrap items-center gap-1.5">
                <SupplierStatusPill v-if="supplierById(suppliers, col.supplierId)" :status="supplierById(suppliers, col.supplierId)!.status" />
                <span
                  v-if="col.supplierId === quote.winnerId"
                  class="inline-flex items-center gap-1 rounded-full bg-brand-500 px-2 py-1 text-[11px] font-semibold text-white"
                >
                  <IconBase name="trophy" :size="11" :stroke-width="2.4" />
                  {{ t('map.winner') }}
                </span>
              </span>
              <span class="mt-2 block text-xs font-normal text-muted">
                {{ t('map.lead', { count: col.leadDays }, col.leadDays) }} ·
                {{ col.terms ? t(`terms.${col.terms}`) : t('map.noTerms') }}
              </span>
              <span :class="`mt-1 block text-xs font-normal ${col.complete ? 'text-muted' : 'text-warning-600 dark:text-warning-500'}`">
                {{ col.complete ? t('map.coverageFull') : t('map.coveragePartial', { covered: col.covered, total: quote.lines.length }) }}
              </span>
            </th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="row in map.rows" :key="row.itemId" class="border-b border-themed last:border-0">
            <th scope="row" class="sticky left-0 z-10 min-w-[220px] px-4 py-3 text-left align-top font-normal surface-card">
              <span class="block text-sm font-medium text-heading">{{ itemById(items, row.itemId)?.name ?? '—' }}</span>
              <span class="mt-0.5 block text-xs text-muted">
                {{ itemById(items, row.itemId)?.sku }} · {{ formatNumber(row.qty, locale) }}
                {{ itemById(items, row.itemId) ? t(`units.${itemById(items, row.itemId)!.unit}`, { count: row.qty }, row.qty) : '' }}
              </span>
            </th>

            <td
              v-for="col in map.columns"
              :key="col.supplierId"
              :class="`border-l border-themed px-4 py-3 align-top ${
                row.cells[col.supplierId] && row.bestSupplierId === col.supplierId ? 'bg-success-50 dark:bg-success-500/10' : ''
              }`"
            >
              <template v-if="row.cells[col.supplierId]">
                <span
                  :class="`flex items-center gap-1.5 text-sm font-semibold ${
                    row.bestSupplierId === col.supplierId ? 'text-success-700 dark:text-success-500' : 'text-heading'
                  }`"
                >
                  <IconBase v-if="row.bestSupplierId === col.supplierId" name="award" :size="14" :stroke-width="2.4" />
                  {{ formatCurrency(row.cells[col.supplierId]!.unitPrice, locale) }}
                </span>
                <span class="mt-0.5 block text-xs text-muted">
                  {{ t('map.lineTotal', { value: formatCurrency(row.cells[col.supplierId]!.unitPrice * row.qty, locale) }) }}
                </span>
                <span v-if="row.bestSupplierId === col.supplierId" class="mt-1 inline-block text-[11px] font-medium text-success-700 dark:text-success-500">
                  {{ t('map.bestPrice') }}
                </span>
                <span
                  v-else-if="row.bestUnitPrice !== null && row.bestUnitPrice > 0"
                  class="mt-1 inline-block text-[11px] text-muted"
                >
                  {{ t('map.overBest', { pct: Math.round(((row.cells[col.supplierId]!.unitPrice - row.bestUnitPrice) / row.bestUnitPrice) * 1000) / 10 }) }}
                </span>
              </template>
              <span v-else class="text-sm text-gray-400">{{ t('map.noBid') }}</span>
            </td>
          </tr>
        </tbody>

        <tfoot>
          <tr class="border-t-2 border-themed bg-gray-50 dark:bg-gray-900/40">
            <th scope="row" class="sticky left-0 z-10 bg-gray-50 px-4 py-4 text-left text-sm font-semibold text-heading dark:bg-gray-900/40">
              {{ t('map.total') }}
            </th>
            <td v-for="col in map.columns" :key="col.supplierId" class="border-l border-themed px-4 py-4 align-top">
              <template v-if="col.complete">
                <span :class="`block text-base font-bold ${col.cheapest ? 'text-success-700 dark:text-success-500' : 'text-heading'}`">
                  {{ formatCurrency(col.total, locale) }}
                </span>
                <span
                  v-if="col.cheapest"
                  class="mt-1 inline-flex items-center gap-1 rounded-full bg-success-50 px-2 py-0.5 text-[11px] font-semibold text-success-700 dark:bg-success-500/15 dark:text-success-500"
                >
                  <IconBase name="trending-down" :size="11" :stroke-width="2.4" />
                  {{ t('map.cheapest') }}
                </span>
                <span v-else-if="map.cheapestTotal !== null" class="mt-1 block text-[11px] text-muted">
                  {{ t('map.diffToCheapest', { value: formatCurrency(col.total - map.cheapestTotal, locale) }) }}
                </span>
              </template>
              <span v-else class="block text-xs text-warning-600 dark:text-warning-500">{{ t('map.incompleteTotal') }}</span>

              <button
                v-if="onChoose"
                type="button"
                :disabled="col.covered === 0"
                class="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-500 px-3 text-xs font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
                @click="onChoose(col.supplierId)"
              >
                <IconBase name="trophy" :size="14" />
                {{ t('map.choose') }}
              </button>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>

    <div class="flex flex-col gap-3 border-t border-themed px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted">
        <span class="inline-flex items-center gap-1.5">
          <span class="h-3 w-3 rounded bg-success-100 dark:bg-success-500/25" />
          {{ t('map.legendBest') }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="h-3 w-3 rounded bg-brand-100 dark:bg-brand-500/25" />
          {{ t('map.legendWinner') }}
        </span>
      </div>
      <div class="rounded-xl bg-success-50 px-4 py-3 dark:bg-success-500/10">
        <p class="text-xs font-medium text-success-700 dark:text-success-500">
          {{ quote.winnerId !== null ? t('map.savingsFinal') : t('map.savingsPreview') }}
        </p>
        <p class="text-lg font-bold text-success-700 dark:text-success-500">{{ formatCurrency(map.savings, locale) }}</p>
        <p v-if="map.highestTotal !== null" class="mt-0.5 text-[11px] text-muted">
          {{ t('map.savingsFormula', { high: formatCurrency(map.highestTotal, locale), chosen: formatCurrency(map.chosenTotal ?? map.cheapestTotal ?? 0, locale) }) }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import SupplierStatusPill from './SupplierStatusPill.vue'
import { comparisonMap, itemById, supplierById } from '@/data/query'
import { formatCurrency, formatNumber } from '@/lib/format'
import type { Item, Quote, Supplier } from '@/data/types'

/**
 * O mapa comparativo: uma linha por item da cotação, uma coluna por
 * fornecedor. O menor preço de cada linha fica marcado, o total de cada coluna
 * é somado aqui e a economia sai de `comparisonMap()` — nada disso é guardado.
 */
const props = defineProps<{
  quote: Quote
  suppliers: Supplier[]
  items: Item[]
  /** Sem callback a matriz fica só de leitura (cotação encerrada/cancelada). */
  onChoose?: (supplierId: number) => void
}>()

const { t, locale } = useI18n()

const map = computed(() => comparisonMap(props.quote))
</script>
