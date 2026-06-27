<template>
  <div class="json-formatter">
    <div class="tool-header">
      <div class="header-top">
        <div class="header-icon">{ }</div>
        <div class="header-info">
          <h2>JSON 格式化</h2>
          <p class="tool-desc">在左侧输入 JSON 字符串，右侧展示格式化结果</p>
        </div>
        <div class="header-actions">
          <button class="action-btn" @click="clearAll" title="清空">清空</button>
          <button class="action-btn primary" @click="copyOutput" :disabled="!result.formatted" title="复制结果">
            {{ copied ? '已复制' : '复制结果' }}
          </button>
        </div>
      </div>
      <div class="stats-bar">
        <span class="stat">
          <span class="stat-label">状态</span>
          <span v-if="!input.trim()" class="stat-value idle">等待输入</span>
          <span v-else-if="result.isValid" class="stat-value valid">有效 JSON</span>
          <span v-else class="stat-value warn">已尽力修复</span>
        </span>
        <span class="stat">
          <span class="stat-label">输入行数</span>
          <span class="stat-value">{{ inputLineCount }}</span>
        </span>
        <span class="stat">
          <span class="stat-label">输出行数</span>
          <span class="stat-value">{{ result.lineCount }}</span>
        </span>
        <span class="stat">
          <span class="stat-label">字符数</span>
          <span class="stat-value">{{ input.length }}</span>
        </span>
      </div>
    </div>
    <div class="panels">
      <div class="panel-container">
        <div class="panel-label">
          <span class="label-dot input-dot"></span>
          输入
        </div>
        <CodePanel
          v-model="input"
          placeholder='请输入 JSON 字符串，例如: {"name":"test","value":123}'
          class="panel"
        />
      </div>
      <div class="panel-container">
        <div class="panel-label">
          <span class="label-dot output-dot"></span>
          输出
          <span v-if="result.error" class="warning">{{ result.error }}</span>
        </div>
        <CodePanel
          :model-value="result.formatted"
          readonly
          placeholder="格式化结果将显示在此处"
          class="panel"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import CodePanel from '@/components/CodePanel.vue'
import { useJsonFormat } from '@/composables/useJsonFormat'

const { input, result } = useJsonFormat()
const copied = ref(false)

const inputLineCount = computed(() => {
  if (!input.value) return 0
  return input.value.split('\n').length
})

function clearAll() {
  input.value = ''
}

async function copyOutput() {
  if (!result.value.formatted) return
  try {
    await navigator.clipboard.writeText(result.value.formatted)
    copied.value = true
    setTimeout(() => { copied.value = false }, 1500)
  } catch {}
}
</script>

<style scoped>
.json-formatter {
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
  background: linear-gradient(135deg, #409eff, #66b1ff);
  color: #fff;
  border-radius: 10px;
  font-family: var(--font-mono);
  font-size: 16px;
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

.stat-value.warn {
  color: var(--color-warning);
  font-family: var(--font-family);
}

.panels {
  flex: 1;
  display: flex;
  gap: var(--spacing-lg);
  min-height: 0;
}

.panel-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.panel-label {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-sm);
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.label-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.input-dot {
  background: var(--color-primary);
}

.output-dot {
  background: var(--color-success);
}

.warning {
  color: var(--color-warning);
  font-weight: 400;
  font-size: var(--font-size-sm);
}

.panel {
  flex: 1;
  min-height: 0;
}
</style>
