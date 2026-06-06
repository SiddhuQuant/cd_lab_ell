#!/bin/bash
echo "Running Fortran Interface Checker Test Suite..."
for i in {01..20}; do
  echo "--------------------------------------------------------"
  echo "Running Test $i..."
  ext=".f90"
  if [ "$i" == "13" ] || [ "$i" == "14" ]; then ext=".f"; fi
  ../../build/fortran-interface-checker "caller_${i}${ext}" "callee_${i}${ext}"
done
