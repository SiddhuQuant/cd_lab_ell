#include "InterfaceChecker.h"
#include <iostream>
#include <sstream>

std::string InterfaceChecker::typeToString(ArgType type) const {
    switch (type) {
        case ArgType::INTEGER: return "INTEGER";
        case ArgType::REAL: return "REAL";
        case ArgType::COMPLEX: return "COMPLEX";
        case ArgType::CHARACTER: return "CHARACTER";
        case ArgType::LOGICAL: return "LOGICAL";
        case ArgType::DERIVED: return "DERIVED";
        default: return "UNKNOWN";
    }
}

std::string InterfaceChecker::intentToString(ArgIntent intent) const {
    switch (intent) {
        case ArgIntent::IN: return "IN";
        case ArgIntent::OUT: return "OUT";
        case ArgIntent::INOUT: return "INOUT";
        default: return "UNKNOWN";
    }
}

int InterfaceChecker::Check() const {
    int errorCount = 0;

    for (const auto& call : callSites_) {
        auto it = signatures_.find(call.calleeName);
        if (it == signatures_.end()) {
            continue; // Procedure not in database (e.g., intrinsic or external not provided)
        }

        const auto& sig = it->second;

        // 1. Check Argument Count Mismatch
        if (call.actualArguments.size() != sig.arguments.size()) {
            std::cerr << call.callerFile << ":" << call.lineNumber << ": error:\n"
                      << "Procedure " << sig.name << " argument count mismatch.\n"
                      << "Caller: " << call.actualArguments.size() << "\n"
                      << "Callee: " << sig.arguments.size() << "\n\n";
            errorCount++;
            continue; // Hard to check individual arguments if counts differ
        }

        // Compare individual arguments
        for (size_t i = 0; i < call.actualArguments.size(); ++i) {
            const auto& actual = call.actualArguments[i];
            const auto& formal = sig.arguments[i];

            // 2. Type mismatch
            if (actual.type != formal.type && actual.type != ArgType::UNKNOWN && formal.type != ArgType::UNKNOWN) {
                std::cerr << call.callerFile << ":" << call.lineNumber << ": error:\n"
                          << "Procedure " << sig.name << " argument #" << (i + 1) << " type mismatch.\n"
                          << "Caller: " << typeToString(actual.type) << "\n"
                          << "Callee: " << typeToString(formal.type) << "\n\n";
                errorCount++;
                continue;
            }

            // 3. Kind mismatch
            // Only report kind mismatch if types are the same
            if (actual.kind != formal.kind && actual.kind != 0 && formal.kind != 0) {
                std::cerr << call.callerFile << ":" << call.lineNumber << ": error:\n"
                          << "Procedure " << sig.name << " argument #" << (i + 1) << " kind mismatch.\n"
                          << "Caller: " << typeToString(actual.type) << "(" << actual.kind << ")\n"
                          << "Callee: " << typeToString(formal.type) << "(" << formal.kind << ")\n\n";
                errorCount++;
                continue;
            }

            // 4. Rank mismatch
            if (actual.rank != formal.rank) {
                std::cerr << call.callerFile << ":" << call.lineNumber << ": error:\n"
                          << "Procedure " << sig.name << " argument #" << (i + 1) << " rank mismatch.\n"
                          << "Caller: " << actual.rank << "\n"
                          << "Callee: " << formal.rank << "\n\n";
                errorCount++;
                continue;
            }

            // 5. INTENT mismatch
            // Example: passing IN (constant/expression) to OUT/INOUT
            if (actual.intent == ArgIntent::IN && (formal.intent == ArgIntent::OUT || formal.intent == ArgIntent::INOUT)) {
                std::cerr << call.callerFile << ":" << call.lineNumber << ": error:\n"
                          << "Procedure " << sig.name << " argument #" << (i + 1) << " INTENT mismatch.\n"
                          << "Caller: expression/constant (IN)\n"
                          << "Callee: INTENT(" << intentToString(formal.intent) << ")\n\n";
                errorCount++;
            }
        }
    }

    return errorCount;
}
