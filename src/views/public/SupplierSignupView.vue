<template>
  <div v-if="done" class="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6 lg:px-8">
    <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 text-success-600 dark:bg-success-500/15">
      <IconBase name="check-circle" :size="30" />
    </span>
    <h1 class="mt-6 text-title-sm font-bold text-heading">{{ t('signup.doneTitle') }}</h1>
    <p class="mt-3 text-base text-muted">{{ t('signup.doneDesc', { name: done }) }}</p>
    <div class="mt-8 flex flex-wrap justify-center gap-3">
      <RouterLink
        to="/oportunidades"
        class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        {{ t('signup.seeOpportunities') }}
      </RouterLink>
      <button
        type="button"
        class="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="restart"
      >
        {{ t('signup.another') }}
      </button>
    </div>
  </div>

  <div v-else class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
    <header class="text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('signup.title') }}</h1>
      <p class="mt-3 text-base text-muted">{{ t('signup.subtitle') }}</p>
    </header>

    <ol class="mt-10 flex items-center gap-2">
      <li v-for="(s, i) in STEPS" :key="s" class="flex flex-1 items-center gap-2">
        <span
          :class="`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
            i < step ? 'bg-success-500 text-white' : i === step ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
          }`"
        >
          <IconBase v-if="i < step" name="check" :size="15" :stroke-width="3" />
          <template v-else>{{ i + 1 }}</template>
        </span>
        <span :class="`hidden text-xs font-medium sm:block ${i === step ? 'text-heading' : 'text-muted'}`">
          {{ t(`signup.steps.${s}`) }}
        </span>
        <span v-if="i < STEPS.length - 1" class="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
      </li>
    </ol>

    <div class="surface-card mt-8 rounded-2xl border p-6 md:p-8">
      <div v-if="step === 0" class="grid gap-4 sm:grid-cols-2">
        <div class="space-y-1.5 sm:col-span-2">
          <label for="s-name" class="block text-sm font-medium text-heading">{{ t('signup.fields.name') }}</label>
          <input id="s-name" v-model="form.name" :class="input(errors.name)" :placeholder="t('signup.fields.namePlaceholder')" />
          <p v-if="touched && errors.name" class="text-xs text-error-500">{{ errors.name }}</p>
        </div>

        <div class="space-y-1.5">
          <label for="s-cnpj" class="block text-sm font-medium text-heading">{{ t('signup.fields.cnpj') }}</label>
          <input id="s-cnpj" v-model="form.cnpj" :class="input(errors.cnpj)" placeholder="00.000.000/0000-00" />
          <p v-if="touched && errors.cnpj" class="text-xs text-error-500">{{ errors.cnpj }}</p>
        </div>

        <div class="space-y-1.5">
          <label for="s-contact" class="block text-sm font-medium text-heading">{{ t('signup.fields.contactName') }}</label>
          <input id="s-contact" v-model="form.contactName" :class="input(errors.contactName)" />
          <p v-if="touched && errors.contactName" class="text-xs text-error-500">{{ errors.contactName }}</p>
        </div>

        <div class="space-y-1.5">
          <label for="s-email" class="block text-sm font-medium text-heading">{{ t('signup.fields.email') }}</label>
          <input id="s-email" v-model="form.email" type="email" :class="input(errors.email)" placeholder="comercial@fornecedor.com.br" />
          <p v-if="touched && errors.email" class="text-xs text-error-500">{{ errors.email }}</p>
        </div>

        <div class="space-y-1.5">
          <label for="s-phone" class="block text-sm font-medium text-heading">{{ t('signup.fields.phone') }}</label>
          <input id="s-phone" v-model="form.phone" :class="input(errors.phone)" placeholder="(11) 0000-0000" />
          <p v-if="touched && errors.phone" class="text-xs text-error-500">{{ errors.phone }}</p>
        </div>

        <div class="space-y-1.5">
          <label for="s-city" class="block text-sm font-medium text-heading">{{ t('signup.fields.city') }}</label>
          <input id="s-city" v-model="form.city" :class="input(errors.city)" />
          <p v-if="touched && errors.city" class="text-xs text-error-500">{{ errors.city }}</p>
        </div>

        <div class="space-y-1.5">
          <label for="s-state" class="block text-sm font-medium text-heading">{{ t('signup.fields.state') }}</label>
          <input
            id="s-state"
            :value="form.state"
            maxlength="2"
            :class="input(errors.state)"
            placeholder="SP"
            @input="form.state = ($event.target as HTMLInputElement).value.toUpperCase()"
          />
          <p v-if="touched && errors.state" class="text-xs text-error-500">{{ errors.state }}</p>
        </div>
      </div>

      <div v-else-if="step === 1">
        <p class="text-sm text-muted">{{ t('signup.categoriesHint') }}</p>
        <div class="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            v-for="c in procure.categories"
            :key="c.id"
            type="button"
            :class="`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
              form.categories.includes(c.id) ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-themed hover:bg-gray-50 dark:hover:bg-gray-800'
            }`"
            @click="toggleCategory(c.id)"
          >
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white" :style="{ backgroundColor: c.color }">
              <IconBase :name="c.icon" :size="18" />
            </span>
            <span class="min-w-0 flex-1 text-sm font-medium text-heading">{{ c.name }}</span>
            <IconBase v-if="form.categories.includes(c.id)" name="check-circle" :size="18" class-name="text-brand-500" />
          </button>
        </div>
        <p v-if="touched && errors.categories" class="mt-3 text-xs text-error-500">{{ errors.categories }}</p>
      </div>

      <div v-else-if="step === 2">
        <p class="text-sm text-muted">{{ t('signup.docsHint') }}</p>
        <ul class="mt-5 space-y-3">
          <li v-for="doc in SIGNUP_DOCS" :key="doc">
            <button
              type="button"
              :class="`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
                form.docs.includes(doc)
                  ? 'border-success-500 bg-success-50 dark:bg-success-500/10'
                  : 'border-dashed border-themed hover:bg-gray-50 dark:hover:bg-gray-800'
              }`"
              @click="toggleDoc(doc)"
            >
              <IconBase
                :name="form.docs.includes(doc) ? 'file-check' : 'upload'"
                :size="20"
                :class-name="form.docs.includes(doc) ? 'text-success-600' : 'text-muted'"
              />
              <span class="min-w-0 flex-1">
                <span class="block text-sm font-medium text-heading">{{ t(`docs.${doc}`) }}</span>
                <span class="block text-xs text-muted">{{ form.docs.includes(doc) ? t('signup.docAttached') : t('signup.docAttach') }}</span>
              </span>
            </button>
          </li>
        </ul>
        <p v-if="touched && errors.docs" class="mt-3 text-xs text-error-500">{{ errors.docs }}</p>

        <label class="mt-6 flex items-start gap-3 text-sm text-body">
          <input v-model="form.accepted" type="checkbox" class="mt-0.5 h-4 w-4 rounded border-themed accent-brand-500" />
          <span>
            {{ t('signup.acceptPrefix') }}
            <RouterLink to="/politica" class="font-medium text-brand-500 hover:text-brand-600">{{ t('nav.policy') }}</RouterLink>
          </span>
        </label>
        <p v-if="touched && errors.accepted" class="mt-2 text-xs text-error-500">{{ errors.accepted }}</p>
      </div>

      <div class="mt-8 flex items-center justify-between gap-3 border-t border-themed pt-6">
        <button
          type="button"
          :disabled="step === 0"
          class="rounded-lg border border-themed px-4 py-2.5 text-sm font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800"
          @click="back"
        >
          {{ t('signup.back') }}
        </button>

        <button
          v-if="step < STEPS.length - 1"
          type="button"
          class="flex items-center gap-2 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="next"
        >
          {{ t('signup.next') }}
          <IconBase name="arrow-right" :size="16" />
        </button>
        <button
          v-else
          type="button"
          class="flex items-center gap-2 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="submit"
        >
          <IconBase name="send" :size="16" />
          {{ t('signup.submit') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import IconBase from '@/components/ui/IconBase.vue'
import { useProcureStore } from '@/stores/procure'
import { useUiStore } from '@/stores/ui'
import { SIGNUP_DOCS } from '@/data/mock'

const STEPS = ['data', 'categories', 'docs'] as const

interface FormState {
  name: string
  cnpj: string
  contactName: string
  email: string
  phone: string
  city: string
  state: string
  categories: number[]
  docs: string[]
  accepted: boolean
}

function empty(): FormState {
  return {
    name: '',
    cnpj: '',
    contactName: '',
    email: '',
    phone: '',
    city: '',
    state: '',
    categories: [],
    docs: [],
    accepted: false,
  }
}

const { t } = useI18n()
usePageTitle(() => t('signup.title'))

const procure = useProcureStore()
const ui = useUiStore()

const step = ref(0)
const form = reactive<FormState>(empty())
const touched = ref(false)
const done = ref<string | null>(null)

function toggleCategory(id: number) {
  form.categories = form.categories.includes(id) ? form.categories.filter((c) => c !== id) : [...form.categories, id]
}

function toggleDoc(doc: string) {
  form.docs = form.docs.includes(doc) ? form.docs.filter((d) => d !== doc) : [...form.docs, doc]
}

const errors = computed<Partial<Record<keyof FormState, string>>>(() => {
  const out: Partial<Record<keyof FormState, string>> = {}
  if (step.value === 0) {
    if (!form.name.trim()) out.name = t('signup.errors.required')
    if (form.cnpj.replace(/\D/g, '').length !== 14) out.cnpj = t('signup.errors.cnpj')
    if (!form.contactName.trim()) out.contactName = t('signup.errors.required')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) out.email = t('signup.errors.email')
    if (!form.phone.trim()) out.phone = t('signup.errors.required')
    if (!form.city.trim()) out.city = t('signup.errors.required')
    if (form.state.trim().length !== 2) out.state = t('signup.errors.state')
  }
  if (step.value === 1 && form.categories.length === 0) out.categories = t('signup.errors.categories')
  if (step.value === 2) {
    if (form.docs.length < SIGNUP_DOCS.length) out.docs = t('signup.errors.docs')
    if (!form.accepted) out.accepted = t('signup.errors.accept')
  }
  return out
})

const invalid = computed(() => Object.keys(errors.value).length > 0)

function input(bad?: string) {
  return `h-11 w-full rounded-lg border bg-transparent px-3.5 text-sm text-body placeholder:text-muted focus-ring ${
    touched.value && bad ? 'border-error-500' : 'border-themed'
  }`
}

function next() {
  touched.value = true
  if (invalid.value) return
  touched.value = false
  step.value = Math.min(STEPS.length - 1, step.value + 1)
}

function back() {
  touched.value = false
  step.value = Math.max(0, step.value - 1)
}

function submit() {
  touched.value = true
  if (invalid.value) return
  const supplier = procure.addSupplier({
    name: form.name.trim(),
    cnpj: form.cnpj.trim(),
    categories: form.categories,
    contactName: form.contactName.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    city: form.city.trim(),
    state: form.state.trim().toUpperCase(),
  })
  if (!supplier) {
    ui.notifyError(t('common.error'))
    return
  }
  ui.notifySuccess(t('signup.success'))
  done.value = supplier.name
}

function restart() {
  Object.assign(form, empty())
  step.value = 0
  done.value = null
}
</script>
