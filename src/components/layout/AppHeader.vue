<template>
  <header class="surface-header sticky top-0 z-30 flex w-full border-b">
    <div class="flex flex-grow items-center justify-between gap-4 px-4 py-3 md:px-6 2xl:px-10">
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800"
          :aria-label="t('appNav.toggleSidebar')"
          @click="onToggleSidebar"
        >
          <IconBase name="menu" :size="20" />
        </button>

        <RouterLink
          to="/app/requisicoes?nova=1"
          class="hidden h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex"
        >
          <IconBase name="plus" :size="18" />
          {{ t('requests.new') }}
          <span v-if="cart.lines.length > 0" class="rounded-full bg-white/20 px-1.5 text-[11px] font-semibold">
            {{ cart.lines.length }}
          </span>
        </RouterLink>
      </div>

      <div class="flex items-center gap-2">
        <span
          v-if="acting"
          class="hidden items-center gap-2 rounded-lg border border-themed px-3 py-2 text-xs text-muted xl:flex"
        >
          <IconBase name="shield-check" :size="14" />
          {{ t('appNav.actingAs', { name: acting.name }) }}
        </span>
        <LanguageSwitcher />
        <button
          type="button"
          class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800"
          :aria-label="t('common.theme')"
          @click="ui.toggleDarkMode()"
        >
          <IconBase :name="ui.darkMode ? 'sun' : 'moon'" :size="18" />
        </button>

        <div ref="notifRef" class="relative">
          <button
            type="button"
            class="relative flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800"
            :aria-label="t('appNav.notifications')"
            @click="notifOpen = !notifOpen"
          >
            <IconBase name="bell" :size="18" />
            <span v-if="alerts.length > 0" class="absolute top-1.5 right-1.5 flex h-2 w-2">
              <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-error-400 opacity-75" />
              <span class="relative inline-flex h-2 w-2 rounded-full bg-error-500" />
            </span>
          </button>
          <div
            v-if="notifOpen"
            class="surface-card absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] rounded-xl border shadow-theme-lg"
          >
            <div class="flex items-center justify-between gap-2 border-b border-themed px-4 py-3">
              <p class="text-sm font-semibold text-heading">{{ t('appNav.notifications') }}</p>
              <span class="text-xs text-muted">{{ t('alerts.count', { count: alerts.length }, alerts.length) }}</span>
            </div>
            <p v-if="alerts.length === 0" class="px-4 py-6 text-sm text-muted">{{ t('alerts.empty') }}</p>
            <ul v-else class="max-h-80 divide-y divide-themed overflow-y-auto">
              <li v-for="a in alerts.slice(0, 8)" :key="a.id">
                <RouterLink
                  :to="a.to"
                  class="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800"
                  @click="notifOpen = false"
                >
                  <IconBase :name="a.icon" :size="18" :class-name="TONE[a.tone]" />
                  <span class="min-w-0">
                    <span class="block text-sm font-medium text-heading">{{ a.title }}</span>
                    <span class="block text-xs text-muted">{{ a.detail }}</span>
                  </span>
                </RouterLink>
              </li>
            </ul>
          </div>
        </div>

        <div ref="dropdownRef" class="relative">
          <button type="button" class="ml-1 flex items-center gap-3" @click="dropdownOpen = !dropdownOpen">
            <span class="hidden text-right lg:block">
              <span class="block text-sm font-medium text-heading">{{ auth.user?.name || t('common.guest') }}</span>
              <span class="block text-xs text-muted">{{ auth.user?.role || '—' }}</span>
            </span>
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-500 font-semibold text-white">
              {{ initials }}
            </span>
            <IconBase name="chevron-down" :size="16" class-name="text-muted" />
          </button>

          <div v-if="dropdownOpen" class="surface-card absolute right-0 mt-3 w-56 rounded-xl border shadow-theme-lg">
            <div class="border-b border-themed px-4 py-3">
              <p class="truncate text-sm font-medium text-heading">{{ auth.user?.name || t('common.guest') }}</p>
              <p class="truncate text-xs text-muted">{{ auth.user?.email || '' }}</p>
            </div>
            <ul class="py-1">
              <li>
                <RouterLink
                  to="/app/configuracoes"
                  class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800"
                  @click="dropdownOpen = false"
                >
                  <IconBase name="settings" :size="16" /> {{ t('appNav.settings') }}
                </RouterLink>
              </li>
              <li>
                <RouterLink
                  to="/"
                  class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800"
                  @click="dropdownOpen = false"
                >
                  <IconBase name="globe" :size="16" /> {{ t('appNav.viewSite') }}
                </RouterLink>
              </li>
            </ul>
            <div class="border-t border-themed py-1">
              <button
                type="button"
                class="flex w-full items-center gap-2 px-4 py-2 text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10"
                @click="handleLogout"
              >
                <IconBase name="logout" :size="16" /> {{ t('appNav.logout') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import { useProcureStore } from '@/stores/procure'
import { useCartStore } from '@/stores/cart'
import { approvalState, awaitingApproval, daysUntil, lateOrders, memberById, openQuotes, supplierById } from '@/data/query'
import IconBase from '@/components/ui/IconBase.vue'
import LanguageSwitcher from '@/components/ui/LanguageSwitcher.vue'
import { formatCurrency } from '@/lib/format'

interface Alert {
  id: string
  icon: string
  tone: 'error' | 'warning' | 'brand'
  title: string
  detail: string
  to: string
}

const { t, locale } = useI18n()
const router = useRouter()
const ui = useUiStore()
const auth = useAuthStore()
const procure = useProcureStore()
const cart = useCartStore()

const acting = computed(() => memberById(procure.members, procure.actingMemberId))

// As notificações são as pendências reais — aprovação, prazo de cotação e
// pedido atrasado —, resolvidas com uma única âncora de "agora".
const alerts = computed<Alert[]>(() => {
  const now = new Date()
  const out: Alert[] = []

  lateOrders(procure.orders, now)
    .slice(0, 4)
    .forEach((o) => {
      const supplier = supplierById(procure.suppliers, o.supplierId)
      out.push({
        id: `order-${o.id}`,
        icon: 'alert-triangle',
        tone: 'error',
        title: t('alerts.lateOrder', { code: o.code }),
        detail: t('alerts.lateOrderDetail', {
          supplier: supplier?.name ?? '—',
          count: Math.abs(daysUntil(o.dueAt, now)),
        }, Math.abs(daysUntil(o.dueAt, now))),
        to: '/app/pedidos',
      })
    })

  awaitingApproval(procure.requests)
    .slice(0, 4)
    .forEach((r) => {
      const state = approvalState(r, procure.members, procure.items)
      out.push({
        id: `req-${r.id}`,
        icon: 'clipboard-check',
        tone: 'brand',
        title: t('alerts.needsApproval', { code: r.code }),
        detail: t('alerts.needsApprovalDetail', {
          role: state.nextRole ? t(`roles.${state.nextRole}`) : '—',
          value: formatCurrency(state.value, locale.value),
        }),
        to: `/app/requisicoes/${r.id}`,
      })
    })

  openQuotes(procure.quotes)
    .filter((q) => daysUntil(q.closesAt, now) <= 3)
    .slice(0, 3)
    .forEach((q) => {
      const count = Math.max(0, daysUntil(q.closesAt, now))
      out.push({
        id: `quote-${q.id}`,
        icon: 'clock',
        tone: 'warning',
        title: t('alerts.quoteClosing', { code: q.code }),
        detail: t('alerts.quoteClosingDetail', { count }, count),
        to: `/app/cotacoes/${q.id}`,
      })
    })

  return out
})

const dropdownOpen = ref(false)
const notifOpen = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)
const notifRef = ref<HTMLElement | null>(null)

const initials = computed(() => {
  if (!auth.user) return '?'
  return auth.user.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')
})

const TONE: Record<Alert['tone'], string> = {
  error: 'text-error-500',
  warning: 'text-warning-500',
  brand: 'text-brand-500',
}

function onClick(e: MouseEvent) {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target as Node)) dropdownOpen.value = false
  if (notifRef.value && !notifRef.value.contains(e.target as Node)) notifOpen.value = false
}

onMounted(() => document.addEventListener('click', onClick))
onUnmounted(() => document.removeEventListener('click', onClick))

function onToggleSidebar() {
  if (window.innerWidth < 1024) ui.toggleSidebarMobile()
  else ui.toggleSidebar()
}

function handleLogout() {
  auth.logout()
  router.push('/login')
  dropdownOpen.value = false
}
</script>
