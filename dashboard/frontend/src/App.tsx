import React, { useCallback, useState } from 'react'
import type { FileItem, GfortranResult, CheckerResult, SampleProject } from './types'
import Sidebar from './components/Sidebar'
import EditorPane from './components/EditorPane'
import Toolbar from './components/Toolbar'
import ResultsPanel from './components/ResultsPanel'

const API_BASE = import.meta.env.VITE_API_URL ?? '/api'

function makeId() {
  return Math.random().toString(36).slice(2, 10)
}

function newFile(name: string, content = ''): FileItem {
  return { id: makeId(), name, content }
}

export default function App() {
  const [files, setFiles] = useState<FileItem[]>([])
  const [activeFileId, setActiveFileId] = useState<string | null>(null)
  const [gfortranResult, setGfortranResult] = useState<GfortranResult | null>(null)
  const [checkerResult, setCheckerResult] = useState<CheckerResult | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ── File management ────────────────────────────────────────────────────────

  const handleAddFile = useCallback(() => {
    const name = prompt('File name (e.g. solver.f90):')?.trim()
    if (!name) return
    const file = newFile(name)
    setFiles((prev) => [...prev, file])
    setActiveFileId(file.id)
  }, [])

  const handleDeleteFile = useCallback(
    (id: string) => {
      setFiles((prev) => {
        const next = prev.filter((f) => f.id !== id)
        if (activeFileId === id) {
          setActiveFileId(next.length > 0 ? next[next.length - 1].id : null)
        }
        return next
      })
    },
    [activeFileId]
  )

  const handleRenameFile = useCallback((id: string, newName: string) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, name: newName } : f)))
  }, [])

  const handleUploadFiles = useCallback(
    (uploaded: { name: string; content: string }[]) => {
      const newFiles = uploaded.map((u) => newFile(u.name, u.content))
      setFiles((prev) => {
        const existingNames = new Set(prev.map((f) => f.name))
        const toAdd = newFiles.filter((f) => !existingNames.has(f.name))
        // Update existing files with same name
        const updated = prev.map((f) => {
          const match = newFiles.find((nf) => nf.name === f.name)
          return match ? { ...f, content: match.content } : f
        })
        return [...updated, ...toAdd]
      })
      if (newFiles.length > 0) setActiveFileId(newFiles[0].id)
    },
    []
  )

  const handleContentChange = useCallback((id: string, content: string) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, content } : f)))
  }, [])

  const handleCloseFile = useCallback(
    (id: string) => {
      // Closing just deselects; we keep file in sidebar
      if (activeFileId === id) {
        const idx = files.findIndex((f) => f.id === id)
        const next = files[idx - 1] ?? files[idx + 1] ?? null
        setActiveFileId(next?.id ?? null)
      }
    },
    [activeFileId, files]
  )

  // ── Analysis ────────────────────────────────────────────────────────────────

  const apiPayload = useCallback(
    () => ({ files: files.map((f) => ({ name: f.name, content: f.content })) }),
    [files]
  )

  const runGfortran = useCallback(async () => {
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/run-gfortran`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiPayload()),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data: GfortranResult = await res.json()
      setGfortranResult(data)
    } catch (e) {
      setError(`gfortran request failed: ${String(e)}`)
    }
  }, [apiPayload])

  const runChecker = useCallback(async () => {
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/run-interface-checker`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiPayload()),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data: CheckerResult = await res.json()
      setCheckerResult(data)
    } catch (e) {
      setError(`Checker request failed: ${String(e)}`)
    }
  }, [apiPayload])

  const handleRunAnalysis = useCallback(async () => {
    if (isRunning || files.length === 0) return
    setIsRunning(true)
    setGfortranResult(null)
    setCheckerResult(null)
    setError(null)
    try {
      await Promise.all([runGfortran(), runChecker()])
    } finally {
      setIsRunning(false)
    }
  }, [isRunning, files, runGfortran, runChecker])

  const handleCompileGfortran = useCallback(async () => {
    if (isRunning || files.length === 0) return
    setIsRunning(true)
    setGfortranResult(null)
    setError(null)
    try {
      await runGfortran()
    } finally {
      setIsRunning(false)
    }
  }, [isRunning, files, runGfortran])

  // ── Project management ──────────────────────────────────────────────────────

  const handleClearProject = useCallback(() => {
    if (!window.confirm('Clear all files and results?')) return
    setFiles([])
    setActiveFileId(null)
    setGfortranResult(null)
    setCheckerResult(null)
    setError(null)
  }, [])

  const handleLoadSample = useCallback((project: SampleProject) => {
    const loaded = project.files.map((f) => newFile(f.name, f.content))
    setFiles(loaded)
    setActiveFileId(loaded[0]?.id ?? null)
    setGfortranResult(null)
    setCheckerResult(null)
    setError(null)
  }, [])

  const handleExportProject = useCallback(() => {
    const data = {
      name: 'fortran-project',
      exported_at: new Date().toISOString(),
      files: files.map((f) => ({ name: f.name, content: f.content })),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'fortran-project.json'
    a.click()
    URL.revokeObjectURL(url)
  }, [files])

  const handleImportProject = useCallback(
    (imported: { name: string; content: string }[]) => {
      const loaded = imported.map((f) => newFile(f.name, f.content))
      setFiles(loaded)
      setActiveFileId(loaded[0]?.id ?? null)
      setGfortranResult(null)
      setCheckerResult(null)
    },
    []
  )

  return (
    <div className="flex flex-col h-screen bg-[#1e1e1e] text-[#cccccc] overflow-hidden">
      {/* Top toolbar */}
      <Toolbar
        isRunning={isRunning}
        hasFiles={files.length > 0}
        onRunAnalysis={handleRunAnalysis}
        onCompileGfortran={handleCompileGfortran}
        onClearProject={handleClearProject}
        onLoadSample={handleLoadSample}
        onExportProject={handleExportProject}
        onImportProject={handleImportProject}
      />

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-2 bg-red-900/30 border-b border-red-800/50 text-red-400 text-xs shrink-0">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm-.75 3h1.5v5h-1.5V4zm0 6h1.5v1.5h-1.5V10z" />
          </svg>
          {error}
          <button className="ml-auto hover:text-white" onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {/* Main three-panel layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Sidebar */}
        <Sidebar
          files={files}
          activeFileId={activeFileId}
          onSelectFile={setActiveFileId}
          onAddFile={handleAddFile}
          onDeleteFile={handleDeleteFile}
          onRenameFile={handleRenameFile}
          onUploadFiles={handleUploadFiles}
        />

        {/* Center: Editor */}
        <div className="flex-1 overflow-hidden">
          <EditorPane
            files={files}
            activeFileId={activeFileId}
            onSelectFile={setActiveFileId}
            onCloseFile={handleCloseFile}
            onContentChange={handleContentChange}
          />
        </div>

        {/* Right: Results */}
        <ResultsPanel
          gfortranResult={gfortranResult}
          checkerResult={checkerResult}
          isRunning={isRunning}
        />
      </div>
    </div>
  )
}
