#!/bin/bash
# tests/run_tests.sh
# Evaluates the Fortran Interface Checker against a known test file.

# Go to project root
cd "$(dirname "$0")/.."

if [ ! -f "build/fortran-interface-checker" ] && [ ! -f "build/fortran-interface-checker.exe" ]; then
    echo "Error: Executable not found. Please build the project first."
    exit 1
fi

echo "Running evaluation on tests/test_mismatch.f90..."

if [ -f "build/fortran-interface-checker.exe" ]; then
    ./build/fortran-interface-checker.exe tests/test_mismatch.f90
else
    ./build/fortran-interface-checker tests/test_mismatch.f90
fi

echo "Evaluation finished."
