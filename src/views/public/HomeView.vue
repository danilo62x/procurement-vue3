<template>
  <!-- Hero -->
  <section class="relative overflow-hidden bg-gradient-to-br from-brand-600 via-brand-500 to-brand-700">
    <div class="absolute inset-0 opacity-30">
      <div class="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/20 blur-3xl" />
      <div class="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-brand-900/40 blur-3xl" />
    </div>

    <div class="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:px-8">
      <div class="grid items-center gap-12 lg:grid-cols-2">
        <div class="min-w-0">
          <span class="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white">
            <IconBase name="handshake" :size="14" />
            {{ t('home.hero.badge') }}
          </span>
          <h1 class="mt-5 text-3xl leading-tight font-bold text-white sm:text-title-md lg:text-title-lg">
            {{ t('home.hero.title') }}
          </h1>
          <p class="mt-5 max-w-xl text-base text-white/85 sm:text-lg">{{ t('home.hero.subtitle') }}</p>

          <div class="mt-8 flex flex-wrap gap-3">
            <RouterLink
              to="/cadastro-fornecedor"
              class="inline-flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
            >
              <IconBase name="file-text" :size="18" />
              {{ t('home.hero.register') }}
            </RouterLink>
            <RouterLink
              to="/oportunidades"
              class="inline-flex h-12 items-center gap-2 rounded-lg border border-white/40 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              {{ t('home.hero.opportunities') }}
              <IconBase name="arrow-right" :size="18" />
            </RouterLink>
          </div>

          <div class="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-white/85">
            <span class="inline-flex items-center gap-2">
              <IconBase name="check-circle" :size="16" />
              {{ t('home.hero.free') }}
            </span>
            <span class="inline-flex items-center gap-2">
              <IconBase name="shield-check" :size="16" />
              {{ t('home.hero.integrity') }}
            </span>
          </div>
        </div>

        <div class="relative">
          <div class="overflow-hidden rounded-3xl border border-white/20 shadow-theme-xl">
            <img :src="prImage('hero-sede', 960, 640)" alt="" class="h-72 w-full object-cover sm:h-96" loading="eager" />
          </div>
          <div class="surface-card absolute -bottom-6 left-4 right-4 rounded-2xl border p-4 shadow-theme-lg sm:left-8 sm:right-8">
            <p class="text-xs text-muted">{{ t('home.hero.openNow') }}</p>
            <p class="mt-1 text-2xl font-bold text-heading">{{ t('home.hero.openCount', { count: stats.open.length }, stats.open.length) }}</p>
            <p v-if="stats.open[0]" class="mt-1 truncate text-xs text-muted">
              {{ t('home.hero.nextClosing', { title: stats.open[0].title, count: Math.max(0, daysUntil(stats.open[0].closesAt)) }) }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Números -->
  <section class="mx-auto max-w-7xl px-4 pt-20 pb-6 sm:px-6 lg:px-8">
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="n in numbers" :key="n.key" class="surface-card rounded-2xl border p-5">
        <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase :name="n.icon" :size="20" />
        </span>
        <p class="mt-4 text-2xl font-bold break-words text-heading">{{ n.value }}</p>
        <p class="mt-1 text-sm text-muted">{{ t(`home.numbers.${n.key}`) }}</p>
      </div>
    </div>
  </section>

  <!-- Como fornecer -->
  <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="max-w-2xl">
      <h2 class="text-title-sm font-bold text-heading">{{ t('home.how.title') }}</h2>
      <p class="mt-3 text-base text-muted">{{ t('home.how.subtitle') }}</p>
    </div>

    <ol class="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <li v-for="(step, i) in HOW_STEPS" :key="step" class="surface-card relative rounded-2xl border p-6">
        <span class="absolute top-6 right-6 text-3xl font-bold text-gray-100 dark:text-gray-800">{{ i + 1 }}</span>
        <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase :name="STEP_ICONS[step]" :size="22" />
        </span>
        <h3 class="mt-5 text-base font-semibold text-heading">{{ t(`home.how.${step}.title`) }}</h3>
        <p class="mt-2 text-sm text-muted">{{ t(`home.how.${step}.desc`) }}</p>
      </li>
    </ol>
  </section>

  <!-- Categorias -->
  <section class="border-y border-themed surface-card">
    <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div class="max-w-2xl">
          <h2 class="text-title-sm font-bold text-heading">{{ t('home.categories.title') }}</h2>
          <p class="mt-3 text-base text-muted">{{ t('home.categories.subtitle') }}</p>
        </div>
        <RouterLink
          to="/oportunidades"
          class="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          {{ t('home.categories.cta') }}
          <IconBase name="arrow-right" :size="16" />
        </RouterLink>
      </div>

      <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="c in procure.categories" :key="c.id" class="rounded-2xl border border-themed p-5">
          <span class="flex h-11 w-11 items-center justify-center rounded-xl text-white" :style="{ backgroundColor: c.color }">
            <IconBase :name="c.icon" :size="20" />
          </span>
          <h3 class="mt-4 text-sm font-semibold text-heading">{{ c.name }}</h3>
          <p class="mt-1 text-xs text-muted">{{ t('home.categories.count', { count: homologatedCount(c.id) }, homologatedCount(c.id)) }}</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Integridade -->
  <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="grid gap-10 lg:grid-cols-2 lg:items-center">
      <div>
        <h2 class="text-title-sm font-bold text-heading">{{ t('home.integrity.title') }}</h2>
        <p class="mt-3 text-base text-muted">{{ t('home.integrity.subtitle') }}</p>

        <ul class="mt-8 space-y-5">
          <li v-for="topic in INTEGRITY_TOPICS" :key="topic" class="flex gap-4">
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/15">
              <IconBase :name="TOPIC_ICONS[topic]" :size="18" />
            </span>
            <div>
              <h3 class="text-sm font-semibold text-heading">{{ t(`home.integrity.${topic}.title`) }}</h3>
              <p class="mt-1 text-sm text-muted">{{ t(`home.integrity.${topic}.desc`) }}</p>
            </div>
          </li>
        </ul>

        <RouterLink
          to="/politica"
          class="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {{ t('home.integrity.cta') }}
          <IconBase name="arrow-right" :size="16" />
        </RouterLink>
      </div>

      <div class="overflow-hidden rounded-3xl border border-themed">
        <img :src="prImage('integridade-cidade', 960, 720)" alt="" loading="lazy" class="h-80 w-full object-cover" />
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section class="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
    <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 px-6 py-14 text-center sm:px-12">
      <div class="absolute inset-0 opacity-25">
        <div class="absolute -top-20 left-1/3 h-72 w-72 rounded-full bg-white/30 blur-3xl" />
      </div>
      <div class="relative">
        <h2 class="text-title-sm font-bold text-white">{{ t('home.cta.title') }}</h2>
        <p class="mx-auto mt-3 max-w-2xl text-base text-white/85">{{ t('home.cta.subtitle') }}</p>
        <div class="mt-8 flex flex-wrap justify-center gap-3">
          <RouterLink
            to="/cadastro-fornecedor"
            class="inline-flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            {{ t('home.cta.register') }}
          </RouterLink>
          <RouterLink
            to="/oportunidades"
            class="inline-flex h-12 items-center gap-2 rounded-lg border border-white/40 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            {{ t('home.cta.browse') }}
          </RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'
import { useProcureStore } from '@/stores/procure'
import { HOW_STEPS, INTEGRITY_TOPICS, prImage } from '@/data/mock'
import { avgPurchaseDays, daysUntil, publicOpportunities, savingsInWindow } from '@/data/query'
import { formatCurrency, formatNumber } from '@/lib/format'

const { t, locale } = useI18n()
usePageTitle()

const procure = useProcureStore()

const STEP_ICONS: Record<string, string> = {
  cadastro: 'file-text',
  homologacao: 'shield-check',
  convite: 'mail',
  proposta: 'send',
}

const TOPIC_ICONS: Record<string, string> = {
  isonomia: 'scale',
  sigilo: 'lock',
  conflito: 'users',
  canal: 'phone',
}

// Uma âncora de "agora" para toda a página.
const stats = computed(() => {
  const now = new Date()
  return {
    open: publicOpportunities(procure.quotes, now),
    homologated: procure.suppliers.filter((s) => s.status === 'homologado').length,
    savings: savingsInWindow(procure.quotes, 180, now),
    cycle: avgPurchaseDays(procure.orders, procure.quotes, procure.requests),
    itemCount: procure.items.length,
  }
})

const numbers = computed(() => [
  { key: 'suppliers', value: formatNumber(stats.value.homologated, locale.value), icon: 'handshake' },
  { key: 'items', value: formatNumber(stats.value.itemCount, locale.value), icon: 'package' },
  { key: 'savings', value: formatCurrency(stats.value.savings, locale.value), icon: 'trending-down' },
  { key: 'cycle', value: t('home.numbers.days', { count: stats.value.cycle }, stats.value.cycle), icon: 'clock' },
])

function homologatedCount(categoryId: number) {
  return procure.suppliers.filter((s) => s.categories.includes(categoryId) && s.status === 'homologado').length
}
</script>
