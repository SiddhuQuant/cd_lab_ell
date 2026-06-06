#ifndef INTERFACE_CHECKER_H
#define INTERFACE_CHECKER_H

#include "ProcedureDB.h"
#include <unordered_map>
#include <vector>
#include <string>

// The engine that compares call sites against collected procedure signatures
class InterfaceChecker {
public:
    InterfaceChecker(const std::unordered_map<std::string, ProcedureSignature>& signatures,
                     const std::vector<CallSite>& callSites)
        : signatures_(signatures), callSites_(callSites) {}

    // Runs the validation checks and emits diagnostics to stdout/stderr.
    // Returns the total number of errors found.
    int Check() const;

private:
    const std::unordered_map<std::string, ProcedureSignature>& signatures_;
    const std::vector<CallSite>& callSites_;

    std::string typeToString(ArgType type) const;
    std::string intentToString(ArgIntent intent) const;
};

#endif // INTERFACE_CHECKER_H
