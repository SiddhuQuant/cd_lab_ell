#ifndef PROCEDURE_DB_H
#define PROCEDURE_DB_H

#include <string>
#include <vector>
#include <map>
#include <iostream>

enum class ArgType {
    INTEGER,
    REAL,
    COMPLEX,
    CHARACTER,
    LOGICAL,
    DERIVED,
    UNKNOWN
};

enum class ArgIntent {
    IN,
    OUT,
    INOUT,
    UNKNOWN
};

struct ArgumentInfo {
    std::string name; // Name of the formal argument (empty for actual args)
    ArgType type = ArgType::UNKNOWN;
    int kind = 0;
    int rank = 0; // 0 means scalar
    ArgIntent intent = ArgIntent::UNKNOWN;
    bool isAssumedShape = false;
    bool isAssumedSize = false;
};

struct ProcedureSignature {
    std::string name;
    std::string sourceFile;
    int lineNumber = 0;
    std::vector<ArgumentInfo> arguments;
    bool isFunction = false;
    ArgumentInfo returnType; // Only valid if isFunction == true
};

struct CallSite {
    std::string callerFile;
    int lineNumber = 0;
    std::string calleeName;
    std::vector<ArgumentInfo> actualArguments;
};

class ProcedureDB {
public:
    void addSignature(const ProcedureSignature& sig);
    void addCallSite(const CallSite& call);
    void validate() const;

private:
    std::map<std::string, ProcedureSignature> signatures;
    std::vector<CallSite> callSites;

    std::string typeToString(ArgType type) const;
    std::string intentToString(ArgIntent intent) const;
};

#endif // PROCEDURE_DB_H
