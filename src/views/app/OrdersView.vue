<template>
  <PageHeader :title="t('orders.title')" :subtitle="t('orders.subtitle')" />

  <FilterBar :search="search" :search-placeholder="t('orders.searchPlaceholder')" @update:search="search = $event">
    <FilterSelect :value="status" :label="t('common.status')" @update:value="status = $event">
      <option value="all">{{ t('common.all') }}</option>
      <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`orderStatus.${s}`) }}</option>
    </FilterSelect>
    <FilterSelect :value="supplier" :label="t('orders.supplier')" @update:value="supplier = $event">
      <option value="all">{{ t('common.all') }}</option>
      <option v-for="s in usedSuppliers" :key="s.id" :value="String(s.id)">{{ s.name }}</option>
    </FilterSelect>
    <template #action>
      <span class="text-sm text-muted">{{ t('orders.showing', { count: rows.length }) }}</span>
    </template>
  </FilterBar>

  <EmptyState v-if="rows.length === 0" icon="truck" :title="t('orders.emptyTitle')" :description="filtered ? t('orders.emptyFiltered') : t('orders.emptyDesc')">
    <template v-if="filtered" #action>
      <button type="button" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600" @click="clearFilters">
        {{ t('common.clearFilters') }}
      </button>
    </template>
  </EmptyState>

  <template v-else>
    <div class="surface-card overflow-hidden rounded-xl border">
      <div class="overflow-x-auto">
        <table class="w-full min-w-max text-sm">
          <thead>
            <tr class="border-b border-themed text-xs tracking-wide text-muted uppercase">
              <th class="px-4 py-3 text-left">{{ t('orders.code') }}</th>
              <th class="px-4 py-3 text-left">{{ t('orders.supplier') }}</th>
              <th class="px-4 py-3 text-right">{{ t('orders.value') }}</th>
              <th class="px-4 py-3 text-left">{{ t('orders.due') }}</th>
              <th class="px-4 py-3 text-left">{{ t('orders.receipt') }}</th>
              <th class="px-4 py-3 text-left">{{ t('common.status') }}</th>
              <th class="px-4 py-3 text-right">{{ t('common.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="{ order: o, status: st, progress, supplier: sup } in current" :key="o.id" class="border-b border-themed last:border-0">
              <td class="px-4 py-3">
                <span class="block font-medium text-heading">{{ o.code }}</span>
                <RouterLink
                  v-if="quoteById(procure.quotes, o.quoteId)"
                  :to="`/app/cotacoes/${quoteById(procure.quotes, o.quoteId)!.id}`"
                  class="mt-0.5 block text-xs text-brand-600 hover:underline dark:text-brand-400"
                >
                  {{ quoteById(procure.quotes, o.quoteId)!.code }}
                </RouterLink>
              </td>
              <td class="px-4 py-3">
                <span class="block text-body">{{ sup?.name ?? '—' }}</span>
                <span class="mt-0.5 block text-xs text-muted">{{ t('orders.issuedOn', { date: formatDate(o.issuedAt, locale) }) }}</span>
              </td>
              <td class="px-4 py-3 text-right font-semibold text-heading">{{ formatCurrency(progress.total, locale) }}</td>
              <td class="px-4 py-3">
                <span class="block text-body">{{ formatDate(o.dueAt, locale) }}</span>
                <span :class="`mt-0.5 block text-xs ${st === 'atrasado' ? 'text-error-600 dark:text-error-500' : 'text-muted'}`">
                  <!-- Pedido fechado nao fala de atraso: o prazo ja deixou de contar quando a entrega terminou. -->
                  {{ dueLine(o, st, progress) }}
                </span>
              </td>
              <td class="px-4 py-3"><OrderProgressBar :progress="progress" /></td>
              <td class="px-4 py-3">
                <OrderStatusPill :status="st" />
                <span v-if="o.rating !== null" class="mt-1.5 block">
                  <RatingStars :value="o.rating" :size="12" />
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-end gap-2">
                  <button
                    v-if="st !== 'recebido' && st !== 'cancelado'"
                    type="button"
                    class="flex h-8 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-xs font-medium text-white transition hover:bg-brand-600"
                    @click="receiveId = o.id"
                  >
                    <IconBase name="inbox" :size="13" />
                    {{ t('orders.receive') }}
                  </button>
                  <button
                    v-if="st === 'recebido'"
                    type="button"
                    class="flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                    @click="rateId = o.id; rating = o.rating ?? 5"
                  >
                    <IconBase name="star" :size="13" />
                    {{ o.rating === null ? t('orders.rate') : t('orders.rerate') }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="mt-5">
      <Pagination :page="page" :total-pages="totalPages" @change="page = $event" />
    </div>
  </template>

  <ReceiveDialog :open="receiving !== null" :order="receiving" :items="procure.items" @close="receiveId = null" @confirm="confirmReceive" />

  <ModalBase :open="rateTarget !== null" :title="t('orders.rateTitle')" :subtitle="rateTarget?.code" @close="rateId = null">
    <div class="space-y-4">
      <p class="text-sm text-muted">{{ t('orders.rateHint') }}</p>
      <div class="flex items-center justify-center gap-3 py-2">
        <RatingStars :value="rating" :size="30" :on-pick="(v: number) => (rating = v)" />
      </div>
      <p class="text-center text-xs text-muted">{{ t(`orders.ratingLabel.${rating}`) }}</p>
    </div>

    <template #footer>
      <button
        type="button"
        class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="rateId = null"
      >
        {{ t('common.cancel') }}
      </button>
      <button type="button" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600" @click="confirmRate">
        {{ t('common.save') }}
      </button>
    </template>
  </ModalBase>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import Pagination from '@/components/ui/Pagination.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import OrderStatusPill from '@/components/pr/OrderStatusPill.vue'
import OrderProgressBar from '@/components/pr/OrderProgressBar.vue'
import ReceiveDialog from '@/components/pr/ReceiveDialog.vue'
import RatingStars from '@/components/pr/RatingStars.vue'
import { useProcureStore } from '@/stores/procure'
import { useUiStore } from '@/stores/ui'
import { effectiveOrderStatus, itemById, orderProgress, quoteById, supplierById } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Order, OrderProgress, OrderStatus } from '@/data/types'

const STATUSES: OrderStatus[] = ['emitido', 'parcial', 'recebido', 'atrasado', 'cancelado']
const PAGE_SIZE = 8

/** Data do ultimo recebimento — e o que fecha o pedido, nao o `dueAt`. */
function lastReceipt(order: { receipts: { at: string }[] }): string | null {
  if (!order.receipts.length) return null
  return order.receipts.reduce((a, b) => (new Date(b.at) > new Date(a.at) ? b : a)).at
}

const { t, locale } = useI18n()
usePageTitle(() => t('orders.title'))

const procure = useProcureStore()
const ui = useUiStore()

const search = ref('')
const status = ref('all')
const supplier = ref('all')
const page = ref(1)
const receiveId = ref<number | null>(null)
const rateId = ref<number | null>(null)
const rating = ref(5)

// Âncora única: o `atrasado` de cada linha é medido contra o mesmo instante.
const now = new Date()

const rows = computed(() => {
  const term = search.value.trim().toLowerCase()
  return procure.orders
    .map((o) => ({
      order: o,
      status: effectiveOrderStatus(o, now),
      progress: orderProgress(o, now),
      supplier: supplierById(procure.suppliers, o.supplierId),
    }))
    .filter((r) => status.value === 'all' || r.status === status.value)
    .filter((r) => supplier.value === 'all' || r.order.supplierId === Number(supplier.value))
    .filter((r) => !term || r.order.code.toLowerCase().includes(term) || (r.supplier?.name.toLowerCase().includes(term) ?? false))
    .sort((a, b) => new Date(b.order.issuedAt).getTime() - new Date(a.order.issuedAt).getTime())
})

const totalPages = computed(() => Math.max(1, Math.ceil(rows.value.length / PAGE_SIZE)))
const current = computed(() => rows.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
const filtered = computed(() => search.value !== '' || status.value !== 'all' || supplier.value !== 'all')

watch([search, status, supplier], () => {
  page.value = 1
})

const receiving = computed(() => (receiveId.value !== null ? (procure.orders.find((o) => o.id === receiveId.value) ?? null) : null))
const rateTarget = computed(() => (rateId.value !== null ? (procure.orders.find((o) => o.id === rateId.value) ?? null) : null))

const usedSuppliers = computed(() =>
  [...new Set(procure.orders.map((o) => o.supplierId))]
    .map((sid) => supplierById(procure.suppliers, sid))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .sort((a, b) => a.name.localeCompare(b.name))
)

function dueLine(o: Order, st: OrderStatus, progress: OrderProgress) {
  if (st === 'recebido') {
    const at = lastReceipt(o)
    return at ? t('orders.receivedOn', { date: formatDate(at, locale.value) }) : t('orderStatus.recebido')
  }
  if (st === 'cancelado') return t('orders.cancelledLine')
  if (progress.daysLeft < 0) return t('orders.lateBy', { count: Math.abs(progress.daysLeft) }, Math.abs(progress.daysLeft))
  return t('orders.dueIn', { count: progress.daysLeft }, progress.daysLeft)
}

function clearFilters() {
  search.value = ''
  status.value = 'all'
  supplier.value = 'all'
}

function confirmReceive(entries: { itemId: number; qty: number }[]) {
  if (!receiving.value) return
  const res = procure.receiveOrder(receiving.value.id, entries)
  if (res.ok) {
    ui.notifySuccess(t('receive.success'))
    receiveId.value = null
    return
  }
  if (res.reason === 'quantidade') {
    const item = itemById(procure.items, res.itemId)
    ui.notifyError(t('receive.overPending', { item: item?.name ?? '—', pending: res.pending, given: res.given }))
    return
  }
  ui.notifyError(t('common.error'))
}

function confirmRate() {
  if (!rateTarget.value) return
  const res = procure.rateOrder(rateTarget.value.id, rating.value)
  if (res.ok) {
    ui.notifySuccess(t('orders.rated'))
    rateId.value = null
    return
  }
  ui.notifyError(t('orders.rateOnlyReceived'))
}
</script>
