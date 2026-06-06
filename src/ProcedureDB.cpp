#include "ProcedureDB.h"

void ProcedureDB::addSignature(const ProcedureSignature& sig) {
    // If it already exists, we might warn about duplicates, but for now just overwrite
    signatures[sig.name] = sig;
}

void ProcedureDB::addCallSite(const CallSite& call) {
    callSites.push_back(call);
}

std::string ProcedureDB::typeToString(ArgType type) const {
    switch(type) {
        case ArgType::INTEGER: return "INTEGER";
        case ArgType::REAL: return "REAL";
        case ArgType::COMPLEX: return "COMPLEX";
        case ArgType::CHARACTER: return "CHARACTER";
        case ArgType::LOGICAL: return "LOGICAL";
        case ArgType::DERIVED: return "DERIVED";
        default: return "UNKNOWN";
    }
}

std::string ProcedureDB::intentToString(ArgIntent intent) const {
    switch(intent) {
        case ArgIntent::IN: return "IN";
        case ArgIntent::OUT: return "OUT";
        case ArgIntent::INOUT: return "INOUT";
        default: return "UNKNOWN";
    }
}

void ProcedureDB::validate() const {
    int errorCount = 0;
    for (const auto& call : callSites) {
        auto it = signatures.find(call.calleeName);
        if (it == signatures.end()) {
            // Cannot validate calls to unknown procedures (e.g. intrinsics)
            continue;
        }

        const auto& sig = it->second;

        // 1. Check Argument Count
        if (call.actualArguments.size() != sig.arguments.size()) {
            std::cerr << call.callerFile << ":" << call.lineNumber 
                      << ": Error: Argument count mismatch calling '" << call.calleeName << "'. "
                      << "Expected " << sig.arguments.size() << " but got " << call.actualArguments.size() << ".\n";
            std::cerr << "  -> Defined at " << sig.sourceFile << ":" << sig.lineNumber << "\n";
            errorCount++;
            continue;
        }

        // 2. Check each argument
        for (size_t i = 0; i < call.actualArguments.size(); ++i) {
            const auto& actual = call.actualArguments[i];
            const auto& formal = sig.arguments[i];

            // Type mismatch
            if (actual.type != formal.type && actual.type != ArgType::UNKNOWN && formal.type != ArgType::UNKNOWN) {
                std::cerr << call.callerFile << ":" << call.lineNumber 
                          << ": Error: Type mismatch for argument " << (i + 1) << " of '" << call.calleeName << "'. "
                          << "Expected " << typeToString(formal.type) << " but got " << typeToString(actual.type) << ".\n";
                errorCount++;
            }
            
            // Kind mismatch
            else if (actual.kind != formal.kind && actual.kind != 0 && formal.kind != 0) {
                std::cerr << call.callerFile << ":" << call.lineNumber 
                          << ": Error: Kind mismatch for argument " << (i + 1) << " of '" << call.calleeName << "'. "
                          << "Expected " << formal.kind << " but got " << actual.kind << ".\n";
                errorCount++;
            }

            // Rank mismatch
            if (actual.rank != formal.rank) {
                std::cerr << call.callerFile << ":" << call.lineNumber 
                          << ": Error: Rank mismatch for argument " << (i + 1) << " of '" << call.calleeName << "'. "
                          << "Expected rank " << formal.rank << " but got " << actual.rank << ".\n";
                errorCount++;
            }

            // Intent mismatch (Basic check: passing an expression/literal to OUT/INOUT)
            // Actual argument intent determination is complex, but as a placeholder, we could flag
            // if the actual is known to be immutable (e.g., constant) and formal is OUT/INOUT.
            // (Assuming InterfaceChecker passes intent=IN for constants/expressions).
            if (actual.intent == ArgIntent::IN && (formal.intent == ArgIntent::OUT || formal.intent == ArgIntent::INOUT)) {
                std::cerr << call.callerFile << ":" << call.lineNumber 
                          << ": Error: Intent mismatch for argument " << (i + 1) << " of '" << call.calleeName << "'. "
                          << "Cannot pass immutable expression to dummy argument with INTENT(" 
                          << intentToString(formal.intent) << ").\n";
                errorCount++;
            }
        }
    }

    if (errorCount == 0) {
        std::cout << "Validation successful. No interface mismatches found.\n";
    } else {
        std::cout << "Validation completed with " << errorCount << " mismatches.\n";
    }
}
