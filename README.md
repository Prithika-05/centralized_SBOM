# Centralized SBOM Management System

A centralized platform for Software Bill of Materials (SBOM) management, vulnerability intelligence, dependency analysis, and preliminary Cyber Resilience Act (CRA)-related validation.

## 1. Overview

Modern software applications depend on third-party components from multiple package ecosystems, including npm, PyPI, Maven, and NuGet. Managing these dependencies across different projects can make it difficult to identify vulnerable components and understand their impact on applications.

The **Centralized SBOM Management System** addresses this challenge by providing a centralized workflow for ingesting, processing, analysing, and managing SBOM documents.

The system supports SPDX and CycloneDX formats, extracts and normalizes software components, stores dependency relationships in a Neo4j graph database, and retrieves vulnerability intelligence from the National Vulnerability Database (NVD) and Open Source Vulnerabilities (OSV).

It also provides dependency impact analysis, vulnerability correlation, preliminary CRA-related validation checks, and security report generation.

**Project status:** The prototype has implemented and experimentally tested its core SBOM processing, vulnerability analysis, dependency graph, and reporting functionality. The experimental evaluation includes parser testing, vulnerability classification, graph isolation, deletion and recovery, and an end-to-end application workflow.

## 2. Project Objectives

The main objectives are:

- Centralize SBOM ingestion and component management.
- Support SPDX and CycloneDX SBOM formats.
- Normalize component information across different package ecosystems.
- Store software components and dependency relationships in Neo4j.
- Retrieve vulnerability information from NVD and OSV.
- Correlate vulnerability findings from different sources.
- Identify direct and transitive dependencies.
- Analyse the impact of vulnerable components on dependent applications.
- Isolate dependency relationships belonging to individual SBOMs.
- Provide preliminary automated CRA-related metadata checks.
- Generate security analysis reports.

## 3. Main Features

### 3.1 SBOM Ingestion

- Accepts SBOM documents through the application.
- Supports SPDX and CycloneDX formats.
- Detects the uploaded document format.
- Validates the input before processing.

### 3.2 SBOM Parsing and Normalization

- Extracts software component information.
- Identifies component names and versions.
- Processes package identifiers and Package URLs (PURLs).
- Identifies package ecosystems, including Maven, npm, PyPI, and NuGet.
- Converts extracted information into a normalized internal representation.

### 3.3 Dependency Graph Management

- Uses Neo4j as the graph database.
- Stores software components and dependency relationships.
- Supports direct and transitive dependency analysis.
- Provides SBOM-scoped dependency traversal.
- Maintains isolation between separate SBOM dependency graphs.
- Handles shared components during SBOM deletion.

### 3.4 Vulnerability Intelligence

The system integrates two public vulnerability information sources:

**National Vulnerability Database (NVD)**
- Retrieves vulnerability information associated with software components.
- Supports CVE-based vulnerability identification.
- Provides vulnerability information for package analysis.

**Open Source Vulnerabilities (OSV)**
- Retrieves open-source vulnerability advisories.
- Supports package and version-based vulnerability queries.
- Provides affected-version information for vulnerability analysis.

### 3.5 Vulnerability Correlation

- Combines vulnerability information from NVD and OSV.
- Correlates vulnerability identifiers and aliases.
- Reduces duplicate vulnerability records.
- Provides unified vulnerability information for reporting.

### 3.6 Dependency Impact Analysis

- Identifies vulnerable software components.
- Traverses dependency relationships.
- Identifies dependent components and affected applications.
- Supports analysis scoped to an individual SBOM.

### 3.7 CRA Prototype Validation

The system implements selected CRA-related validation checks.

The later end-to-end evaluation included six checks:

| Rule | Description |
|---|---|
| CRA-001 | SBOM Available |
| CRA-002 | Vulnerability Detection |
| CRA-003 | Dependency Analysis |
| CRA-004 | Vulnerability Impact Analysis |
| CRA-005 | Component Metadata Validation |
| CRA-006 | Supplier Metadata Validation |

The prototype can report missing supplier and component metadata.

**Note:** These checks demonstrate the execution of project-specific validation rules. They do not constitute formal Cyber Resilience Act compliance, legal conformity, or certification.

### 3.8 Security Report Generation

The system generates a JSON security report containing:

- SBOM and component identification.
- Component vulnerability findings.
- NVD and OSV results.
- Unified vulnerability information.
- Overall vulnerability severity.
- Impacted components and applications.
- CRA prototype validation results.

## 4. Technology Stack

