<template>
  <ModalBase :open="open" :title="t('requests.dialogTitle')" :subtitle="t('requests.dialogSubtitle')" size="xl" @close="emit('close')">
    <div class="grid gap-6 lg:grid-cols-2">
      <!-- Catálogo -->
      <div>
        <p class="mb-3 text-sm font-semibold text-heading">{{ t('requests.catalog') }}</p>
        <div class="mb-3 flex flex-col gap-2 sm:flex-row">
          <div class="relative flex-1">
            <span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
              <IconBase name="search" :size="16" />
            </span>
            <input
              v-model="search"
              :placeholder="t('requests.searchItem')"
              class="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pr-3 pl-9 text-sm text-body"
            />
          </div>
          <select
            v-model.number="categoryId"
            class="focus-ring rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
          >
            <option :value="0">{{ t('common.all') }}</option>
            <option v-for="c in procure.categories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>

        <EmptyState v-if="catalog.length === 0" icon="package" :title="t('requests.noItems')" :description="t('requests.noItemsDesc')" />
        <ul v-else class="max-h-72 space-y-1.5 overflow-y-auto pr-1">
          <li
            v-for="item in catalog"
            :key="item.id"
            class="flex items-center justify-between gap-3 rounded-lg border border-themed px-3 py-2"
          >
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-heading">{{ item.name }}</p>
              <p class="text-xs text-muted">
                {{ item.sku }} · {{ formatCurrency(item.refPrice, locale) }} / {{ t(`units.${item.unit}`, { count: 1 }, 1) }}
              </p>
            </div>
            <button
              type="button"
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-500 text-white transition hover:bg-brand-600"
              :aria-label="t('requests.addItem')"
              @click="cart.add(item.id, 1)"
            >
              <IconBase name="plus" :size="15" />
            </button>
          </li>
        </ul>
      </div>

      <!-- Requisição -->
      <div class="space-y-4">
        <div>
          <p class="mb-3 text-sm font-semibold text-heading">{{ t('requests.linesTitle', { count: cart.lines.length }, cart.lines.length) }}</p>
          <p v-if="cart.lines.length === 0" class="rounded-lg border border-dashed border-themed px-4 py-6 text-center text-xs text-muted">
            {{ t('requests.linesEmpty') }}
          </p>
          <ul v-else class="max-h-52 space-y-1.5 overflow-y-auto pr-1">
            <li v-for="l in cart.lines" :key="l.itemId" class="flex items-center gap-2 rounded-lg border border-themed px-3 py-2">
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium text-heading">{{ itemById(procure.items, l.itemId)?.name ?? '—' }}</p>
                <p class="text-xs text-muted">{{ formatCurrency((itemById(procure.items, l.itemId)?.refPrice ?? 0) * l.qty, locale) }}</p>
              </div>
              <input
                type="number"
                :min="1"
                :value="l.qty"
                class="focus-ring w-20 rounded-lg border border-themed bg-transparent px-2 py-1.5 text-right text-sm text-body"
                @input="cart.setQty(l.itemId, Math.max(1, Number(($event.target as HTMLInputElement).value) || 1))"
              />
              <button type="button" class="text-gray-400 transition hover:text-error-500" :aria-label="t('common.delete')" @click="cart.remove(l.itemId)">
                <IconBase name="trash" :size="16" />
              </button>
            </li>
          </ul>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label for="rq-cc" class="block text-sm font-medium text-heading">{{ t('requests.costCenter') }}</label>
            <select
              id="rq-cc"
              v-model.number="costCenterModel"
              class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body"
            >
              <option v-for="c in procure.costCenters" :key="c.id" :value="c.id">{{ c.code }} · {{ c.name }}</option>
            </select>
          </div>
          <div class="space-y-1.5">
            <label for="rq-date" class="block text-sm font-medium text-heading">{{ t('requests.neededBy') }}</label>
            <input
              id="rq-date"
              type="date"
              :value="cart.neededBy.slice(0, 10)"
              class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body"
              @input="cart.setNeededBy(($event.target as HTMLInputElement).value)"
            />
          </div>
        </div>

        <div class="space-y-1.5">
          <label for="rq-just" class="block text-sm font-medium text-heading">{{ t('requests.justification') }}</label>
          <textarea
            id="rq-just"
            rows="3"
            :value="cart.justification"
            :placeholder="t('requests.justificationPlaceholder')"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted"
            @input="cart.setJustification(($event.target as HTMLTextAreaElement).value)"
          />
        </div>

        <div class="rounded-xl border border-themed p-4">
          <div class="flex items-baseline justify-between gap-2">
            <span class="text-sm text-muted">{{ t('requests.estimated') }}</span>
            <span class="text-lg font-bold text-heading">{{ formatCurrency(value, locale) }}</span>
          </div>
          <p class="mt-2 text-xs text-muted">
            {{ t('requests.chainPreview', { roles: chain.map((r) => t(`roles.${r}`)).join(' → ') }) }}
          </p>
          <p
            v-if="willExceed && budget"
            class="mt-3 flex items-start gap-2 rounded-lg bg-warning-50 px-3 py-2 text-xs font-medium text-warning-700 dark:bg-warning-500/15 dark:text-warning-500"
          >
            <IconBase name="alert-triangle" :size="14" class-name="mt-px" />
            {{ t('requests.budgetWarning', { code: costCenter?.code ?? '', value: formatCurrency(budget.committed + value - budget.budget, locale) }) }}
          </p>
        </div>
      </div>
    </div>

    <template #footer>
      <button
        type="button"
        :disabled="invalid"
        class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-gray-800"
        @click="emit('submit', false)"
      >
        {{ t('requests.saveDraft') }}
      </button>
      <button
        type="button"
        :disabled="invalid"
        class="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
        @click="emit('submit', true)"
      >
        <IconBase name="send" :size="16" />
        {{ t('requests.sendForApproval') }}
      </button>
    </template>
  </ModalBase>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { useCartStore } from '@/stores/cart'
