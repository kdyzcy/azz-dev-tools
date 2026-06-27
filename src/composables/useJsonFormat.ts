import { ref, computed } from 'vue'
import type { FormatResult } from '@/types'

function repairJson(input: string): string {
  let s = input.trim()
  if (!s) return s

  // Remove trailing commas before } or ]
  s = s.replace(/,\s*([\]}])/g, '$1')

  // Balance brackets
  const openBraces = (s.match(/{/g) || []).length
  const closeBraces = (s.match(/}/g) || []).length
  const openBrackets = (s.match(/\[/g) || []).length
  const closeBrackets = (s.match(/]/g) || []).length

  for (let i = 0; i < openBrackets - closeBrackets; i++) s += ']'
  for (let i = 0; i < openBraces - closeBraces; i++) s += '}'

  return s
}

export function useJsonFormat() {
  const input = ref('')
  const result = computed<FormatResult>(() => {
    const raw = input.value
    if (!raw.trim()) {
      return { formatted: '', lines: [], lineCount: 0, isValid: true, error: null }
    }

    // Size warning
    if (raw.length > 1_000_000) {
      return {
        formatted: '',
        lines: [],
        lineCount: 0,
        isValid: false,
        error: '输入内容超过 1MB，已跳过格式化'
      }
    }

    // Try direct parse
    try {
      const parsed = JSON.parse(raw)
      const formatted = JSON.stringify(parsed, null, 2)
      const lines = formatted.split('\n')
      return { formatted, lines, lineCount: lines.length, isValid: true, error: null }
    } catch {
      // Best-effort repair
      try {
        const repaired = repairJson(raw)
        const parsed = JSON.parse(repaired)
        const formatted = JSON.stringify(parsed, null, 2)
        const lines = formatted.split('\n')
        return { formatted, lines, lineCount: lines.length, isValid: true, error: null }
      } catch {
        // Last resort: just indent the raw text
        const lines = raw.split('\n')
        return { formatted: raw, lines, lineCount: lines.length, isValid: false, error: 'JSON 格式不完整，已尽力格式化' }
      }
    }
  })

  return { input, result }
}
