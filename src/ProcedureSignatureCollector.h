#ifndef PROCEDURE_SIGNATURE_COLLECTOR_H
#define PROCEDURE_SIGNATURE_COLLECTOR_H

#include "ProcedureDB.h"
#include "flang/Parser/parse-tree.h"
#include "flang/Parser/parse-tree-visitor.h"
#include "flang/Semantics/semantics.h"
#include "flang/Semantics/symbol.h"
#include "flang/Evaluate/type.h"
#include <string>
#include <unordered_map>

class ProcedureSignatureCollector {
public:
    ProcedureSignatureCollector(Fortran::semantics::SemanticsContext& context, const std::string& currentFile)
        : context_(context), currentFile_(currentFile) {}

    // Methods for Flang Walk visitor pattern
    template <typename T> bool Pre(const T&) { return true; }
    template <typename T> void Post(const T&) {}

    // Visit Subroutine Definitions
    bool Pre(const Fortran::parser::SubroutineStmt& stmt);
    
    // Visit Function Definitions
    bool Pre(const Fortran::parser::FunctionStmt& stmt);

    const std::unordered_map<std::string, ProcedureSignature>& GetSignatures() const {
        return signatures_;
    }

private:
    Fortran::semantics::SemanticsContext& context_;
    std::string currentFile_;
    std::unordered_map<std::string, ProcedureSignature> signatures_;

    ArgumentInfo getArgumentInfoFromSymbol(const Fortran::semantics::Symbol& symbol);
};

#endif // PROCEDURE_SIGNATURE_COLLECTOR_H
