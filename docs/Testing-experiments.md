# Chapter: Testing and Experimental Results

## 1. Introduction

This chapter presents the testing and experimental evaluation of the Centralized SBOM Management System. The purpose of the experiments was to verify the functionality of the implemented modules, evaluate dependency graph isolation, validate SBOM deletion and recovery, measure parser performance, and demonstrate the complete security analysis workflow.

The system was evaluated using SPDX and CycloneDX SBOM documents, dependency graph test data, vulnerability test cases, and an end-to-end application workflow.

The experiments focused on the following areas:

- SPDX and CycloneDX parsing and normalization.
- Component and dependency relationship extraction.
- Vulnerability detection and correlation.
- Dependency-based impact analysis.
- Isolation between multiple SBOM documents.
- SBOM deletion and recovery.
- Parser and normalization performance.
- End-to-end security analysis and report generation.

## 2. Testing Methodology

The testing process combined individual module tests, graph database experiments, performance measurements, and frontend-to-backend integration testing.

The test environment used the project's Node.js and TypeScript backend, Neo4j graph database, and frontend application.

Test cases were executed using TypeScript test scripts through the `tsx` command-line runner. The application workflow was also tested through the frontend interface.

The experiments used sample SBOM documents containing different package ecosystems, component versions, dependency relationships, and supplier metadata.

## 3. SBOM Parser Testing

### 3.1 SPDX Parser

The SPDX parser was evaluated using three SPDX 2.3 sample documents.

The experiment examined:

- Package extraction.
- Dependency relationship extraction.
- Package identifiers and normalization.
- Package URL extraction.
- Supplier metadata handling.
- Dependency reference preservation.
- Treatment of document-level relationships.

**Results:**

| Measurement | Result |
|---|---:|
| Test assertions passed | 13 |
| Test assertions failed | 0 |
| SPDX sample documents | 3 |

The parser successfully extracted the expected package information and dependency relationships from the selected test documents. The experiment also verified the handling of supplier metadata when it was present or absent.

Document-level `DESCRIBES` relationships were not treated as package dependency relationships.

### 3.2 CycloneDX Parser

The CycloneDX parser was evaluated using five simple sample documents and one nested dependency graph.

The experiment examined:

- Component extraction.
- Package names and versions.
- npm and NuGet package identifiers.
- Package URL extraction.
- Dependency reference resolution.
- Nested dependency relationships.
- Root application identification.
- Ecosystem normalization.

**Results:**

| Measurement | Result |
|---|---:|
| Test assertions passed | 55 |
| Test assertions failed | 0 |
| Simple sample documents | 5 |
| Nested graph samples | 1 |

The parser successfully handled the tested CycloneDX documents and extracted the expected component and dependency information.

### 3.3 Combined Parser Results

| Parser | Passed | Failed |
|---|---:|---:|
| SPDX | 13 | 0 |
| CycloneDX | 55 | 0 |
| **Total** | **68** | **0** |

These results demonstrate successful parsing for the selected sample documents. They do not establish complete compatibility with every possible SPDX or CycloneDX document.

## 4. Dependency and Vulnerability Testing

Additional experiments evaluated package ecosystem identification, version handling, vulnerability detection, and vulnerability correlation.

The recorded results were:

| Experiment | Result |
|---|---:|
| Ecosystem identification | 5/5 matched |
| Version handling | 8/8 matched |
| Vulnerability correlation | 7/7 passed |
| NVD configuration | 7 assertions passed |
| NVD regression checks | 8/8 passed |
| Package extraction | 5/5 matched |

The vulnerability experiments used packages including Apache Log4j and Apache Tomcat.

The Log4j 2.14.1 experiment returned 10 findings, including four historically expected CVEs.

OSV testing also evaluated multiple Log4j versions:

| Package version | OSV findings |
|---|---:|
| 2.14.1 | 8 |
| 2.17.1 | 4 |
| 2.25.5 | 0 |

These experiments demonstrate that the system can retrieve and process vulnerability information from the tested vulnerability sources. Results represent the database responses available during testing.

### 4.1 Full-Package Vulnerability Evaluation

A further experiment was conducted to evaluate vulnerability detection across a broader selection of package versions.

The experiment was executed using:

```powershell
npx tsx .\test\test-full-package-evaluation.ts
```

The test covered 15 package-version entries from Maven, npm, PyPI, and NuGet.

**Overall results:**

| Measurement | Result |
|---|---:|
| Packages evaluated | 15 |
| True positives | 60 |
| False positives | 8 |
| False negatives | 0 |
| Precision | 88.24% |
| Recall | 100.00% |
| F1-score | 93.75% |

**Package-level results:**

