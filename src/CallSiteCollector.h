#ifndef CALL_SITE_COLLECTOR_H
#define CALL_SITE_COLLECTOR_H

#include "ProcedureDB.h"
#include "flang/Parser/parse-tree.h"
#include "flang/Parser/parse-tree-visitor.h"
#include "flang/Semantics/semantics.h"
#include "flang/Evaluate/type.h"
#include <string>
#include <vector>

class CallSiteCollector {
public:
    CallSiteCollector(Fortran::semantics::SemanticsContext& context, const std::string& currentFile)
        : context_(context), currentFile_(currentFile) {}

    // Methods for Flang Walk visitor pattern
    template <typename T> bool Pre(const T&) { return true; }
    template <typename T> void Post(const T&) {}

    // Visit Subroutine Call Statements
    bool Pre(const Fortran::parser::CallStmt& stmt);
    
    // Visit Function References
    bool Pre(const Fortran::parser::FunctionReference& ref);

    const std::vector<CallSite>& GetCallSites() const {
        return callSites_;
    }

private:
    Fortran::semantics::SemanticsContext& context_;
    std::string currentFile_;
    std::vector<CallSite> callSites_;

    ArgumentInfo getArgumentInfoFromExpr(const Fortran::evaluate::Expr<Fortran::evaluate::SomeType>* expr, bool isVariable);
};

#endif // CALL_SITE_COLLECTOR_H
