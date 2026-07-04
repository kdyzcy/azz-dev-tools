<template>
  <div class="text-diff">
    <div class="tool-header">
      <div class="header-top">
        <div class="header-icon">⇔</div>
        <div class="header-info">
          <h2>文本对照</h2>
          <p class="tool-desc">在左右两侧分别输入文本，差异字符将用下划线标记</p>
        </div>
        <div class="header-actions">
          <button class="action-btn" @click="swapSides" title="交换左右">交换</button>
          <button class="action-btn" @click="clearAll" title="清空">清空</button>
          <button class="action-btn" @click="loadSample" title="加载示例">示例</button>
        </div>
      </div>
      <div class="stats-bar">
        <span class="stat">
          <span class="stat-label">状态</span>
          <span v-if="!leftText && !rightText" class="stat-value idle">等待输入</span>
          <span v-else-if="!result.hasChanges" class="stat-value valid">完全一致</span>
          <span v-else class="stat-value changed">存在差异</span>
        </span>
        <span class="stat">
          <span class="stat-label">相同行</span>
          <span class="stat-value stat-equal">{{ equalCount }}</span>
        </span>
        <span class="stat">
          <span class="stat-label">删除行</span>
          <span class="stat-value stat-removed">{{ removedCount }}</span>
        </span>
        <span class="stat">
          <span class="stat-label">新增行</span>
          <span class="stat-value stat-added">{{ addedCount }}</span>
        </span>
      </div>
    </div>
    <div class="diff-inputs">
      <div class="panel-container">
        <div class="panel-label">
          <span class="label-dot removed-dot"></span>
          原始文本
        </div>
        <textarea
          v-model="leftText"
          class="diff-textarea"
          placeholder="请输入原始文本..."
          spellcheck="false"
          @scroll="syncScroll($event, 'left')"
          ref="leftRef"
        />
      </div>
      <div class="panel-container">
        <div class="panel-label">
          <span class="label-dot added-dot"></span>
          修改后文本
        </div>
        <textarea
          v-model="rightText"
          class="diff-textarea"
          placeholder="请输入修改后文本..."
          spellcheck="false"
          @scroll="syncScroll($event, 'right')"
          ref="rightRef"
        />
      </div>
    </div>
    <div class="diff-result">
      <div class="result-header">
        <span class="panel-label">
          <span class="label-dot equal-dot"></span>
          对照结果
        </span>
        <div class="legend">
          <span class="legend-item"><span class="legend-swatch equal"></span>相同</span>
          <span class="legend-item"><span class="legend-swatch removed"></span>删除</span>
          <span class="legend-item"><span class="legend-swatch added"></span>新增</span>
        </div>
      </div>
      <div class="diff-output" ref="diffOutputRef">
        <template v-if="result.lines.length > 0">
          <div
            v-for="(line, i) in result.lines"
            :key="i"
            class="diff-line"
            :class="line.status"
          >
            <span class="diff-marker">{{ line.status === 'added' ? '+' : line.status === 'removed' ? '-' : ' ' }}</span>
            <span class="diff-line-num left-num">{{ line.leftLineNum ?? '' }}</span>
            <span class="diff-line-num right-num">{{ line.rightLineNum ?? '' }}</span>
            <span v-if="!line.charSegments" class="diff-content">{{ line.content }}</span>
            <span v-else class="diff-content">
              <span
                v-for="(seg, si) in line.charSegments"
                :key="si"
                :class="seg.type === 'changed' ? 'char-changed' : 'char-equal'"
              >{{ seg.text }}</span>
            </span>
          </div>
        </template>
        <div v-else class="empty-hint">在上方输入文本后，对照结果将在此处显示</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTextDiff } from '@/composables/useTextDiff'

const { leftText, rightText, result } = useTextDiff()

const leftRef = ref<HTMLTextAreaElement>()
const rightRef = ref<HTMLTextAreaElement>()
const diffOutputRef = ref<HTMLDivElement>()

const equalCount = computed(() => result.value.lines.filter(l => l.status === 'equal').length)
const removedCount = computed(() => result.value.lines.filter(l => l.status === 'removed').length)
const addedCount = computed(() => result.value.lines.filter(l => l.status === 'added').length)

