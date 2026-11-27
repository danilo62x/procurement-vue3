import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Portal do fornecedor
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/public/HomeView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/oportunidades',
      name: 'opportunities',
      component: () => import('@/views/public/OpportunitiesView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/oportunidade/:slug',
      name: 'opportunity-detail',
      component: () => import('@/views/public/OpportunityDetailView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/cadastro-fornecedor',
      name: 'supplier-signup',
      component: () => import('@/views/public/SupplierSignupView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/politica',
      name: 'policy',
      component: () => import('@/views/public/PolicyView.vue'),
      meta: { layout: 'public' },
    },

    // Autenticação (layout em branco)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterView.vue'),
      meta: { layout: 'blank' },
    },

    // Compras (guardada, layout com sidebar)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/requisicoes',
      name: 'requests',
      component: () => import('@/views/app/RequestsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/requisicoes/:id',
      name: 'request-detail',
      component: () => import('@/views/app/RequestDetailView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/cotacoes',
      name: 'quotes',
      component: () => import('@/views/app/QuotesView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/cotacoes/:id',
      name: 'quote-map',
      component: () => import('@/views/app/QuoteMapView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/pedidos',
      name: 'orders',
      component: () => import('@/views/app/OrdersView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/fornecedores',
      name: 'suppliers',
      component: () => import('@/views/app/SuppliersView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    // 404 (layout em branco)
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank' },
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

// Equivalente ao RequireAuth do React: manda para /login?redirect=…
router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.path } })
  } else {
    next()
  }
})

export default router
