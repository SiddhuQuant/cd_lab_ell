#include "CallSiteCollector.h"
#include "flang/Semantics/tools.h"
#include "flang/Evaluate/tools.h"
#include "flang/Parser/tools.h"

using namespace Fortran;

static ArgType mapFlangTypeToArgTypeCall(const evaluate::DynamicType& dynType) {
    switch (dynType.category()) {
        case common::TypeCategory::Integer: return ArgType::INTEGER;
        case common::TypeCategory::Real: return ArgType::REAL;
        case common::TypeCategory::Complex: return ArgType::COMPLEX;
        case common::TypeCategory::Character: return ArgType::CHARACTER;
        case common::TypeCategory::Logical: return ArgType::LOGICAL;
        case common::TypeCategory::Derived: return ArgType::DERIVED;
        default: return ArgType::UNKNOWN;
    }
}

ArgumentInfo CallSiteCollector::getArgumentInfoFromExpr(const evaluate::Expr<evaluate::SomeType>* expr, bool isVariable) {
    ArgumentInfo info;
    if (!expr) return info;

    if (auto dynType = expr->GetType()) {
        info.type = mapFlangTypeToArgTypeCall(*dynType);
        info.kind = dynType->kind();
    }

    info.rank = expr->Rank();

    if (!isVariable) {
        info.intent = ArgIntent::IN;
    } else {
        info.intent = ArgIntent::UNKNOWN;
    }

    return info;
}

bool CallSiteCollector::Pre(const parser::CallStmt& stmt) {
    // In Flang 18, CallStmt has a named 'call' member of type Call (not .v/.t)
    const auto& nameWrapper = std::get<parser::ProcedureDesignator>(stmt.call.t);

    if (const auto* name = std::get_if<parser::Name>(&nameWrapper.u)) {
        CallSite site;
        site.calleeName = name->ToString();
        site.callerFile = currentFile_;

        if (auto posRange = context_.allCookedSources().GetSourcePositionRange(name->source)) {
            site.lineNumber = posRange->first.line;
        } else {
            site.lineNumber = 0;
        }

        const auto& actualArgs = std::get<std::list<parser::ActualArgSpec>>(stmt.call.t);
        for (const auto& argSpec : actualArgs) {
            const auto& actualArg = std::get<parser::ActualArg>(argSpec.t);
            if (const auto* exprWrapper = std::get_if<common::Indirection<parser::Expr>>(&actualArg.u)) {
                const parser::Expr& astExpr = exprWrapper->value();
                bool isVariable = parser::Unwrap<parser::Designator>(astExpr) != nullptr;
                const auto* typedExpr = semantics::GetExpr(context_, astExpr);
                site.actualArguments.push_back(getArgumentInfoFromExpr(typedExpr, isVariable));
            } else {
                site.actualArguments.push_back(ArgumentInfo{});
            }
        }
        callSites_.push_back(std::move(site));
    }
    return true;
}

bool CallSiteCollector::Pre(const parser::FunctionReference& ref) {
    // FunctionReference is WRAPPER_CLASS_BOILERPLATE(FunctionReference, Call): access via .v
    const auto& nameWrapper = std::get<parser::ProcedureDesignator>(ref.v.t);

    if (const auto* name = std::get_if<parser::Name>(&nameWrapper.u)) {
        CallSite site;
        site.calleeName = name->ToString();
        site.callerFile = currentFile_;

        if (auto posRange = context_.allCookedSources().GetSourcePositionRange(name->source)) {
            site.lineNumber = posRange->first.line;
        } else {
            site.lineNumber = 0;
        }

        const auto& actualArgs = std::get<std::list<parser::ActualArgSpec>>(ref.v.t);
        for (const auto& argSpec : actualArgs) {
            const auto& actualArg = std::get<parser::ActualArg>(argSpec.t);
            if (const auto* exprWrapper = std::get_if<common::Indirection<parser::Expr>>(&actualArg.u)) {
                const parser::Expr& astExpr = exprWrapper->value();
                bool isVariable = parser::Unwrap<parser::Designator>(astExpr) != nullptr;
                const auto* typedExpr = semantics::GetExpr(context_, astExpr);
                site.actualArguments.push_back(getArgumentInfoFromExpr(typedExpr, isVariable));
            } else {
                site.actualArguments.push_back(ArgumentInfo{});
            }
        }
        callSites_.push_back(std::move(site));
    }
    return true;
}
