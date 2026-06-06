program test12
  implicit none
  real :: res
  real, external :: calc_val
  res = calc_val(5)
end program
