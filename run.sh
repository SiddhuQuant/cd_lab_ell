#!/bin/bash
# run.sh
# Runs the Fortran Interface Checker tool.

if [ ! -f "build/fortran-interface-checker" ] && [ ! -f "build/fortran-interface-checker.exe" ]; then
    echo "Error: Executable not found. Please run ./build.sh first."
    exit 1
fi

if [ "$#" -eq 0 ]; then
    echo "Usage: ./run.sh <fortran_file1> <fortran_file2> ..."
    exit 1
fi

echo "Running Fortran Interface Checker..."
if [ -f "build/fortran-interface-checker.exe" ]; then
    ./build/fortran-interface-checker.exe "$@"
else
    ./build/fortran-interface-checker "$@"
fi
