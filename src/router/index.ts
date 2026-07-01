import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/json-formatter'
    },
    {
      path: '/json-formatter',
      name: 'json-formatter',
      component: () => import('@/views/JsonFormatter.vue')
    },
    {
      path: '/json-validator',
      name: 'json-validator',
      component: () => import('@/views/JsonValidator.vue')
    },
    {
      path: '/text-diff',
      name: 'text-diff',
      component: () => import('@/views/TextDiff.vue')
    },
    {
      path: '/timestamp',
      name: 'timestamp',
      component: () => import('@/views/TimestampConverter.vue')
    },
    {
      path: '/qr-code',
      name: 'qr-code',
      component: () => import('@/views/QrCodeGenerator.vue')
    }
  ]
})

export default router
