<template>
  <ModalBase :open="open" :title="t('winner.title')" :subtitle="supplier?.name" size="lg" @close="emit('close')">
    <div class="space-y-5">
      <div class="grid gap-3 sm:grid-cols-3">
        <div class="rounded-xl border border-themed p-3">
          <p class="text-xs text-muted">{{ t('winner.chosenTotal') }}</p>
          <p class="mt-1 text-lg font-bold text-heading">
            {{ column?.complete ? formatCurrency(column.total, locale) : t('map.incompleteTotal') }}
          </p>
        </div>
        <div class="rounded-xl border border-themed p-3">
          <p class="text-xs text-muted">{{ t('winner.cheapestTotal') }}</p>
          <p class="mt-1 text-lg font-bold text-heading">{{ map.cheapestTotal !== null ? formatCurrency(map.cheapestTotal, locale) : '—' }}</p>
          <p class="mt-0.5 text-xs text-muted">{{ cheapest?.name ?? '—' }}</p>
        </div>
        <div class="rounded-xl border border-themed p-3">
          <p class="text-xs text-muted">{{ t('winner.leadTerms') }}</p>
          <p class="mt-1 text-sm font-semibold text-heading">{{ t('map.lead', { count: column?.leadDays ?? 0 }, column?.leadDays ?? 0) }}</p>
          <p class="mt-0.5 text-xs text-muted">{{ column?.terms ? t(`terms.${column.terms}`) : t('map.noTerms') }}</p>
        </div>
      </div>

      <p
        v-if="isCheapest"
        class="flex items-start gap-2 rounded-lg bg-success-50 px-4 py-3 text-sm text-success-700 dark:bg-success-500/15 dark:text-success-500"
      >
        <IconBase name="check-circle" :size="16" class-name="mt-0.5" />
        {{ t('winner.cheapestHint') }}
      </p>
      <p v-else class="flex items-start gap-2 rounded-lg bg-warning-50 px-4 py-3 text-sm text-warning-700 dark:bg-warning-500/15 dark:text-warning-500">
        <IconBase name="alert-triangle" :size="16" class-name="mt-0.5" />
        {{ extra !== null ? t('winner.notCheapestHint', { value: formatCurrency(extra, locale) }) : t('winner.notCheapestHintPlain') }}
      </p>

      <div class="space-y-1.5">
        <label for="winner-note" class="block text-sm font-medium text-heading">
          {{ needsNote ? t('winner.noteRequired') : t('winner.noteOptional') }}
        </label>
        <textarea
          id="winner-note"
          v-model="note"
          rows="3"
          :placeholder="t('winner.notePlaceholder')"
          :class="`focus-ring w-full rounded-lg border bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted ${
            touched && missing ? 'border-error-500' : 'border-themed'
          }`"
          @blur="touched = true"
        />
        <p v-if="touched && missing" class="text-xs text-error-500">{{ t('winner.noteError') }}</p>
      </div>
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
        class="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="submit"
      >
        <IconBase name="trophy" :size="16" />
        {{ t('winner.confirm') }}
      </button>
    </template>
  </ModalBase>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import { comparisonMap, supplierById } from '@/data/query'
import { formatCurrency } from '@/lib/format'
import type { Quote, Supplier } from '@/data/types'

/**
 * Escolha do vencedor. A justificativa só é obrigatória quando o escolhido
 * não é o de menor total — a validação segue a mesma regra da store.
 */
const props = defineProps<{
  open: boolean
  quote: Quote
  suppliers: Supplier[]
  supplierId: number | null
}>()

const emit = defineEmits<{ close: []; confirm: [supplierId: number, note: string] }>()

const { t, locale } = useI18n()
const note = ref('')
const touched = ref(false)

watch(
  () => [props.open, props.supplierId],
  () => {
    if (props.open) {
      note.value = ''
      touched.value = false
    }
  }
)

const map = computed(() => comparisonMap(props.quote))
const column = computed(() => map.value.columns.find((c) => c.supplierId === props.supplierId))
const supplier = computed(() => supplierById(props.suppliers, props.supplierId))
const cheapest = computed(() => supplierById(props.suppliers, map.value.cheapestSupplierId))

const isCheapest = computed(() => map.value.cheapestSupplierId !== null && map.value.cheapestSupplierId === props.supplierId)
const needsNote = computed(() => !isCheapest.value)
const missing = computed(() => needsNote.value && !note.value.trim())
const extra = computed(() =>
  column.value && map.value.cheapestTotal !== null && column.value.complete ? column.value.total - map.value.cheapestTotal : null
)

function submit() {
  touched.value = true
  if (missing.value || props.supplierId === null) return
  emit('confirm', props.supplierId, note.value)
}
</script>
