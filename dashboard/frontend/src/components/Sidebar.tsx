import React, { useRef, useState } from 'react'
import type { FileItem } from '../types'

interface SidebarProps {
  files: FileItem[]
  activeFileId: string | null
  onSelectFile: (id: string) => void
  onAddFile: () => void
  onDeleteFile: (id: string) => void
  onRenameFile: (id: string, newName: string) => void
  onUploadFiles: (files: { name: string; content: string }[]) => void
}

function FileIcon({ name }: { name: string }) {
  const ext = name.split('.').pop()?.toLowerCase()
  const color =
    ext === 'f90' ? '#9cdcfe' : ext === 'f' ? '#ce9178' : '#cccccc'
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill={color}>
      <path d="M9 1H3a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V5L9 1z" />
      <path fill="#1e1e1e" fillOpacity="0.4" d="M9 1v4h4" />
    </svg>
  )
}

export default function Sidebar({
  files,
  activeFileId,
  onSelectFile,
  onAddFile,
  onDeleteFile,
  onRenameFile,
  onUploadFiles,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dirInputRef = useRef<HTMLInputElement>(null)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [contextMenu, setContextMenu] = useState<{
    id: string
    x: number
    y: number
  } | null>(null)

  function startRename(file: FileItem) {
    setRenamingId(file.id)
    setRenameValue(file.name)
    setContextMenu(null)
  }

  function commitRename(id: string) {
    const trimmed = renameValue.trim()
    if (trimmed) onRenameFile(id, trimmed)
    setRenamingId(null)
  }

  async function handleUploadFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const fileList = e.target.files
    if (!fileList) return
    const results: { name: string; content: string }[] = []
    for (const f of Array.from(fileList)) {
      const content = await f.text()
      results.push({ name: f.name, content })
    }
    onUploadFiles(results)
    e.target.value = ''
  }

  function handleContextMenu(e: React.MouseEvent, id: string) {
    e.preventDefault()
    setContextMenu({ id, x: e.clientX, y: e.clientY })
  }

  return (
    <aside
      className="flex flex-col h-full bg-[#252526] border-r border-[#3c3c3c] select-none"
      style={{ width: 220, minWidth: 160 }}
      onClick={() => setContextMenu(null)}
    >
      {/* Header */}
      <div className="panel-header justify-between" style={{ paddingTop: 10, paddingBottom: 10 }}>
        <span>Project Explorer</span>
        <div className="flex gap-1">
          <button
            onClick={onAddFile}
            title="New File"
            className="p-1 rounded hover:bg-[#3c3c3c] text-[#858585] hover:text-white transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M9 1H3a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V5L9 1zm0 1.5L12.5 5H9V2.5zM8.5 9h-2V7h-1v2h-2v1h2v2h1v-2h2V9z" />
            </svg>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Upload .f90 files"
            className="p-1 rounded hover:bg-[#3c3c3c] text-[#858585] hover:text-white transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
              <path d="M11.5 2a3.5 3.5 0 0 1 3.5 3.5v5A3.5 3.5 0 0 1 11.5 14H4A3.5 3.5 0 0 1 .5 10.5v-5A3.5 3.5 0 0 1 4 2h7.5zm-3.5 3v4H6.5L8 11l1.5-2H8.5V5H8z" />
            </svg>
          </button>
        </div>
      </div>

      {/* File list */}
      <div className="flex-1 overflow-y-auto py-1">
        {files.length === 0 && (
          <div className="px-4 py-6 text-center text-xs text-[#858585]">
            <div className="mb-2">No files yet.</div>
            <button onClick={onAddFile} className="text-[#0078d4] hover:underline">
              Add a file
            </button>{' '}
            or{' '}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-[#0078d4] hover:underline"
            >
              upload .f90
            </button>
          </div>
        )}
        {files.map((file) => (
          <div
            key={file.id}
            className={`file-item ${activeFileId === file.id ? 'active' : 'text-[#cccccc]'}`}
            onClick={() => onSelectFile(file.id)}
            onContextMenu={(e) => handleContextMenu(e, file.id)}
          >
            <FileIcon name={file.name} />
            {renamingId === file.id ? (
              <input
                autoFocus
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onBlur={() => commitRename(file.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitRename(file.id)
                  if (e.key === 'Escape') setRenamingId(null)
                }}
                className="flex-1 bg-[#3c3c3c] border border-[#0078d4] text-white text-xs px-1 py-0.5 rounded outline-none"
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span className="flex-1 text-xs truncate">{file.name}</span>
            )}
          </div>
        ))}
      </div>

      {/* Footer actions */}
      <div className="border-t border-[#3c3c3c] p-2 flex flex-col gap-1">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="btn-secondary w-full text-center text-xs"
        >
          Upload .f90 Files
        </button>
        <button
          onClick={() => dirInputRef.current?.click()}
          className="btn-secondary w-full text-center text-xs"
        >
          Upload Test Suite
        </button>
      </div>

      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".f90,.f,.for,.f77"
        multiple
        className="hidden"
        onChange={handleUploadFiles}
      />
      <input
        ref={dirInputRef}
        type="file"
        accept=".f90,.f,.for,.f77"
        multiple
        className="hidden"
        onChange={handleUploadFiles}
      />

      {/* Context menu */}
      {contextMenu && (
        <div
          className="fixed z-50 bg-[#252526] border border-[#3c3c3c] rounded shadow-lg py-1 text-xs w-36"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="w-full text-left px-3 py-1.5 hover:bg-[#094771] text-[#cccccc]"
            onClick={() => {
              const f = files.find((f) => f.id === contextMenu.id)
              if (f) startRename(f)
            }}
          >
            Rename
          </button>
          <hr className="border-[#3c3c3c] my-1" />
          <button
            className="w-full text-left px-3 py-1.5 hover:bg-red-900/30 text-red-400"
            onClick={() => {
              onDeleteFile(contextMenu.id)
              setContextMenu(null)
            }}
          >
            Delete
          </button>
        </div>
      )}
    </aside>
  )
}
