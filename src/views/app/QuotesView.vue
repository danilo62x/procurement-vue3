<template>
  <PageHeader :title="t('quotes.title')" :subtitle="t('quotes.subtitle')">
    <template #action>
      <RouterLink
        to="/app/requisicoes?status=aprovada"
        class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="plus" :size="17" />
        {{ t('quotes.newFromRequest') }}
      </RouterLink>
    </template>
  </PageHeader>

  <FilterBar :search="search" :search-placeholder="t('quotes.searchPlaceholder')" @update:search="search = $event">
    <FilterSelect :value="status" :label="t('common.status')" @update:value="status = $event">
      <option value="all">{{ t('common.all') }}</option>
      <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`quoteStatus.${s}`) }}</option>
    </FilterSelect>
    <FilterSelect :value="categoryId" :label="t('common.category')" @update:value="categoryId = $event">
      <option value="all">{{ t('common.all') }}</option>
      <option v-for="c in procure.categories" :key="c.id" :value="String(c.id)">{{ c.name }}</option>
    </FilterSelect>
    <template #action>
      <span class="text-sm text-muted">{{ t('quotes.showing', { count: rows.length }) }}</span>
    </template>
  </FilterBar>

  <EmptyState v-if="rows.length === 0" icon="scale" :title="t('quotes.emptyTitle')" :description="filtered ? t('quotes.emptyFiltered') : t('quotes.emptyDesc')">
    <template v-if="filtered" #action>
      <button type="button" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600" @click="clearFilters">
        {{ t('common.clearFilters') }}
      </button>
    </template>
  </EmptyState>

  <div v-else class="grid gap-5 lg:grid-cols-2">
    <article v-for="{ quote: q, map } in rows" :key="q.id" class="surface-card flex flex-col rounded-2xl border p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <QuoteStatusPill :status="q.status" />
            <span class="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
              <IconBase v-if="categoryById(procure.categories, q.categoryId)" :name="categoryById(procure.categories, q.categoryId)!.icon" :size="11" />
              {{ categoryById(procure.categories, q.categoryId)?.name ?? '—' }}
            </span>
            <span
              v-if="q.publicCall"
              class="inline-flex items-center gap-1 rounded-full bg-blue-light-50 px-2.5 py-1 text-[11px] font-medium text-blue-light-700 dark:bg-blue-light-500/15 dark:text-blue-light-500"
            >
              <IconBase name="globe" :size="11" />
              {{ t('quotes.publicCall') }}
            </span>
          </div>
          <h2 class="mt-3 text-base font-semibold text-heading">{{ q.title }}</h2>
          <p class="mt-0.5 text-xs text-muted">{{ q.code }} · {{ t('quotes.openedOn', { date: formatDate(q.openedAt, locale) }) }}</p>
        </div>

        <span
          v-if="q.status === 'aberta'"
          :class="`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            daysUntil(q.closesAt, now) <= 3
              ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
              : 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
          }`"
        >
          {{ daysUntil(q.closesAt, now) < 0 ? t('quotes.expired') : t('opportunities.daysLeft', { count: Math.max(0, daysUntil(q.closesAt, now)) }, Math.max(0, daysUntil(q.closesAt, now))) }}
        </span>
      </div>

      <div class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <p class="text-xs text-muted">{{ t('quotes.invited') }}</p>
          <p class="mt-0.5 text-sm font-semibold text-heading">{{ q.supplierIds.length }}</p>
        </div>
        <div>
          <p class="text-xs text-muted">{{ t('quotes.responded2') }}</p>
          <p :class="`mt-0.5 text-sm font-semibold ${respondedCount(q) === 0 ? 'text-warning-600 dark:text-warning-500' : 'text-heading'}`">
            {{ respondedCount(q) }}
          </p>
        </div>
        <div>
          <p class="text-xs text-muted">{{ t('quotes.itemsCount') }}</p>
          <p class="mt-0.5 text-sm font-semibold text-heading">{{ q.lines.length }}</p>
        </div>
        <div>
          <p class="text-xs text-muted">{{ q.winnerId !== null ? t('quotes.savings') : t('quotes.potential') }}</p>
          <p class="mt-0.5 text-sm font-semibold text-success-600 dark:text-success-500">{{ formatCurrency(map.savings, locale) }}</p>
        </div>
      </div>

      <p
        v-if="supplierById(procure.suppliers, q.winnerId)"
        class="mt-4 flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-xs font-medium text-brand-700 dark:bg-brand-500/10 dark:text-brand-400"
      >
        <IconBase name="trophy" :size="14" />
        {{ t('quotes.winnerIs', { name: supplierById(procure.suppliers, q.winnerId)!.name }) }}
        <span v-if="q.winnerNote" class="text-muted">· {{ t('quotes.hasNote') }}</span>
      </p>

      <RouterLink
        :to="`/app/cotacoes/${q.id}`"
        class="mt-5 flex h-10 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
      >
        <IconBase name="table" :size="16" />
        {{ t('quotes.openMap') }}
      </RouterLink>
    </article>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import QuoteStatusPill from '@/components/pr/QuoteStatusPill.vue'
import { useProcureStore } from '@/stores/procure'
import { categoryById, comparisonMap, daysUntil, respondedCount, supplierById } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import type { QuoteStatus } from '@/data/types'

const STATUSES: QuoteStatus[] = ['aberta', 'encerrada', 'cancelada']

const { t, locale } = useI18n()
usePageTitle(() => t('quotes.title'))

const procure = useProcureStore()

const search = ref('')
const status = ref('aberta')
const categoryId = ref('all')

const now = new Date()

const rows = computed(() => {
  const term = search.value.trim().toLowerCase()
  return procure.quotes
    .filter((q) => status.value === 'all' || q.status === status.value)
    .filter((q) => categoryId.value === 'all' || q.categoryId === Number(categoryId.value))
    .filter((q) => !term || q.title.toLowerCase().includes(term) || q.code.toLowerCase().includes(term))
    .map((q) => ({ quote: q, map: comparisonMap(q) }))
    .sort((a, b) => new Date(b.quote.openedAt).getTime() - new Date(a.quote.openedAt).getTime())
})

const filtered = computed(() => search.value !== '' || status.value !== 'aberta' || categoryId.value !== 'all')

function clearFilters() {
  search.value = ''
  status.value = 'aberta'
  categoryId.value = 'all'
}
</script>
