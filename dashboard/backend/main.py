import os
import re
import sys
import time
import uuid
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Fortran Interface Checker Dashboard API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Path to the compiled fortran-interface-checker binary.
# Adjust if your binary is elsewhere.
CHECKER_BIN = os.environ.get(
    "CHECKER_BIN",
    str(Path(__file__).parent.parent.parent / "build" / "fortran-interface-checker"),
)


class SourceFile(BaseModel):
    name: str
    content: str


class AnalysisRequest(BaseModel):
    files: List[SourceFile]


class GfortranResult(BaseModel):
    success: bool
    stdout: str
    stderr: str
    exit_code: int
    runtime_ms: float
    warnings: List[str]
    errors: List[str]


class Diagnostic(BaseModel):
    file: str
    line: int
    message: str
    severity: str
    procedure: Optional[str] = None
    argument_index: Optional[int] = None
    caller_val: Optional[str] = None
    callee_val: Optional[str] = None


class CheckerStats(BaseModel):
    files_analyzed: int
    procedures_discovered: int
    call_sites_discovered: int
    mismatches_detected: int


class CheckerResult(BaseModel):
    success: bool
    diagnostics: List[Diagnostic]
    stats: CheckerStats
    runtime_ms: float
    raw_output: str
    available: bool  # False if binary not found


def write_workspace(files: List[SourceFile]) -> str:
    workspace = tempfile.mkdtemp(prefix="fic_")
    for f in files:
        dest = Path(workspace) / f.name
        dest.write_text(f.content, encoding="utf-8")
    return workspace


def count_procedures(files: List[SourceFile]) -> int:
    count = 0
    pattern = re.compile(
        r"^\s*(subroutine|function|program)\s+\w+", re.IGNORECASE | re.MULTILINE
    )
    for f in files:
        count += len(pattern.findall(f.content))
    return count


def count_call_sites(files: List[SourceFile]) -> int:
    count = 0
    call_pattern = re.compile(r"^\s*call\s+\w+", re.IGNORECASE | re.MULTILINE)
    func_pattern = re.compile(r"\b\w+\s*\(", re.MULTILINE)
    for f in files:
        count += len(call_pattern.findall(f.content))
    return count


def parse_gfortran_output(stdout: str, stderr: str) -> tuple[List[str], List[str]]:
    warnings, errors = [], []
    for line in (stdout + "\n" + stderr).splitlines():
        l = line.strip()
        if not l:
            continue
        if "warning:" in l.lower():
            warnings.append(l)
        elif "error:" in l.lower():
            errors.append(l)
    return warnings, errors


def parse_checker_stderr(stderr: str, workspace: str) -> List[Diagnostic]:
    """Parse the checker's stderr which follows the pattern:
    <file>:<line>: error:
    Procedure <name> argument #<n> <kind> mismatch.
    Caller: <value>
    Callee: <value>
    (blank line)
    """
    diagnostics: List[Diagnostic] = []
    lines = stderr.splitlines()
    i = 0
    while i < len(lines):
        raw = lines[i]
        # Match "path/to/file.f90:3: error:" pattern
        m = re.match(r"^(.+?):(\d+):\s*error:\s*$", raw.strip())
        if m:
            filepath = m.group(1)
            lineno = int(m.group(2))
            filename = Path(filepath.replace(workspace, "").lstrip("/\\")).name or filepath

            message = lines[i + 1].strip() if i + 1 < len(lines) else ""
            caller_val = ""
            callee_val = ""
            if i + 2 < len(lines) and lines[i + 2].startswith("Caller:"):
                caller_val = lines[i + 2].replace("Caller:", "").strip()
            if i + 3 < len(lines) and lines[i + 3].startswith("Callee:"):
                callee_val = lines[i + 3].replace("Callee:", "").strip()

            # Extract procedure name and argument index from the message
            proc_match = re.search(r"Procedure\s+(\w+)", message)
            arg_match = re.search(r"argument\s+#(\d+)", message)

            diagnostics.append(
                Diagnostic(
                    file=filename,
                    line=lineno,
                    message=message,
                    severity="error",
                    procedure=proc_match.group(1) if proc_match else None,
                    argument_index=int(arg_match.group(1)) if arg_match else None,
                    caller_val=caller_val if caller_val else None,
                    callee_val=callee_val if callee_val else None,
                )
            )
            i += 5
            continue
        i += 1
    return diagnostics


