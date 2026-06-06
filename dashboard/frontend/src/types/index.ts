export interface FileItem {
  id: string
  name: string
  content: string
}

export interface GfortranResult {
  success: boolean
  stdout: string
  stderr: string
  exit_code: number
  runtime_ms: number
  warnings: string[]
  errors: string[]
}

export interface Diagnostic {
  file: string
  line: number
  message: string
  severity: 'error' | 'warning' | 'info'
  procedure?: string
  argument_index?: number
  caller_val?: string
  callee_val?: string
}

export interface CheckerStats {
  files_analyzed: number
  procedures_discovered: number
  call_sites_discovered: number
  mismatches_detected: number
}

export interface CheckerResult {
  success: boolean
  diagnostics: Diagnostic[]
  stats: CheckerStats
  runtime_ms: number
  raw_output: string
  available: boolean
}

export interface SampleProject {
  id: string
  name: string
  description: string
  badge: string
  files: { name: string; content: string }[]
}
