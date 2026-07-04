<template>
  <div class="timestamp-converter">
    <div class="tool-header">
      <div class="header-top">
        <div class="header-icon">⏱</div>
        <div class="header-info">
          <h2>时间戳转换</h2>
          <p class="tool-desc">支持日期与 Unix 时间戳互转，以及动态当前时间戳</p>
        </div>
      </div>
    </div>

    <div class="section current-time">
      <div class="current-header">
        <h3>当前时间</h3>
        <div class="current-actions">
          <button class="unit-toggle" @click="toggleUnit">
            {{ timeUnit === 'seconds' ? '秒' : '毫秒' }}
          </button>
          <span class="live-badge">
            <span class="live-dot"></span>
            LIVE
          </span>
        </div>
      </div>
      <div class="current-display">
        <div class="current-item">
          <span class="current-label">Unix 时间戳（{{ unitLabel }}）</span>
          <span class="current-value mono">{{ currentTimestamp }}</span>
        </div>
        <div class="current-divider"></div>
        <div class="current-item">
          <span class="current-label">日期时间</span>
          <span class="current-value mono">{{ currentDateStr }}</span>
        </div>
      </div>
    </div>

    <div class="converters">
      <div class="section converter-card">
        <div class="card-header">
          <div class="card-icon">→</div>
          <h3>日期 → 时间戳</h3>
        </div>
        <div class="converter-body">
          <div class="date-picker-row">
            <div class="date-picker-wrapper">
              <label class="picker-label">日期选择器</label>
              <input
                type="datetime-local"
                class="date-picker"
                v-model="selectedDatetime"
                @input="onDatetimeChange"
                step="1"
              />
            </div>
            <div class="date-input-wrapper">
              <label class="picker-label">日期字符串（可直接编辑复制）</label>
              <input
                v-model="dateInput"
                type="text"
                class="converter-input"
                placeholder="YYYY-MM-DD HH:mm:ss"
                @input="onDateInputChange"
              />
            </div>
          </div>
          <button class="btn convert-btn" @click="convertToDate">转换为时间戳</button>
          <div v-if="dateResult" class="result" :class="{ error: !dateResult.isValid }">
            <template v-if="dateResult.isValid">
              <span class="result-label">Unix 时间戳</span>
              <span class="result-value mono">{{ dateResult.timestamp }}</span>
              <button class="copy-btn" @click="copyText(String(dateResult!.timestamp), '时间戳已复制')">复制时间戳</button>
              <button class="copy-btn date-copy-btn" @click="copyText(dateInput, '日期已复制')">复制日期</button>
            </template>
            <template v-else>
              <span class="result-error">{{ dateResult.error }}</span>
            </template>
          </div>
        </div>
      </div>

      <div class="section converter-card">
        <div class="card-header">
          <div class="card-icon">←</div>
          <h3>时间戳（{{ unitLabel }}）→ 日期</h3>
        </div>
        <div class="converter-body">
          <div class="converter-row">
            <input
              v-model="tsInput"
              type="text"
              class="converter-input"
              :placeholder="`请输入 Unix 时间戳（${unitLabel}）`"
            />
            <button class="btn" @click="convertToTimestamp">转换</button>
          </div>
          <div v-if="tsResult" class="result" :class="{ error: !tsResult.isValid }">
            <template v-if="tsResult.isValid">
              <span class="result-label">日期时间</span>
              <span class="result-value mono">{{ tsResult.dateString }}</span>
              <button class="copy-btn" @click="copyText(tsResult!.dateString)">复制</button>
            </template>
            <template v-else>
              <span class="result-error">{{ tsResult.error }}</span>
            </template>
          </div>
        </div>
      </div>
    </div>

    <div class="section shortcuts">
      <h3>常用时间戳</h3>
      <div class="shortcut-grid">
        <button
          v-for="item in shortcuts"
          :key="item.label"
          class="shortcut-item"
          @click="applyShortcut(item.ts)"
        >
          <span class="shortcut-label">{{ item.label }}</span>
          <span class="shortcut-value mono">{{ item.ts }}</span>
        </button>
      </div>
    </div>

    <div class="toast" :class="{ visible: showToast }">
      {{ toastMessage }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTimestamp } from '@/composables/useTimestamp'
