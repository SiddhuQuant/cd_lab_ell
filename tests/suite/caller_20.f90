program test20
  implicit none
  integer :: res
  integer, external :: compute_val
  res = compute_val()
end program
