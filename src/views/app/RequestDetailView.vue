<template>
  <EmptyState v-if="!request" icon="clipboard" :title="t('requests.notFound')" :description="t('requests.notFoundDesc')">
    <template #action>
      <RouterLink to="/app/requisicoes" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
        {{ t('requests.backToList') }}
      </RouterLink>
    </template>
  </EmptyState>

  <template v-else>
    <PageHeader
      :title="request.code"
      :subtitle="request.justification"
      :crumbs="[
        { label: t('appNav.dashboard'), href: '/app' },
        { label: t('appNav.requests'), href: '/app/requisicoes' },
        { label: request.code },
      ]"
    >
      <template #action>
        <div class="flex flex-wrap gap-2">
          <button
            v-if="request.status === 'rascunho'"
            type="button"
            class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="doSubmit"
          >
            <IconBase name="send" :size="16" />
            {{ t('requests.sendForApproval') }}
          </button>
          <button
            v-if="request.status === 'aprovada'"
            type="button"
            class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="openQuoteDialog"
          >
            <IconBase name="scale" :size="16" />
            {{ t('requests.openQuote') }}
          </button>
          <RouterLink
            v-if="linkedQuote"
            :to="`/app/cotacoes/${linkedQuote.id}`"
            class="flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="table" :size="16" />
            {{ t('requests.seeQuote') }}
          </RouterLink>
        </div>
      </template>
    </PageHeader>

    <div class="grid gap-6 xl:grid-cols-3">
      <div class="space-y-6 xl:col-span-2">
        <div class="surface-card rounded-2xl border p-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <RequestStatusPill :status="request.status" />
            <p class="text-sm text-muted">
              {{ t('requests.createdOn', { date: formatDate(request.createdAt, locale) }) }} ·
              {{ t('requests.neededBy', { date: formatDate(request.neededBy, locale) }) }}
            </p>
          </div>

          <dl class="mt-5 grid gap-4 sm:grid-cols-3">
            <div>
              <dt class="text-xs text-muted">{{ t('requests.requester') }}</dt>
              <dd class="mt-1.5 flex items-center gap-2">
                <Avatar :src="requester?.avatar" :name="requester?.name" size="sm" />
                <span class="text-sm font-medium text-heading">{{ requester?.name ?? '—' }}</span>
              </dd>
            </div>
            <div>
              <dt class="text-xs text-muted">{{ t('requests.costCenter') }}</dt>
              <dd class="mt-1.5 text-sm font-medium text-heading">{{ costCenter ? `${costCenter.code} · ${costCenter.name}` : '—' }}</dd>
            </div>
            <div>
              <dt class="text-xs text-muted">{{ t('requests.value') }}</dt>
              <dd class="mt-1.5 text-sm font-bold text-heading">{{ formatCurrency(state.value, locale) }}</dd>
            </div>
          </dl>

          <div class="mt-5 rounded-xl border border-themed p-4">
            <p class="text-xs text-muted">{{ t('requests.justification') }}</p>
            <p class="mt-1.5 text-sm text-body">{{ request.justification }}</p>
          </div>
        </div>

        <div class="surface-card overflow-hidden rounded-2xl border">
          <div class="px-5 pt-5">
            <Tabs v-model="tab" :tabs="TABS">
              <template #default="{ index }">
                <div v-if="index === 0" class="overflow-x-auto">
                  <table class="w-full min-w-max text-sm">
                    <thead>
                      <tr class="border-b border-themed text-xs tracking-wide text-muted uppercase">
                        <th class="px-4 py-2.5 text-left">{{ t('requests.item') }}</th>
                        <th class="px-4 py-2.5 text-left">{{ t('opportunities.sku') }}</th>
                        <th class="px-4 py-2.5 text-right">{{ t('requests.qty') }}</th>
                        <th class="px-4 py-2.5 text-right">{{ t('requests.refPrice') }}</th>
                        <th class="px-4 py-2.5 text-right">{{ t('requests.lineTotal') }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="l in lines" :key="l.itemId" class="border-b border-themed last:border-0">
                        <td class="px-4 py-3">
                          <span class="block font-medium text-heading">{{ l.item?.name ?? '—' }}</span>
                          <span v-if="l.item" class="block text-xs text-muted">{{ categoryById(procure.categories, l.item.categoryId)?.name ?? '' }}</span>
                        </td>
                        <td class="px-4 py-3 text-muted">{{ l.item?.sku ?? '—' }}</td>
                        <td class="px-4 py-3 text-right text-body">
                          {{ formatNumber(l.qty, locale) }}
                          <span class="text-xs text-muted">{{ l.item ? t(`units.${l.item.unit}`, { count: l.qty }, l.qty) : '' }}</span>
                        </td>
                        <td class="px-4 py-3 text-right text-body">{{ formatCurrency(l.refPrice, locale) }}</td>
                        <td class="px-4 py-3 text-right font-semibold text-heading">{{ formatCurrency(l.total, locale) }}</td>
                      </tr>
                    </tbody>
                    <tfoot>
                      <tr class="border-t border-themed bg-gray-50 dark:bg-gray-900/40">
                        <td colspan="4" class="px-4 py-3 text-right text-sm font-semibold text-heading">{{ t('requests.estimated') }}</td>
                        <td class="px-4 py-3 text-right text-base font-bold text-heading">{{ formatCurrency(state.value, locale) }}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
                <div v-else-if="index === 1">
                  <div v-if="costCenter && budget" class="space-y-4">
                    <BudgetBar :cost-center="costCenter" :state="budget" />
                    <p class="text-xs text-muted">{{ t('requests.budgetExplain') }}</p>
                  </div>
                  <p v-else class="text-sm text-muted">{{ t('requests.noBudget') }}</p>
                </div>
              </template>
            </Tabs>
          </div>
          <div class="h-5" />
        </div>
      </div>

      <aside class="space-y-6">
        <div class="surface-card rounded-2xl border p-5">
          <ApprovalTrail :request="request" :members="procure.members" :state="state" />

          <div v-if="request.status === 'aguardando-aprovacao'" class="mt-5 border-t border-themed pt-5">
            <div v-if="canAct" class="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                class="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-success-500 text-sm font-medium text-white transition hover:bg-success-600"
                @click="decision = 'approve'; note = ''"
              >
                <IconBase name="check" :size="16" :stroke-width="2.6" />
                {{ t('requests.approve') }}
              </button>
              <button
                type="button"
                class="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-error-600 transition hover:bg-error-50 dark:hover:bg-error-500/10"
                @click="decision = 'reject'; note = ''"
              >
                <IconBase name="x" :size="16" :stroke-width="2.6" />
                {{ t('requests.reject') }}
              </button>
            </div>
            <p v-else class="flex items-start gap-2 rounded-lg bg-warning-50 px-4 py-3 text-xs font-medium text-warning-700 dark:bg-warning-500/15 dark:text-warning-500">
              <IconBase name="info" :size="14" class-name="mt-px" />
              {{ t('requests.cannotApprove', { acting: acting?.name ?? '—', role: state.nextRole ? t(`roles.${state.nextRole}`) : '—' }) }}
            </p>
          </div>
        </div>
      </aside>
    </div>

    <!-- Aprovar / recusar -->
    <ModalBase
      :open="decision !== null"
      :title="decision === 'reject' ? t('requests.rejectTitle') : t('requests.approveTitle')"
      :subtitle="request.code"
      @close="decision = null"
    >
      <div class="space-y-4">
        <p class="text-sm text-muted">{{ t('requests.decisionAs', { name: acting?.name ?? '—', role: acting ? t(`roles.${acting.role}`) : '—' }) }}</p>
        <div class="space-y-1.5">
          <label for="dec-note" class="block text-sm font-medium text-heading">{{ t('requests.decisionNote') }}</label>
          <textarea
            id="dec-note"
            v-model="note"
            rows="3"
            :placeholder="t('requests.decisionNotePlaceholder')"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted"
          />
        </div>
      </div>

      <template #footer>
        <button
          type="button"
          class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="decision = null"
        >
          {{ t('common.cancel') }}
        </button>
        <button
          type="button"
          :class="`rounded-lg px-4 py-2 text-sm font-medium text-white transition ${
            decision === 'reject' ? 'bg-error-500 hover:bg-error-600' : 'bg-success-500 hover:bg-success-600'
          }`"
          @click="confirmDecision"
        >
          {{ decision === 'reject' ? t('requests.reject') : t('requests.approve') }}
        </button>
      </template>
    </ModalBase>

    <!-- Gerar cotação -->
    <ModalBase :open="quoteOpen" :title="t('quotes.openTitle')" :subtitle="request.code" size="lg" @close="quoteOpen = false">
      <div class="space-y-5">
        <div class="space-y-1.5">
          <label for="q-title" class="block text-sm font-medium text-heading">{{ t('quotes.objectLabel') }}</label>
          <input id="q-title" v-model="quoteTitle" class="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body" />
        </div>

        <div class="space-y-1.5">
          <label for="q-days" class="block text-sm font-medium text-heading">{{ t('quotes.daysLabel') }}</label>
          <input
            id="q-days"
            v-model.number="quoteDays"
            type="number"
            :min="1"
            :max="60"
            class="focus-ring h-11 w-32 rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body"
          />
        </div>

        <div>
          <p class="mb-2 text-sm font-medium text-heading">{{ t('quotes.pickSuppliers') }}</p>
          <p class="mb-3 text-xs text-muted">{{ t('quotes.pickSuppliersHint') }}</p>
          <p v-if="suggested.length === 0" class="rounded-lg border border-dashed border-themed px-4 py-5 text-center text-xs text-muted">
            {{ t('quotes.noSuppliers') }}
          </p>
          <ul v-else class="max-h-64 space-y-2 overflow-y-auto pr-1">
            <li v-for="s in suggested" :key="s.id">
              <button
                type="button"
                :class="`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition ${
                  picked.includes(s.id) ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed hover:bg-gray-50 dark:hover:bg-gray-800'
                }`"
                @click="togglePicked(s.id)"
              >
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-sm font-medium text-heading">{{ s.name }}</span>
                  <span class="block text-xs text-muted">{{ t(`supplierStatus.${s.status}`) }} · {{ s.contact.city }}/{{ s.contact.state }}</span>
                </span>
                <IconBase v-if="picked.includes(s.id)" name="check-circle" :size="17" class-name="text-brand-500" />
              </button>
            </li>
          </ul>
        </div>
      </div>

      <template #footer>
        <button
          type="button"
          class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="quoteOpen = false"
        >
          {{ t('common.cancel') }}
        </button>
        <button
          type="button"
          :disabled="picked.length === 0"
          class="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
          @click="confirmQuote"
        >
          <IconBase name="scale" :size="16" />
          {{ t('quotes.openConfirm') }}
        </button>
      </template>
    </ModalBase>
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
import ModalBase from '@/components/ui/ModalBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Tabs from '@/components/ui/Tabs.vue'
import RequestStatusPill from '@/components/pr/RequestStatusPill.vue'
import ApprovalTrail from '@/components/pr/ApprovalTrail.vue'
import BudgetBar from '@/components/pr/BudgetBar.vue'
import { useProcureStore } from '@/stores/procure'
import { useUiStore } from '@/stores/ui'
import { approvalState, budgetState, canApprove, categoryById, costCenterById, itemById, memberById, requestById, resolveLines } from '@/data/query'
import { formatCurrency, formatDate, formatNumber } from '@/lib/format'

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const procure = useProcureStore()
const ui = useUiStore()

const id = computed(() => (route.params.id as string) ?? '')
const request = computed(() => requestById(procure.requests, Number(id.value)))
const acting = computed(() => memberById(procure.members, procure.actingMemberId))

usePageTitle(() => (request.value ? request.value.code : t('requests.notFound')))

const TABS = computed(() => [
  { label: t('requests.tabItems'), icon: 'package' },
  { label: t('requests.tabBudget'), icon: 'chart' },
])

const tab = ref(0)
const decision = ref<'approve' | 'reject' | null>(null)
const note = ref('')
const quoteOpen = ref(false)
const quoteTitle = ref('')
const quoteDays = ref(7)
const picked = ref<number[]>([])

const state = computed(() => (request.value ? approvalState(request.value, procure.members, procure.items) : null!))
const requester = computed(() => (request.value ? memberById(procure.members, request.value.requesterId) : undefined))
const costCenter = computed(() => (request.value ? costCenterById(procure.costCenters, request.value.costCenterId) : undefined))
const lines = computed(() => (request.value ? resolveLines(request.value.lines, procure.items) : []))
const budget = computed(() =>
  costCenter.value ? budgetState(costCenter.value, procure.requests, procure.orders, procure.quotes, procure.items) : null
)
const canAct = computed(
  () => request.value?.status === 'aguardando-aprovacao' && acting.value !== undefined && canApprove(acting.value, state.value)
)
const linkedQuote = computed(() => procure.quotes.find((q) => request.value && q.requestIds.includes(request.value.id)))

// Categoria dominante das linhas — sugestão para a cotação.
const mainCategoryId = computed(() => {
  if (!request.value) return procure.categories[0]?.id ?? 1
  const tally = new Map<number, number>()
  request.value.lines.forEach((l) => {
    const cat = itemById(procure.items, l.itemId)?.categoryId
    if (cat) tally.set(cat, (tally.get(cat) ?? 0) + 1)
  })
  return [...tally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? procure.categories[0]?.id ?? 1
})

const suggested = computed(() => procure.suppliers.filter((s) => s.categories.includes(mainCategoryId.value) && s.status !== 'suspenso'))

function togglePicked(id: number) {
  picked.value = picked.value.includes(id) ? picked.value.filter((x) => x !== id) : [...picked.value, id]
}

function doSubmit() {
  if (!request.value) return
  const res = procure.submitRequest(request.value.id)
  if (res.ok) ui.notifySuccess(t('requests.sent'))
  else ui.notifyError(t('common.error'))
}

function openQuoteDialog() {
  if (!request.value) return
  quoteTitle.value = request.value.justification
  picked.value = suggested.value.slice(0, 3).map((s) => s.id)
  quoteOpen.value = true
}

function confirmDecision() {
  if (!acting.value || !decision.value || !request.value) return
  const res =
    decision.value === 'approve'
      ? procure.approveRequest(request.value.id, acting.value.id, note.value.trim())
      : procure.rejectRequest(request.value.id, acting.value.id, note.value.trim())
  if (res.ok) {
    ui.notifySuccess(decision.value === 'approve' ? t('requests.approved') : t('requests.rejected'))
    decision.value = null
    note.value = ''
    return
  }
  if (res.reason === 'alcada') {
    ui.notifyWarning(t('requests.notYourLevel', { role: res.role ? t(`roles.${res.role}`) : '—' }))
    return
  }
  ui.notifyError(t('common.error'))
}

function confirmQuote() {
  if (!request.value) return
  const res = procure.openQuote({
    title: quoteTitle.value.trim() || request.value.justification,
    categoryId: mainCategoryId.value,
    requestIds: [request.value.id],
    supplierIds: picked.value,
    days: quoteDays.value,
  })
  if (res.ok) {
    ui.notifySuccess(t('quotes.opened'))
    quoteOpen.value = false
    router.push(`/app/cotacoes/${res.id}`)
    return
  }
  if (res.reason === 'suspenso') {
    ui.notifyError(t('invite.block.suspenso', { name: res.supplier }))
    return
  }
  ui.notifyError(t('common.error'))
}
</script>
