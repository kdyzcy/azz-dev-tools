<template>
  <nav class="nav-menu">
    <router-link
      v-for="tool in tools"
      :key="tool.id"
      :to="tool.route"
      class="nav-item"
      :class="{ active: isActive(tool.route) }"
    >
      <span class="nav-icon">{{ tool.icon }}</span>
      <span class="nav-label">{{ tool.name }}</span>
    </router-link>
  </nav>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import type { Tool } from '@/types'

const route = useRoute()

const tools: Tool[] = [
  { id: 'json-formatter', name: 'JSON 格式化', route: '/json-formatter', icon: '{}' },
  { id: 'json-validator', name: 'JSON 检查', route: '/json-validator', icon: '✓' },
  { id: 'text-diff', name: '文本对照', route: '/text-diff', icon: '⇔' },
  { id: 'timestamp', name: '时间戳转换', route: '/timestamp', icon: '⏱' },
  { id: 'qr-code', name: 'URL 转二维码', route: '/qr-code', icon: '📱' }
]

function isActive(toolRoute: string): boolean {
  return route.path === toolRoute
}
</script>

<style scoped>
.nav-menu {
  padding: var(--spacing-sm) 0;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  margin: 2px var(--spacing-sm);
  border-radius: var(--radius);
  text-decoration: none;
  color: var(--color-text);
  font-size: var(--font-size-base);
  transition: background-color 0.15s, color 0.15s;
}

.nav-item:hover {
  background: var(--color-primary-light);
  color: var(--color-primary);
}

.nav-item.active {
  background: var(--color-primary-light);
  color: var(--color-primary);
  font-weight: 500;
}

.nav-icon {
  width: 24px;
  text-align: center;
  font-size: var(--font-size-lg);
}

.nav-label {
  white-space: nowrap;
}
</style>