def _is_checker_executable() -> bool:
    p = Path(CHECKER_BIN)
    if not p.exists():
        return False
    # On Windows, a Linux ELF binary exists on disk but cannot run.
    # Quick-probe: try reading the ELF magic bytes.
    try:
        with open(p, "rb") as f:
            magic = f.read(4)
        if sys.platform == "win32" and magic == b"\x7fELF":
            return False
    except OSError:
        return False
    return True


@app.get("/health")
def health():
    return {"status": "ok", "checker_available": _is_checker_executable()}


@app.post("/run-gfortran", response_model=GfortranResult)
def run_gfortran(req: AnalysisRequest):
    if not req.files:
        raise HTTPException(status_code=400, detail="No files provided")

    workspace = write_workspace(req.files)
    try:
        file_names = [f.name for f in req.files]
        cmd = ["gfortran", "-o", "/dev/null"] + file_names

        # On Windows use nul instead of /dev/null
        if sys.platform == "win32":
            cmd = ["gfortran"] + file_names

        t0 = time.perf_counter()
        result = subprocess.run(
            cmd,
            cwd=workspace,
            capture_output=True,
            text=True,
            timeout=60,
        )
        elapsed = (time.perf_counter() - t0) * 1000

        warnings, errors = parse_gfortran_output(result.stdout, result.stderr)

        return GfortranResult(
            success=result.returncode == 0,
            stdout=result.stdout,
            stderr=result.stderr,
            exit_code=result.returncode,
            runtime_ms=round(elapsed, 2),
            warnings=warnings,
            errors=errors,
        )
    except FileNotFoundError:
        return GfortranResult(
            success=False,
            stdout="",
            stderr="gfortran not found. Install GNU Fortran to use this feature.",
            exit_code=-1,
            runtime_ms=0,
            warnings=[],
            errors=["gfortran not found on PATH"],
        )
    except subprocess.TimeoutExpired:
        return GfortranResult(
            success=False,
            stdout="",
            stderr="Compilation timed out after 60 seconds.",
            exit_code=-2,
            runtime_ms=60000,
            warnings=[],
            errors=["Compilation timeout"],
        )
    finally:
        shutil.rmtree(workspace, ignore_errors=True)


@app.post("/run-interface-checker", response_model=CheckerResult)
def run_interface_checker(req: AnalysisRequest):
    if not req.files:
        raise HTTPException(status_code=400, detail="No files provided")

    checker_path = Path(CHECKER_BIN)
    checker_available = _is_checker_executable()

    workspace = write_workspace(req.files)
    try:
        procs = count_procedures(req.files)
        calls = count_call_sites(req.files)

        if not checker_available:
            # Return a simulated result for demonstration when binary isn't present
            return _simulate_checker_result(req.files, procs, calls)

        file_names = [f.name for f in req.files]
        cmd = [str(checker_path)] + file_names

        t0 = time.perf_counter()
        try:
            result = subprocess.run(
                cmd,
                cwd=workspace,
                capture_output=True,
                text=True,
                timeout=120,
            )
        except (OSError, PermissionError) as exc:
            # Binary exists but cannot be executed on this OS (e.g. Linux ELF on Windows)
            return _simulate_checker_result(req.files, procs, calls)
        elapsed = (time.perf_counter() - t0) * 1000

        diagnostics = parse_checker_stderr(result.stderr, workspace)
        mismatches = len(diagnostics)

        raw = result.stdout + result.stderr

        return CheckerResult(
            success=result.returncode == 0,
            diagnostics=diagnostics,
            stats=CheckerStats(
                files_analyzed=len(req.files),
                procedures_discovered=procs,
                call_sites_discovered=calls,
                mismatches_detected=mismatches,
            ),
            runtime_ms=round(elapsed, 2),
            raw_output=raw.strip(),
            available=True,
        )
    except subprocess.TimeoutExpired:
        return CheckerResult(
            success=False,
            diagnostics=[],
            stats=CheckerStats(
                files_analyzed=len(req.files),
                procedures_discovered=procs,
                call_sites_discovered=calls,
                mismatches_detected=0,
            ),
            runtime_ms=120000,
            raw_output="Analysis timed out after 120 seconds.",
            available=True,
        )
    finally:
        shutil.rmtree(workspace, ignore_errors=True)


