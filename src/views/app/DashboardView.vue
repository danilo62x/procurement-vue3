<template>
  <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.subtitle')">
    <template #action>
      <RouterLink
        to="/app/cotacoes"
        class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="scale" :size="17" />
        {{ t('dashboard.goQuotes') }}
      </RouterLink>
    </template>
  </PageHeader>

  <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
    <KpiCard
      :title="t('dashboard.kpi.openRequests')"
      :value="data.open"
      icon="clipboard"
      accent="brand"
      :hint="t('dashboard.kpi.openRequestsHint', { count: data.pending.length }, data.pending.length)"
    />
    <KpiCard
      :title="t('dashboard.kpi.runningQuotes')"
      :value="data.running.length"
      icon="scale"
      accent="info"
      :hint="t('dashboard.kpi.runningQuotesHint', { count: respondedTotal }, respondedTotal)"
    />
    <KpiCard
      :title="t('dashboard.kpi.savings')"
      :value="formatCurrency(data.savings, locale)"
      icon="trending-down"
      accent="success"
      :hint="t('dashboard.kpi.savingsHint')"
    />
    <KpiCard
      :title="t('dashboard.kpi.cycle')"
      :value="t('dashboard.kpi.cycleValue', { count: data.cycle }, data.cycle)"
      icon="clock"
      accent="warning"
      :hint="t('dashboard.kpi.cycleHint')"
    />
  </div>

  <div
    v-if="overBudget.length > 0"
    class="mt-6 flex items-start gap-3 rounded-xl border border-error-200 bg-error-50 px-4 py-3 dark:border-error-500/30 dark:bg-error-500/10"
  >
    <IconBase name="alert-triangle" :size="18" class-name="mt-0.5 shrink-0 text-error-500" />
    <div>
      <p class="text-sm font-semibold text-error-600 dark:text-error-500">
        {{ t('dashboard.budgetAlertTitle', { count: overBudget.length }, overBudget.length) }}
      </p>
      <p class="mt-0.5 text-xs text-error-600/90 dark:text-error-500/90">
        {{ overBudget.map((b) => costCenterById(procure.costCenters, b.costCenterId)?.code ?? '').filter(Boolean).join(', ') }}
      </p>
    </div>
  </div>

  <div class="mt-6 grid gap-6 xl:grid-cols-3">
    <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
      <h2 class="text-base font-semibold text-heading">{{ t('dashboard.spendTitle') }}</h2>
      <p class="mt-1 mb-4 text-xs text-muted">{{ t('dashboard.spendSubtitle') }}</p>
      <SpendChart :data="data.spend" />
    </div>

    <div class="surface-card rounded-2xl border p-5">
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-base font-semibold text-heading">{{ t('dashboard.budgetTitle') }}</h2>
        <RouterLink to="/app/configuracoes" class="text-xs font-medium text-brand-600 dark:text-brand-400">{{ t('common.viewAll') }}</RouterLink>
      </div>
      <div class="mt-4 space-y-5">
        <template v-for="b in data.budgets" :key="b.costCenterId">
          <BudgetBar v-if="costCenterById(procure.costCenters, b.costCenterId)" :cost-center="costCenterById(procure.costCenters, b.costCenterId)!" :state="b" compact />
        </template>
      </div>
    </div>
  </div>

  <div class="mt-6 grid gap-6 xl:grid-cols-2">
    <div class="surface-card overflow-hidden rounded-2xl border">
      <div class="flex items-center justify-between gap-2 border-b border-themed px-5 py-4">
        <h2 class="text-base font-semibold text-heading">{{ t('dashboard.awaitingTitle') }}</h2>
        <RouterLink to="/app/requisicoes" class="text-xs font-medium text-brand-600 dark:text-brand-400">{{ t('common.viewAll') }}</RouterLink>
      </div>
      <EmptyState v-if="data.pending.length === 0" icon="check-circle" :title="t('dashboard.awaitingEmpty')" :description="t('dashboard.awaitingEmptyDesc')" />
      <ul v-else class="divide-y divide-themed">
        <li v-for="r in data.pending.slice(0, 6)" :key="r.id">
          <RouterLink
            :to="`/app/requisicoes/${r.id}`"
            class="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-heading">{{ r.code }}</p>
              <p class="mt-0.5 truncate text-xs text-muted">{{ r.justification }}</p>
              <p class="mt-1 text-xs text-warning-600 dark:text-warning-500">
                {{ t('dashboard.awaitingRole', { role: approvalStateOf(r).nextRole ? t(`roles.${approvalStateOf(r).nextRole}`) : '—' }) }}
              </p>
            </div>
            <div class="shrink-0 text-right">
              <p class="text-sm font-semibold text-heading">{{ formatCurrency(approvalStateOf(r).value, locale) }}</p>
              <p class="mt-1 text-xs text-muted">{{ t('dashboard.neededBy', { date: formatDate(r.neededBy, locale) }) }}</p>
            </div>
          </RouterLink>
        </li>
      </ul>
    </div>

    <div class="surface-card overflow-hidden rounded-2xl border">
      <div class="flex items-center justify-between gap-2 border-b border-themed px-5 py-4">
        <h2 class="text-base font-semibold text-heading">{{ t('dashboard.lateTitle') }}</h2>
        <RouterLink to="/app/pedidos" class="text-xs font-medium text-brand-600 dark:text-brand-400">{{ t('common.viewAll') }}</RouterLink>
      </div>
      <EmptyState v-if="data.late.length === 0" icon="truck" :title="t('dashboard.lateEmpty')" :description="t('dashboard.lateEmptyDesc')" />
      <ul v-else class="divide-y divide-themed">
        <li v-for="o in data.late.slice(0, 6)" :key="o.id" class="px-5 py-3.5">
          <div class="flex items-start justify-between gap-4">
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-heading">{{ o.code }}</p>
              <p class="mt-0.5 truncate text-xs text-muted">{{ supplierById(procure.suppliers, o.supplierId)?.name ?? '—' }}</p>
            </div>
            <span class="shrink-0 rounded-full bg-error-50 px-2.5 py-1 text-[11px] font-semibold text-error-600 dark:bg-error-500/15 dark:text-error-500">
              {{ t('dashboard.lateBy', { count: Math.abs(orderProgress(o, data.now).daysLeft) }, Math.abs(orderProgress(o, data.now).daysLeft)) }}
            </span>
          </div>
          <div class="mt-2">
            <OrderProgressBar :progress="orderProgress(o, data.now)" />
          </div>
        </li>
      </ul>
    </div>
  </div>

  <div class="surface-card mt-6 overflow-hidden rounded-2xl border">
    <div class="flex items-center justify-between gap-2 border-b border-themed px-5 py-4">
      <h2 class="text-base font-semibold text-heading">{{ t('dashboard.runningTitle') }}</h2>
      <RouterLink to="/app/cotacoes" class="text-xs font-medium text-brand-600 dark:text-brand-400">{{ t('common.viewAll') }}</RouterLink>
    </div>
    <EmptyState v-if="data.running.length === 0" icon="scale" :title="t('dashboard.runningEmpty')" :description="t('dashboard.runningEmptyDesc')" />
    <ul v-else class="divide-y divide-themed">
      <li v-for="q in data.running.slice(0, 5)" :key="q.id">
        <RouterLink
          :to="`/app/cotacoes/${q.id}`"
          class="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <div class="min-w-0">
            <p class="truncate text-sm font-medium text-heading">{{ q.title }}</p>
            <p class="mt-0.5 text-xs text-muted">
              {{ q.code }} · {{ t('quotes.respondedOf', { responded: respondedCount(q), invited: q.supplierIds.length }) }}
            </p>
          </div>
          <span
            :class="`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              daysUntil(q.closesAt, data.now) <= 3
                ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
                : 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
            }`"
          >
            {{ t('opportunities.daysLeft', { count: Math.max(0, daysUntil(q.closesAt, data.now)) }, Math.max(0, daysUntil(q.closesAt, data.now))) }}
          </span>
        </RouterLink>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import KpiCard from '@/components/pr/KpiCard.vue'
import SpendChart from '@/components/pr/SpendChart.vue'
import BudgetBar from '@/components/pr/BudgetBar.vue'
import OrderProgressBar from '@/components/pr/OrderProgressBar.vue'
import { useProcureStore } from '@/stores/procure'
import {
  approvalState,
  avgPurchaseDays,
  awaitingApproval,
  budgetStates,
  costCenterById,
  daysUntil,
  lateOrders,
  openQuotes,
  openRequests,
  orderProgress,
  respondedCount,
  savingsInWindow,
  spendByCategory,
  supplierById,
} from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import type { PurchaseRequest } from '@/data/types'

const { t, locale } = useI18n()
usePageTitle(() => t('dashboard.title'))

const procure = useProcureStore()

// Uma única âncora de "agora": os KPIs, os atrasos e os prazos da tela
// inteira caem no mesmo instante.
const data = computed(() => {
  const now = new Date()
  return {
    open: openRequests(procure.requests).length,
    pending: awaitingApproval(procure.requests),
    running: openQuotes(procure.quotes),
    savings: savingsInWindow(procure.quotes, 30, now),
    cycle: avgPurchaseDays(procure.orders, procure.quotes, procure.requests),
    late: lateOrders(procure.orders, now),
    spend: spendByCategory(procure.orders, procure.items, procure.categories),
    budgets: budgetStates(procure.costCenters, procure.requests, procure.orders, procure.quotes, procure.items),
    now,
  }
})

const respondedTotal = computed(() => data.value.running.reduce((s, q) => s + respondedCount(q), 0))
const overBudget = computed(() => data.value.budgets.filter((b) => b.over))

function approvalStateOf(r: PurchaseRequest) {
  return approvalState(r, procure.members, procure.items)
}
</script>
