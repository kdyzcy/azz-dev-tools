export interface Tool {
  id: string
  name: string
  route: string
  icon: string
}

export interface FormatResult {
  formatted: string
  lines: string[]
  lineCount: number
  isValid: boolean
  error: string | null
}

export interface ValidationResult {
  isValid: boolean
  errors: ValidationError[]
}

export interface ValidationError {
  line: number
  column: number
  message: string
}

export interface DiffResult {
  lines: DiffLine[]
  hasChanges: boolean
}

export interface CharDiffSegment {
  text: string
  type: 'equal' | 'changed'
}

export interface DiffLine {
  content: string
  status: 'equal' | 'added' | 'removed'
  leftLineNum: number | null
  rightLineNum: number | null
  charSegments?: CharDiffSegment[]
}

export interface TimestampResult {
  timestamp: number
  dateString: string
  isValid: boolean
  error: string | null
}

export interface QrCodeResult {
  dataUrl: string | null
  isValid: boolean
  error: string | null
}
