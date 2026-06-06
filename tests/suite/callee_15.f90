recursive subroutine factorial(n, result)
  integer, intent(in) :: n
  integer, intent(out) :: result
  integer :: temp
  if (n <= 1) then
    result = 1
  else
    call factorial(n-1, temp)
    result = n * temp
  end if
end subroutine
