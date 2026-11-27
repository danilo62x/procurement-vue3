import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { RequestLine } from '@/data/types'

function defaultNeededBy(): string {
  const d = new Date()
  d.setHours(9, 0, 0, 0)
  d.setDate(d.getDate() + 21)
  return d.toISOString().slice(0, 10)
}

/**
 * A requisição em digitação. Fica persistida para o comprador montar a lista
 * em várias sessões antes de enviar para aprovação.
 */
export const useCartStore = defineStore(
  'pr-cart',
  () => {
    const lines = ref<RequestLine[]>([])
    const costCenterId = ref(1)
    const neededBy = ref(defaultNeededBy())
    const justification = ref('')

    function add(itemId: number, qty = 1) {
      const found = lines.value.find((l) => l.itemId === itemId)
      if (found) {
        lines.value = lines.value.map((l) => (l.itemId === itemId ? { ...l, qty: l.qty + qty } : l))
        return
      }
      lines.value = [...lines.value, { itemId, qty, note: '' }]
    }

    function setQty(itemId: number, qty: number) {
      if (qty <= 0) {
        remove(itemId)
        return
      }
      lines.value = lines.value.map((l) => (l.itemId === itemId ? { ...l, qty } : l))
    }

    function setNote(itemId: number, note: string) {
      lines.value = lines.value.map((l) => (l.itemId === itemId ? { ...l, note } : l))
    }

    function remove(itemId: number) {
      lines.value = lines.value.filter((l) => l.itemId !== itemId)
    }

    function clear() {
      lines.value = []
      justification.value = ''
      neededBy.value = defaultNeededBy()
    }

    function setCostCenter(id: number) {
      costCenterId.value = id
    }

    function setNeededBy(iso: string) {
      neededBy.value = iso
    }

    function setJustification(text: string) {
      justification.value = text
    }

    const count = computed(() => lines.value.length)

    function qtyOf(itemId: number): number {
      return lines.value.find((l) => l.itemId === itemId)?.qty ?? 0
    }

    return {
      lines,
      costCenterId,
      neededBy,
      justification,
      add,
      setQty,
      setNote,
      remove,
      clear,
      setCostCenter,
      setNeededBy,
      setJustification,
      count,
      qtyOf,
    }
  },
  {
    persist: {
      key: 'pr-cart',
      pick: ['lines', 'costCenterId', 'neededBy', 'justification'],
    },
  }
)
