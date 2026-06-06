#!/bin/bash
# build.sh
# Builds the Fortran Interface Checker tool using CMake.

set -e

# Create a build directory
mkdir -p build
cd build

# Configure the project
# Note: If LLVM or Flang are installed in custom locations, pass them here:
# cmake -DLLVM_DIR=/path/to/llvm/lib/cmake/llvm -DClang_DIR=/path/to/clang/lib/cmake/clang -DMLIR_DIR=/path/to/mlir/lib/cmake/mlir ..
cmake ..

# Build the project
cmake --build . --parallel $(nproc 2>/dev/null || echo 4)

echo "Build successful! Executable is at build/fortran-interface-checker"