import type { TimestampResult } from '@/types'

const { timeUnit, unitLabel, currentTimestamp, currentDateStr, toggleUnit, toDate, toTimestamp } = useTimestamp()

const dateInput = ref('')
const selectedDatetime = ref('')
const tsInput = ref('')
const dateResult = ref<TimestampResult | null>(null)
const tsResult = ref<TimestampResult | null>(null)
const toastMessage = ref('')
const showToast = ref(false)

function padZero(n: number): string {
  return n.toString().padStart(2, '0')
}

function formatDatetimeLocal(date: Date): string {
  return `${date.getFullYear()}-${padZero(date.getMonth() + 1)}-${padZero(date.getDate())}T${padZero(date.getHours())}:${padZero(date.getMinutes())}:${padZero(date.getSeconds())}`
}

function formatDateStr(date: Date): string {
  return `${date.getFullYear()}-${padZero(date.getMonth() + 1)}-${padZero(date.getDate())} ${padZero(date.getHours())}:${padZero(date.getMinutes())}:${padZero(date.getSeconds())}`
}

onMounted(() => {
  const now = new Date()
  selectedDatetime.value = formatDatetimeLocal(now)
  dateInput.value = formatDateStr(now)
})

function onDatetimeChange() {
  if (selectedDatetime.value) {
    const date = new Date(selectedDatetime.value)
    if (!isNaN(date.getTime())) {
      dateInput.value = formatDateStr(date)
    }
  }
}

function onDateInputChange() {
  if (dateInput.value) {
    const date = new Date(dateInput.value)
    if (!isNaN(date.getTime())) {
      selectedDatetime.value = formatDatetimeLocal(date)
    }
  }
}

function convertToDate() {
  dateResult.value = toTimestamp(dateInput.value)
}

function convertToTimestamp() {
  const num = Number(tsInput.value)
  tsResult.value = toDate(num)
}

function applyShortcut(ts: number) {
  tsInput.value = String(ts)
  tsResult.value = toDate(ts)
}

async function copyText(text: string, message: string = '已复制') {
  try {
    await navigator.clipboard.writeText(text)
    toastMessage.value = message
    showToast.value = true
    setTimeout(() => {
      showToast.value = false
    }, 2000)
  } catch {}
}

const shortcuts = computed(() => {
  const now = Date.now()
  const nowInUnit = timeUnit.value === 'seconds' ? Math.floor(now / 1000) : now
  const oneDayInUnit = timeUnit.value === 'seconds' ? 86400 : 86400000
  const todayStart = nowInUnit - (nowInUnit % oneDayInUnit) - (timeUnit.value === 'seconds' ? 8 * 3600 : 8 * 3600000)
  return [
    { label: '今天 00:00', ts: todayStart },
    { label: '昨天 00:00', ts: todayStart - oneDayInUnit },
    { label: '一周前', ts: nowInUnit - 7 * oneDayInUnit },
    { label: '一月前', ts: nowInUnit - 30 * oneDayInUnit },
  ]
})
</script>

