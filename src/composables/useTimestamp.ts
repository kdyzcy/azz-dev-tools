import { ref, onMounted, onUnmounted } from 'vue'
import type { TimestampResult } from '@/types'

function padZero(n: number): string {
  return n.toString().padStart(2, '0')
}

function formatTimestamp(ts: number): string {
  const d = new Date(ts * 1000)
  return `${d.getFullYear()}-${padZero(d.getMonth() + 1)}-${padZero(d.getDate())} ${padZero(d.getHours())}:${padZero(d.getMinutes())}:${padZero(d.getSeconds())}`
}

function parseDateStr(dateStr: string): number | null {
  // Try native Date parsing
  const d = new Date(dateStr)
  if (!isNaN(d.getTime())) {
    return Math.floor(d.getTime() / 1000)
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
      return Math.floor(dt.getTime() / 1000)
    }
  }

  return null
}

export function useTimestamp() {
  const currentTimestamp = ref(Math.floor(Date.now() / 1000))
  const currentDateStr = ref(formatTimestamp(currentTimestamp.value))

  let interval: ReturnType<typeof setInterval> | null = null

  function toDate(timestamp: number): TimestampResult {
    if (isNaN(timestamp) || timestamp < 0) {
      return { timestamp: 0, dateString: '', isValid: false, error: '请输入有效的 Unix 时间戳' }
    }
    // Check reasonable range (1970-2099)
    if (timestamp > 4102444800) {
      return { timestamp: 0, dateString: '', isValid: false, error: '时间戳超出支持范围（1970-2099）' }
    }
    const dateString = formatTimestamp(timestamp)
    return { timestamp, dateString, isValid: true, error: null }
  }

  function toTimestamp(dateStr: string): TimestampResult {
    if (!dateStr.trim()) {
      return { timestamp: 0, dateString: '', isValid: false, error: '请输入日期时间' }
    }
    const ts = parseDateStr(dateStr)
    if (ts === null) {
      return { timestamp: 0, dateString: '', isValid: false, error: '日期格式无效，请使用 YYYY-MM-DD HH:mm:ss' }
    }
    return { timestamp: ts, dateString: dateStr, isValid: true, error: null }
  }

  onMounted(() => {
    interval = setInterval(() => {
      currentTimestamp.value = Math.floor(Date.now() / 1000)
      currentDateStr.value = formatTimestamp(currentTimestamp.value)
    }, 1000)
  })

  onUnmounted(() => {
    if (interval) clearInterval(interval)
  })

  return { currentTimestamp, currentDateStr, toDate, toTimestamp }
}
