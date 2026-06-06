import React, { useRef, useState } from 'react'
import type { SampleProject } from '../types'
import { SAMPLE_PROJECTS } from '../data/sampleProjects'

interface ToolbarProps {
  isRunning: boolean
  hasFiles: boolean
  onRunAnalysis: () => void
  onCompileGfortran: () => void
  onClearProject: () => void
  onLoadSample: (project: SampleProject) => void
  onExportProject: () => void
  onImportProject: (files: { name: string; content: string }[]) => void
}

export default function Toolbar({
  isRunning,
  hasFiles,
  onRunAnalysis,
  onCompileGfortran,
  onClearProject,
  onLoadSample,
  onExportProject,
  onImportProject,
}: ToolbarProps) {
  const importRef = useRef<HTMLInputElement>(null)
  const [samplesOpen, setSamplesOpen] = useState(false)

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    try {
      const data = JSON.parse(text)
      if (Array.isArray(data.files)) {
        onImportProject(data.files)
      }
    } catch {
      alert('Invalid project file. Expected JSON with a "files" array.')
    }
    e.target.value = ''
  }

  return (
    <header className="flex items-center gap-2 px-4 py-2 bg-[#3c3c3c] border-b border-[#2d2d2d] shrink-0">
      {/* Logo / Title */}
      <div className="flex items-center gap-2 mr-4">
        <svg width="20" height="20" viewBox="0 0 16 16" fill="#0078d4">
          <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm0 2a5 5 0 1 1 0 10A5 5 0 0 1 8 3zm-.5 2v3.5l2.5 1.5.5-.87-2-1.2V5h-1z" />
        </svg>
        <span className="text-sm font-semibold text-white hidden md:block">
          Fortran Interface Checker
        </span>
      </div>

      {/* Primary actions */}
      <button
        onClick={onRunAnalysis}
        disabled={isRunning || !hasFiles}
        className="btn-primary flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
        title="Run both gfortran and Interface Checker"
      >
        {isRunning ? (
          <>
            <svg className="animate-spin" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
            </svg>
            Running…
          </>
        ) : (
          <>
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
              <path d="M3 2l10 6-10 6V2z" />
            </svg>
            Run Analysis
          </>
        )}
      </button>

      <button
        onClick={onCompileGfortran}
        disabled={isRunning || !hasFiles}
        className="btn-secondary flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
        title="Compile with gfortran only"
      >
        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
          <path d="M2 2h5l1 1h6v9H2V2zm3 4v5h6V8H8V6H5z" fillOpacity="0.7" />
        </svg>
        Compile with gfortran
      </button>

      <div className="w-px h-5 bg-[#555] mx-1" />

      {/* Sample projects dropdown */}
      <div className="relative">
        <button
          onClick={() => setSamplesOpen((o) => !o)}
          className="btn-secondary flex items-center gap-1.5"
          title="Load a built-in sample project"
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
            <path d="M2 2h12v2H2zM2 6h8v2H2zM2 10h10v2H2z" />
          </svg>
          Load Sample
          <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor">
            <path d="M4 6l4 4 4-4H4z" />
          </svg>
        </button>
        {samplesOpen && (
          <div className="absolute top-full left-0 mt-1 z-50 bg-[#252526] border border-[#3c3c3c] rounded shadow-xl w-64 py-1">
            {SAMPLE_PROJECTS.map((p) => (
              <button
                key={p.id}
                className="w-full text-left px-3 py-2 hover:bg-[#094771] transition-colors"
                onClick={() => {
                  onLoadSample(p)
                  setSamplesOpen(false)
                }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono bg-[#0078d4]/20 text-[#0078d4] px-1.5 py-0.5 rounded">
                    {p.badge}
                  </span>
                  <span className="text-xs text-white">{p.name}</span>
                </div>
                <p className="text-xs text-[#858585] mt-0.5 ml-10">{p.description}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="w-px h-5 bg-[#555] mx-1" />

      {/* Secondary actions */}
      <button
        onClick={onExportProject}
        disabled={!hasFiles}
        className="btn-secondary flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
        title="Export project as JSON"
      >
        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
          <path d="M2 13h12v1H2zm6-2l4-4-.7-.7L8.5 9.6V2h-1v7.6L4.7 6.3l-.7.7 4 4z" />
        </svg>
        Export
      </button>

      <button
        onClick={() => importRef.current?.click()}
        className="btn-secondary flex items-center gap-1.5"
        title="Import project from JSON"
      >
        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
          <path d="M2 13h12v1H2zm6-9L4 8l.7.7 2.8-2.8V14h1V5.9l2.8 2.8.7-.7L8 4z" />
        </svg>
        Import
      </button>

      <button
        onClick={onClearProject}
        disabled={!hasFiles}
        className="btn-danger flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed ml-auto"
        title="Clear all files and results"
      >
        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
          <path d="M6.5 1h3l1 1H14v1H2V2h3.5l1-1zm1.293 4.293L8 5l.707.707L10.293 7.28l-.707.707-1.293-1.293V12H7V6.694L5.707 7.987l-.707-.707 2.793-2.987z" />
        </svg>
        Clear Project
      </button>

      <input ref={importRef} type="file" accept=".json" className="hidden" onChange={handleImport} />

      {/* Click-away for dropdown */}
      {samplesOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setSamplesOpen(false)} />
      )}
    </header>
  )
}
