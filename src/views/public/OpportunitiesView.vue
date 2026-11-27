<template>
  <section class="relative overflow-hidden bg-gradient-to-br from-brand-600 to-brand-700">
    <div class="absolute inset-0 opacity-25">
      <div class="absolute -top-20 -right-16 h-80 w-80 rounded-full bg-white/25 blur-3xl" />
    </div>
    <div class="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 class="text-title-sm font-bold text-white sm:text-title-md">{{ t('opportunities.title') }}</h1>
      <p class="mt-3 max-w-2xl text-base text-white/85">{{ t('opportunities.subtitle') }}</p>
    </div>
  </section>

  <section class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <FilterBar :search="search" :search-placeholder="t('opportunities.searchPlaceholder')" @update:search="search = $event">
      <FilterSelect :value="categoryId" :label="t('common.category')" @update:value="categoryId = $event">
        <option value="0">{{ t('common.all') }}</option>
        <option v-for="c in procure.categories" :key="c.id" :value="String(c.id)">{{ c.name }}</option>
      </FilterSelect>
      <template #action>
        <span class="text-sm text-muted">{{ t('opportunities.showing', { count: list.length }) }}</span>
      </template>
    </FilterBar>

    <EmptyState
      v-if="list.length === 0"
      icon="scale"
      :title="t('opportunities.emptyTitle')"
      :description="cleared ? t('opportunities.emptyDesc') : t('opportunities.emptyFiltered')"
    >
      <template v-if="!cleared" #action>
        <button
          type="button"
          class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="clearFilters"
        >
          {{ t('common.clearFilters') }}
        </button>
      </template>
    </EmptyState>

    <div v-else class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="q in list"
        :key="q.id"
        class="surface-card flex flex-col rounded-2xl border p-5 transition hover:shadow-theme-md"
      >
        <div class="flex items-start justify-between gap-3">
          <span class="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
            <IconBase v-if="categoryById(procure.categories, q.categoryId)" :name="categoryById(procure.categories, q.categoryId)!.icon" :size="12" />
            {{ categoryById(procure.categories, q.categoryId)?.name ?? '—' }}
          </span>
          <span
            :class="`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              daysUntil(q.closesAt, now) <= 3
                ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
                : 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400'
            }`"
          >
            <IconBase name="clock" :size="11" :stroke-width="2.4" />
            {{ t('opportunities.daysLeft', { count: Math.max(0, daysUntil(q.closesAt, now)) }, Math.max(0, daysUntil(q.closesAt, now))) }}
          </span>
        </div>

        <h2 class="mt-4 text-base font-semibold text-heading">{{ q.title }}</h2>
        <p class="mt-1 text-xs text-muted">{{ q.code }}</p>

        <ul class="mt-4 space-y-1.5 text-xs text-muted">
          <li v-for="l in q.lines.slice(0, 3)" :key="l.itemId" class="flex items-start gap-2">
            <IconBase name="package" :size="13" class-name="mt-0.5 shrink-0" />
            <span class="min-w-0">
              {{ itemById(procure.items, l.itemId)?.name ?? '—' }} — {{ formatNumber(l.qty, locale) }}
              {{ itemById(procure.items, l.itemId) ? t(`units.${itemById(procure.items, l.itemId)!.unit}`, { count: l.qty }, l.qty) : '' }}
            </span>
          </li>
          <li v-if="q.lines.length > 3" class="pl-5 text-brand-600 dark:text-brand-400">
            {{ t('opportunities.moreItems', { count: q.lines.length - 3 }, q.lines.length - 3) }}
          </li>
        </ul>

        <div class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-themed pt-4 text-xs text-muted">
          <span>{{ t('opportunities.closesOn', { date: formatDate(q.closesAt, locale) }) }}</span>
          <span>{{ t('opportunities.responded', { count: respondedCount(q) }, respondedCount(q)) }}</span>
        </div>

        <RouterLink
          :to="`/oportunidade/${q.slug}`"
          class="mt-4 flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {{ t('opportunities.open') }}
          <IconBase name="arrow-right" :size="16" />
        </RouterLink>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import { useProcureStore } from '@/stores/procure'
import { categoryById, daysUntil, itemById, publicOpportunities, respondedCount } from '@/data/query'
import { formatDate, formatNumber } from '@/lib/format'

const { t, locale } = useI18n()
usePageTitle(() => t('opportunities.title'))

const procure = useProcureStore()

const search = ref('')
const categoryId = ref('0')

// Uma âncora de "agora" para a lista inteira — o prazo de todos os cartões
// é medido contra o mesmo instante.
const now = new Date()

const list = computed(() => {
  const term = search.value.trim().toLowerCase()
  return publicOpportunities(procure.quotes, now)
    .filter((q) => categoryId.value === '0' || q.categoryId === Number(categoryId.value))
    .filter((q) => !term || q.title.toLowerCase().includes(term) || q.code.toLowerCase().includes(term))
})

const cleared = computed(() => search.value === '' && categoryId.value === '0')

function clearFilters() {
  search.value = ''
  categoryId.value = '0'
}
</script>
