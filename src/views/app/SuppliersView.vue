<template>
  <PageHeader :title="t('suppliers.title')" :subtitle="t('suppliers.subtitle')" />

  <FilterBar :search="search" :search-placeholder="t('suppliers.searchPlaceholder')" @update:search="search = $event">
    <FilterSelect :value="status" :label="t('common.status')" @update:value="status = $event">
      <option value="all">{{ t('common.all') }}</option>
      <option v-for="s in STATUSES" :key="s" :value="s">{{ t(`supplierStatus.${s}`) }}</option>
    </FilterSelect>
    <FilterSelect :value="categoryId" :label="t('common.category')" @update:value="categoryId = $event">
      <option value="all">{{ t('common.all') }}</option>
      <option v-for="c in procure.categories" :key="c.id" :value="String(c.id)">{{ c.name }}</option>
    </FilterSelect>
    <template #action>
      <span class="text-sm text-muted">{{ t('suppliers.showing', { count: rows.length }) }}</span>
    </template>
  </FilterBar>

  <EmptyState v-if="rows.length === 0" icon="handshake" :title="t('suppliers.emptyTitle')" :description="filtered ? t('suppliers.emptyFiltered') : t('suppliers.emptyDesc')">
    <template v-if="filtered" #action>
      <button type="button" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600" @click="clearFilters">
        {{ t('common.clearFilters') }}
      </button>
    </template>
  </EmptyState>

  <div v-else class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
    <SupplierCard
      v-for="s in rows"
      :key="s.id"
      :supplier="s"
      :categories="procure.categories"
      :rating="supplierRating(s.id, procure.orders, now)"
      :rated-count="supplierRatedCount(s.id, procure.orders, now)"
      :volume="supplierVolume(s.id, procure.orders)"
      :now="now"
      :on-open="() => (openId = s.id)"
    />
  </div>

  <Drawer :open="detail !== undefined" :title="detail?.name" :subtitle="detail ? `CNPJ ${detail.cnpj}` : undefined" width="max-w-lg" @close="openId = null">
    <div v-if="detail" class="space-y-6">
      <div class="grid grid-cols-3 gap-2">
        <img v-for="seed in detail.seeds" :key="seed" :src="prImage(seed, 320, 220)" alt="" loading="lazy" class="h-20 w-full rounded-lg object-cover" />
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <SupplierStatusPill :status="detail.status" />
        <RatingStars :value="supplierRating(detail.id, procure.orders, now)" :count="supplierRatedCount(detail.id, procure.orders, now)" />
      </div>

      <p v-if="detail.status === 'suspenso'" class="flex items-start gap-2 rounded-lg bg-error-50 px-4 py-3 text-xs font-medium text-error-600 dark:bg-error-500/15 dark:text-error-500">
        <IconBase name="alert-triangle" :size="14" class-name="mt-px" />
        {{ t('suppliers.suspendedNote') }}
      </p>

      <div>
        <p class="text-sm font-semibold text-heading">{{ t('suppliers.contact') }}</p>
        <dl class="mt-3 space-y-2 text-sm">
          <div class="flex items-center gap-2">
            <IconBase name="user" :size="15" class-name="text-muted" />
            <dd class="text-body">{{ detail.contact.name }}</dd>
          </div>
          <div class="flex items-center gap-2">
            <IconBase name="mail" :size="15" class-name="text-muted" />
            <dd class="break-all text-body">{{ detail.contact.email }}</dd>
          </div>
          <div class="flex items-center gap-2">
            <IconBase name="phone" :size="15" class-name="text-muted" />
            <dd class="text-body">{{ detail.contact.phone }}</dd>
          </div>
          <div class="flex items-center gap-2">
            <IconBase name="map-pin" :size="15" class-name="text-muted" />
            <dd class="text-body">{{ detail.contact.city }}/{{ detail.contact.state }}</dd>
          </div>
        </dl>
      </div>

      <div>
        <p class="text-sm font-semibold text-heading">{{ t('suppliers.categoriesTitle') }}</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <template v-for="cid in detail.categories" :key="cid">
            <span
              v-if="categoryById(procure.categories, cid)"
              class="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
            >
              <IconBase :name="categoryById(procure.categories, cid)!.icon" :size="12" />
              {{ categoryById(procure.categories, cid)!.name }}
            </span>
          </template>
        </div>
      </div>

      <div>
        <p class="text-sm font-semibold text-heading">{{ t('suppliers.docsTitle') }}</p>
        <p v-if="detail.docs.length === 0" class="mt-3 rounded-lg border border-dashed border-themed px-4 py-4 text-center text-xs text-muted">
          {{ t('suppliers.noDocs') }}
        </p>
        <ul v-else class="mt-3 space-y-2">
          <li v-for="d in detail.docs" :key="d.key" class="flex items-center justify-between gap-3 rounded-lg border border-themed px-3 py-2.5">
            <span class="flex items-center gap-2 text-sm text-body">
              <IconBase
                :name="daysUntil(d.until, now) < 0 ? 'alert-triangle' : 'file-check'"
                :size="16"
                :class-name="daysUntil(d.until, now) < 0 ? 'text-error-500' : 'text-success-500'"
              />
              {{ t(`docs.${d.key}`) }}
            </span>
            <span :class="`text-xs ${daysUntil(d.until, now) < 0 ? 'font-semibold text-error-600 dark:text-error-500' : 'text-muted'}`">
              {{
                daysUntil(d.until, now) < 0
                  ? t('suppliers.docExpired', { count: Math.abs(daysUntil(d.until, now)) }, Math.abs(daysUntil(d.until, now)))
                  : t('suppliers.docValid', { date: formatDate(d.until, locale) })
              }}
            </span>
          </li>
        </ul>
        <p v-if="expiredDocs(detail, now).length > 0" class="mt-3 text-xs text-error-600 dark:text-error-500">{{ t('suppliers.docsWarning') }}</p>
      </div>

      <div>
        <p class="text-sm font-semibold text-heading">{{ t('suppliers.ordersTitle', { count: detailOrders.length }, detailOrders.length) }}</p>
        <p class="mt-1 text-xs text-muted">{{ t('suppliers.volumeLine', { value: formatCurrency(supplierVolume(detail.id, procure.orders), locale) }) }}</p>
        <p v-if="detailOrders.length === 0" class="mt-3 rounded-lg border border-dashed border-themed px-4 py-4 text-center text-xs text-muted">
          {{ t('suppliers.noOrders') }}
        </p>
        <ul v-else class="mt-3 space-y-2">
          <li v-for="o in detailOrders" :key="o.id" class="flex items-center justify-between gap-3 rounded-lg border border-themed px-3 py-2.5">
            <span class="min-w-0">
              <span class="block text-sm font-medium text-heading">{{ o.code }}</span>
              <span class="block text-xs text-muted">{{ formatDate(o.issuedAt, locale) }} · {{ formatCurrency(orderTotal(o), locale) }}</span>
            </span>
            <span class="shrink-0 text-right">
              <OrderStatusPill :status="effectiveOrderStatus(o, now)" />
              <span v-if="o.rating !== null" class="mt-1 block">
                <RatingStars :value="o.rating" :size="11" />
              </span>
            </span>
          </li>
        </ul>
        <p class="mt-3 text-xs text-muted">{{ t('suppliers.ratingExplain') }}</p>
      </div>
    </div>

    <template v-if="detail" #footer>
      <div class="flex flex-wrap gap-2">
        <button
          v-if="detail.status !== 'homologado'"
          type="button"
          class="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-success-500 text-sm font-medium text-white transition hover:bg-success-600"
          @click="approveSupplier"
        >
          <IconBase name="shield-check" :size="16" />
          {{ t('suppliers.approve') }}
        </button>
        <button
          v-if="detail.status !== 'suspenso'"
          type="button"
          class="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-error-600 transition hover:bg-error-50 dark:hover:bg-error-500/10"
          @click="suspendSupplier"
        >
          <IconBase name="alert-triangle" :size="16" />
          {{ t('suppliers.suspend') }}
        </button>
        <button
          v-else
          type="button"
          class="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="reinstateSupplier"
        >
          <IconBase name="refresh-cw" :size="16" />
          {{ t('suppliers.reinstate') }}
        </button>
      </div>
    </template>
  </Drawer>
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
import Drawer from '@/components/ui/Drawer.vue'
import SupplierCard from '@/components/pr/SupplierCard.vue'
import RatingStars from '@/components/pr/RatingStars.vue'
import SupplierStatusPill from '@/components/pr/SupplierStatusPill.vue'
import OrderStatusPill from '@/components/pr/OrderStatusPill.vue'
import { useProcureStore } from '@/stores/procure'
import { useUiStore } from '@/stores/ui'
import {
  categoryById,
  daysUntil,
  effectiveOrderStatus,
  expiredDocs,
  orderTotal,
  supplierRatedCount,
  supplierRating,
  supplierVolume,
} from '@/data/query'
import { prImage } from '@/data/mock'
import { formatCurrency, formatDate } from '@/lib/format'
import type { SupplierStatus } from '@/data/types'

