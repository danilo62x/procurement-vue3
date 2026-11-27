<template>
  <span v-if="value === null && !onPick" class="text-xs text-muted">{{ t('rating.none') }}</span>
  <span v-else class="inline-flex items-center gap-1.5">
    <span class="inline-flex items-center gap-0.5">
      <template v-if="onPick">
        <button
          v-for="n in [1, 2, 3, 4, 5]"
          :key="n"
          type="button"
          :aria-label="String(n)"
          :class="n <= rounded ? 'text-warning-500' : 'text-gray-300 dark:text-gray-600'"
          @click="onPick(n)"
        >
          <IconBase name="star" :size="size" :stroke-width="n <= rounded ? 2.4 : 1.8" />
        </button>
      </template>
      <template v-else>
        <IconBase
          v-for="n in [1, 2, 3, 4, 5]"
          :key="n"
          name="star"
          :size="size"
          :stroke-width="n <= rounded ? 2.4 : 1.8"
          :class-name="n <= rounded ? 'text-warning-500' : 'text-gray-300 dark:text-gray-600'"
        />
      </template>
    </span>
    <span v-if="value !== null" class="text-xs font-semibold text-heading">{{ value.toFixed(1) }}</span>
    <span v-if="count !== undefined && count > 0" class="text-xs text-muted">{{ t('rating.from', { count }, count) }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'

/**
 * A nota do fornecedor nunca é digitada: chega aqui já como média das
 * avaliações dos pedidos recebidos. O modo clicável só aparece na avaliação
 * de um pedido específico.
 */
const props = withDefaults(
  defineProps<{
    /** Média já calculada; `null` quando o fornecedor ainda não tem pedido avaliado. */
    value: number | null
    /** Quantos pedidos entraram na média. */
    count?: number
    size?: number
    /** Deixa as estrelas clicáveis (avaliação de um pedido recebido). */
    onPick?: (value: number) => void
  }>(),
  { size: 16 }
)

const { t } = useI18n()

const rounded = computed(() => Math.round(props.value ?? 0))
</script>
