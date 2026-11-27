<template>
  <form class="space-y-5" @submit.prevent="submit">
    <div class="grid gap-4 sm:grid-cols-3">
      <div class="space-y-1.5">
        <label for="bid-supplier" class="block text-sm font-medium text-heading">{{ t('bid.supplier') }}</label>
        <select
          id="bid-supplier"
          v-model.number="supplierId"
          class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body"
        >
          <option v-for="s in eligible" :key="s.id" :value="s.id">{{ s.name }}</option>
        </select>
        <p class="text-xs text-muted">{{ t('bid.supplierHint') }}</p>
      </div>

      <div class="space-y-1.5">
        <label for="bid-lead" class="block text-sm font-medium text-heading">{{ t('bid.leadDays') }}</label>
        <input
          id="bid-lead"
          v-model.number="leadDays"
          type="number"
          :min="1"
          :max="180"
          class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body"
        />
      </div>

      <div class="space-y-1.5">
        <label for="bid-terms" class="block text-sm font-medium text-heading">{{ t('bid.terms') }}</label>
        <select
          id="bid-terms"
          v-model="terms"
          class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body"
        >
          <option v-for="term in TERMS" :key="term" :value="term">{{ t(`terms.${term}`) }}</option>
        </select>
      </div>
    </div>

    <div class="overflow-x-auto rounded-xl border border-themed">
      <table class="w-full min-w-max text-sm">
        <thead>
          <tr class="border-b border-themed text-xs tracking-wide text-muted uppercase">
            <th class="px-4 py-2.5 text-left">{{ t('bid.item') }}</th>
            <th class="px-4 py-2.5 text-right">{{ t('bid.qty') }}</th>
            <th class="px-4 py-2.5 text-right">{{ t('bid.unitPrice') }}</th>
            <th class="px-4 py-2.5 text-right">{{ t('bid.lineTotal') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="line in quote.lines" :key="line.itemId" class="border-b border-themed last:border-0">
            <td class="px-4 py-3">
              <span class="block font-medium text-heading">{{ itemById(items, line.itemId)?.name ?? '—' }}</span>
              <span class="block text-xs text-muted">{{ itemById(items, line.itemId)?.sku }}</span>
            </td>
            <td class="px-4 py-3 text-right text-body">
              {{ formatNumber(line.qty, locale) }}
              <span class="text-xs text-muted">
                {{ itemById(items, line.itemId) ? t(`units.${itemById(items, line.itemId)!.unit}`, { count: line.qty }, line.qty) : '' }}
              </span>
            </td>
            <td class="px-4 py-3 text-right">
              <input
                type="text"
                inputmode="decimal"
                :value="prices[line.itemId] ?? ''"
                placeholder="0,00"
                class="focus-ring w-28 rounded-lg border border-themed bg-transparent px-2 py-1.5 text-right text-sm text-body placeholder:text-muted"
                @input="prices[line.itemId] = ($event.target as HTMLInputElement).value"
              />
            </td>
            <td class="px-4 py-3 text-right font-medium text-heading">
              {{ rawPrice(line.itemId) > 0 ? formatCurrency(rawPrice(line.itemId) * line.qty, locale) : '—' }}
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr class="border-t border-themed bg-gray-50 dark:bg-gray-900/40">
            <td colspan="3" class="px-4 py-3 text-right text-sm font-semibold text-heading">{{ t('bid.total') }}</td>
            <td class="px-4 py-3 text-right text-base font-bold text-heading">{{ formatCurrency(total, locale) }}</td>
          </tr>
        </tfoot>
      </table>
    </div>

    <p v-if="touched && invalid" class="rounded-lg bg-error-50 px-4 py-2.5 text-sm text-error-600 dark:bg-error-500/15 dark:text-error-500">
      {{ t('bid.error') }}
    </p>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p class="text-xs text-muted">{{ t('bid.partialHint', { covered: parsed.length, total: quote.lines.length }) }}</p>
      <button
        type="submit"
        class="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600"
      >
        <IconBase name="send" :size="16" />
        {{ t('bid.submit') }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { itemById } from '@/data/query'
import { TERMS } from '@/data/mock'
import { formatCurrency, formatNumber } from '@/lib/format'
import type { Item, Quote, Supplier } from '@/data/types'

/**
 * O formulário do portal do fornecedor. A proposta enviada aqui entra na
 * cotação e aparece no mapa comparativo da área de compras.
 */
const props = defineProps<{
  quote: Quote
  items: Item[]
  /** Fornecedores que podem enviar proposta — suspensos não entram. */
  suppliers: Supplier[]
}>()

const emit = defineEmits<{
  submit: [data: { supplierId: number; leadDays: number; terms: string; prices: { itemId: number; unitPrice: number }[] }]
}>()

const { t, locale } = useI18n()

const eligible = computed(() => props.suppliers.filter((s) => s.status !== 'suspenso'))

const supplierId = ref(eligible.value[0]?.id ?? 0)
const leadDays = ref(15)
const terms = ref<string>('d28')
const prices = reactive<Record<number, string>>({})
const touched = ref(false)

function rawPrice(itemId: number): number {
  return Number(String(prices[itemId] ?? '').replace(',', '.')) || 0
}

const parsed = computed(() =>
  props.quote.lines
    .map((l) => ({ itemId: l.itemId, unitPrice: rawPrice(l.itemId) }))
    .filter((p) => p.unitPrice > 0)
)

const total = computed(() =>
  parsed.value.reduce((s, p) => {
    const line = props.quote.lines.find((l) => l.itemId === p.itemId)
    return s + p.unitPrice * (line?.qty ?? 0)
  }, 0)
)

const invalid = computed(() => parsed.value.length === 0 || supplierId.value === 0)

function submit() {
  touched.value = true
  if (invalid.value) return
  emit('submit', { supplierId: supplierId.value, leadDays: leadDays.value, terms: terms.value, prices: parsed.value })
  Object.keys(prices).forEach((k) => delete prices[Number(k)])
  touched.value = false
}
</script>
