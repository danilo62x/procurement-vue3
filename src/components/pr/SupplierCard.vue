<template>
  <article class="surface-card flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md">
    <div class="relative h-28 w-full">
      <img :src="prImage(supplier.seeds[0], 640, 240)" alt="" loading="lazy" class="h-full w-full object-cover" />
      <span class="absolute top-3 right-3">
        <SupplierStatusPill :status="supplier.status" />
      </span>
    </div>

    <div class="flex flex-1 flex-col p-5">
      <h3 class="text-base font-semibold text-heading">{{ supplier.name }}</h3>
      <p class="mt-0.5 text-xs text-muted">CNPJ {{ supplier.cnpj }} · {{ supplier.contact.city }}/{{ supplier.contact.state }}</p>

      <div class="mt-3 flex flex-wrap gap-1.5">
        <template v-for="id in supplier.categories" :key="id">
          <span
            v-if="categoryById(categories, id)"
            class="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
          >
            <IconBase :name="categoryById(categories, id)!.icon" :size="11" />
            {{ categoryById(categories, id)!.name }}
          </span>
        </template>
      </div>

      <div class="mt-4 space-y-2 text-xs text-muted">
        <p class="flex items-center justify-between gap-2">
          <span>{{ t('suppliers.rating') }}</span>
          <RatingStars :value="rating" :count="ratedCount" :size="14" />
        </p>
        <p class="flex items-center justify-between gap-2">
          <span>{{ t('suppliers.volume') }}</span>
          <span class="font-semibold text-heading">{{ formatCurrency(volume, locale) }}</span>
        </p>
        <p class="flex items-center justify-between gap-2">
          <span>{{ t('suppliers.since') }}</span>
          <span class="text-body">{{ formatDate(supplier.since, locale) }}</span>
        </p>
      </div>

      <p
        v-if="expired.length > 0"
        class="mt-3 flex items-start gap-1.5 rounded-lg bg-error-50 px-3 py-2 text-[11px] font-medium text-error-600 dark:bg-error-500/15 dark:text-error-500"
      >
        <IconBase name="alert-triangle" :size="13" class-name="mt-px" />
        {{ t('suppliers.expiredDocs', { count: expired.length, list: expired.map((k) => t(`docs.${k}`)).join(', ') }, expired.length) }}
      </p>

      <button
        v-if="onOpen"
        type="button"
        class="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="onOpen"
      >
        <IconBase name="eye" :size="16" />
        {{ t('suppliers.open') }}
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import SupplierStatusPill from './SupplierStatusPill.vue'
import RatingStars from './RatingStars.vue'
import { categoryById, expiredDocs } from '@/data/query'
import { prImage } from '@/data/mock'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Category, Supplier } from '@/data/types'

const props = defineProps<{
  supplier: Supplier
  categories: Category[]
  rating: number | null
  ratedCount: number
  volume: number
  now: Date
  onOpen?: () => void
}>()

const { t, locale } = useI18n()

const expired = computed(() => expiredDocs(props.supplier, props.now))
</script>