import { useProcureStore } from '@/stores/procure'
import { budgetState, itemById, requiredRoles } from '@/data/query'
import { formatCurrency } from '@/lib/format'

/**
 * A requisição em digitação. Fica no store `pr-cart` — dá para fechar o modal,
 * navegar e voltar sem perder a lista. O valor estimado usa o preço de
 * referência do item, que é o mesmo número que decide a alçada.
 */
defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: []; submit: [submitForApproval: boolean] }>()

const { t, locale } = useI18n()
const search = ref('')
const categoryId = ref(0)

const procure = useProcureStore()
const cart = useCartStore()

const costCenterModel = computed({
  get: () => cart.costCenterId,
  set: (v: number) => cart.setCostCenter(v),
})

const catalog = computed(() => {
  const term = search.value.trim().toLowerCase()
  return procure.items
    .filter((i) => categoryId.value === 0 || i.categoryId === categoryId.value)
    .filter((i) => !term || i.name.toLowerCase().includes(term) || i.sku.toLowerCase().includes(term))
    .slice(0, 40)
})

const value = computed(() => cart.lines.reduce((s, l) => s + (itemById(procure.items, l.itemId)?.refPrice ?? 0) * l.qty, 0))

const chain = computed(() => requiredRoles(value.value, procure.members))

const costCenter = computed(() => procure.costCenters.find((c) => c.id === cart.costCenterId))
const budget = computed(() =>
  costCenter.value ? budgetState(costCenter.value, procure.requests, procure.orders, procure.quotes, procure.items) : null
)
const willExceed = computed(() => (budget.value ? budget.value.committed + value.value > budget.value.budget : false))

const invalid = computed(() => cart.lines.length === 0 || !cart.justification.trim())
</script>
