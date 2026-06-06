cmake_minimum_required(VERSION 3.15)
project(FortranInterfaceChecker CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(LLVM REQUIRED CONFIG)

list(APPEND CMAKE_MODULE_PATH "${LLVM_CMAKE_DIR}")
include(AddLLVM)

add_definitions(${LLVM_DEFINITIONS})
include_directories(${LLVM_INCLUDE_DIRS})
link_directories(${LLVM_LIBRARY_DIRS})

add_executable(fortran-interface-checker
    src/main.cpp
    src/ProcedureDB.cpp
    src/InterfaceChecker.cpp
    src/ProcedureSignatureCollector.cpp
    src/CallSiteCollector.cpp
)

target_link_libraries(fortran-interface-checker
    PRIVATE
    -Wl,--start-group
    FortranSemantics
    FortranEvaluate
    FortranParser
    FortranDecimal
    FortranCommon
    LLVMSupport
    LLVMCore
    -Wl,--end-group
)

target_compile_definitions(fortran-interface-checker
    PRIVATE
    FLANG_LITTLE_ENDIAN=1
)

if(LLVM_LINK_LLVM_DYLIB)
  target_link_libraries(fortran-interface-checker PRIVATE LLVM)
endif()
