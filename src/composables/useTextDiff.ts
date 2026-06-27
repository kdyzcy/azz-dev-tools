import { ref, computed } from 'vue'
import type { DiffResult, DiffLine } from '@/types'

function computeLCS(a: string[], b: string[]): number[][] {
  const m = a.length
  const n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])
      }
    }
  }
  return dp
}

function backtrack(dp: number[][], a: string[], b: string[]): DiffLine[] {
  const result: DiffLine[] = []
  let i = a.length
  let j = b.length
  const stack: DiffLine[] = []

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      stack.push({
        content: a[i - 1],
        status: 'equal',
        leftLineNum: i,
        rightLineNum: j
      })
      i--
      j--
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      stack.push({
        content: b[j - 1],
        status: 'added',
        leftLineNum: null,
        rightLineNum: j
      })
      j--
    } else {
      stack.push({
        content: a[i - 1],
        status: 'removed',
        leftLineNum: i,
        rightLineNum: null
      })
      i--
    }
  }

  while (stack.length > 0) {
    result.push(stack.pop()!)
  }
  return result
}

export function useTextDiff() {
  const leftText = ref('')
  const rightText = ref('')

  const result = computed<DiffResult>(() => {
    const left = leftText.value.replace(/\r\n/g, '\n').split('\n')
    const right = rightText.value.replace(/\r\n/g, '\n').split('\n')

    if (left.length === 1 && left[0] === '' && right.length === 1 && right[0] === '') {
      return { lines: [], hasChanges: false }
    }

    const dp = computeLCS(left, right)
    const lines = backtrack(dp, left, right)
    const hasChanges = lines.some(l => l.status !== 'equal')

    return { lines, hasChanges }
  })

  return { leftText, rightText, result }
}
