! tests/test_mismatch.f90
! Test file for Fortran Interface Checker

! --- Definitions ---

subroutine sub_correct(a, b)
    integer, intent(in) :: a
    real, intent(out) :: b
    b = real(a) * 2.0
end subroutine sub_correct

subroutine sub_arg_count(a, b, c)
    integer :: a, b, c
    c = a + b
end subroutine sub_arg_count

subroutine sub_type_mismatch(a)
    integer :: a
    a = a + 1
end subroutine sub_type_mismatch

subroutine sub_kind_mismatch(a)
    real(8) :: a
    a = a * 2.0d0
end subroutine sub_kind_mismatch

subroutine sub_rank_mismatch(a)
    integer, dimension(:) :: a
    a(1) = 0
end subroutine sub_rank_mismatch

subroutine sub_intent_mismatch(a)
    integer, intent(out) :: a
    a = 10
end subroutine sub_intent_mismatch

! --- Call Sites (Implicit interfaces assumed if not in a module) ---

program test_mismatches
    implicit none

    integer :: i_val
    real :: r_val
    real(8) :: d_val
    integer, dimension(10) :: arr_val

    i_val = 5
    r_val = 1.0
    d_val = 1.0d0

    ! 1. Correct Call
    call sub_correct(i_val, r_val)

    ! 2. Argument Count Mismatch (Expected 3, provided 2)
    call sub_arg_count(i_val, i_val)

    ! 3. Type Mismatch (Expected integer, provided real)
    call sub_type_mismatch(r_val)

    ! 4. Kind Mismatch (Expected real(8), provided real(4))
    call sub_kind_mismatch(r_val)

    ! 5. Rank Mismatch (Expected 1D array, provided scalar)
    call sub_rank_mismatch(i_val)

    ! 6. Intent Mismatch (Expected OUT variable, provided constant/expression)
    call sub_intent_mismatch(5)

end program test_mismatches
