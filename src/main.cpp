#include "ProcedureSignatureCollector.h"
#include "CallSiteCollector.h"
#include "InterfaceChecker.h"
#include "flang/Parser/parsing.h"
#include "flang/Parser/message.h"
#include "flang/Semantics/semantics.h"
#include "flang/Common/default-kinds.h"
#include "flang/Common/Fortran.h"
#include "llvm/Support/raw_ostream.h"
#include <iostream>
#include <vector>
#include <string>
#include <unordered_map>

using namespace Fortran;

int main(int argc, char** argv) {
    if (argc < 2) {
        std::cerr << "Usage: " << argv[0] << " <fortran_file1> <fortran_file2> ...\n";
        return 1;
    }

    std::vector<std::string> files;
    for (int i = 1; i < argc; ++i) {
        files.push_back(argv[i]);
    }

    parser::Options options;
    options.isFixedForm = false;
    common::IntrinsicTypeDefaultKinds defaultKinds;
    common::LanguageFeatureControl features;
    
    std::unordered_map<std::string, ProcedureSignature> allSignatures;
    std::vector<CallSite> allCallSites;

    for (const auto& file : files) {
        if (file.length() >= 2 && file.substr(file.length() - 2) == ".f") {
            options.isFixedForm = true;
        } else {
            options.isFixedForm = false;
        }

        parser::AllSources allSources;
        parser::AllCookedSources allCookedSources(allSources);
        parser::Parsing parsing(allCookedSources);

        parsing.Prescan(file, options);
        if (parsing.messages().AnyFatalError()) {
            llvm::errs() << "Error: Prescan failed for " << file << "\n";
            parsing.messages().Emit(llvm::errs(), allCookedSources);
            continue;
        }

        parsing.Parse(llvm::outs());
        if (parsing.messages().AnyFatalError() || !parsing.parseTree()) {
            llvm::errs() << "Error: Parsing failed for " << file << "\n";
            parsing.messages().Emit(llvm::errs(), allCookedSources);
            continue;
        }

        semantics::SemanticsContext context(
            defaultKinds, features, allCookedSources);

        semantics::Semantics semantics(context, *parsing.parseTree());
        semantics.Perform();

        if (context.AnyFatalError()) {
            llvm::errs() << "Error: Semantic analysis failed for " << file << "\n";
            context.messages().Emit(llvm::errs(), allCookedSources);
        }

        // 1. Collect Signatures using AST Visitor
        ProcedureSignatureCollector sigCollector(context, file);
        parser::Walk(*parsing.parseTree(), sigCollector);
        
        for (const auto& [name, sig] : sigCollector.GetSignatures()) {
            allSignatures[name] = sig;
        }

        // 2. Collect Call Sites using AST Visitor
        CallSiteCollector callCollector(context, file);
        parser::Walk(*parsing.parseTree(), callCollector);
        
        for (const auto& call : callCollector.GetCallSites()) {
            allCallSites.push_back(call);
        }
    }

    // 3. Validation Phase
    InterfaceChecker checker(allSignatures, allCallSites);
    int errors = checker.Check();

    if (errors == 0) {
        std::cout << "Validation successful. No interface mismatches found.\n";
        return 0;
    } else {
        std::cout << "Validation completed with " << errors << " mismatches.\n";
        return 1;
    }
}