const STATUSES: SupplierStatus[] = ['homologado', 'pendente', 'suspenso']

const { t, locale } = useI18n()
usePageTitle(() => t('suppliers.title'))

const procure = useProcureStore()
const ui = useUiStore()

const search = ref('')
const status = ref('all')
const categoryId = ref('all')
const openId = ref<number | null>(null)

const now = new Date()

const rows = computed(() => {
  const term = search.value.trim().toLowerCase()
  return procure.suppliers
    .filter((s) => status.value === 'all' || s.status === status.value)
    .filter((s) => categoryId.value === 'all' || s.categories.includes(Number(categoryId.value)))
    .filter((s) => !term || s.name.toLowerCase().includes(term) || s.cnpj.includes(term))
    .sort((a, b) => a.name.localeCompare(b.name))
})

const filtered = computed(() => search.value !== '' || status.value !== 'all' || categoryId.value !== 'all')
const detail = computed(() => (openId.value !== null ? procure.suppliers.find((s) => s.id === openId.value) : undefined))
const detailOrders = computed(() => (detail.value ? procure.orders.filter((o) => o.supplierId === detail.value!.id) : []))

function clearFilters() {
  search.value = ''
  status.value = 'all'
  categoryId.value = 'all'
}

function approveSupplier() {
  if (!detail.value) return
  procure.setSupplierStatus(detail.value.id, 'homologado')
  ui.notifySuccess(t('suppliers.approved', { name: detail.value.name }))
}

function suspendSupplier() {
  if (!detail.value) return
  procure.setSupplierStatus(detail.value.id, 'suspenso')
  ui.notifyWarning(t('suppliers.suspended', { name: detail.value.name }))
}

function reinstateSupplier() {
  if (!detail.value) return
  procure.setSupplierStatus(detail.value.id, 'pendente')
  ui.notifySuccess(t('suppliers.reinstated', { name: detail.value.name }))
}
</script>
