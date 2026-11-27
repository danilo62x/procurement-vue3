<template>
  <div v-if="!quote || !quote.publicCall" class="mx-auto max-w-3xl px-4 py-24 sm:px-6 lg:px-8">
    <EmptyState icon="scale" :title="t('opportunities.notFound')" :description="t('opportunities.notFoundDesc')">
      <template #action>
        <RouterLink to="/oportunidades" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
          {{ t('opportunities.backToList') }}
        </RouterLink>
      </template>
    </EmptyState>
  </div>

  <div v-else class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
    <Breadcrumb
      :items="[
        { label: t('nav.home'), href: '/' },
        { label: t('nav.opportunities'), href: '/oportunidades' },
        { label: quote.code },
      ]"
    />

    <header class="mt-4">
      <div class="flex flex-wrap items-center gap-2">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
          <IconBase v-if="cat" :name="cat.icon" :size="12" />
          {{ cat?.name ?? '—' }}
        </span>
        <span
          :class="`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            closed
              ? 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
              : left <= 3
                ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
                : 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
          }`"
        >
          <IconBase name="clock" :size="11" :stroke-width="2.4" />
          {{ closed ? t('opportunities.closed') : t('opportunities.daysLeft', { count: Math.max(0, left) }, Math.max(0, left)) }}
        </span>
      </div>
      <h1 class="mt-3 text-title-sm font-bold text-heading">{{ quote.title }}</h1>
      <p class="mt-2 text-sm text-muted">
        {{ quote.code }} · {{ t('opportunities.openedOn', { date: formatDate(quote.openedAt, locale) }) }} ·
        {{ t('opportunities.closesOn', { date: formatDate(quote.closesAt, locale) }) }}
      </p>
    </header>

    <div class="mt-8 grid gap-6 lg:grid-cols-3">
      <div class="lg:col-span-2">
        <div class="surface-card overflow-hidden rounded-2xl border">
          <h2 class="border-b border-themed px-5 py-4 text-sm font-semibold text-heading">
            {{ t('opportunities.itemsTitle', { count: quote.lines.length }, quote.lines.length) }}
          </h2>
          <div class="overflow-x-auto">
            <table class="w-full min-w-max text-sm">
              <thead>
                <tr class="border-b border-themed text-xs tracking-wide text-muted uppercase">
                  <th class="px-5 py-2.5 text-left">{{ t('opportunities.item') }}</th>
                  <th class="px-5 py-2.5 text-left">{{ t('opportunities.sku') }}</th>
                  <th class="px-5 py-2.5 text-right">{{ t('opportunities.qty') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="l in quote.lines" :key="l.itemId" class="border-b border-themed last:border-0">
                  <td class="px-5 py-3 font-medium text-heading">{{ itemById(procure.items, l.itemId)?.name ?? '—' }}</td>
                  <td class="px-5 py-3 text-muted">{{ itemById(procure.items, l.itemId)?.sku ?? '—' }}</td>
                  <td class="px-5 py-3 text-right text-body">
                    {{ formatNumber(l.qty, locale) }}
                    <span class="text-xs text-muted">
                      {{ itemById(procure.items, l.itemId) ? t(`units.${itemById(procure.items, l.itemId)!.unit}`, { count: l.qty }, l.qty) : '' }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="surface-card mt-6 rounded-2xl border p-5">
          <h2 class="text-sm font-semibold text-heading">{{ t('opportunities.conditionsTitle') }}</h2>
          <ul class="mt-4 space-y-3">
            <li v-for="c in CONDITIONS" :key="c" class="flex gap-3">
              <IconBase name="check-circle" :size="16" class-name="mt-0.5 shrink-0 text-success-500" />
              <div>
                <p class="text-sm font-medium text-heading">{{ t(`opportunities.conditions.${c}.title`) }}</p>
                <p class="text-xs text-muted">{{ t(`opportunities.conditions.${c}.desc`) }}</p>
              </div>
            </li>
          </ul>
        </div>

        <div class="surface-card mt-6 rounded-2xl border p-5">
          <h2 class="text-sm font-semibold text-heading">{{ t('bid.formTitle') }}</h2>
          <p class="mt-1 mb-5 text-xs text-muted">{{ t('bid.formSubtitle') }}</p>

          <p v-if="closed" class="rounded-lg bg-gray-100 px-4 py-3 text-sm text-muted dark:bg-gray-800">{{ t('bid.closed') }}</p>
          <BidForm v-else :quote="quote" :items="procure.items" :suppliers="eligible" @submit="onSubmitBid" />
        </div>
      </div>

      <aside class="space-y-6">
        <div class="surface-card rounded-2xl border p-5">
          <h2 class="text-sm font-semibold text-heading">{{ t('opportunities.summary') }}</h2>
          <dl class="mt-4 space-y-3 text-sm">
            <div class="flex items-center justify-between gap-2">
              <dt class="text-muted">{{ t('opportunities.responded', { count: respondedCount(quote) }, respondedCount(quote)) }}</dt>
              <dd class="font-semibold text-heading">{{ respondedCount(quote) }}</dd>
            </div>
            <div class="flex items-center justify-between gap-2">
              <dt class="text-muted">{{ t('opportunities.itemsCount') }}</dt>
              <dd class="font-semibold text-heading">{{ quote.lines.length }}</dd>
            </div>
            <div class="flex items-center justify-between gap-2">
              <dt class="text-muted">{{ t('opportunities.deadline') }}</dt>
              <dd class="font-semibold text-heading">{{ formatDate(quote.closesAt, locale) }}</dd>
            </div>
          </dl>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h2 class="text-sm font-semibold text-heading">{{ t('opportunities.buyerTitle') }}</h2>
          <p class="mt-3 text-sm font-medium text-heading">{{ COMPANY.legalName }}</p>
          <p class="mt-1 text-xs text-muted">CNPJ {{ COMPANY.cnpj }}</p>
          <p class="mt-3 text-xs text-muted">{{ COMPANY.address }}</p>
          <p class="mt-3 text-xs text-muted">{{ COMPANY.email }}</p>
          <p class="text-xs text-muted">{{ COMPANY.phone }}</p>
        </div>

        <div class="rounded-2xl border border-themed bg-brand-50 p-5 dark:bg-brand-500/10">
          <IconBase name="shield-check" :size="20" class-name="text-brand-500" />
          <p class="mt-3 text-sm font-semibold text-heading">{{ t('opportunities.integrityTitle') }}</p>
          <p class="mt-1 text-xs text-muted">{{ t('opportunities.integrityDesc') }}</p>
          <RouterLink to="/politica" class="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">
            {{ t('nav.policy') }}
            <IconBase name="arrow-right" :size="13" />
          </RouterLink>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Breadcrumb from '@/components/ui/Breadcrumb.vue'
import BidForm from '@/components/pr/BidForm.vue'
import { useProcureStore } from '@/stores/procure'
import { useUiStore } from '@/stores/ui'
import { categoryById, daysUntil, itemById, quoteBySlug, respondedCount } from '@/data/query'
import { COMPANY } from '@/data/mock'
import { formatDate, formatNumber } from '@/lib/format'

const CONDITIONS = ['freight', 'invoice', 'warranty', 'sample'] as const

const { t, locale } = useI18n()
const route = useRoute()
const procure = useProcureStore()
const ui = useUiStore()

const slug = computed(() => (route.params.slug as string) ?? '')
const quote = computed(() => quoteBySlug(procure.quotes, slug.value))
const now = new Date()

usePageTitle(() => (quote.value ? quote.value.title : t('opportunities.notFound')))

const cat = computed(() => (quote.value ? categoryById(procure.categories, quote.value.categoryId) : undefined))
const left = computed(() => (quote.value ? daysUntil(quote.value.closesAt, now) : 0))
const closed = computed(() => !quote.value || quote.value.status !== 'aberta' || left.value < 0)
const eligible = computed(() =>
  quote.value ? procure.suppliers.filter((s) => s.categories.includes(quote.value!.categoryId) && s.status !== 'suspenso') : []
)

function onSubmitBid(data: { supplierId: number; leadDays: number; terms: string; prices: { itemId: number; unitPrice: number }[] }) {
  if (!quote.value) return
  const res = procure.submitBid(quote.value.id, data)
  if (res.ok) {
    ui.notifySuccess(t('bid.success'))
    return
  }
  if (res.reason === 'suspenso') {
    ui.notifyError(t('invite.block.suspenso', { name: res.supplier }))
    return
  }
  ui.notifyError(t('bid.error'))
}
</script>
