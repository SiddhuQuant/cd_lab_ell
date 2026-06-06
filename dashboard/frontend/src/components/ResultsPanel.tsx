import React, { useState } from 'react'
import type { GfortranResult, CheckerResult, Diagnostic } from '../types'
import StatsCards from './StatsCards'

interface ResultsPanelProps {
  gfortranResult: GfortranResult | null
  checkerResult: CheckerResult | null
  isRunning: boolean
}

function DiagnosticCard({ d }: { d: Diagnostic }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="diagnostic-card border-l-2 border-l-red-500">
      <button
        className="w-full text-left flex items-start gap-2"
        onClick={() => setExpanded((e) => !e)}
      >
        <svg width="12" height="12" viewBox="0 0 16 16" fill="#f44747" className="mt-0.5 shrink-0">
          <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm-.75 3h1.5v5h-1.5V4zm0 6h1.5v1.5h-1.5V10z" />
        </svg>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[#9cdcfe]">{d.file}</span>
            <span className="text-[#858585]">:</span>
            <span className="text-[#b5cea8]">{d.line}</span>
          </div>
          <div className="text-[#ce9178] mt-0.5">{d.message}</div>
        </div>
        <svg
          width="10" height="10" viewBox="0 0 16 16" fill="currentColor"
          className={`shrink-0 mt-1 text-[#858585] transition-transform ${expanded ? 'rotate-180' : ''}`}
        >
          <path d="M4 6l4 4 4-4H4z" />
        </svg>
      </button>
      {expanded && (d.caller_val || d.callee_val) && (
        <div className="mt-2 ml-5 grid grid-cols-2 gap-2">
          {d.caller_val && (
            <div>
              <div className="text-[#858585] text-[10px] uppercase tracking-wider mb-1">Caller</div>
              <code className="text-[#4ec9b0] text-xs bg-[#1e1e1e] px-1.5 py-0.5 rounded">
                {d.caller_val}
              </code>
            </div>
          )}
          {d.callee_val && (
            <div>
              <div className="text-[#858585] text-[10px] uppercase tracking-wider mb-1">Callee</div>
              <code className="text-red-400 text-xs bg-[#1e1e1e] px-1.5 py-0.5 rounded">
                {d.callee_val}
              </code>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function OutputBlock({ text, label }: { text: string; label: string }) {
  if (!text.trim()) return null
  return (
    <div className="mt-2">
      <div className="text-[10px] uppercase tracking-wider text-[#858585] mb-1">{label}</div>
      <pre className="bg-[#1e1e1e] border border-[#3c3c3c] rounded p-2 text-xs font-mono text-[#cccccc] overflow-x-auto whitespace-pre-wrap break-words max-h-32 overflow-y-auto">
        {text}
      </pre>
    </div>
  )
}

function GfortranPanel({ result }: { result: GfortranResult | null }) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="panel-header">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="#858585">
          <path d="M2 2h5l1 1h6v9H2V2z" />
        </svg>
        <span>GNU Fortran Result</span>
        {result && (
          <span className="ml-auto">
            {result.success ? (
              <span className="badge-success">
                <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M3.5 8l3 3 6-6-1-1-5 5-2-2-1 1z" />
                </svg>
                Compiled
              </span>
            ) : (
              <span className="badge-error">
                <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm-.75 3h1.5v5h-1.5V4zm0 6h1.5v1.5h-1.5V10z" />
                </svg>
                Failed
              </span>
            )}
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {!result ? (
          <div className="flex flex-col items-center justify-center h-full text-[#858585] gap-2">
            <svg width="32" height="32" viewBox="0 0 16 16" fill="#3c3c3c">
              <path d="M2 2h5l1 1h6v9H2V2z" />
            </svg>
            <p className="text-xs">Run analysis to see results</p>
          </div>
        ) : (
          <>
            {/* Status */}
            <div className="flex items-center gap-2 mb-3">
              {result.success ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="#4ec9b0">
                    <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm3.5 5l-4 5-2.5-2.5 1-1 1.5 1.5 3-3.75 1 .75z" />
                  </svg>
                  <span className="text-sm text-emerald-400 font-medium">Compilation Successful</span>
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="#f44747">
                    <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm-.75 3h1.5v5h-1.5V4zm0 6h1.5v1.5h-1.5V10z" />
                  </svg>
                  <span className="text-sm text-red-400 font-medium">Compilation Failed</span>
                </>
              )}
              <span className="ml-auto text-xs text-[#858585]">{result.runtime_ms.toFixed(1)} ms</span>
            </div>

            {/* Exit code */}
            <div className="text-xs text-[#858585] mb-2">
              Exit code: <code className="text-[#cccccc]">{result.exit_code}</code>
            </div>

            {/* Warnings */}
            {result.warnings.length > 0 && (
              <div className="mb-2">
                <div className="text-xs text-amber-400 font-medium mb-1">
                  {result.warnings.length} Warning{result.warnings.length !== 1 ? 's' : ''}
                </div>
                {result.warnings.map((w, i) => (
                  <div key={i} className="text-xs font-mono bg-amber-900/10 border border-amber-800/20 rounded px-2 py-1 mb-1 text-amber-300">
                    {w}
                  </div>
                ))}
              </div>
            )}

            {/* Errors */}
            {result.errors.length > 0 && (
              <div className="mb-2">
                <div className="text-xs text-red-400 font-medium mb-1">
                  {result.errors.length} Error{result.errors.length !== 1 ? 's' : ''}
                </div>
                {result.errors.map((e, i) => (
                  <div key={i} className="text-xs font-mono bg-red-900/10 border border-red-800/20 rounded px-2 py-1 mb-1 text-red-300">
                    {e}
                  </div>
                ))}
              </div>
            )}

            {result.success && result.warnings.length === 0 && result.errors.length === 0 && (
              <div className="text-xs text-[#858585] italic">No warnings generated.</div>
            )}

            <OutputBlock text={result.stdout} label="Stdout" />
            <OutputBlock text={result.stderr} label="Stderr" />

            {/* Key insight box */}
            {result.success && (
              <div className="mt-3 bg-amber-900/10 border border-amber-800/30 rounded p-2">
                <div className="text-xs text-amber-400 font-medium mb-1">Note</div>
                <p className="text-xs text-[#cccccc]">
                  gfortran compiled successfully — cross-translation-unit interface mismatches
                  are silently ignored. Run the Interface Checker to detect them.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function CheckerPanel({ result }: { result: CheckerResult | null }) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="panel-header">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="#858585">
          <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm0 2a5 5 0 1 1 0 10A5 5 0 0 1 8 3zm-.5 2v3.5l2.5 1.5.5-.87-2-1.2V5h-1z" />
        </svg>
        <span>Interface Checker Result</span>
        {result && (
          <span className="ml-auto flex items-center gap-1">
            {!result.available && (
              <span className="badge-warning text-[10px]">Simulated</span>
            )}
            {result.stats.mismatches_detected > 0 ? (
              <span className="badge-error">
                <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm-.75 3h1.5v5h-1.5V4zm0 6h1.5v1.5h-1.5V10z" />
                </svg>
                {result.stats.mismatches_detected} Mismatch{result.stats.mismatches_detected !== 1 ? 'es' : ''}
              </span>
            ) : (
              <span className="badge-success">
                <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M3.5 8l3 3 6-6-1-1-5 5-2-2-1 1z" />
                </svg>
                Clean
              </span>
            )}
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {!result ? (
          <div className="flex flex-col items-center justify-center h-full text-[#858585] gap-2">
            <svg width="32" height="32" viewBox="0 0 16 16" fill="#3c3c3c">
              <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm0 2a5 5 0 1 1 0 10A5 5 0 0 1 8 3z" />
            </svg>
            <p className="text-xs">Run analysis to see results</p>
          </div>
        ) : (
          <>
            {/* Stats cards */}
            <div className="mb-3">
              <StatsCards stats={result.stats} runtimeMs={result.runtime_ms} />
            </div>

            {/* Main status */}
            <div className="flex items-center gap-2 mb-3">
              {result.stats.mismatches_detected === 0 ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="#4ec9b0">
                    <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm3.5 5l-4 5-2.5-2.5 1-1 1.5 1.5 3-3.75 1 .75z" />
                  </svg>
                  <span className="text-sm text-emerald-400 font-medium">No mismatches found</span>
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="#f44747">
                    <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm-.75 3h1.5v5h-1.5V4zm0 6h1.5v1.5h-1.5V10z" />
                  </svg>
                  <span className="text-sm text-red-400 font-medium">
                    {result.stats.mismatches_detected} mismatch{result.stats.mismatches_detected !== 1 ? 'es' : ''} detected
                  </span>
                </>
              )}
            </div>

            {/* Diagnostics */}
            {result.diagnostics.length > 0 && (
              <div>
                <div className="text-xs font-medium text-[#858585] uppercase tracking-wider mb-2">
                  Diagnostics
                </div>
                {result.diagnostics.map((d, i) => (
                  <DiagnosticCard key={i} d={d} />
                ))}
              </div>
            )}

            {/* Raw output */}
            <OutputBlock text={result.raw_output} label="Raw Output" />

            {!result.available && (
              <div className="mt-3 bg-blue-900/10 border border-blue-800/30 rounded p-2">
                <div className="text-xs text-blue-400 font-medium mb-1">Simulation Mode</div>
                <p className="text-xs text-[#cccccc]">
                  The checker binary was not found at the expected path. Results above are
                  heuristically simulated. Build the project with <code className="text-[#ce9178]">./build.sh</code>{' '}
                  to use the real Flang-based analysis.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default function ResultsPanel({ gfortranResult, checkerResult, isRunning }: ResultsPanelProps) {
  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] border-l border-[#3c3c3c] overflow-hidden" style={{ width: 420, minWidth: 320 }}>
      {/* Comparison header */}
      <div className="flex items-center gap-2 px-3 py-2 bg-[#252526] border-b border-[#3c3c3c] shrink-0">
        <span className="text-xs font-semibold text-[#858585] uppercase tracking-wider">Comparison View</span>
        {isRunning && (
          <span className="ml-auto flex items-center gap-1.5 text-xs text-[#0078d4]">
            <svg className="animate-spin" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
            </svg>
            Analyzing…
          </span>
        )}
      </div>

      {/* Two stacked result panels */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* gfortran — top half */}
        <div className="flex-1 overflow-hidden border-b border-[#3c3c3c]">
          <GfortranPanel result={gfortranResult} />
        </div>

        {/* Checker — bottom half */}
        <div className="flex-1 overflow-hidden">
          <CheckerPanel result={checkerResult} />
        </div>
      </div>
    </div>
  )
}