| Component | Technology |
|---|---|
| Backend | Node.js, TypeScript |
| Backend framework | Express |
| Frontend | React, TypeScript |
| Frontend tooling | Vite |
| Database | Neo4j |
| Database driver | neo4j-driver |
| File upload | Multer |
| SBOM formats | SPDX, CycloneDX |
| Vulnerability sources | NVD, OSV |
| Test execution | TypeScript test scripts using tsx |

## 5. System Architecture

The system follows a modular architecture that connects the frontend, backend, graph database, and external vulnerability sources.

```text
                  User
                    |
                    v
             React Frontend
                    |
                    v
          Express / TypeScript API
                    |
                    v
              SBOM Upload
                    |
                    v
          Format Detection
                    |
                    v
          SBOM Validation
                    |
                    v
          Parsing and Normalization
                    |
                    v
              Neo4j Database
                    |
          +---------+---------+
          |                   |
          v                   v
     NVD Integration     OSV Integration
          |                   |
          +---------+---------+
                    |
                    v
         Vulnerability Correlation
                    |
                    v
          Dependency Impact Analysis
                    |
                    v
          CRA Prototype Validation
                    |
                    v
           Security Report Generation
                    |
                    v
              JSON Report
```

## 6. Repository Structure

The project contains separate backend and frontend applications.

The following is an indicative structure. Consult the current repository for the complete file listing.

```text
centralized_SBOM/
|
|-- backend/
|   |-- src/
|   |-- test/
|   |-- package.json
|   |-- .env
|   |
|   |-- SBOM processing
|   |-- Parsing and normalization
|   |-- Vulnerability services
|   |-- Dependency analysis
|   |-- Neo4j integration
|   |-- CRA validation
|   |
|
|-- frontend/
|   |-- src/
|   |-- package.json
|   |
|   |-- React components
|   |-- Application interface
|   |-- SBOM upload and analysis
|
|-- README.md
```

## 7. Installation and Configuration

### 7.1 Prerequisites

Install the following software:

- Node.js
- npm
- Neo4j
- Git (optional)

Verify Node.js and npm:

```powershell
node --version
npm --version
```

### 7.2 Install Backend Dependencies

Open a terminal and navigate to the project directory:

```powershell
cd C:\projects\centralized_SBOM\backend
```

Install the dependencies:

```powershell
npm install
```

### 7.3 Install Frontend Dependencies

Open another terminal:

```powershell
cd C:\projects\centralized_SBOM\frontend
```

Install the dependencies:

```powershell
npm install
```

### 7.4 Environment Configuration

Configure the environment variables required by the backend.

The Neo4j connection settings may include:

```dotenv
NEO4J_URI=bolt://localhost:7687
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=your-local-password
```

Use the exact variable names expected by the application's source code.

Additional configuration may be required for NVD API access and other backend services.

**Security:** Do not commit `.env` files, passwords, API keys, or other credentials to version control.

### 7.5 Starting the Application

Start the backend and frontend in separate terminals.

Use the development scripts defined in the respective `package.json` files.

The exact startup commands and configured ports should be confirmed against the current repository configuration.

Ensure that the Neo4j database is running and accessible before executing tests that require graph database operations.

## 8. Application Workflow

The typical SBOM analysis workflow is:

1. Select an SPDX or CycloneDX SBOM document.
2. Upload the document through the application.
3. Detect and validate the SBOM format.
4. Parse the document and extract software components.
5. Normalize component and dependency information.
6. Store component and dependency relationships in Neo4j.
7. Retrieve vulnerability information from NVD and OSV.
8. Correlate vulnerability records.
9. Analyse dependency relationships and identify impacted applications.
10. Execute the available CRA prototype validation checks.
11. Generate a JSON security report.

## 9. Experimental Evaluation

The system was evaluated through automated functional, integration, vulnerability, graph, and preliminary performance experiments during December 2026.

The evaluation used selected SPDX and CycloneDX documents and included packages from Maven, npm, PyPI, and NuGet ecosystems.

No human participants or user studies were involved.

### 9.1 SBOM Parser Evaluation

| Parser | Documents | Assertions passed | Failed |
|---|---:|---:|---:|
| SPDX 2.3 | 3 | 13 | 0 |
| CycloneDX | 6 | 55 | 0 |
| **Combined** | **9** | **68** | **0** |

The results demonstrate successful parsing of the selected test documents.

### 9.2 Package Identification and Normalization

| Test category | Cases | Passed |
|---|---:|---:|
| Ecosystem identification | 5 | 5 |
| Version handling | 8 | 8 |
| Package extraction | 5 | 5 |

The selected ecosystem tests covered Maven, npm, PyPI, NuGet, and an unknown ecosystem.

