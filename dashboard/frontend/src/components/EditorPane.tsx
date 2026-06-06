import React, { useCallback, useEffect, useRef } from 'react'
import Editor, { useMonaco } from '@monaco-editor/react'
import type { FileItem } from '../types'

interface EditorPaneProps {
  files: FileItem[]
  activeFileId: string | null
  onSelectFile: (id: string) => void
  onCloseFile: (id: string) => void
  onContentChange: (id: string, content: string) => void
}

function registerFortranLanguage(monaco: ReturnType<typeof useMonaco>) {
  if (!monaco) return
  if (monaco.languages.getLanguages().some((l) => l.id === 'fortran')) return

  monaco.languages.register({ id: 'fortran', extensions: ['.f90', '.f', '.for', '.f77'] })

  monaco.languages.setMonarchTokensProvider('fortran', {
    defaultToken: '',
    ignoreCase: true,
    keywords: [
      'program', 'end', 'subroutine', 'function', 'module', 'use', 'implicit',
      'none', 'integer', 'real', 'complex', 'logical', 'character', 'double',
      'precision', 'kind', 'type', 'intent', 'in', 'out', 'inout',
      'allocatable', 'dimension', 'parameter', 'external', 'intrinsic',
      'if', 'then', 'else', 'elseif', 'endif', 'end if',
      'do', 'while', 'enddo', 'end do', 'exit', 'cycle',
      'call', 'return', 'stop', 'print', 'write', 'read',
      'open', 'close', 'format', 'data', 'common', 'equivalence',
      'save', 'target', 'pointer', 'nullify', 'allocate', 'deallocate',
      'select', 'case', 'default', 'associate', 'block', 'contains',
      'interface', 'procedure', 'abstract', 'import', 'only',
      'public', 'private', 'protected', 'volatile',
      '.true.', '.false.', '.and.', '.or.', '.not.', '.eq.', '.ne.',
      '.lt.', '.le.', '.gt.', '.ge.',
    ],
    operators: ['=', '==', '/=', '<', '<=', '>', '>=', '+', '-', '*', '/', '**', '//', '=>'],
    tokenizer: {
      root: [
        // Comments
        [/!.*$/, 'comment'],
        // Strings
        [/"([^"\\]|\\.)*$/, 'string.invalid'],
        [/'([^'\\]|\\.)*$/, 'string.invalid'],
        [/"/, 'string', '@string_double'],
        [/'/, 'string', '@string_single'],
        // Numbers: real with exponent
        [/\b\d+\.\d*([eEdD][+-]?\d+)?\b/, 'number.float'],
        [/\b\d+[eEdD][+-]?\d+\b/, 'number.float'],
        [/\b\d+\b/, 'number'],
        // Logical literals
        [/\.(true|false)\./i, 'keyword'],
        // Logical operators
        [/\.(and|or|not|eq|ne|lt|le|gt|ge|eqv|neqv)\./i, 'keyword.operator'],
        // Kind specifiers like REAL(8) or INTEGER(kind=4)
        [/\b(real|integer|complex|logical|character)\s*\(\s*(kind\s*=\s*)?\d+\s*\)/i, 'type'],
        // Keywords
        [
          /\b(program|end\s+program|subroutine|end\s+subroutine|function|end\s+function|module|end\s+module|use|implicit|none|integer|real|complex|logical|character|double\s+precision|kind|type|intent|in|out|inout|allocatable|dimension|parameter|external|intrinsic|if|then|else|elseif|end\s*if|do|while|end\s*do|exit|cycle|call|return|stop|print|write|read|open|close|format|data|common|save|target|pointer|nullify|allocate|deallocate|select|case|default|associate|block|contains|interface|procedure|abstract|import|only|public|private|protected|volatile)\b/i,
          'keyword',
        ],
        // Identifiers
        [/[a-zA-Z_]\w*/, 'identifier'],
        // Operators
        [/[=<>!+\-*/\\^%&|~]+/, 'operator'],
        // Delimiters
        [/[()[\],;::]/, 'delimiter'],
        // Whitespace
        [/\s+/, 'white'],
      ],
      string_double: [
        [/[^"]+/, 'string'],
        [/""/, 'string.escape'],
        [/"/, 'string', '@pop'],
      ],
      string_single: [
        [/[^']+/, 'string'],
        [/''/, 'string.escape'],
        [/'/, 'string', '@pop'],
      ],
    },
  })

  monaco.editor.defineTheme('fortran-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: '569cd6', fontStyle: 'bold' },
      { token: 'keyword.operator', foreground: '569cd6' },
      { token: 'comment', foreground: '6a9955', fontStyle: 'italic' },
      { token: 'string', foreground: 'ce9178' },
      { token: 'string.escape', foreground: 'd7ba7d' },
      { token: 'number', foreground: 'b5cea8' },
      { token: 'number.float', foreground: 'b5cea8' },
      { token: 'type', foreground: '4ec9b0' },
      { token: 'operator', foreground: 'd4d4d4' },
      { token: 'delimiter', foreground: 'd4d4d4' },
      { token: 'identifier', foreground: '9cdcfe' },
    ],
    colors: {
      'editor.background': '#1e1e1e',
      'editor.foreground': '#d4d4d4',
      'editorLineNumber.foreground': '#858585',
      'editorCursor.foreground': '#aeafad',
      'editor.selectionBackground': '#264f78',
      'editor.inactiveSelectionBackground': '#3a3d41',
    },
  })
}

export default function EditorPane({
  files,
  activeFileId,
  onSelectFile,
  onCloseFile,
  onContentChange,
}: EditorPaneProps) {
  const monaco = useMonaco()
  const editorRef = useRef<unknown>(null)

  useEffect(() => {
    registerFortranLanguage(monaco)
    if (monaco) {
      monaco.editor.setTheme('fortran-dark')
    }
  }, [monaco])

  const activeFile = files.find((f) => f.id === activeFileId)

  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      if (activeFileId && value !== undefined) {
        onContentChange(activeFileId, value)
      }
    },
    [activeFileId, onContentChange]
  )

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] overflow-hidden">
      {/* Tab bar */}
      <div className="flex items-end overflow-x-auto bg-[#252526] border-b border-[#3c3c3c] shrink-0" style={{ minHeight: 35 }}>
        {files.length === 0 && (
          <div className="px-4 py-2 text-xs text-[#858585]">No files open</div>
        )}
        {files.map((file) => {
          const isActive = file.id === activeFileId
          return (
            <div
              key={file.id}
              className={`flex items-center gap-2 px-4 py-2 text-xs cursor-pointer border-r border-[#3c3c3c] whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[#1e1e1e] text-white border-t-2 border-t-[#0078d4]'
                  : 'bg-[#2d2d2d] text-[#858585] hover:text-[#cccccc] border-t-2 border-t-transparent'
              }`}
              onClick={() => onSelectFile(file.id)}
              style={{ marginTop: isActive ? 0 : 2 }}
            >
              <span>{file.name}</span>
              <button
                className="rounded hover:bg-[#3c3c3c] p-0.5 text-[#858585] hover:text-white transition-colors"
                onClick={(e) => {
                  e.stopPropagation()
                  onCloseFile(file.id)
                }}
              >
                <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 8.707l3.646 3.647.708-.707L8.707 8l3.647-3.646-.707-.708L8 7.293 4.354 3.646l-.707.708L7.293 8l-3.646 3.646.707.708L8 8.707z" />
                </svg>
              </button>
            </div>
          )
        })}
      </div>

      {/* Monaco editor */}
      <div className="flex-1 overflow-hidden">
        {activeFile ? (
          <Editor
            key={activeFile.id}
            height="100%"
            language="fortran"
            theme="fortran-dark"
            value={activeFile.content}
            onChange={handleEditorChange}
            onMount={(editor) => { editorRef.current = editor }}
            options={{
              fontSize: 13,
              fontFamily: '"Cascadia Code", "Fira Code", Consolas, monospace',
              fontLigatures: true,
              lineNumbers: 'on',
              minimap: { enabled: true, scale: 0.7 },
              scrollBeyondLastLine: false,
              wordWrap: 'on',
              automaticLayout: true,
              renderLineHighlight: 'gutter',
              cursorBlinking: 'smooth',
              smoothScrolling: true,
              padding: { top: 8, bottom: 8 },
              tabSize: 2,
              bracketPairColorization: { enabled: true },
              guides: { indentation: true, bracketPairs: true },
            }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-[#858585] gap-3">
            <svg width="48" height="48" viewBox="0 0 16 16" fill="#3c3c3c">
              <path d="M9 1H3a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V5L9 1zm0 1.5L12.5 5H9V2.5z" />
            </svg>
            <p className="text-sm">Select a file to edit</p>
            <p className="text-xs">or load a sample project from the toolbar</p>
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between px-3 py-0.5 bg-[#007acc] text-white text-xs shrink-0">
        <div className="flex items-center gap-3">
          <span>Fortran Interface Checker</span>
          {activeFile && <span>{activeFile.name}</span>}
        </div>
        <div className="flex items-center gap-3">
          {activeFile && (
            <span>
              {activeFile.content.split('\n').length} lines
            </span>
          )}
          <span>UTF-8</span>
          <span>Fortran 90</span>
        </div>
      </div>
    </div>
  )
}
