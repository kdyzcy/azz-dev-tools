<template>
  <div class="code-panel">
    <LineNumbers
      :line-count="lineCount"
      :scroll-top="scrollTop"
      :highlight-lines="highlightLines"
    />
    <div class="textarea-wrapper">
      <textarea
        ref="textareaRef"
        :value="modelValue"
        :readonly="readonly"
        :placeholder="placeholder"
        class="code-textarea"
        :class="{ 'has-highlights': highlightLines.length > 0 }"
        @input="onInput"
        @scroll="onScroll"
        spellcheck="false"
      />
      <div
        v-if="highlightLines.length > 0"
        class="highlight-overlay"
        ref="overlayRef"
      >
        <div
          v-for="n in totalLines"
          :key="n"
          class="overlay-line"
          :class="{ error: highlightLines.includes(n) }"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import LineNumbers from './LineNumbers.vue'

const props = withDefaults(defineProps<{
  modelValue: string
  readonly?: boolean
  placeholder?: string
  highlightLines?: number[]
}>(), {
  readonly: false,
  placeholder: '',
  highlightLines: () => []
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'scroll': [scrollTop: number]
}>()

const textareaRef = ref<HTMLTextAreaElement>()
const overlayRef = ref<HTMLDivElement>()
const scrollTop = ref(0)

const lineCount = computed(() => {
  if (!props.modelValue) return 0
  return props.modelValue.split('\n').length
})

const totalLines = computed(() => Math.max(lineCount.value, 1))

function onInput(e: Event) {
  const target = e.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
}

function onScroll(e: Event) {
  const target = e.target as HTMLTextAreaElement
  scrollTop.value = target.scrollTop
  if (overlayRef.value) {
    overlayRef.value.scrollTop = target.scrollTop
  }
  emit('scroll', target.scrollTop)
}
</script>

<style scoped>
.code-panel {
  display: flex;
  flex: 1;
  min-width: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--color-surface);
}

.textarea-wrapper {
  flex: 1;
  position: relative;
  min-width: 0;
}

.code-textarea {
  width: 100%;
  height: 100%;
  padding: var(--spacing-sm);
  border: none;
  outline: none;
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
  line-height: 1.6;
  color: var(--color-text);
  background: transparent;
  resize: none;
  position: relative;
  z-index: 2;
}

.code-textarea::placeholder {
  color: var(--color-text-secondary);
  opacity: 0.6;
}

.highlight-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 1;
}

.overlay-line {
  height: calc(var(--font-size-sm) * 1.6);
}

.overlay-line.error {
  background: var(--color-danger-light);
}
</style>
