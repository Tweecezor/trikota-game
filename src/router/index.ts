import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'splash',
    component: () => import('@/views/SplashView.vue'),
  },
  {
    path: '/map',
    name: 'map',
    component: () => import('@/views/WorldMapView.vue'),
  },
  {
    path: '/location/:id',
    name: 'location',
    component: () => import('@/views/LocationView.vue'),
    props: true,
  },
  {
    path: '/play/:type',
    name: 'play',
    component: () => import('@/views/GameView.vue'),
    props: true,
  },
  {
    path: '/rewards',
    name: 'rewards',
    component: () => import('@/views/RewardsView.vue'),
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
  },
  // всё неизвестное — на заставку
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

export default router
