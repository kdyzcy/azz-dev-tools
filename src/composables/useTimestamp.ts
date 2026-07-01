import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { TimestampResult } from '@/types'

type TimeUnit = 'seconds' | 'milliseconds'

function padZero(n: number): string {
  return n.toString().padStart(2, '0')
}

function formatTimestamp(ts: number, unit: TimeUnit = 'seconds'): string {
  const ms = unit === 'seconds' ? ts * 1000 : ts
  const d = new Date(ms)
  return `${d.getFullYear()}-${padZero(d.getMonth() + 1)}-${padZero(d.getDate())} ${padZero(d.getHours())}:${padZero(d.getMinutes())}:${padZero(d.getSeconds())}`
}

function parseDateStr(dateStr: string, unit: TimeUnit = 'seconds'): number | null {
  // Try native Date parsing
  const d = new Date(dateStr)
  if (!isNaN(d.getTime())) {
    return unit === 'seconds' ? Math.floor(d.getTime() / 1000) : d.getTime()
  }

  // Try manual parse: YYYY-MM-DD HH:mm:ss
  const match = dateStr.trim().match(
    /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/
  )
  if (match) {
    const [, y, mo, d2, h = '0', mi = '0', s = '0'] = match
    const dt = new Date(
      parseInt(y), parseInt(mo) - 1, parseInt(d2),
      parseInt(h), parseInt(mi), parseInt(s)
    )
    if (!isNaN(dt.getTime())) {
      return unit === 'seconds' ? Math.floor(dt.getTime() / 1000) : dt.getTime()
    }
  }

  return null
}

export function useTimestamp() {
  const timeUnit = ref<TimeUnit>('seconds')
  const currentTimestamp = ref(Math.floor(Date.now() / 1000))
  const currentDateStr = ref(formatTimestamp(currentTimestamp.value, timeUnit.value))

  let interval: ReturnType<typeof setInterval> | null = null

  const unitLabel = computed(() => timeUnit.value === 'seconds' ? '秒' : '毫秒')

  function toggleUnit() {
    timeUnit.value = timeUnit.value === 'seconds' ? 'milliseconds' : 'seconds'
    updateCurrentTime()
  }

  function updateCurrentTime() {
    const now = Date.now()
    currentTimestamp.value = timeUnit.value === 'seconds' ? Math.floor(now / 1000) : now
    currentDateStr.value = formatTimestamp(currentTimestamp.value, timeUnit.value)
  }

  function toDate(timestamp: number): TimestampResult {
    if (isNaN(timestamp) || timestamp < 0) {
      return { timestamp: 0, dateString: '', isValid: false, error: '请输入有效的 Unix 时间戳' }
    }
    // Check reasonable range based on unit
    const maxTs = timeUnit.value === 'seconds' ? 4102444800 : 4102444800000
    if (timestamp > maxTs) {
      return { timestamp: 0, dateString: '', isValid: false, error: '时间戳超出支持范围（1970-2099）' }
    }
    const dateString = formatTimestamp(timestamp, timeUnit.value)
    return { timestamp, dateString, isValid: true, error: null }
  }

  function toTimestamp(dateStr: string): TimestampResult {
    if (!dateStr.trim()) {
      return { timestamp: 0, dateString: '', isValid: false, error: '请输入日期时间' }
    }
    const ts = parseDateStr(dateStr, timeUnit.value)
    if (ts === null) {
      return { timestamp: 0, dateString: '', isValid: false, error: '日期格式无效，请使用 YYYY-MM-DD HH:mm:ss' }
    }
    return { timestamp: ts, dateString: dateStr, isValid: true, error: null }
  }

  onMounted(() => {
    interval = setInterval(updateCurrentTime, 1000)
  })

  onUnmounted(() => {
    if (interval) clearInterval(interval)
  })

  return {
    timeUnit,
    unitLabel,
    currentTimestamp,
    currentDateStr,
    toggleUnit,
    toDate,
    toTimestamp
  }
}
