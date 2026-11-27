<template>
  <EmptyState v-if="!quote" icon="scale" :title="t('quotes.notFound')" :description="t('quotes.notFoundDesc')">
    <template #action>
      <RouterLink to="/app/cotacoes" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
        {{ t('quotes.backToList') }}
      </RouterLink>
    </template>
  </EmptyState>

  <template v-else>
    <PageHeader
      :title="quote.title"
      :subtitle="`${quote.code} · ${t('quotes.openedOn', { date: formatDate(quote.openedAt, locale) })}`"
      :crumbs="[
        { label: t('appNav.dashboard'), href: '/app' },
        { label: t('appNav.quotes'), href: '/app/cotacoes' },
        { label: quote.code },
      ]"
    >
      <template #action>
        <div class="flex flex-wrap gap-2">
          <RouterLink
            v-if="quote.publicCall"
            :to="`/oportunidade/${quote.slug}`"
            class="flex h-11 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="external-link" :size="16" />
            {{ t('quotes.viewPublic') }}
          </RouterLink>
          <button
            v-if="quote.status === 'encerrada' && quote.winnerId !== null"
            type="button"
            class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="doIssueOrder"
          >
            <IconBase name="truck" :size="16" />
            {{ t('quotes.issueOrder') }}
          </button>
          <button
            v-if="editable"
            type="button"
            class="flex h-11 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:hover:bg-error-500/10"
            @click="doCancel"
          >
            <IconBase name="x-circle" :size="16" />
            {{ t('quotes.cancel') }}
          </button>
        </div>
      </template>
    </PageHeader>

    <div class="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="surface-card rounded-2xl border p-4">
        <p class="text-xs text-muted">{{ t('common.status') }}</p>
        <div class="mt-2"><QuoteStatusPill :status="quote.status" /></div>
        <p v-if="quote.status === 'aberta'" class="mt-2 text-xs text-muted">
          {{ left < 0 ? t('quotes.expired') : t('quotes.closesIn', { count: Math.max(0, left), date: formatDate(quote.closesAt, locale) }) }}
        </p>
      </div>
      <div class="surface-card rounded-2xl border p-4">
        <p class="text-xs text-muted">{{ t('quotes.category') }}</p>
        <p class="mt-2 flex items-center gap-2 text-sm font-semibold text-heading">
          <IconBase v-if="cat" :name="cat.icon" :size="16" />
          {{ cat?.name ?? '—' }}
        </p>
        <p class="mt-2 text-xs text-muted">{{ t('quotes.itemsLine', { count: quote.lines.length }) }}</p>
      </div>
      <div class="surface-card rounded-2xl border p-4">
        <p class="text-xs text-muted">{{ t('quotes.responded2') }}</p>
        <p class="mt-2 text-xl font-bold text-heading">
          {{ respondedCount(quote) }}
          <span class="text-sm font-normal text-muted"> / {{ quote.supplierIds.length }}</span>
        </p>
        <p class="mt-1 text-xs text-muted">{{ t('quotes.respondedHint') }}</p>
      </div>
      <div class="surface-card rounded-2xl border p-4">
        <p class="text-xs text-muted">{{ quote.winnerId !== null ? t('quotes.savings') : t('quotes.potential') }}</p>
        <p class="mt-2 text-xl font-bold text-success-600 dark:text-success-500">{{ formatCurrency(map.savings, locale) }}</p>
        <p class="mt-1 text-xs text-muted">{{ t('quotes.savingsHint') }}</p>
      </div>
    </div>

    <div v-if="winner" class="mb-6 rounded-2xl border border-brand-200 bg-brand-50 p-5 dark:border-brand-500/30 dark:bg-brand-500/10">
      <div class="flex flex-wrap items-start gap-3">
        <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white">
          <IconBase name="trophy" :size="20" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-sm font-semibold text-heading">{{ t('quotes.winnerIs', { name: winner.name }) }}</p>
          <p class="mt-1 text-xs text-muted">
            {{ map.chosenTotal !== null ? t('quotes.winnerTotal', { value: formatCurrency(map.chosenTotal, locale) }) : t('map.incompleteTotal') }}
            <template v-if="map.cheapestSupplierId !== null && map.cheapestSupplierId !== winner.id"> · {{ t('quotes.notCheapest') }}</template>
          </p>
          <p v-if="quote.winnerNote" class="mt-3 rounded-lg border border-themed bg-white/70 px-3 py-2 text-sm text-body dark:bg-gray-900/40">
            <span class="block text-xs font-medium text-muted">{{ t('quotes.winnerNoteLabel') }}</span>
            {{ quote.winnerNote }}
          </p>
        </div>
      </div>
    </div>

    <div class="surface-card rounded-2xl border p-5">
      <Tabs v-model="tab" :tabs="TABS">
        <template #default="{ index }">
          <ComparisonMatrix
            v-if="index === 0"
            :quote="quote"
            :suppliers="procure.suppliers"
            :items="procure.items"
            :on-choose="quote.status === 'cancelada' ? undefined : (sid: number) => (candidate = sid)"
          />
          <InvitePanel
            v-else-if="index === 1"
            :quote="quote"
            :suppliers="procure.suppliers"
            :orders="procure.orders"
            :disabled="!editable"
            @invite="onInvite"
            @remove="onRemove"
          />
          <ul v-else-if="index === 2" class="space-y-3">
            <li v-for="rid in quote.requestIds" :key="rid">
              <RouterLink
                v-if="requestById(procure.requests, rid)"
                :to="`/app/requisicoes/${rid}`"
                class="flex items-center justify-between gap-3 rounded-lg border border-themed px-4 py-3 transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <span class="min-w-0">
                  <span class="block text-sm font-medium text-heading">{{ requestById(procure.requests, rid)!.code }}</span>
                  <span class="block truncate text-xs text-muted">{{ requestById(procure.requests, rid)!.justification }}</span>
                </span>
                <IconBase name="chevron-right" :size="16" class-name="shrink-0 text-muted" />
              </RouterLink>
            </li>
            <li v-if="relatedOrders.length > 0" class="pt-3">
              <p class="mb-2 text-sm font-semibold text-heading">{{ t('quotes.ordersTitle') }}</p>
              <ul class="space-y-2">
                <li v-for="o in relatedOrders" :key="o.id">
                  <RouterLink
                    to="/app/pedidos"
                    class="flex items-center justify-between gap-3 rounded-lg border border-themed px-4 py-2.5 text-sm transition hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <span class="font-medium text-heading">{{ o.code }}</span>
                    <span class="text-xs text-muted">{{ formatDate(o.issuedAt, locale) }}</span>
                  </RouterLink>
                </li>
              </ul>
            </li>
          </ul>
        </template>
      </Tabs>
    </div>

    <WinnerDialog :open="candidate !== null" :quote="quote" :suppliers="procure.suppliers" :supplier-id="candidate" @close="candidate = null" @confirm="handleChoose" />
  </template>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Tabs from '@/components/ui/Tabs.vue'