### 9.3 Vulnerability Evaluation

The selected Log4j evaluation tested four CVEs across three package versions.

| Classification | Result |
|---|---:|
| True Positives | 4 |
| True Negatives | 8 |
| False Positives | 0 |
| False Negatives | 0 |
| Total cases | 12 |

| Metric | Result |
|---|---:|
| Accuracy | 100% |
| Precision | 100% |
| Recall | 100% |
| F1-score | 100% |

These metrics apply only to the 12 selected Log4j test cases. They should not be interpreted as general system-wide vulnerability detection accuracy.

A separate cross-ecosystem ground-truth experiment evaluated 11 selected advisory/version observations:

| Classification | Result |
|---|---:|
| True Positives | 7 |
| True Negatives | 4 |
| False Positives | 0 |
| False Negatives | 0 |
| Total observations | 11 |

All 11 selected observations were classified as expected in that experiment.

### 9.4 NVD and OSV Integration Results

The experiments demonstrated vulnerability retrieval from both sources.

Selected OSV results:

| Package | Version | OSV findings |
|---|---|---:|
| Log4j | 2.14.1 | 8 |
| Log4j | 2.17.1 | 4 |
| Log4j | 2.25.5 | 0 |
| Lodash | 4.17.20 | 4 |

For `lodash@4.17.20`, the recorded analysis returned:

| Measure | Result |
|---|---:|
| NVD findings | 0 |
| OSV findings | 4 |
| Unified findings | 4 |
| Overall severity | HIGH |

The impacted application was `npm-test-application@1.0.0`.

The PyPI experiment also compared `urllib3` versions 1.26.4 and 1.26.5. The selected CVE-2021-33503 advisory was detected for version 1.26.4 but not for version 1.26.5. Both versions still returned other vulnerability findings.

These results represent the recorded responses for the selected packages and execution dates.

### 9.5 Vulnerability Correlation

The vulnerability correlation experiment passed all seven assertions.

The tests evaluated vulnerability identifier and alias correlation between vulnerability records.

**Result:** 7/7 assertions passed.

### 9.6 Dependency Graph Isolation

The distinct-graph experiment evaluated whether separate SBOMs maintained their own component membership and dependency relationships.

| Assertion group | Passed |
|---|---:|
| Component membership | 12 |
| Dependency graph isolation | 7 |
| Creation check | 1 |
| Cleanup checks | 2 |
| **Total** | **21** |

**Result:** 21/21 assertions passed.

The tested dependency graphs remained isolated, with no cross-SBOM dependency relationships returned.

### 9.7 SBOM Deletion and Recovery

The deletion experiment evaluated two SBOMs that shared a software component.

The tests checked whether:

- Components used only by the deleted SBOM were removed.
- Shared components remained while another SBOM referenced them.
- Remaining components were removed when no SBOM referenced them.
- Repeated deletion requests were handled.

**Result:** 19/19 assertions passed.

### 9.8 CRA Prototype Evaluation

Two generations of CRA prototype rules were used during development.

- Earlier experiments used four rules, CRA-001 through CRA-004.
- The later end-to-end experiment used six checks, CRA-001 through CRA-006.

In the six-check end-to-end experiment, all six checks were marked as passed by the prototype. CRA-006 reported a warning because supplier metadata was missing.

These results demonstrate prototype functionality, not formal regulatory compliance.

### 9.9 End-to-End Evaluation

The end-to-end experiment used a CycloneDX SBOM containing `lodash@4.17.20`.

| Workflow stage | Recorded result |
|---|---|
| SBOM upload | Successful |
| SBOM validation | Passed |
| Components extracted | 2 |
| NVD findings | 0 |
| OSV findings | 4 |
| Unified findings | 4 |
| Overall severity | HIGH |
| Impacted application | `npm-test-application@1.0.0` |
| CRA prototype checks | 6/6 passed, with supplier warning |
| JSON report generation | Successful |

The generated JSON report included component details, vulnerability findings, severity information, dependency impact analysis, and CRA prototype validation results.

### 9.10 Preliminary Performance Evaluation

The parser and normalization benchmark evaluated four selected SBOM files.

The benchmark used 100 warm-up iterations and 1,000 measured iterations per dataset.

All four datasets completed successfully.

The recorded timing averages were extremely small and require verification of timer precision and implementation before precise performance claims can be made.

The experiment measured parsing and normalization only. It did not measure complete upload-to-report latency, database operations, external API response times, or concurrent workloads.

### 9.11 Consolidated Test Results

The following five assertion groups were included in the consolidated total:

