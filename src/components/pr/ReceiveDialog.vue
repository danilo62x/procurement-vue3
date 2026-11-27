<template>
  <ModalBase
    v-if="order && progress"
    :open="open"
    :title="t('receive.title')"
    :subtitle="t('receive.subtitle', { code: order.code, date: formatDate(order.dueAt, locale) })"
    size="lg"
    @close="emit('close')"
  >
    <div class="space-y-4">
      <div class="overflow-x-auto">
        <table class="w-full min-w-max text-sm">
          <thead>
            <tr class="border-b border-themed text-xs tracking-wide text-muted uppercase">
              <th class="px-2 py-2 text-left">{{ t('receive.item') }}</th>
              <th class="px-2 py-2 text-right">{{ t('receive.ordered') }}</th>
              <th class="px-2 py-2 text-right">{{ t('receive.already') }}</th>
              <th class="px-2 py-2 text-right">{{ t('receive.pending') }}</th>
              <th class="px-2 py-2 text-right">{{ t('receive.now') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in progress.rows" :key="row.itemId" class="border-b border-themed last:border-0">
              <td class="px-2 py-2.5">
                <span class="block font-medium text-heading">{{ itemById(items, row.itemId)?.name ?? '—' }}</span>
                <span class="block text-xs text-muted">{{ itemById(items, row.itemId)?.sku }}</span>
              </td>
              <td class="px-2 py-2.5 text-right text-body">{{ formatNumber(row.ordered, locale) }}</td>
              <td class="px-2 py-2.5 text-right text-body">{{ formatNumber(row.received, locale) }}</td>
              <td :class="`px-2 py-2.5 text-right font-medium ${row.pending > 0 ? 'text-warning-600 dark:text-warning-500' : 'text-success-600'}`">
                {{ formatNumber(row.pending, locale) }}
              </td>
              <td class="px-2 py-2.5 text-right">
                <input
                  type="number"
                  :min="0"
                  :max="row.pending"
                  :disabled="row.pending === 0"
                  :value="entries[row.itemId] ?? 0"
                  class="focus-ring w-24 rounded-lg border border-themed bg-transparent px-2 py-1.5 text-right text-sm text-body disabled:opacity-40"
                  @input="onEntryInput(row.itemId, row.pending, $event)"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p class="flex items-start gap-2 rounded-lg bg-brand-50 px-4 py-3 text-xs text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
        <IconBase name="info" :size="14" class-name="mt-0.5" />
        {{ t('receive.hint') }}
      </p>
    </div>

    <template #footer>
      <button
        type="button"
        class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="emit('close')"
      >
        {{ t('common.cancel') }}
      </button>
      <button
        type="button"
        :disabled="total <= 0"
        class="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
        @click="submit"
      >
        <IconBase name="inbox" :size="16" />
        {{ t('receive.confirm') }}
      </button>
    </template>
  </ModalBase>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import { itemById, orderProgress } from '@/data/query'
import { formatDate, formatNumber } from '@/lib/format'
import type { Item, Order } from '@/data/types'

/**
 * Recebimento parcial: cada linha só aceita até o saldo em aberto, e o pedido
 * só vira `recebido` quando todas as linhas fecham a quantidade.
 */
const props = defineProps<{
  open: boolean
  order: Order | null
  items: Item[]
}>()

const emit = defineEmits<{ close: []; confirm: [entries: { itemId: number; qty: number }[]] }>()

const { t, locale } = useI18n()

const entries = reactive<Record<number, number>>({})

const progress = computed(() => (props.order ? orderProgress(props.order) : null))

watch(
  () => [props.open, props.order?.id],
  () => {
    if (props.open && progress.value) {
      // Sugere o saldo em aberto: o caso comum é receber o que falta.
      Object.keys(entries).forEach((k) => delete entries[Number(k)])
      progress.value.rows.forEach((r) => {
        entries[r.itemId] = r.pending
      })
    }
  },
  { immediate: true }
)

const total = computed(() => Object.values(entries).reduce((s, v) => s + (v || 0), 0))

function onEntryInput(itemId: number, pending: number, e: Event) {
  const raw = Number((e.target as HTMLInputElement).value) || 0
  entries[itemId] = Math.max(0, Math.min(pending, raw))
}

function submit() {
  if (!progress.value) return
  emit(
    'confirm',
    progress.value.rows
      .map((r) => ({ itemId: r.itemId, qty: Math.min(entries[r.itemId] || 0, r.pending) }))
      .filter((e) => e.qty > 0)
  )
}
</script>
