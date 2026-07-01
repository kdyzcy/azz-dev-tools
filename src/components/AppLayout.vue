<template>
  <div class="app-layout">
    <aside class="sidebar">
      <div class="sidebar-header">
        <h1 class="app-title">azz 开发工具箱</h1>
      </div>
      <NavMenu />
    </aside>
    <main class="content">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import NavMenu from './NavMenu.vue'
</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: var(--sidebar-width);
  min-width: var(--sidebar-width);
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.sidebar-header {
  padding: var(--spacing-lg) var(--spacing-md);
  border-bottom: 1px solid var(--color-border);
}

.app-title {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--color-primary);
  text-align: center;
}

.content {
  flex: 1;
  overflow: auto;
  padding: var(--spacing-lg);
  background: var(--color-bg);
}
</style>
