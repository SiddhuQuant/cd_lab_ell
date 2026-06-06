# Implementation Details

The Fortran Interface Checker utilizes the LLVM/Flang C++ API to parse and analyze Fortran code.

## Flang Libraries Usage

### `flang/lib/Parser` Usage
The `flang/lib/Parser` library is responsible for reading the Fortran source code, performing preprocessing/prescanning, and generating the Abstract Syntax Tree (AST). In our tool, we utilize `parser::Parsing` to drive the parsing process for each file. We also leverage `parser::Walk` to apply the visitor pattern across the parse tree nodes, specifically targeting `parser::SubroutineStmt`, `parser::FunctionStmt`, `parser::CallStmt`, and `parser::FunctionReference`.

### `flang/lib/Semantics` Usage
The `flang/lib/Semantics` library resolves symbols, types, and scopes. Once the AST is generated, we instantiate a `semantics::SemanticsContext` and execute `semantics::Semantics::Perform()`. During the AST traversal, we rely on the `SemanticsContext` to retrieve precise source file locations and fully resolved `semantics::Symbol`s for procedure definitions, allowing us to accurately extract parameter types, intents, and ranks.

### `flang/lib/Evaluate` Usage
The `flang/lib/Evaluate` library manages compile-time evaluation of Fortran expressions and strong typing. We use it to resolve actual arguments at call sites. By invoking `semantics::GetExpr` on an AST node, we obtain an `evaluate::Expr` object. From there, we use `evaluate::DynamicType` and `evaluate::IsVariable` to definitively determine the data type, kind, rank, and mutability of the actual arguments passed to procedures.

## Standalone Architecture Choice

The project was implemented as a **standalone command-line tool** built on top of the Flang frontend libraries rather than directly modifying the Flang driver source code for several reasons:
1. **Separation of Concerns:** Interface checking across separate translation units requires global knowledge that is traditionally difficult to assemble during a standard compilation pass, where files are processed individually. A standalone tool can parse all files first, build a global database, and then run analysis.
2. **Ease of Distribution:** By building an independent executable `fortran-interface-checker`, it can be adopted by users on any standard Flang installation without requiring them to build a patched version of LLVM/Flang.
3. **API Stability Isolation:** Since Flang is actively evolving, keeping the logic decoupled from the core driver makes it easier to adapt to internal API changes without dealing with compiler merge conflicts.

## Future Compiler Integration

While currently a standalone tool, the checker is designed so that it could later be integrated into Flang as a standard compiler option (e.g., `-fcheck-interfaces`) without requiring changes to the core analysis logic.

To integrate this natively into Flang:
1. **Plugin / Pass Integration:** The `ProcedureSignatureCollector` and `CallSiteCollector` visitors could be registered as semantic checks or custom passes within the Flang driver.
2. **Module / Global Context:** Instead of our custom `ProcedureDB`, the global `SemanticsContext` could serialize procedure signatures into standard `.mod` files or a unified temporary database during the `-c` compilation phase.
3. **Link-Time Analysis (LTO):** The cross-file validation logic in `InterfaceChecker` could be integrated into an LTO pass where the compiler finally has visibility over all translation units simultaneously.

By isolating the traversal and diagnostic generation logic, the core algorithms remain compiler-agnostic and are ready for future deep integration into the Flang driver.
