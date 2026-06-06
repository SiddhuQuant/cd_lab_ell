import type { SampleProject } from '../types'

export const SAMPLE_PROJECTS: SampleProject[] = [
  {
    id: 'kind-mismatch',
    name: 'Kind Mismatch',
    description: 'Caller passes REAL(4), callee expects REAL(8)',
    badge: 'KIND',
    files: [
      {
        name: 'caller.f90',
        content: `program main
  implicit none
  real(4) :: val = 1.0
  ! Calling compute_double with a REAL(4) value,
  ! but the subroutine expects REAL(8)
  call compute_double(val)
end program main
`,
      },
      {
        name: 'solver.f90',
        content: `subroutine compute_double(d)
  implicit none
  real(8), intent(inout) :: d
  d = d * 2.0d0
  print *, 'Result:', d
end subroutine compute_double
`,
      },
    ],
  },
  {
    id: 'arg-count-mismatch',
    name: 'Argument Count Mismatch',
    description: 'Caller passes 3 arguments, callee expects 2',
    badge: 'ARGC',
    files: [
      {
        name: 'caller.f90',
        content: `program main
  implicit none
  real :: a = 1.0, b = 2.0, c = 3.0
  ! Passing 3 arguments to a subroutine that only accepts 2
  call add_values(a, b, c)
end program main
`,
      },
      {
        name: 'adder.f90',
        content: `subroutine add_values(x, y)
  implicit none
  real, intent(in) :: x, y
  print *, 'Sum:', x + y
end subroutine add_values
`,
      },
    ],
  },
  {
    id: 'type-mismatch',
    name: 'Type Mismatch',
    description: 'Caller passes REAL, callee expects INTEGER',
    badge: 'TYPE',
    files: [
      {
        name: 'caller.f90',
        content: `program main
  implicit none
  real :: x = 3.14
  ! Passing a REAL variable to a subroutine
  ! that expects an INTEGER parameter
  call print_int(x)
end program main
`,
      },
      {
        name: 'printer.f90',
        content: `subroutine print_int(n)
  implicit none
  integer, intent(in) :: n
  print *, 'Value:', n
end subroutine print_int
`,
      },
    ],
  },
  {
    id: 'rank-mismatch',
    name: 'Rank Mismatch',
    description: 'Caller passes a scalar, callee expects a 1D array',
    badge: 'RANK',
    files: [
      {
        name: 'caller.f90',
        content: `program main
  implicit none
  integer :: val = 5
  ! Passing a scalar integer where a rank-1
  ! array (dimension(10)) is expected
  call modify_array(val)
end program main
`,
      },
      {
        name: 'modifier.f90',
        content: `subroutine modify_array(arr)
  implicit none
  integer, dimension(10), intent(inout) :: arr
  arr(1) = 10
  print *, 'First element set to 10'
end subroutine modify_array
`,
      },
    ],
  },
  {
    id: 'intent-mismatch',
    name: 'INTENT Mismatch',
    description: 'Caller passes a constant expression to an INTENT(OUT) dummy',
    badge: 'INTENT',
    files: [
      {
        name: 'caller.f90',
        content: `program main
  implicit none
  ! Passing integer literal 10 (an immutable expression)
  ! to a subroutine whose dummy argument is INTENT(OUT)
  call get_value(10)
end program main
`,
      },
      {
        name: 'getter.f90',
        content: `subroutine get_value(x)
  implicit none
  integer, intent(out) :: x
  x = 42
  print *, 'Value set to:', x
end subroutine get_value
`,
      },
    ],
  },
]