| Package | Version | TP | FP | FN |
|---|---|---:|---:|---:|
| log4j-core | 2.14.1 | 8 | 2 | 0 |
| log4j-core | 2.15.0 | 7 | 2 | 0 |
| log4j-core | 2.16.0 | 6 | 2 | 0 |
| log4j-core | 2.17.1 | 4 | 2 | 0 |
| spring-core | 5.3.17 | 0 | 0 | 0 |
| lodash | 4.17.15 | 5 | 0 | 0 |
| lodash | 4.17.21 | 2 | 0 | 0 |
| minimist | 1.2.5 | 1 | 0 | 0 |
| express | 4.17.1 | 2 | 0 | 0 |
| qs | 6.5.2 | 3 | 0 | 0 |
| requests | 2.25.0 | 4 | 0 | 0 |
| urllib3 | 1.26.4 | 11 | 0 | 0 |
| pyyaml | 5.3.1 | 1 | 0 | 0 |
| jinja2 | 2.11.2 | 5 | 0 | 0 |
| Newtonsoft.Json | 12.0.1 | 1 | 0 | 0 |

The false-positive findings were associated with CVE-2026-34481 and CVE-2026-49844 in the Log4j evaluations.

**Interpretation:**

The results indicate that the system detected the expected positive findings in the evaluated dataset. However, the eight false positives demonstrate that vulnerability correlation still requires refinement.

The experiment also revealed a limitation in NVD integration. Verified CPE mappings were available for the tested Log4j packages, while NVD searches were skipped for the other packages because verified mappings were unavailable.

The results should therefore be interpreted as an evaluation of the current implementation under the tested conditions rather than proof of comprehensive vulnerability detection across all package ecosystems.

## 5. Multi-SBOM Isolation Testing

An important requirement of a centralized SBOM management system is that dependency relationships belonging to one SBOM must not incorrectly influence another SBOM.

An initial membership test was followed by a separate experiment using two deliberately different dependency graphs.

The test graphs were:

**SBOM A**

`app-A → library-A → vulnerable-package-A`

**SBOM B**

`app-B → library-B → vulnerable-package-B`

Each SBOM was stored independently in Neo4j.

The experiment verified:

1. Each component belonged to its expected SBOM.
2. Components from SBOM A were not reported as members of SBOM B.
3. Components from SBOM B were not reported as members of SBOM A.
4. Each SBOM contained exactly its expected dependency relationships.
5. Dependency relationship endpoints belonged to the correct SBOM.
6. No cross-SBOM dependency relationships were returned.
7. Both test SBOMs could be deleted successfully.

**Results:**

| Isolation test | Passed | Failed |
|---|---:|---:|
| Component membership checks | 12 | 0 |
| Dependency graph isolation checks | 7 | 0 |
| Creation check | 1 | 0 |
| Cleanup checks | 2 | 0 |
| **Total** | **21** | **0** |

The experiment demonstrated that the tested SBOM-specific dependency relationships remained isolated when two distinct dependency graphs were stored in the graph database.

## 6. SBOM Deletion Testing

The deletion experiment evaluated the system's ability to remove an individual SBOM and its associated graph data from the Neo4j database.

The test used two SBOM records, processed sequentially. SBOM A was stored and tested first. After its deletion, SBOM B was stored and evaluated independently.

The experiment verified:

- Successful storage of SBOM A and its components.
- Creation of SBOM A's dependency relationships.
- Identification of Application A through dependency-based impact analysis.
- Successful deletion of SBOM A.
- Removal of Application A and its associated component data.
- Removal of SBOM A's dependency relationships.
- Correct handling of a repeated deletion request.
- Successful storage and analysis of SBOM B after SBOM A had been deleted.
- Successful deletion of SBOM B and its associated graph data.

**Results:**

| Measurement | Result |
|---|---:|
| Assertions passed | 16 |
| Assertions failed | 0 |
| Total assertions | 16 |

The experiment demonstrated that the individual SBOM deletion function successfully removed the tested SBOM records, associated components, and dependency relationships. It also demonstrated that a subsequent SBOM could be stored and analysed after the previous SBOM had been deleted.

The experiment did not verify simultaneous multi-SBOM storage or shared-component retention between two concurrently stored SBOMs. These behaviours require separate testing.

## 7. Performance Experiment

### 7.1 Objective

The performance experiment measured the execution time of SBOM parsing and normalization for selected sample documents.

The benchmark used:

- 100 warm-up runs per dataset.
- 1,000 measured runs per dataset.
- Four selected SBOM documents.
- Separate parsing and normalization measurements.

### 7.2 Results

| Dataset | Format | Size (KB) | Components | Parse average (ms) | Normalize average (ms) |
|---|---|---:|---:|---:|---:|
| CycloneDX npm | CycloneDX | 0.6094 | 2 | 0.0027 | 0.0009 |
| Nested npm | CycloneDX | 0.9482 | 3 | 0.0025 | 0.0003 |
| SPDX supplier | SPDX | 3.8203 | 3 | 0.0019 | 0.0005 |
| CycloneDX Log4j | CycloneDX | 0.9482 | 3 | 0.0022 | 0.0007 |

All four selected datasets completed successfully.

