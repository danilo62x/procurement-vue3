<template>
  <footer class="surface-card border-t border-themed">
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="flex flex-col items-start justify-between gap-8 lg:flex-row">
        <div class="max-w-sm">
          <RouterLink to="/" class="flex items-center gap-2.5">
            <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
              <IconBase name="package" :size="18" />
            </span>
            <span class="text-lg font-bold text-heading">{{ t('brand') }}</span>
          </RouterLink>
          <p class="mt-4 text-sm text-muted">{{ t('landing.footer.tagline') }}</p>
          <p class="mt-4 text-xs text-muted">{{ COMPANY.legalName }} · CNPJ {{ COMPANY.cnpj }}</p>
        </div>
        <div class="flex flex-wrap gap-x-10 gap-y-2 text-sm">
          <RouterLink v-for="l in LINKS" :key="l.to" :to="l.to" class="text-muted transition hover:text-brand-600">
            {{ t(l.key) }}
          </RouterLink>
        </div>
        <div class="text-sm">
          <p class="font-semibold text-heading">{{ t('landing.footer.channel') }}</p>
          <p class="mt-2 text-muted">{{ CHANNEL.email }}</p>
          <p class="text-muted">{{ CHANNEL.phone }}</p>
        </div>
      </div>
      <div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
        <p class="text-xs text-muted">© {{ year }} {{ t('brand') }}. {{ t('landing.footer.rights') }}</p>
        <div class="flex items-center gap-3">
          <span
            v-for="icon in SOCIAL"
            :key="icon"
            aria-hidden="true"
            class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted"
          >
            <IconBase :name="icon" :size="16" />
          </span>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { CHANNEL, COMPANY } from '@/data/mock'

const { t } = useI18n()
const year = new Date().getFullYear()

const LINKS = [
  { to: '/', key: 'nav.home' },
  { to: '/oportunidades', key: 'nav.opportunities' },
  { to: '/cadastro-fornecedor', key: 'nav.signup' },
  { to: '/politica', key: 'nav.policy' },
  { to: '/login', key: 'nav.login' },
]

const SOCIAL = ['globe', 'mail', 'phone']
</script>
