<template>
  <div class="json-validator">
    <div class="tool-header">
      <div class="header-top">
        <div class="header-icon">✓</div>
        <div class="header-info">
          <h2>JSON 检查</h2>
          <p class="tool-desc">输入 JSON 字符串，实时检查语法错误</p>
        </div>
        <div class="header-actions">
          <button class="action-btn" @click="clearAll" title="清空">清空</button>
          <button class="action-btn" @click="loadSample" title="加载示例">示例</button>
          <button class="action-btn primary" @click="copyInput" :disabled="!input.trim()" title="复制内容">
            {{ copied ? '已复制' : '复制' }}
          </button>
        </div>
      </div>
      <div class="stats-bar">
        <span class="stat">
          <span class="stat-label">状态</span>
          <span v-if="!input.trim()" class="stat-value idle">
            <span class="dot dot-idle"></span>等待输入
          </span>
          <span v-else-if="result.isValid" class="stat-value valid">
            <span class="dot dot-valid"></span>JSON 格式正确
          </span>
          <span v-else class="stat-value invalid">
            <span class="dot dot-invalid"></span>发现 {{ result.errors.length }} 个错误
          </span>
        </span>
        <span class="stat">
          <span class="stat-label">行数</span>
          <span class="stat-value">{{ lineCount }}</span>
        </span>
        <span class="stat">
          <span class="stat-label">字符数</span>
          <span class="stat-value">{{ input.length }}</span>
        </span>
      </div>
    </div>
    <div class="validator-content">
      <CodePanel
        v-model="input"
        :highlight-lines="errorLines"
        placeholder='请输入 JSON 字符串，例如: {"name":"test","value":123}'
        class="input-panel"
      />
      <div v-if="result.errors.length > 0" class="error-list">
        <div class="error-list-header">
          <span>错误详情</span>
          <span class="error-count">{{ result.errors.length }} 个错误</span>
        </div>
        <div
          v-for="(err, i) in result.errors"
          :key="i"
          class="error-item"
        >
          <span class="error-badge">!</span>
          <span class="error-location">行 {{ err.line }}, 列 {{ err.column }}</span>
          <span class="error-message">{{ err.message }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import CodePanel from '@/components/CodePanel.vue'
import { useJsonValidate } from '@/composables/useJsonValidate'

const { input, result } = useJsonValidate()
const copied = ref(false)

const errorLines = computed(() => result.value.errors.map(e => e.line))

const lineCount = computed(() => {
  if (!input.value) return 0
  return input.value.split('\n').length
})

function clearAll() {
  input.value = ''
}

function loadSample() {
  input.value = '{\n  "name": "azz-dev-tools",\n  "version": "1.0.0",\n  "features": [\n    "json-formatter",\n    "json-validator",\n    "text-diff",\n    "timestamp"\n  ],\n  "config": {\n    "theme": "light",\n    "lang": "zh-CN"\n  }\n}'
}

async function copyInput() {
  if (!input.value.trim()) return
  try {
    await navigator.clipboard.writeText(input.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 1500)
  } catch {}
}
</script>

<style scoped>
.json-validator {
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: var(--spacing-lg);
}

.tool-header {
  flex-shrink: 0;
  background: var(--color-surface);
  border-radius: var(--radius);
  padding: var(--spacing-md) var(--spacing-lg);
  border: 1px solid var(--color-border);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.header-top {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.header-icon {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #67c23a, #85ce61);
  color: #fff;
  border-radius: 10px;
  font-size: 20px;
  font-weight: 700;
  flex-shrink: 0;
}

.header-info {
  flex: 1;
  min-width: 0;
}

.tool-header h2 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 2px;
  color: var(--color-text);
}

.tool-desc {
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
}

.header-actions {
  display: flex;
  gap: var(--spacing-sm);
  flex-shrink: 0;
}

.action-btn {
  padding: 6px 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: var(--font-size-sm);
  cursor: pointer;
  transition: all 0.15s;
}

.action-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.action-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.action-btn.primary {
  background: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
}

.action-btn.primary:hover {
  opacity: 0.9;
}

.stats-bar {
  display: flex;
  gap: var(--spacing-lg);
  margin-top: var(--spacing-md);
  padding-top: var(--spacing-md);
  border-top: 1px solid var(--color-border);
}

.stat {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.stat-label {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.stat-value {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text);
  font-family: var(--font-mono);
  display: flex;
  align-items: center;
  gap: 4px;
}

.stat-value.idle {
  color: var(--color-text-secondary);
  font-family: var(--font-family);
  font-weight: 500;
}

.stat-value.valid {
  color: var(--color-success);
  font-family: var(--font-family);
}

.stat-value.invalid {
  color: var(--color-danger);
  font-family: var(--font-family);
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.dot-idle {
  background: var(--color-text-secondary);
}

.dot-valid {
  background: var(--color-success);
}

.dot-invalid {
  background: var(--color-danger);
}

.validator-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  gap: var(--spacing-md);
}

.input-panel {
  flex: 1;
  min-height: 0;
}

.error-list {
  flex-shrink: 0;
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid #fbc4c4;
  border-radius: var(--radius);
  background: var(--color-surface);
}

.error-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--color-danger-light);
  border-bottom: 1px solid #fbc4c4;
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-danger);
}

.error-count {
  font-weight: 500;
  font-size: var(--font-size-sm);
  color: var(--color-danger);
}

.error-item {
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: var(--font-size-sm);
  color: var(--color-danger);
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  border-bottom: 1px solid #fef0f0;
}

.error-item:last-child {
  border-bottom: none;
}

.error-badge {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-danger);
  color: #fff;
  border-radius: 50%;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
}

.error-location {
  font-weight: 600;
  white-space: nowrap;
}

.error-message {
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
}
</style>
