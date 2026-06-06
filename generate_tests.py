import os

suite_dir = "tests/suite"
os.makedirs(suite_dir, exist_ok=True)

test_cases = [
    # Category 1: Argument Count Mismatch
    ("01", "caller", "program test01\n  implicit none\n  integer :: a = 5\n  call calc_sum(a)\nend program"),
    ("01", "callee", "subroutine calc_sum(a, b)\n  integer :: a, b\n  print *, a + b\nend subroutine"),

    ("02", "caller", "program test02\n  implicit none\n  integer :: x = 1, y = 2, z = 3\n  call do_work(x, y, z)\nend program"),
    ("02", "callee", "subroutine do_work(a, b)\n  integer :: a, b\n  print *, a, b\nend subroutine"),

    # Category 2: Type Mismatch
    ("03", "caller", "program test03\n  implicit none\n  real :: x = 3.14\n  call print_int(x)\nend program"),
    ("03", "callee", "subroutine print_int(i)\n  integer :: i\n  print *, \"Int: \", i\nend subroutine"),

    ("04", "caller", "program test04\n  implicit none\n  logical :: flag = .true.\n  call print_char(flag)\nend program"),
    ("04", "callee", "subroutine print_char(c)\n  character :: c\n  print *, c\nend subroutine"),

    # Category 3: Kind Mismatch
    ("05", "caller", "program test05\n  implicit none\n  real(4) :: val = 1.0\n  call compute_double(val)\nend program"),
    ("05", "callee", "subroutine compute_double(d)\n  real(8) :: d\n  d = d * 2.0d0\nend subroutine"),

    ("06", "caller", "program test06\n  implicit none\n  integer(8) :: big_val = 100\n  call handle_int(big_val)\nend program"),
    ("06", "callee", "subroutine handle_int(i)\n  integer(4) :: i\n  print *, i\nend subroutine"),

    # Category 4: Rank Mismatch
    ("07", "caller", "program test07\n  implicit none\n  integer :: val = 5\n  call modify_array(val)\nend program"),
    ("07", "callee", "subroutine modify_array(arr)\n  integer, dimension(10) :: arr\n  arr(1) = 10\nend subroutine"),

    ("08", "caller", "program test08\n  implicit none\n  integer, dimension(100) :: vec\n  call process_matrix(vec)\nend program"),
    ("08", "callee", "subroutine process_matrix(mat)\n  integer, dimension(10, 10) :: mat\n  mat(1,1) = 0\nend subroutine"),

    # Category 5: INTENT Mismatch
    ("09", "caller", "program test09\n  implicit none\n  call get_value(10)\nend program"),
    ("09", "callee", "subroutine get_value(x)\n  integer, intent(out) :: x\n  x = 42\nend subroutine"),

    ("10", "caller", "program test10\n  implicit none\n  integer :: a = 5\n  call increment(a + 5)\nend program"),
    ("10", "callee", "subroutine increment(x)\n  integer, intent(inout) :: x\n  x = x + 1\nend subroutine"),

    # Category 6: Correct Programs
    ("11", "caller", "program test11\n  implicit none\n  real :: a = 1.0\n  call valid_sub(a)\nend program"),
    ("11", "callee", "subroutine valid_sub(x)\n  real, intent(in) :: x\n  print *, x\nend subroutine"),

    ("12", "caller", "program test12\n  implicit none\n  real :: res\n  real, external :: calc_val\n  res = calc_val(5)\nend program"),
    ("12", "callee", "function calc_val(i)\n  real :: calc_val\n  integer, intent(in) :: i\n  calc_val = real(i) * 2.0\nend function"),

    # Category 7: Legacy Fortran 77 Programs
    ("13", "caller", "      PROGRAM TEST13\n      I = 10\n      CALL OLD_SUB(I)\n      END"),
    ("13", "callee", "      SUBROUTINE OLD_SUB(N)\n      N = N + 1\n      RETURN\n      END"),

    ("14", "caller", "      PROGRAM TEST14\n      X = 3.14\n      CALL OLD_INT_SUB(X)\n      END"),
    ("14", "callee", "      SUBROUTINE OLD_INT_SUB(I)\n      PRINT *, I\n      RETURN\n      END"),

    # Category 8: Recursive Procedures
    ("15", "caller", "program test15\n  implicit none\n  integer :: res\n  call factorial(5, res)\nend program"),
    ("15", "callee", "recursive subroutine factorial(n, result)\n  integer, intent(in) :: n\n  integer, intent(out) :: result\n  integer :: temp\n  if (n <= 1) then\n    result = 1\n  else\n    call factorial(n-1, temp)\n    result = n * temp\n  end if\nend subroutine"),

    ("16", "caller", "program test16\n  call run_bad_factorial()\nend program"),
    ("16", "callee", "recursive subroutine bad_factorial(n, result)\n  integer, intent(in) :: n\n  integer, intent(out) :: result\n  real :: temp\n  if (n <= 1) then\n    result = 1\n  else\n    call bad_factorial(n-1, temp)\n    result = n * int(temp)\n  end if\nend subroutine\n\nsubroutine run_bad_factorial()\n  integer :: res\n  call bad_factorial(5, res)\nend subroutine"),

    # Category 9: Module Procedures
    ("17", "caller", "program test17\n  use my_mod\n  implicit none\n  integer :: a = 5\n  call mod_sub(a)\nend program"),
    ("17", "callee", "module my_mod\ncontains\n  subroutine mod_sub(x)\n    integer :: x\n  end subroutine\nend module"),

    ("18", "caller", "program test18\n  use bad_mod\n  implicit none\n  real :: a = 5.0\n  call mod_sub_bad(a)\nend program"),
    ("18", "callee", "module bad_mod\ncontains\n  subroutine mod_sub_bad(x)\n    integer :: x\n  end subroutine\nend module"),

    # Category 10: Complex & Edge Cases
    ("19", "caller", "program test19\n  implicit none\n  real :: x = 1.0, y = 2.0\n  call complex_calc(x, y, 3)\nend program"),
    ("19", "callee", "subroutine complex_calc(a, b)\n  integer :: a, b\n  print *, a + b\nend subroutine"),

    ("20", "caller", "program test20\n  implicit none\n  integer :: res\n  integer, external :: compute_val\n  res = compute_val()\nend program"),
    ("20", "callee", "function compute_val()\n  real :: compute_val\n  compute_val = 3.14\nend function"),
]

for test_num, role, code in test_cases:
    # Use .f for F77 tests to force fixed-form if needed, else .f90
    ext = ".f" if test_num in ["13", "14"] else ".f90"
    filename = f"{role}_{test_num}{ext}"
    filepath = os.path.join(suite_dir, filename)
    with open(filepath, "w") as f:
        f.write(code + "\n")

run_script_path = os.path.join(suite_dir, "run_suite.sh")
with open(run_script_path, "w") as f:
    f.write("#!/bin/bash\n")
    f.write('echo "Running Fortran Interface Checker Test Suite..."\n')
    f.write('for i in {01..20}; do\n')
    f.write('  echo "--------------------------------------------------------"\n')
    f.write('  echo "Running Test $i..."\n')
    f.write('  ext=".f90"\n')
    f.write('  if [ "$i" == "13" ] || [ "$i" == "14" ]; then ext=".f"; fi\n')
    f.write('  ../../build/fortran-interface-checker "caller_${i}${ext}" "callee_${i}${ext}"\n')
    f.write('done\n')

print(f"Generated 40 test files and run_suite.sh in {suite_dir}")
