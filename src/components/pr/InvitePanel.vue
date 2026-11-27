<template>
  <div class="space-y-6">
    <div>
      <p class="mb-3 text-sm font-semibold text-heading">{{ t('invite.invitedTitle', { count: invited.length }, invited.length) }}</p>
      <p v-if="invited.length === 0" class="rounded-lg border border-dashed border-themed px-4 py-5 text-center text-xs text-muted">
        {{ t('invite.invitedEmpty') }}
      </p>
      <ul v-else class="space-y-2">
        <li
          v-for="s in invited"
          :key="s.id"
          class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-themed px-3 py-2.5"
        >
          <div class="min-w-0">
            <p class="truncate text-sm font-medium text-heading">{{ s.name }}</p>
            <p class="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
              <SupplierStatusPill :status="s.status" />
              <span :class="responded(s.id) ? 'text-success-600 dark:text-success-500' : 'text-warning-600 dark:text-warning-500'">
                {{ responded(s.id) ? t('invite.responded') : t('invite.waiting') }}
              </span>
            </p>
          </div>
          <button
            v-if="!disabled"
            type="button"
            class="flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-error-600 transition hover:bg-error-50 dark:hover:bg-error-500/10"
            @click="emit('remove', s.id)"
          >
            <IconBase name="x" :size="13" />
            {{ t('invite.remove') }}
          </button>
        </li>
      </ul>
    </div>

    <div v-if="!disabled">
      <p class="mb-3 text-sm font-semibold text-heading">{{ t('invite.addTitle') }}</p>
      <div class="relative mb-3">
        <span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
          <IconBase name="search" :size="16" />
        </span>
        <input
          v-model="search"
          :placeholder="t('invite.searchPlaceholder')"
          class="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pr-3 pl-9 text-sm text-body"
        />
      </div>

      <EmptyState v-if="candidates.length === 0" icon="handshake" :title="t('invite.emptyTitle')" :description="t('invite.emptyDesc')" />
      <ul v-else class="max-h-80 space-y-2 overflow-y-auto pr-1">
        <li
          v-for="s in candidates"
          :key="s.id"
          class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-themed px-3 py-2.5"
        >
          <div class="min-w-0">
            <p class="truncate text-sm font-medium text-heading">{{ s.name }}</p>
            <p class="mt-0.5 flex flex-wrap items-center gap-2">
              <SupplierStatusPill :status="s.status" />
              <RatingStars :value="supplierRating(s.id, orders, now)" :count="supplierRatedCount(s.id, orders, now)" :size="13" />
            </p>
            <p v-if="blockOf(s)" class="mt-1 text-xs font-medium text-error-600 dark:text-error-500">
              {{ t(`invite.block.${blockOf(s)}`, { name: s.name }) }}
            </p>
          </div>
          <button
            type="button"
            :disabled="Boolean(blockOf(s))"
            class="flex h-8 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-xs font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
            @click="emit('invite', s.id)"
          >
            <IconBase name="plus" :size="13" />
            {{ t('invite.add') }}
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import SupplierStatusPill from './SupplierStatusPill.vue'
import RatingStars from './RatingStars.vue'
import { inviteBlock, supplierRatedCount, supplierRating, type InviteBlock } from '@/data/query'
import type { Order, Quote, Supplier } from '@/data/types'

/**
 * Convite de fornecedores para a rodada. Fornecedor suspenso aparece na lista
 * com o botão travado e o motivo escrito — em vez de sumir sem explicação.
 */
const props = defineProps<{
  quote: Quote
  suppliers: Supplier[]
  orders: Order[]
  disabled?: boolean
}>()

const emit = defineEmits<{ invite: [supplierId: number]; remove: [supplierId: number] }>()

const { t } = useI18n()
const search = ref('')
const now = new Date()

const invited = computed(() =>
  props.quote.supplierIds
    .map((id) => props.suppliers.find((s) => s.id === id))
    .filter((s): s is Supplier => Boolean(s))
)

function responded(supplierId: number): boolean {
  return props.quote.bids.some((b) => b.supplierId === supplierId)
}

function blockOf(s: Supplier): InviteBlock {
  return inviteBlock(s, props.quote)
}

const candidates = computed(() => {
  const term = search.value.trim().toLowerCase()
  return props.suppliers
    .filter((s) => !props.quote.supplierIds.includes(s.id))
    .filter((s) => s.categories.includes(props.quote.categoryId) || s.status === 'suspenso')
    .filter((s) => !term || s.name.toLowerCase().includes(term) || s.cnpj.includes(term))
    .sort((a, b) => {
      if (a.status === 'suspenso' && b.status !== 'suspenso') return 1
      if (b.status === 'suspenso' && a.status !== 'suspenso') return -1
      return a.name.localeCompare(b.name)
    })
})
</script>