import ComparisonMatrix from '@/components/pr/ComparisonMatrix.vue'
import InvitePanel from '@/components/pr/InvitePanel.vue'
import WinnerDialog from '@/components/pr/WinnerDialog.vue'
import QuoteStatusPill from '@/components/pr/QuoteStatusPill.vue'
import { useProcureStore } from '@/stores/procure'
import { useUiStore } from '@/stores/ui'
import { categoryById, comparisonMap, daysUntil, quoteBySlug, requestById, respondedCount, supplierById } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const procure = useProcureStore()
const ui = useUiStore()

const tab = ref(0)
const candidate = ref<number | null>(null)

const slugParam = computed(() => (route.params.id as string) ?? '')
const quote = computed(() => quoteBySlug(procure.quotes, slugParam.value))
const now = new Date()

usePageTitle(() => (quote.value ? quote.value.code : t('quotes.notFound')))

const map = computed(() => (quote.value ? comparisonMap(quote.value) : null!))
const cat = computed(() => (quote.value ? categoryById(procure.categories, quote.value.categoryId) : undefined))
const winner = computed(() => (quote.value ? supplierById(procure.suppliers, quote.value.winnerId) : undefined))
const left = computed(() => (quote.value ? daysUntil(quote.value.closesAt, now) : 0))
const editable = computed(() => quote.value?.status === 'aberta')
const relatedOrders = computed(() => (quote.value ? procure.orders.filter((o) => o.quoteId === quote.value!.id) : []))

const TABS = computed(() => [
  { label: t('quotes.tabMap'), icon: 'table' },
  { label: t('quotes.tabSuppliers', { count: quote.value?.supplierIds.length ?? 0 }), icon: 'handshake' },
  { label: t('quotes.tabOrigin'), icon: 'clipboard' },
])

function handleChoose(supplierId: number, note: string) {
  if (!quote.value) return
  const res = procure.chooseWinner(quote.value.id, supplierId, note)
  if (res.ok) {
    ui.notifySuccess(t('winner.success'))
    candidate.value = null
    return
  }
  if (res.reason === 'justificativa') {
    const cheapest = supplierById(procure.suppliers, res.cheapestId)
    ui.notifyWarning(t('winner.noteRequiredToast', { name: cheapest?.name ?? '—' }))
    return
  }
  if (res.reason === 'semProposta') {
    ui.notifyError(t('winner.noBidToast'))
    return
  }
  ui.notifyError(t('common.error'))
}

function onInvite(sid: number) {
  if (!quote.value) return
  const res = procure.inviteSupplier(quote.value.id, sid)
  if (res.ok) {
    ui.notifySuccess(t('invite.added'))
    return
  }
  const supplier = supplierById(procure.suppliers, sid)
  if (res.reason === 'suspenso' || res.reason === 'ja-convidado' || res.reason === 'categoria') {
    ui.notifyWarning(t(`invite.block.${res.reason}`, { name: supplier?.name ?? '—' }))
    return
  }
  ui.notifyError(t('common.error'))
}

function onRemove(sid: number) {
  if (!quote.value) return
  procure.uninviteSupplier(quote.value.id, sid)
  ui.notifySuccess(t('invite.removed'))
}

function doIssueOrder() {
  if (!quote.value) return
  const res = procure.issueOrder(quote.value.id)
  if (res.ok) {
    ui.notifySuccess(t('quotes.orderIssued'))
    router.push('/app/pedidos')
    return
  }
  ui.notifyError(t('common.error'))
}

function doCancel() {
  if (!quote.value) return
  procure.cancelQuote(quote.value.id)
  ui.notifyWarning(t('quotes.cancelled'))
}
</script>
