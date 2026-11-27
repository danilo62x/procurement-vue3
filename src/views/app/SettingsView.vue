<template>
  <PageHeader :title="t('settings.title')" :subtitle="t('settings.subtitle')" />

  <div class="surface-card rounded-2xl border p-5">
    <Tabs v-model="tab" :tabs="TABS">
      <template #default="{ index }">
        <!-- Perfil -->
        <div v-if="index === 0" class="max-w-xl space-y-4">
          <div class="flex items-center gap-4">
            <Avatar :name="auth.user?.name" size="lg" />
            <div>
              <p class="text-sm font-medium text-heading">{{ auth.user?.name || '—' }}</p>
              <p class="text-xs text-muted">{{ auth.user?.organization || procure.company.name }}</p>
            </div>
          </div>
          <div class="space-y-1.5">
            <label for="p-name" class="block text-sm font-medium text-heading">{{ t('settings.name') }}</label>
            <input id="p-name" v-model="name" :class="input" />
          </div>
          <div class="space-y-1.5">
            <label for="p-email" class="block text-sm font-medium text-heading">{{ t('settings.email') }}</label>
            <input id="p-email" v-model="email" type="email" :class="input" />
          </div>
          <div class="space-y-1.5">
            <label for="p-role" class="block text-sm font-medium text-heading">{{ t('settings.role') }}</label>
            <input id="p-role" v-model="role" :class="input" />
          </div>
          <button
            type="button"
            class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="saveProfile"
          >
            <IconBase name="check" :size="16" />
            {{ t('common.save') }}
          </button>
        </div>

        <!-- Empresa -->
        <div v-else-if="index === 1" class="max-w-xl space-y-4">
          <div class="space-y-1.5">
            <label for="c-name" class="block text-sm font-medium text-heading">{{ t('settings.legalName') }}</label>
            <input
              id="c-name"
              :value="procure.company.legalName"
              :class="input"
              @input="procure.updateCompany({ legalName: ($event.target as HTMLInputElement).value })"
            />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="space-y-1.5">
              <label for="c-cnpj" class="block text-sm font-medium text-heading">{{ t('settings.cnpj') }}</label>
              <input id="c-cnpj" :value="procure.company.cnpj" :class="input" @input="procure.updateCompany({ cnpj: ($event.target as HTMLInputElement).value })" />
            </div>
            <div class="space-y-1.5">
              <label for="c-phone" class="block text-sm font-medium text-heading">{{ t('settings.phone') }}</label>
              <input id="c-phone" :value="procure.company.phone" :class="input" @input="procure.updateCompany({ phone: ($event.target as HTMLInputElement).value })" />
            </div>
          </div>
          <div class="space-y-1.5">
            <label for="c-address" class="block text-sm font-medium text-heading">{{ t('settings.address') }}</label>
            <input
              id="c-address"
              :value="procure.company.address"
              :class="input"
              @input="procure.updateCompany({ address: ($event.target as HTMLInputElement).value })"
            />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="space-y-1.5">
              <label for="c-days" class="block text-sm font-medium text-heading">{{ t('settings.quoteDays') }}</label>
              <input
                id="c-days"
                type="number"
                :min="1"
                :max="60"
                :value="procure.company.quoteDays"
                :class="input"
                @input="procure.updateCompany({ quoteDays: Math.max(1, Number(($event.target as HTMLInputElement).value) || 1) })"
              />
              <p class="text-xs text-muted">{{ t('settings.quoteDaysHint') }}</p>
            </div>
            <div class="space-y-1.5">
              <label for="c-min" class="block text-sm font-medium text-heading">{{ t('settings.minBids') }}</label>
              <input
                id="c-min"
                type="number"
                :min="1"
                :max="10"
                :value="procure.company.minBids"
                :class="input"
                @input="procure.updateCompany({ minBids: Math.max(1, Number(($event.target as HTMLInputElement).value) || 1) })"
              />
              <p class="text-xs text-muted">{{ t('settings.minBidsHint') }}</p>
            </div>
          </div>
        </div>

        <!-- Alçadas -->
        <div v-else-if="index === 2" class="space-y-5">
          <p class="text-sm text-muted">{{ t('settings.limitsHint') }}</p>

          <div class="rounded-xl border border-themed p-4">
            <label for="acting" class="block text-sm font-medium text-heading">{{ t('settings.actingMember') }}</label>
            <select
              id="acting"
              :value="procure.actingMemberId"
              class="focus-ring mt-2 w-full max-w-md rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body"
              @change="procure.setActingMember(Number(($event.target as HTMLSelectElement).value))"
            >
              <option v-for="m in procure.members" :key="m.id" :value="m.id">{{ m.name }} — {{ t(`roles.${m.role}`) }}</option>
            </select>
            <p class="mt-2 text-xs text-muted">{{ t('settings.actingHint') }}</p>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full min-w-max text-sm">
              <thead>
                <tr class="border-b border-themed text-xs tracking-wide text-muted uppercase">
                  <th class="px-3 py-2.5 text-left">{{ t('settings.member') }}</th>
                  <th class="px-3 py-2.5 text-left">{{ t('settings.roleColumn') }}</th>
                  <th class="px-3 py-2.5 text-right">{{ t('settings.limit') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="m in procure.members" :key="m.id" class="border-b border-themed last:border-0">
                  <td class="px-3 py-2.5">
                    <span class="flex items-center gap-2">
                      <Avatar :src="m.avatar" :name="m.name" size="xs" />
                      <span class="min-w-0">
                        <span class="block font-medium text-heading">{{ m.name }}</span>
                        <span class="block text-xs text-muted">{{ m.email }}</span>
                      </span>
                    </span>
                  </td>
                  <td class="px-3 py-2.5 text-body">{{ t(`roles.${m.role}`) }}</td>
                  <td class="px-3 py-2.5 text-right">
                    <span v-if="m.role === 'solicitante'" class="text-xs text-muted">{{ t('settings.noLimit') }}</span>
                    <input
                      v-else
                      type="number"
                      :min="0"
                      :step="1000"
                      :value="m.limit"
                      class="focus-ring w-36 rounded-lg border border-themed bg-transparent px-2 py-1.5 text-right text-sm text-body"
                      @input="procure.setMemberLimit(m.id, Number(($event.target as HTMLInputElement).value) || 0)"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Centros de custo -->
        <div v-else-if="index === 3" class="space-y-5">
          <p class="text-sm text-muted">{{ t('settings.centersHint') }}</p>
          <template v-for="b in budgets" :key="b.costCenterId">
            <div v-if="costCenterById(procure.costCenters, b.costCenterId)" class="rounded-xl border border-themed p-4">
              <BudgetBar :cost-center="costCenterById(procure.costCenters, b.costCenterId)!" :state="b" compact />
              <div class="mt-4 flex flex-wrap items-end gap-3">
                <div class="space-y-1.5">
                  <label :for="`cc-${b.costCenterId}`" class="block text-xs font-medium text-heading">{{ t('settings.budget') }}</label>
                  <input
                    :id="`cc-${b.costCenterId}`"
                    type="number"
                    :min="0"
                    :step="10000"
                    :value="costCenterById(procure.costCenters, b.costCenterId)!.budget"
                    class="focus-ring w-44 rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
                    @input="procure.updateCostCenter(b.costCenterId, { budget: Number(($event.target as HTMLInputElement).value) || 0 })"
                  />
                </div>
                <p class="text-xs text-muted">{{ t('settings.committedNow', { value: formatCurrency(b.committed, locale) }) }}</p>
              </div>
            </div>
          </template>
        </div>

        <!-- Aparência -->
        <div v-else-if="index === 4" class="max-w-xl space-y-6">
          <div class="flex items-center justify-between gap-4 rounded-xl border border-themed p-4">
            <div>
              <p class="text-sm font-medium text-heading">{{ t('settings.darkMode') }}</p>
              <p class="text-xs text-muted">{{ t('settings.darkModeHint') }}</p>
            </div>
            <SwitchToggle :model-value="ui.darkMode" @update:model-value="ui.setDarkMode" />
          </div>

          <div class="rounded-xl border border-themed p-4">
            <p class="text-sm font-medium text-heading">{{ t('settings.language') }}</p>
            <div class="mt-3 flex flex-wrap gap-2">
              <button
                v-for="l in LANGUAGES"
                :key="l.code"
                type="button"
                :class="`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                  locale === l.code
                    ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'
                    : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                }`"
                @click="setLanguage(l.code)"
              >
                <span aria-hidden="true">{{ l.flag }}</span>
                {{ l.label }}
              </button>
            </div>
          </div>

          <div class="rounded-xl border border-themed p-4">
            <p class="text-sm font-medium text-heading">{{ t('settings.privacy') }}</p>
            <p class="mt-1 text-xs text-muted">{{ t('settings.privacyHint') }}</p>
            <button
              type="button"
              class="mt-3 flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              @click="ui.openCookieBanner()"
            >
              <IconBase name="cookie" :size="16" />
              {{ t('settings.reviewCookies') }}
            </button>
          </div>

          <div class="rounded-xl border border-error-200 p-4 dark:border-error-500/30">
            <p class="text-sm font-medium text-heading">{{ t('settings.resetTitle') }}</p>
            <p class="mt-1 text-xs text-muted">{{ t('settings.resetHint') }}</p>
            <button
              type="button"
              class="mt-3 flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:hover:bg-error-500/10"
              @click="doReset"
            >
              <IconBase name="refresh-cw" :size="16" />
              {{ t('settings.reset') }}
            </button>
          </div>
        </div>
      </template>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Tabs from '@/components/ui/Tabs.vue'
import Avatar from '@/components/ui/Avatar.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import BudgetBar from '@/components/pr/BudgetBar.vue'
import { useProcureStore } from '@/stores/procure'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { budgetStates, costCenterById } from '@/data/query'
import { LANGUAGES, setLanguage } from '@/i18n'
import { formatCurrency } from '@/lib/format'

const { t, locale } = useI18n()
usePageTitle(() => t('settings.title'))

const auth = useAuthStore()
const ui = useUiStore()
const procure = useProcureStore()

const TABS = computed(() => [
  { label: t('settings.tabProfile'), icon: 'user' },
  { label: t('settings.tabCompany'), icon: 'building' },
  { label: t('settings.tabLimits'), icon: 'shield-check' },
  { label: t('settings.tabCenters'), icon: 'chart' },
  { label: t('settings.tabAppearance'), icon: 'sliders' },
])

const tab = ref(0)
const name = ref(auth.user?.name ?? '')
const email = ref(auth.user?.email ?? '')
const role = ref(auth.user?.role ?? '')

const input = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body placeholder:text-muted'

const budgets = computed(() => budgetStates(procure.costCenters, procure.requests, procure.orders, procure.quotes, procure.items))

function saveProfile() {
  auth.updateProfile({ name: name.value, email: email.value, role: role.value })
  ui.notifySuccess(t('settings.saved'))
}

function doReset() {
  procure.reset()
  ui.notifySuccess(t('settings.resetDone'))
}
</script>
