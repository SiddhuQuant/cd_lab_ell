# Fortran Interface Checker

A Flang-based static analysis tool designed to detect procedure interface mismatches across translation units in Fortran programs using implicit interfaces.

## Problem Statement
In Fortran, procedure calls can occur without explicit interfaces. When the caller and callee are compiled separately (in different translation units), traditional compilers (including modern `gfortran` and `flang`) may fail to detect mismatches in:
- Argument count
- Type
- Kind
- Rank
- INTENT

These silent bugs can cause data corruption, incorrect numerical results, or runtime crashes.

## Solution
This tool builds a global procedure signature database by parsing and analyzing the semantic structure of all provided Fortran source files using LLVM's Flang frontend. It then validates every call site against the global database to find and report any interface mismatches.

## Requirements
- CMake 3.15+
- A modern C++17 compiler
- LLVM and Flang libraries (f18/modern flang)

## Building
Run the provided build script:
```bash
./build.sh
```
If your LLVM/Flang installation is in a custom path, you may need to edit `build.sh` or pass `LLVM_DIR` and `Flang_DIR` to CMake.

## Usage
Run the checker on multiple Fortran files:
```bash
./run.sh src1.f90 src2.f90
```

## Testing
Run the evaluation test suite:
```bash
cd tests
./run_tests.sh
```

## Documentation
- [DESIGN.md](DESIGN.md): Architectural overview.
- [IMPLEMENTATION.md](IMPLEMENTATION.md): Flang AST and Semantics traversal details.
- [EVALUATION.md](EVALUATION.md): Test cases and evaluation results.