function syncScroll(e: Event, source: 'left' | 'right') {
  const target = e.target as HTMLTextAreaElement
  const other = source === 'left' ? rightRef.value : leftRef.value
  if (other) {
    other.scrollTop = target.scrollTop
  }
}

function swapSides() {
  const tmp = leftText.value
  leftText.value = rightText.value
  rightText.value = tmp
}

function clearAll() {
  leftText.value = ''
  rightText.value = ''
}

function loadSample() {
  leftText.value = `function hello(name) {
  console.log("Hello, " + name)
  return true
}

const items = [1, 2, 3]
const total = items.reduce((a, b) => a + b, 0)`

  rightText.value = `function hello(name, greeting = "Hello") {
  console.log(\`\${greeting}, \${name}!\`)
  return true
}

const items = [1, 2, 3, 4]
const total = items.reduce((a, b) => a + b, 0)
console.log(total)`
}
</script>

<style scoped>
.text-diff {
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
  background: linear-gradient(135deg, #e6a23c, #f0c78a);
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
  font-family: var(--font-family);
}

.stat-value.idle {
  color: var(--color-text-secondary);
  font-weight: 500;
}

.stat-value.valid {
  color: var(--color-success);
}

.stat-value.changed {
  color: var(--color-warning);
}

.stat-equal {
  color: var(--color-text);
  font-family: var(--font-mono);
}

.stat-removed {
  color: var(--color-danger);
  font-family: var(--font-mono);
}

.stat-added {
  color: var(--color-success);
  font-family: var(--font-mono);
}

.diff-inputs {
  display: flex;
  gap: var(--spacing-lg);
  height: 35%;
  min-height: 180px;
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

.removed-dot {
  background: var(--color-danger);
}

.added-dot {
  background: var(--color-success);
}

.equal-dot {
  background: var(--color-text-secondary);
}

.diff-textarea {
  flex: 1;
  min-height: 0;
  padding: var(--spacing-sm);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
  line-height: 1.6;
  resize: none;
  outline: none;
  background: var(--color-surface);
}

.diff-textarea:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.diff-result {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-sm);
}

.legend {
  display: flex;
  gap: var(--spacing-md);
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.legend-swatch {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.legend-swatch.equal {
  background: var(--color-bg);
  border: 1px solid var(--color-border);
}

.legend-swatch.removed {
  background: var(--color-danger-light);
  border: 1px solid #fbc4c4;
}

.legend-swatch.added {
  background: var(--color-success-light);
  border: 1px solid #c2e7b0;
}

.diff-output {
  flex: 1;
  min-height: 0;
  overflow: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface);
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
  line-height: 1.6;
}

.diff-line {
  display: flex;
  padding: 0 var(--spacing-sm);
  white-space: pre;
  transition: background 0.1s;
}

.diff-line.added {
  background: var(--color-success-light);
}

.diff-line.removed {
  background: var(--color-danger-light);
}

.diff-line.added .diff-content,
.diff-line.removed .diff-content {
  /* Blanket underline removed - now using character-level highlighting */
}

.char-changed {
  text-decoration: underline;
  text-decoration-color: var(--color-danger);
  text-underline-offset: 3px;
}

.char-equal {
  /* No underline */
}

.diff-marker {
  width: 16px;
  min-width: 16px;
  text-align: center;
  color: var(--color-text-secondary);
  user-select: none;
  font-weight: 600;
}

.diff-line.added .diff-marker {
  color: var(--color-success);
}

.diff-line.removed .diff-marker {
  color: var(--color-danger);
}

.diff-line-num {
  width: 36px;
  min-width: 36px;
  color: var(--color-text-secondary);
  text-align: right;
  padding-right: var(--spacing-sm);
  user-select: none;
  opacity: 0.7;
}

.diff-content {
  flex: 1;
  min-width: 0;
}

.empty-hint {
  padding: var(--spacing-xl);
  text-align: center;
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  font-family: var(--font-family);
}
</style>