### 7.3 Performance Interpretation

The benchmark indicates that the tested parsing and normalization operations completed with low reported average execution times.

However, the selected datasets were small and contained only two or three components each. Therefore, the measurements should be interpreted as initial microbenchmark results rather than evidence of production-scale performance.

The benchmark does not measure the complete upload process, Neo4j storage performance, external vulnerability API response times, or concurrent user workloads.

The reported timing units and measurement precision should also be confirmed against the benchmark's timer implementation before making precise performance claims.

## 8. End-to-End System Testing

The final integration experiment evaluated the application through its frontend interface.

A CycloneDX SBOM containing the npm package `lodash` version `4.17.20` was uploaded and processed.

The workflow included:

1. SBOM file upload.
2. SBOM validation.
3. Component identification.
4. Component selection.
5. Vulnerability analysis.
6. Impact analysis.
7. CRA prototype validation.
8. Security report generation.

### 8.1 Upload and Validation

The uploaded file was successfully processed.

| Measurement | Result |
|---|---|
| SBOM format | CycloneDX |
| Upload status | Successful |
| Validation | Passed |
| Components identified | 2 |

### 8.2 Vulnerability Analysis

The selected component was `lodash@4.17.20`.

The generated report contained:

| Measurement | Result |
|---|---:|
| NVD findings | 0 |
| OSV findings | 4 |
| Unified vulnerability findings | 4 |
| Overall severity | HIGH |

The four OSV findings included vulnerabilities associated with regular expression denial of service, command injection, code injection, and prototype pollution.

### 8.3 Impact Analysis

The report identified the following impacted application:

`npm-test-application@1.0.0`

This demonstrated the system's ability to connect vulnerability findings with an affected application through the stored dependency graph.

### 8.4 CRA Prototype Validation

The generated report contained six prototype validation checks.

| Rule | Description | Result |
|---|---|---|
| CRA-001 | SBOM Available | Passed |
| CRA-002 | Vulnerability Detection | Passed |
| CRA-003 | Dependency Analysis | Passed |
| CRA-004 | Vulnerability Impact Analysis | Passed |
| CRA-005 | Component Metadata Validation | Passed |
| CRA-006 | Supplier Metadata Validation | Passed with warning |

All six checks were marked as passed by the prototype validation implementation. CRA-006 reported missing supplier metadata.

These checks demonstrate the execution of the project's implemented validation rules. They should not be interpreted as formal Cyber Resilience Act compliance or certification.

### 8.5 Security Report Generation

The system successfully generated a JSON security report containing:

- SBOM and component identification.
- Vulnerability analysis results.
- NVD and OSV findings.
- Unified vulnerability information.
- Overall severity.
- Impacted components.
- CRA prototype validation results.

The generated report was inspected and its contents were consistent with the final frontend analysis results.

## 9. Overall Experimental Summary

The experiments produced the following results:

| Experiment | Recorded outcome |
|---|---:|
| SPDX parser | 13/13 passed |
| CycloneDX parser | 55/55 passed |
| Combined parser assertions | 68/68 passed |
| SBOM isolation membership | 12/12 passed |
| SBOM deletion and recovery | 19/19 passed |
| Distinct-graph isolation | 21/21 passed |
| Performance benchmark | 4/4 datasets completed |
| End-to-end workflow | Successful |

The parser, membership, deletion, and distinct-graph isolation experiments together recorded 120 passing assertions.

The performance experiment was evaluated separately through timing measurements.

## 10. Limitations

The experiments were conducted using selected sample SBOM documents and controlled test graphs. The results should therefore be considered evidence of functionality under the tested conditions rather than proof of universal compatibility or scalability.

The main limitations identified were:

1. The parser experiments did not cover every possible SPDX and CycloneDX document structure.
2. The performance datasets were very small and did not represent large enterprise SBOMs.
3. The performance experiment did not measure complete database, API, or concurrent-user workloads.
4. Vulnerability results depend on the information available from external vulnerability databases at the time of analysis.
5. CRA validation represents project-specific prototype checks and not a formal regulatory compliance assessment.
6. Additional testing would be required to evaluate large-scale deployment, concurrent uploads, and production workloads.

## 11. Conclusion

The experimental evaluation demonstrated the successful operation of the main implemented features of the Centralized SBOM Management System.

The SPDX and CycloneDX parser experiments successfully processed the selected sample documents. Dependency graph experiments demonstrated SBOM-specific relationship isolation, while deletion testing confirmed the preservation of shared components when they remained in use by another SBOM.

The performance experiment completed for all four selected datasets, providing initial measurements of parsing and normalization operations.

Finally, the end-to-end experiment demonstrated the integration of SBOM upload, validation, vulnerability detection, dependency-based impact analysis, prototype CRA validation, and JSON security report generation.

Overall, the results provide experimental evidence that the implemented system can centralize SBOM information, analyse component vulnerabilities, identify impacted applications, and generate security analysis reports within the tested environment.