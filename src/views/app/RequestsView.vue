<template>
  <PageHeader :title="t('requests.title')" :subtitle="t('requests.subtitle')">
    <template #action>
      <button
        type="button"
        class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="dialogOpen = true"
      >
        <IconBase name="plus" :size="17" />
        {{ t('requests.new') }}
      </button>
    </template>
  </PageHeader>

  <div class="surface-card mb-5 flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center">
    <div class="flex items-center gap-2 text-sm text-muted">
      <IconBase name="shield-check" :size="16" />
      {{ t('requests.actingLabel') }}
    </div>
    <select
      :value="procure.actingMemberId"
      class="focus-ring rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
      @change="procure.setActingMember(Number(($event.target as HTMLSelectElement).value))"
    >
      <option v-for="m in procure.members" :key="m.id" :value="m.id">
        {{ m.name }} — {{ t(`roles.${m.role}`) }}{{ m.limit > 0 ? ` (${formatCurrency(m.limit, locale)})` : '' }}
      </option>
    </select>
    <p class="text-xs text-muted sm:ml-auto">{{ t('requests.actingHint') }}</p>
  </div>

  <FilterBar :search="search" :search-placeholder="t('requests.searchPlaceholder')" @update:search="search = $event">
    <FilterSelect :value="status" :label="t('common.status')" @update:value="status = $event">
      <option value="all">{{ t('common.all') }}</option>
      <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`reqStatus.${s}`) }}</option>
    </FilterSelect>
    <FilterSelect :value="costCenter" :label="t('requests.costCenter')" @update:value="costCenter = $event">
      <option value="all">{{ t('common.all') }}</option>
      <option v-for="c in procure.costCenters" :key="c.id" :value="String(c.id)">{{ c.code }}</option>
    </FilterSelect>
    <FilterSelect :value="requester" :label="t('requests.requester')" @update:value="requester = $event">
      <option value="all">{{ t('common.all') }}</option>
      <option v-for="m in procure.members" :key="m.id" :value="String(m.id)">{{ m.name }}</option>
    </FilterSelect>
    <template #action>
      <span class="text-sm text-muted">{{ t('requests.showing', { count: rows.length }) }}</span>
    </template>
  </FilterBar>

  <EmptyState
    v-if="rows.length === 0"
    icon="clipboard"
    :title="t('requests.emptyTitle')"
    :description="filtered ? t('requests.emptyFiltered') : t('requests.emptyDesc')"
  >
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
              <th class="px-4 py-3 text-left">{{ t('requests.code') }}</th>
              <th class="px-4 py-3 text-left">{{ t('requests.requester') }}</th>
              <th class="px-4 py-3 text-left">{{ t('requests.costCenter') }}</th>
              <th class="px-4 py-3 text-right">{{ t('requests.value') }}</th>
              <th class="px-4 py-3 text-left">{{ t('common.status') }}</th>
              <th class="px-4 py-3 text-left">{{ t('requests.waitingOn') }}</th>
              <th class="px-4 py-3 text-right">{{ t('common.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="{ request: r, state } in current" :key="r.id" class="border-b border-themed last:border-0">
              <td class="px-4 py-3">
                <RouterLink :to="`/app/requisicoes/${r.id}`" class="font-medium text-brand-600 hover:underline dark:text-brand-400">{{ r.code }}</RouterLink>
                <p class="mt-0.5 max-w-[240px] truncate text-xs text-muted">{{ r.justification }}</p>
              </td>
              <td class="px-4 py-3">
                <span class="flex items-center gap-2">
                  <Avatar :src="memberById(procure.members, r.requesterId)?.avatar" :name="memberById(procure.members, r.requesterId)?.name" size="xs" />
                  <span class="text-body">{{ memberById(procure.members, r.requesterId)?.name ?? '—' }}</span>
                </span>
              </td>
              <td class="px-4 py-3 text-body">
                {{ costCenterById(procure.costCenters, r.costCenterId)?.code ?? '—' }}
                <span class="block text-xs text-muted">{{ costCenterById(procure.costCenters, r.costCenterId)?.name }}</span>
              </td>
              <td class="px-4 py-3 text-right font-semibold text-heading">{{ formatCurrency(state.value, locale) }}</td>
              <td class="px-4 py-3"><RequestStatusPill :status="r.status" /></td>
              <td class="px-4 py-3">
                <span v-if="r.status === 'aguardando-aprovacao'" class="text-xs text-warning-600 dark:text-warning-500">
                  {{ t('requests.waitingRole', { role: state.nextRole ? t(`roles.${state.nextRole}`) : '—' }) }}
                </span>
                <span v-else class="text-xs text-muted">{{ t('requests.neededBy', { date: formatDate(r.neededBy, locale) }) }}</span>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-end gap-2">
                  <template v-if="r.status === 'aguardando-aprovacao'">
                    <button
                      type="button"
                      :disabled="!isActionable(r, state)"
                      :title="isActionable(r, state) ? undefined : t('requests.notYourLevelShort')"
                      class="flex h-8 items-center gap-1.5 rounded-lg bg-success-500 px-3 text-xs font-medium text-white transition hover:bg-success-600 disabled:cursor-not-allowed disabled:opacity-40"
                      @click="handleDecision(r.id, true)"
                    >
                      <IconBase name="check" :size="13" :stroke-width="2.6" />
                      {{ t('requests.approve') }}
                    </button>
                    <button
                      type="button"
                      :disabled="!isActionable(r, state)"
                      :title="isActionable(r, state) ? undefined : t('requests.notYourLevelShort')"
                      class="flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-error-600 transition hover:bg-error-50 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-error-500/10"
                      @click="handleDecision(r.id, false)"
                    >
                      <IconBase name="x" :size="13" :stroke-width="2.6" />
                      {{ t('requests.reject') }}
                    </button>
                  </template>
                  <RouterLink
                    :to="`/app/requisicoes/${r.id}`"
                    class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-heading"
                    :aria-label="t('common.open')"
                  >
                    <IconBase name="chevron-right" :size="15" />
                  </RouterLink>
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

  <RequestDialog :open="dialogOpen" @close="dialogOpen = false" @submit="createRequest" />
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import Pagination from '@/components/ui/Pagination.vue'
import Avatar from '@/components/ui/Avatar.vue'
import RequestStatusPill from '@/components/pr/RequestStatusPill.vue'
import RequestDialog from '@/components/pr/RequestDialog.vue'
import { useProcureStore } from '@/stores/procure'
import { useCartStore } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import { approvalState, canApprove, costCenterById, memberById } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import type { ApprovalState, PurchaseRequest, ReqStatus } from '@/data/types'

const STATUSES: ReqStatus[] = ['rascunho', 'aguardando-aprovacao', 'aprovada', 'recusada', 'em-cotacao', 'atendida']
const PAGE_SIZE = 8

const { t, locale } = useI18n()
usePageTitle(() => t('requests.title'))

const route = useRoute()
const router = useRouter()
const procure = useProcureStore()
const cart = useCartStore()
const ui = useUiStore()

const search = ref('')
const status = ref('all')
const costCenter = ref('all')
const requester = ref('all')
const page = ref(1)
const dialogOpen = ref(route.query.nova === '1')

if (route.query.nova === '1') {
  const query = { ...route.query }
  delete query.nova
  router.replace({ query })
}

const acting = computed(() => memberById(procure.members, procure.actingMemberId))

const rows = computed(() => {
  const term = search.value.trim().toLowerCase()
  return procure.requests
    .filter((r) => status.value === 'all' || r.status === status.value)
    .filter((r) => costCenter.value === 'all' || r.costCenterId === Number(costCenter.value))
    .filter((r) => requester.value === 'all' || r.requesterId === Number(requester.value))
    .filter((r) => !term || r.code.toLowerCase().includes(term) || r.justification.toLowerCase().includes(term))
    .map((r) => ({ request: r, state: approvalState(r, procure.members, procure.items) }))
    .sort((a, b) => new Date(b.request.createdAt).getTime() - new Date(a.request.createdAt).getTime())
})

const totalPages = computed(() => Math.max(1, Math.ceil(rows.value.length / PAGE_SIZE)))
const current = computed(() => rows.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
const filtered = computed(() => status.value !== 'all' || costCenter.value !== 'all' || requester.value !== 'all' || search.value !== '')

watch([search, status, costCenter, requester], () => {
  page.value = 1
})

function isActionable(r: PurchaseRequest, state: ApprovalState) {
  return r.status === 'aguardando-aprovacao' && acting.value !== undefined && canApprove(acting.value, state)
}

function handleDecision(id: number, ok: boolean) {
  if (!acting.value) return
  const note = ok ? t('requests.defaultApproveNote') : t('requests.defaultRejectNote')
  const res = ok ? procure.approveRequest(id, acting.value.id, note) : procure.rejectRequest(id, acting.value.id, note)
  if (res.ok) {
    ui.notifySuccess(ok ? t('requests.approved') : t('requests.rejected'))
    return
  }
  if (res.reason === 'alcada') {
    ui.notifyWarning(t('requests.notYourLevel', { role: res.role ? t(`roles.${res.role}`) : '—' }))
    return
  }
  ui.notifyError(t('common.error'))
}

function createRequest(submit: boolean) {
  if (!cart.lines.length || !cart.justification.trim()) {
    ui.notifyError(t('requests.dialogInvalid'))
    return
  }
  const created = procure.addRequest({
    requesterId: procure.actingMemberId,
    costCenterId: cart.costCenterId,
    neededBy: new Date(`${cart.neededBy.slice(0, 10)}T09:00:00`).toISOString(),
    justification: cart.justification.trim(),
    lines: cart.lines.map((l) => ({ ...l })),
    submit,
  })
  cart.clear()
  dialogOpen.value = false
  ui.notifySuccess(submit ? t('requests.createdSent', { code: created.code }) : t('requests.createdDraft', { code: created.code }))
}

function clearFilters() {
  search.value = ''
  status.value = 'all'
  costCenter.value = 'all'
  requester.value = 'all'
}
</script>
