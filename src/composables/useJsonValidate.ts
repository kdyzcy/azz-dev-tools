import { ref, watch } from 'vue'
import type { ValidationResult, ValidationError } from '@/types'

function parseJsonError(message: string, input: string): ValidationError {
  // Try to extract position from error message
  const posMatch = message.match(/position\s+(\d+)/i)
  if (posMatch) {
    const pos = parseInt(posMatch[1], 10)
    const before = input.substring(0, pos)
    const line = (before.match(/\n/g) || []).length + 1
    const lastNewline = before.lastIndexOf('\n')
    const column = pos - lastNewline
    return { line, column, message }
  }

  // Try to extract line:column
  const lineColMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i)
  if (lineColMatch) {
    return {
      line: parseInt(lineColMatch[1], 10),
      column: parseInt(lineColMatch[2], 10),
      message
    }
  }

  // Fallback: report at line 1
  return { line: 1, column: 1, message }
}

export function useJsonValidate(debounceMs = 300) {
  const input = ref('')
  const result = ref<ValidationResult>({ isValid: true, errors: [] })

  let timer: ReturnType<typeof setTimeout> | null = null

  function validate(raw: string) {
    if (!raw.trim()) {
      result.value = { isValid: true, errors: [] }
      return
    }

    try {
      JSON.parse(raw)
      result.value = { isValid: true, errors: [] }
    } catch (e: any) {
      const error = parseJsonError(e.message || '未知错误', raw)
      result.value = { isValid: false, errors: [error] }
    }
  }

  watch(input, (val) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => validate(val), debounceMs)
  })

  return { input, result }
}
