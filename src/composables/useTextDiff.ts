import { ref, computed } from 'vue'
import type { DiffResult, DiffLine, CharDiffSegment } from '@/types'

const MAX_CHAR_DIFF_LENGTH = 2000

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

function backtrackChars(dp: number[][], a: string[], b: string[]): CharDiffSegment[] {
  const segments: CharDiffSegment[] = []
  let i = a.length
  let j = b.length
  const stack: CharDiffSegment[] = []

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) {
      stack.push({ text: a[i - 1], type: 'equal' })
      i--
      j--
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      stack.push({ text: b[j - 1], type: 'changed' })
      j--
    } else {
      stack.push({ text: a[i - 1], type: 'changed' })
      i--
    }
  }

  while (stack.length > 0) {
    segments.push(stack.pop()!)
  }

  return segments
}

function computeCharDiff(a: string, b: string): { leftSegments: CharDiffSegment[], rightSegments: CharDiffSegment[] } {
  if (a.length > MAX_CHAR_DIFF_LENGTH || b.length > MAX_CHAR_DIFF_LENGTH) {
    return {
      leftSegments: [{ text: a, type: 'changed' }],
      rightSegments: [{ text: b, type: 'changed' }]
    }
  }

  const aChars = a.split('')
  const bChars = b.split('')

  const dp = computeLCS(aChars, bChars)
  const leftSegments = backtrackChars(dp, aChars, bChars)
  const rightSegments = backtrackChars(dp, bChars, aChars)

  return { leftSegments, rightSegments }
}

function enrichWithCharDiff(lines: DiffLine[]): DiffLine[] {
  const enriched: DiffLine[] = []
  let i = 0

  while (i < lines.length) {
    if (lines[i].status === 'equal') {
      enriched.push(lines[i])
      i++
      continue
    }

    const removedStart = i
    while (i < lines.length && lines[i].status === 'removed') i++
    const removedLines = lines.slice(removedStart, i)

    const addedStart = i
    while (i < lines.length && lines[i].status === 'added') i++
    const addedLines = lines.slice(addedStart, i)

    const maxLen = Math.max(removedLines.length, addedLines.length)
    for (let k = 0; k < maxLen; k++) {
      if (k < removedLines.length && k < addedLines.length) {
        const { leftSegments, rightSegments } = computeCharDiff(
          removedLines[k].content,
          addedLines[k].content
        )
        enriched.push({ ...removedLines[k], charSegments: leftSegments })
        enriched.push({ ...addedLines[k], charSegments: rightSegments })
      } else if (k < removedLines.length) {
        enriched.push({
          ...removedLines[k],
          charSegments: [{ text: removedLines[k].content, type: 'changed' }]
        })
      } else {
        enriched.push({
          ...addedLines[k],
          charSegments: [{ text: addedLines[k].content, type: 'changed' }]
        })
      }
    }
  }

  return enriched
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
    const rawLines = backtrack(dp, left, right)
    const lines = enrichWithCharDiff(rawLines)
    const hasChanges = lines.some(l => l.status !== 'equal')

    return { lines, hasChanges }
  })

  return { leftText, rightText, result }
}