<style scoped>
.timestamp-converter {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
  max-width: 720px;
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
  background: linear-gradient(135deg, #909399, #b1b3b8);
  color: #fff;
  border-radius: 10px;
  font-size: 20px;
  flex-shrink: 0;
}

.header-info {
  flex: 1;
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

.section {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: var(--spacing-lg);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.current-time {
  border-left: 3px solid var(--color-primary);
}

.current-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-lg);
}

.current-header h3 {
  font-size: var(--font-size-base);
  font-weight: 600;
  color: var(--color-text);
}

.current-actions {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.unit-toggle {
  padding: 4px 12px;
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: var(--radius);
  font-size: var(--font-size-sm);
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.15s;
}

.unit-toggle:hover {
  opacity: 0.85;
}

.live-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  background: var(--color-danger-light);
  border: 1px solid #fbc4c4;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 700;
  color: var(--color-danger);
  letter-spacing: 0.5px;
}

.live-dot {
  width: 6px;
  height: 6px;
  background: var(--color-danger);
  border-radius: 50%;
  animation: blink 1s infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.current-display {
  display: flex;
  align-items: center;
  gap: var(--spacing-xl);
}

.current-item {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.current-label {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.current-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--color-primary);
  letter-spacing: 0.5px;
}

.current-divider {
  width: 1px;
  height: 48px;
  background: var(--color-border);
}

.mono {
  font-family: var(--font-mono);
}

.converters {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.converter-card {
  padding: 0;
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md) var(--spacing-lg);
  background: var(--color-bg);
  border-bottom: 1px solid var(--color-border);
}

.card-icon {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-primary-light);
  color: var(--color-primary);
  border-radius: 6px;
  font-size: 14px;
  font-weight: 700;
}

.card-header h3 {
  font-size: var(--font-size-base);
  font-weight: 600;
  color: var(--color-text);
}

.converter-body {
  padding: var(--spacing-lg);
}

.date-picker-row {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.date-picker-wrapper,
.date-input-wrapper {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.picker-label {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  font-weight: 500;
}

.date-picker {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  font-family: var(--font-mono);
  font-size: var(--font-size-base);
  outline: none;
  transition: border-color 0.15s;
  background: var(--color-surface);
}

.date-picker:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.convert-btn {
  width: 100%;
  margin-bottom: var(--spacing-md);
}

.date-copy-btn {
  border-color: var(--color-primary-light);
  color: var(--color-primary);
}

.date-copy-btn:hover {
  background: var(--color-primary-light);
}

.converter-row {
  display: flex;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
}

.converter-input {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  font-family: var(--font-mono);
  font-size: var(--font-size-base);
  outline: none;
  transition: border-color 0.15s;
}

.converter-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.btn {
  padding: var(--spacing-sm) var(--spacing-lg);
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: var(--radius);
  font-size: var(--font-size-base);
  font-weight: 500;
  white-space: nowrap;
  transition: opacity 0.15s;
}

.btn:hover {
  opacity: 0.85;
}

.result {
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--color-success-light);
  border: 1px solid #c2e7b0;
  border-radius: var(--radius);
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.result.error {
  background: var(--color-danger-light);
  border-color: #fbc4c4;
}

.result-label {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  white-space: nowrap;
}

.result-value {
  font-size: var(--font-size-base);
  font-weight: 600;
  color: var(--color-success);
  flex: 1;
}

.result.error .result-value {
  color: var(--color-danger);
}

.result-error {
  font-size: var(--font-size-sm);
  color: var(--color-danger);
}

.copy-btn {
  padding: 3px 10px;
  border: 1px solid #c2e7b0;
  border-radius: var(--radius);
  background: #fff;
  color: var(--color-success);
  font-size: var(--font-size-sm);
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.15s;
}

.copy-btn:hover {
  background: var(--color-success-light);
}

.shortcuts {
  padding: var(--spacing-lg);
}

.shortcuts h3 {
  font-size: var(--font-size-base);
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: var(--spacing-md);
}

.shortcut-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-sm);
}

.shortcut-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface);
  cursor: pointer;
  transition: all 0.15s;
  text-align: left;
}

.shortcut-item:hover {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
}

.shortcut-label {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.shortcut-value {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text);
}

.toast {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%) translateY(-100px);
  padding: 10px 20px;
  background: #f0f9eb;
  color: #67c23a;
  border: 1px solid #c2e7b0;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  transition: transform 0.3s ease;
  pointer-events: none;
}

.toast.visible {
  transform: translateX(-50%) translateY(0);
}
</style>
