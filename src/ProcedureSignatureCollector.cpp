#include "ProcedureSignatureCollector.h"
#include "flang/Semantics/tools.h"
#include "flang/Evaluate/tools.h"

using namespace Fortran;

static ArgType mapFlangTypeToArgTypeCollector(const evaluate::DynamicType& dynType) {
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

ArgumentInfo ProcedureSignatureCollector::getArgumentInfoFromSymbol(const semantics::Symbol& symbol) {
    ArgumentInfo info;
    info.name = symbol.name().ToString();

    if (const auto* declType = symbol.GetType()) {
        if (auto dynType = evaluate::DynamicType::From(*declType)) {
            info.type = mapFlangTypeToArgTypeCollector(*dynType);
            info.kind = dynType->kind();
        }
    }

    info.rank = symbol.Rank();

    if (symbol.attrs().test(semantics::Attr::INTENT_IN)) {
        info.intent = ArgIntent::IN;
    } else if (symbol.attrs().test(semantics::Attr::INTENT_OUT)) {
        info.intent = ArgIntent::OUT;
    } else if (symbol.attrs().test(semantics::Attr::INTENT_INOUT)) {
        info.intent = ArgIntent::INOUT;
    } else {
        info.intent = ArgIntent::UNKNOWN;
    }

    return info;
}

bool ProcedureSignatureCollector::Pre(const parser::SubroutineStmt& stmt) {
    const auto& name = std::get<parser::Name>(stmt.t);
    if (!name.symbol) return true;

    ProcedureSignature sig;
    sig.name = name.ToString();
    sig.sourceFile = currentFile_;

    if (auto posRange = context_.allCookedSources().GetSourcePositionRange(name.source)) {
        sig.lineNumber = posRange->first.line;
    } else {
        sig.lineNumber = 0;
    }

    sig.isFunction = false;

    if (const auto* details = name.symbol->detailsIf<semantics::SubprogramDetails>()) {
        for (const auto* dummy : details->dummyArgs()) {
            if (dummy) {
                sig.arguments.push_back(getArgumentInfoFromSymbol(*dummy));
            }
        }
    }

    signatures_[sig.name] = sig;
    return true;
}

bool ProcedureSignatureCollector::Pre(const parser::FunctionStmt& stmt) {
    const auto& name = std::get<parser::Name>(stmt.t);
    if (!name.symbol) return true;

    ProcedureSignature sig;
    sig.name = name.ToString();
    sig.sourceFile = currentFile_;

    if (auto posRange = context_.allCookedSources().GetSourcePositionRange(name.source)) {
        sig.lineNumber = posRange->first.line;
    } else {
        sig.lineNumber = 0;
    }

    sig.isFunction = true;

    if (const auto* details = name.symbol->detailsIf<semantics::SubprogramDetails>()) {
        for (const auto* dummy : details->dummyArgs()) {
            if (dummy) {
                sig.arguments.push_back(getArgumentInfoFromSymbol(*dummy));
            }
        }

        if (details->isFunction()) {
            sig.returnType = getArgumentInfoFromSymbol(details->result());
        }
    }

    signatures_[sig.name] = sig;
    return true;
}
