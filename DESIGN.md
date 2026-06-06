# Design of Fortran Interface Checker

## Architecture Overview

The tool is designed as a standalone static analysis utility using the LLVM/Flang frontend. It operates in two main phases:

1. **Extraction Phase**: Parsing all Fortran source files, running Flang's semantic analysis to resolve symbols and types, and extracting a database of procedure signatures and procedure call sites.
2. **Analysis Phase**: Cross-referencing every extracted call site against the global procedure signature database to find inconsistencies.

## Data Structures

### `ProcedureSignature`
Represents the definition of a Fortran procedure (SUBROUTINE or FUNCTION).
- **name**: `std::string`
- **sourceFile**: `std::string`
- **lineNumber**: `int`
- **arguments**: A list of `ArgumentInfo` objects

### `ArgumentInfo`
Details about a specific formal or actual argument.
- **name**: `std::string` (optional for actual arguments)
- **type**: `enum` (INTEGER, REAL, COMPLEX, CHARACTER, LOGICAL, DERIVED)
- **kind**: `int` (e.g., 4, 8)
- **rank**: `int` (number of dimensions; 0 for scalar)
- **intent**: `enum` (IN, OUT, INOUT, UNKNOWN)

### `CallSite`
Represents an invocation of a procedure.
- **callerFile**: `std::string`
- **lineNumber**: `int`
- **calleeName**: `std::string`
- **actualArguments**: A list of `ArgumentInfo` objects representing the actual arguments passed at the call site.

## Components

1. **ProcedureDB**: A central repository that stores `ProcedureSignature`s and `CallSite`s. It exposes a `validate()` method that iterates through all call sites and checks them against the known signatures.
2. **InterfaceChecker**: A Flang AST/Semantics visitor class that inherits from Flang's traversal utilities. It visits `SubroutineStmt`, `FunctionStmt`, `CallStmt`, and `FunctionReference` nodes in the parse tree, queries the `SemanticsContext` for detailed symbol information, and populates the `ProcedureDB`.
3. **Main Driver**: Initializes the Flang compiler instance, sets up the semantic context for each file, and drives the visitor.