| Experiment | Passed | Failed |
|---|---:|---:|
| SPDX parser | 13 | 0 |
| CycloneDX parser | 55 | 0 |
| SBOM membership/isolation | 12 | 0 |
| SBOM deletion and recovery | 19 | 0 |
| Distinct-graph isolation | 21 | 0 |
| **Total** | **120** | **0** |

The total of 120 applies only to these five groups. Other experiments, including vulnerability classification, correlation, and end-to-end testing, were reported separately.

## 10. Running the Experimental Tests

The following test scripts are documented in the experimental evaluation report.

Run the commands from the backend directory.

```powershell
cd C:\projects\centralized_SBOM\backend
```

**SPDX parser test**

```powershell
npx tsx test/test-spdx-parser.ts
```

**CycloneDX parser test**

```powershell
npx tsx test/test-cyclonedx-parser.ts
```

**SBOM deletion and recovery test**

```powershell
npx tsx test/test-sbom-deletion.ts
```

**SBOM graph isolation test**

```powershell
npx tsx test/test-sbom-graph-isolation.ts
```

**Parser performance test**

```powershell
npx tsx test/test-sbom-performance.ts
```

**Cross-ecosystem vulnerability ground-truth test**

```powershell
npx tsx test/test-vulnerability-ground-truth.ts
```

**Vulnerability version-boundary test**

```powershell
npx tsx test/test-vulnerability-edge-cases.ts
```

Tests that interact with Neo4j require a running database and valid environment configuration. Vulnerability tests may also require network access and valid API configuration.

## 11. Limitations

The current evaluation has several limitations:

1. The parser experiments cover selected sample documents rather than every possible SPDX and CycloneDX document structure.
2. The vulnerability classification metrics are based on selected test cases and cannot establish general detection accuracy.
3. NVD and OSV findings depend on the information available from external vulnerability databases at the time of execution.
4. Performance experiments used only four small SBOM documents.
5. The benchmark timer and reported measurement precision require further verification.
6. Full database, network, and concurrent-user performance were not evaluated.
7. No controlled baseline measurements were supplied, so comparative performance or accuracy claims cannot be made.
8. CRA validation consists of project-specific prototype checks rather than formal legal compliance assessment.

## 12. Future Improvements

Potential improvements include:

1. Expand the SBOM test corpus with more diverse and larger documents.
2. Improve vulnerability ground-truth coverage across additional packages and ecosystems.
3. Validate performance timing and repeat the benchmark using larger SBOM datasets.
4. Measure complete processing time, including database operations and vulnerability API requests.
5. Conduct controlled comparisons against a selected baseline tool or workflow.
6. Expand dependency graph testing to larger and more complex structures.
7. Preserve vulnerability source responses and execution timestamps for reproducibility.
8. Continue improving CRA prototype rules and maintain versioned validation results.
9. Improve security report presentation and frontend analysis capabilities.

## 13. Security Considerations

- Do not commit passwords, API keys, or database credentials.
- Validate uploaded SBOM documents before processing.
- Treat external vulnerability responses as untrusted input.
- Use package identifiers and version information when matching vulnerabilities.
- Preserve the source and execution date of vulnerability findings.
- Do not interpret missing vulnerability results as proof that a component is secure.
- Treat CRA prototype results as technical checks rather than legal certification.

## 14. Research Context

The project investigates how centralized SBOM management can improve software supply-chain visibility through cross-ecosystem component normalization, vulnerability intelligence integration, graph-based dependency analysis, and preliminary CRA-related validation.

The system is evaluated using automated functional tests, selected vulnerability ground-truth observations, controlled dependency graph experiments, and an end-to-end application workflow.

The results provide experimental evidence of the implemented prototype's behaviour under the tested conditions. Broader testing and controlled baseline comparisons remain necessary before making production-scale or comparative claims.

## 15. Conclusion

The Centralized SBOM Management System brings together SBOM ingestion, parsing, normalization, vulnerability intelligence, dependency graph analysis, impact identification, CRA prototype validation, and security report generation.

The December 2026 experimental evaluation demonstrated successful operation of the selected parser, vulnerability, graph isolation, deletion and recovery, and end-to-end test scenarios.

The consolidated evaluation recorded 120 passing assertions across five specified test groups. The separate vulnerability experiments also demonstrated the expected outcomes for their selected test cases.

Further work is required to expand the evaluation corpus, validate performance measurements, and conduct controlled baseline comparisons.

**Project:** Centralized SBOM Management System  
**Project type:** MSc research and software development project  
**Status:** Prototype with experimentally evaluated core functionality  
**Primary focus:** Centralized SBOM management and software supply-chain vulnerability analysis