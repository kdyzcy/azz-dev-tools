<template>
  <div class="line-numbers" ref="container">
    <div
      v-for="n in lineCount"
      :key="n"
      class="line-number"
      :class="{ highlighted: highlightLines.includes(n) }"
    >
      {{ n }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  lineCount: number
  scrollTop?: number
  highlightLines?: number[]
}>(), {
  scrollTop: 0,
  highlightLines: () => []
})

const container = ref<HTMLDivElement>()

watch(() => props.scrollTop, (val) => {
  if (container.value) {
    container.value.scrollTop = val
  }
})
</script>

<style scoped>
.line-numbers {
  width: 48px;
  min-width: 48px;
  padding: var(--spacing-sm) var(--spacing-xs);
  text-align: right;
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
  line-height: 1.6;
  color: var(--color-text-secondary);
  background: var(--color-bg);
  border-right: 1px solid var(--color-border);
  overflow: hidden;
  user-select: none;
}

.line-number {
  height: calc(var(--font-size-sm) * 1.6);
}

.line-number.highlighted {
  color: var(--color-danger);
  font-weight: 600;
}
</style>
