# Fortran Interface Checker Dashboard

A production-ready web dashboard for demonstrating the Flang-based Fortran Interface Checker.
It allows evaluators to load or author multi-file Fortran projects, run both **GNU Fortran** and
the **Fortran Interface Checker** side-by-side, and instantly see which cross-translation-unit
interface mismatches gfortran silently misses.

---

## Architecture

```
dashboard/
├── backend/          FastAPI (Python) — runs gfortran and the checker binary
│   ├── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/         React + TypeScript + Vite + TailwindCSS + Monaco Editor
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── Sidebar.tsx       — project explorer (add / delete / rename / upload)
│   │   │   ├── EditorPane.tsx    — Monaco editor with Fortran syntax highlighting
│   │   │   ├── Toolbar.tsx       — Run Analysis, Load Sample, Export/Import
│   │   │   ├── ResultsPanel.tsx  — side-by-side gfortran vs checker results
│   │   │   └── StatsCards.tsx    — statistics summary cards
│   │   ├── data/sampleProjects.ts — 5 built-in mismatch examples
│   │   └── types/index.ts
│   ├── Dockerfile
│   └── nginx.conf
└── docker-compose.yml
```

---

## Quick Start (Development)

### Prerequisites

- Node.js 20+
- Python 3.10+
- `gfortran` on PATH (optional — shows "not found" message if absent)
- The compiled `fortran-interface-checker` binary (optional — falls back to simulation)

### 1. Start the backend

```bash
cd dashboard/backend
pip install -r requirements.txt

# Optional: point at your compiled checker
export CHECKER_BIN=../../build/fortran-interface-checker

uvicorn main:app --reload --port 8000
```

### 2. Start the frontend

```bash
cd dashboard/frontend
npm install
npm run dev
# Open http://localhost:5173
```

---

## Quick Start (Docker)

```bash
# From the project root (cd_elll/)
cd dashboard
docker-compose up --build
# Frontend → http://localhost:3000
# Backend  → http://localhost:8000
```

---

## Usage

### Load a sample project

Click **Load Sample** in the toolbar and pick one of the five built-in mismatch scenarios:

| Badge | Scenario |
|-------|----------|
| KIND | REAL(4) caller vs REAL(8) callee |
| ARGC | 3-argument call to a 2-argument subroutine |
| TYPE | REAL caller vs INTEGER callee |
| RANK | Scalar caller vs rank-1 array callee |
| INTENT | Constant literal passed to INTENT(OUT) dummy |

### Create a custom project

1. Use **Add File** or **Upload .f90 Files** in the left sidebar.
2. Edit source directly in the Monaco editor.
3. Click **Run Analysis** to execute both tools simultaneously.

### Understand the results

| Panel | What it shows |
|-------|---------------|
| GNU Fortran Result | Compilation status, stdout/stderr, warnings, errors |
| Interface Checker Result | Mismatches per call site with Caller/Callee details, statistics |

The key insight is that gfortran typically **compiles successfully** (exit 0) even for all
five mismatch categories, while the Interface Checker reports the precise argument-level
diagnostic.

### Export / Import

Use **Export** to save the current project as a JSON file and **Import** to restore it later.
This lets you share reproducible test cases.

---

## API Reference

Both endpoints accept and return JSON.

### `POST /run-gfortran`

```json
{
  "files": [
    { "name": "caller.f90", "content": "program main\n  ..." },
    { "name": "solver.f90", "content": "subroutine solve...\n  ..." }
  ]
}
```

Returns `GfortranResult`:
```json
{
  "success": true,
  "stdout": "",
  "stderr": "",
  "exit_code": 0,
  "runtime_ms": 312.5,
  "warnings": [],
  "errors": []
}
```

### `POST /run-interface-checker`

Same input. Returns `CheckerResult`:
```json
{
  "success": false,
  "diagnostics": [
    {
      "file": "caller.f90",
      "line": 4,
      "message": "Procedure compute_double argument #1 kind mismatch.",
      "severity": "error",
      "procedure": "compute_double",
      "argument_index": 1,
      "caller_val": "REAL(4)",
      "callee_val": "REAL(8)"
    }
  ],
  "stats": {
    "files_analyzed": 2,
    "procedures_discovered": 2,
    "call_sites_discovered": 1,
    "mismatches_detected": 1
  },
  "runtime_ms": 148.2,
  "raw_output": "Validation completed with 1 mismatches.",
  "available": true
}
```

### `GET /health`

```json
{ "status": "ok", "checker_available": true }
```

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `CHECKER_BIN` | `../../build/fortran-interface-checker` | Path to the compiled checker binary |
| `VITE_API_URL` | `/api` (proxied by Vite) | Backend base URL for the frontend |