def _simulate_checker_result(
    files: List[SourceFile], procs: int, calls: int
) -> CheckerResult:
    """
    When the checker binary is not compiled/available, produce a simulated
    result by applying heuristic pattern matching so the UI is still
    demonstrable in a browser-only environment.
    """
    import time as _time

    t0 = _time.perf_counter()
    diagnostics: List[Diagnostic] = []

    content_map = {f.name: f.content for f in files}

    kind_re = re.compile(
        r"call\s+(\w+)\s*\(([^)]*)\)", re.IGNORECASE | re.MULTILINE
    )

    def kind_of(varname: str, src: str) -> str:
        # Matches: real(8) [, any_attrs]* :: varname   (multiline, any attrs allowed)
        decl = re.search(
            rf"^\s*(real|integer)\s*\(\s*(?:kind\s*=\s*)?(\d+)\s*\)[^=\n]*\b{re.escape(varname)}\b",
            src,
            re.IGNORECASE | re.MULTILINE,
        )
        if decl:
            return f"{decl.group(1).upper()}({decl.group(2)})"
        # Matches: real [, any_attrs]* :: varname   (no kind → default kind 4)
        decl2 = re.search(
            rf"^\s*(real|integer)[^(=\n]*\b{re.escape(varname)}\b",
            src,
            re.IGNORECASE | re.MULTILINE,
        )
        if decl2:
            return f"{decl2.group(1).upper()}(4)"
        return ""

    def get_formal_kind(proc: str, argidx: int) -> str:
        for fname, src in content_map.items():
            sub_m = re.search(
                rf"subroutine\s+{proc}\s*\(([^)]*)\)", src, re.IGNORECASE
            )
            if sub_m:
                params = [p.strip() for p in sub_m.group(1).split(",")]
                if argidx < len(params):
                    return kind_of(params[argidx], src)
        return ""

    for fname, src in content_map.items():
        for call_m in kind_re.finditer(src):
            proc_name = call_m.group(1)
            args_str = call_m.group(2)
            args = [a.strip() for a in args_str.split(",") if a.strip()]
            line = src[: call_m.start()].count("\n") + 1

            for idx, arg in enumerate(args):
                actual_kind = kind_of(arg, src)
                formal_kind = get_formal_kind(proc_name, idx)
                if actual_kind and formal_kind and actual_kind != formal_kind:
                    diagnostics.append(
                        Diagnostic(
                            file=fname,
                            line=line,
                            message=f"Procedure {proc_name} argument #{idx+1} kind mismatch.",
                            severity="error",
                            procedure=proc_name,
                            argument_index=idx + 1,
                            caller_val=actual_kind,
                            callee_val=formal_kind,
                        )
                    )

    elapsed = (_time.perf_counter() - t0) * 1000

    # Build summary line
    n = len(diagnostics)
    if n == 0:
        raw = "Validation successful. No interface mismatches found.\n(Simulated — checker binary not compiled)"
    else:
        raw = f"Validation completed with {n} mismatch(es).\n(Simulated — checker binary not compiled)"

    return CheckerResult(
        success=n == 0,
        diagnostics=diagnostics,
        stats=CheckerStats(
            files_analyzed=len(files),
            procedures_discovered=procs,
            call_sites_discovered=calls,
            mismatches_detected=n,
        ),
        runtime_ms=round(elapsed, 2),
        raw_output=raw,
        available=False,
    )
