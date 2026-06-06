recursive subroutine bad_factorial(n, result)
  integer, intent(in) :: n
  integer, intent(out) :: result
  real :: temp
  if (n <= 1) then
    result = 1
  else
    call bad_factorial(n-1, temp)
    result = n * int(temp)
  end if
end subroutine

subroutine run_bad_factorial()
  integer :: res
  call bad_factorial(5, res)
end subroutine
