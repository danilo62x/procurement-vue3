<template>
  <div class="space-y-5">
    <div class="rounded-xl border border-themed p-4">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <p class="text-sm font-semibold text-heading">{{ t('approval.ladderTitle') }}</p>
        <p class="text-sm font-bold text-heading">{{ formatCurrency(state.value, locale) }}</p>
      </div>
      <p class="mt-1 text-xs text-muted">{{ t('approval.ladderHint', { count: state.requiredRoles.length }, state.requiredRoles.length) }}</p>

      <ol class="mt-4 space-y-3">
        <li v-for="(role, i) in state.requiredRoles" :key="role" class="flex items-start gap-3">
          <span
            :class="`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
              state.approvedRoles.includes(role)
                ? 'bg-success-500 text-white'
                : state.nextRole === role && !state.rejected
                  ? 'bg-warning-500 text-white'
                  : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
            }`"
          >
            <IconBase v-if="state.approvedRoles.includes(role)" name="check" :size="14" :stroke-width="3" />
            <template v-else>{{ i + 1 }}</template>
          </span>
          <div class="min-w-0">
            <p class="text-sm font-medium text-heading">
              {{ t(`roles.${role}`) }}
              <span class="ml-2 text-xs font-normal text-muted">
                {{ t('approval.limitUpTo', { value: formatCurrency(capOf(role), locale) }) }}
              </span>
            </p>
            <p class="text-xs text-muted">
              {{
                state.approvedRoles.includes(role)
                  ? t('approval.signed')
                  : state.nextRole === role && !state.rejected
                    ? t('approval.waitingOn', { names: state.nextApprovers.map((m) => m.name).join(', ') || '—' })
                    : t('approval.notReached')
              }}
            </p>
          </div>
        </li>
      </ol>

      <div
        :class="`mt-4 rounded-lg px-3 py-2.5 text-xs font-medium ${
          state.rejected
            ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'
            : state.done
              ? 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500'
              : 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500'
        }`"
      >
        {{
          state.rejected
            ? t('approval.rejectedBy', { name: state.rejectedBy?.name ?? '—' })
            : state.done
              ? t('approval.complete')
              : t('approval.missing', { role: state.nextRole ? t(`roles.${state.nextRole}`) : '—' })
        }}
      </div>
    </div>

    <div>
      <p class="mb-3 text-sm font-semibold text-heading">{{ t('approval.historyTitle') }}</p>
      <p v-if="request.approvals.length === 0" class="rounded-lg border border-dashed border-themed px-4 py-6 text-center text-xs text-muted">
        {{ t('approval.historyEmpty') }}
      </p>
      <ul v-else class="space-y-3">
        <li v-for="(a, i) in request.approvals" :key="`${a.memberId}-${i}`" class="flex items-start gap-3">
          <Avatar :src="memberById(members, a.memberId)?.avatar" :name="memberById(members, a.memberId)?.name ?? '—'" size="sm" />
          <div class="min-w-0 flex-1">
            <p class="text-sm font-medium text-heading">
              {{ memberById(members, a.memberId)?.name ?? '—' }}
              <span :class="`ml-2 text-xs font-semibold ${a.ok ? 'text-success-600 dark:text-success-500' : 'text-error-600 dark:text-error-500'}`">
                {{ a.ok ? t('approval.approvedTag') : t('approval.rejectedTag') }}
              </span>
            </p>
            <p class="text-xs text-muted">
              {{ memberById(members, a.memberId) ? t(`roles.${memberById(members, a.memberId)!.role}`) : '—' }} · {{ formatDate(a.at, locale) }}
            </p>
            <p v-if="a.note" class="mt-1 text-xs text-body">{{ a.note }}</p>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import { memberById } from '@/data/query'
import { formatCurrency, formatDate } from '@/lib/format'
import type { ApprovalState, Member, PurchaseRequest } from '@/data/types'

/**
 * A escada de alçada: os níveis que precisam assinar por causa do valor, quem
 * já assinou e quem falta. O nível é escolhido em `requiredRoles()` — nunca
 * fica gravado na requisição.
 */
const props = defineProps<{
  request: PurchaseRequest
  members: Member[]
  state: ApprovalState
}>()

const { t, locale } = useI18n()

function capOf(role: Member['role']) {
  return Math.max(0, ...props.members.filter((m) => m.role === role).map((m) => m.limit))
}
</script>
