# Experimental Evaluation Report
## Centralized SBOM Management System

**Evaluation date:** December 2026  
**Project:** Centralized SBOM Management System  
**Evaluation type:** Automated functional, security, integration, and performance testing

---

## 1. Introduction

This report presents the experimental evaluation of the Centralized SBOM Management System. The system is designed to ingest Software Bill of Materials (SBOM) documents, extract software components and dependency relationships, identify known vulnerabilities, analyse dependency impact, and perform prototype Cyber Resilience Act (CRA)-related checks.

The evaluation focuses on the following capabilities:

- SPDX and CycloneDX SBOM parsing.
- Package identification and normalization.
- Dependency graph construction and retrieval.
- Vulnerability detection using NVD and OSV.
- Vulnerability correlation and severity reporting.
- SBOM-specific dependency and impact analysis.
- SBOM deletion and recovery behaviour.
- Prototype CRA validation.
- End-to-end operation through the application interface.
- Parser and normalization execution-time measurements.

All reported results are based on automated tests and experiments executed during development. No human participants or user studies were involved.

## 2. Experimental Environment and Methodology

### 2.1 System architecture

The evaluated application uses the following technologies:

| Component | Technology |
|---|---|
| Backend | Node.js and TypeScript |
| Frontend | React |
| Database | Neo4j |
| SBOM formats | SPDX and CycloneDX |
| Vulnerability sources | National Vulnerability Database (NVD) and OSV |
| Dependency analysis | Graph-based dependency traversal |
| Testing | Automated TypeScript test scripts |

### 2.2 Evaluation approach

The evaluation was divided into independent experiments. Each experiment targeted a specific system capability and used automated assertions or observable application output to assess the result.

The main evaluation categories were:

1. Parser correctness.
2. Package and version identification.
3. Vulnerability detection.
4. Vulnerability correlation.
5. Dependency and impact analysis.
6. Multi-SBOM isolation.
7. SBOM deletion and recovery.
8. CRA prototype validation.
9. End-to-end application workflow.
10. Parser and normalization performance.

### 2.3 Test data

The experiments used sample SPDX and CycloneDX documents containing packages from different ecosystems, including Maven, npm, PyPI, and NuGet.

The test corpus included:

- SPDX 2.3 documents.
- CycloneDX documents.
- Nested dependency examples.
- Vulnerable and fixed package versions.
- Missing supplier and version examples.
- Multiple SBOM documents with separate dependency graphs.
- Documents used to test deletion and shared-component behaviour.

The parser experiments covered selected sample documents. They should not be interpreted as exhaustive validation of every possible SPDX or CycloneDX document.

---

## 3. Experimental Results

### 3.1 SPDX parser evaluation

**Objective:** Evaluate whether the system can parse selected SPDX 2.3 documents and extract package and dependency information.

Three SPDX 2.3 sample documents were used. The tests examined package extraction, dependency relationships, package identifiers, supplier information, and normalization.

| Test area | Expected behaviour | Result |
|---|---|---|
| Package extraction | Extract packages from the document | Passed |
| Dependency extraction | Extract expected dependency relationships | Passed |
| Document relationship handling | Ignore document-level DESCRIBES relationship for package dependency extraction | Passed |
| PURL extraction | Extract available package URLs | Passed |
| Supplier handling | Handle present and absent supplier information | Passed |
| Identifier normalization | Preserve expected normalized identifiers | Passed |
| Dependency reference handling | Preserve dependency references | Passed |

**Result: 13 assertions passed, 0 failed.**

The parser successfully processed the selected SPDX 2.3 documents and extracted the expected package and dependency information.

### 3.2 CycloneDX parser evaluation

**Objective:** Evaluate parsing and dependency extraction from selected CycloneDX documents.

The experiment used five simple CycloneDX documents and one nested dependency graph.

The test cases examined:

- Component extraction.
- Package versions.
- npm and NuGet package URLs.
- Root application identification.
- Dependency reference extraction.
- Nested dependency relationships.
- Ecosystem normalization.

**Result: 55 assertions passed, 0 failed.**

The results demonstrate successful parsing of the selected CycloneDX test documents, including the tested nested dependency structure.

### 3.3 Combined parser results

| Parser | Assertions passed | Assertions failed |
|---|---:|---:|
| SPDX 2.3 | 13 | 0 |
| CycloneDX | 55 | 0 |
| **Total** | **68** | **0** |

The combined parser evaluation recorded 68 successful assertions.

These results apply to the selected test corpus and do not establish complete standards compliance.

### 3.4 Package ecosystem and version identification

The package identification experiments evaluated ecosystem detection and version handling.

**Ecosystem identification:**

| Test cases | Matched | Failed |
|---:|---:|---:|
| 5 | 5 | 0 |

The tested cases covered Maven, npm, PyPI, NuGet, and an unknown ecosystem.

**Version handling:**

| Test cases | Matched | Failed |
|---:|---:|---:|
| 8 | 8 | 0 |

The tested package versions produced the expected results.

**Package extraction:**

| Test cases | Matched | Failed |
|---:|---:|---:|
| 5 | 5 | 0 |

These experiments indicate that the package identification and normalization logic behaved as expected for the selected test cases.

### 3.5 Vulnerability detection using NVD

**Objective:** Evaluate the system's ability to identify known vulnerabilities in selected Maven package versions using NVD data.

The Log4j experiments examined the following versions:

- Log4j 2.14.1
- Log4j 2.17.1
- Log4j 2.25.5

Four historical Log4j vulnerabilities were used as selected evaluation cases:

- CVE-2021-44228
- CVE-2021-45046
- CVE-2021-45105
- CVE-2021-44832

The NVD regression experiment used selected Tomcat and Log4j package versions.

| Experiment | Assertions or checks | Result |
|---|---:|---|
| NVD configuration | 7 assertions | Passed |
| NVD regression | 8 checks | 8/8 passed |
| Log4j 2.14.1 vulnerability lookup | 10 findings returned | Findings retrieved |

The four selected historical CVEs were found for the vulnerable Log4j 2.14.1 evaluation case.

For the 12 selected Log4j/CVE test cases, the evaluation recorded:

| Metric | Result |
|---|---:|
| True positives (TP) | 4 |
| True negatives (TN) | 8 |
| False positives (FP) | 0 |
| False negatives (FN) | 0 |
| Accuracy | 100% |
| Precision | 100% |
| Recall | 100% |
| F1-score | 100% |

**Important scope qualification:** These metrics apply only to the 12 selected Log4j/CVE evaluation cases. They do not represent the overall accuracy of the vulnerability detection system across all ecosystems, packages, or vulnerability databases.

The absence of the four selected historical CVEs in the tested reports for Log4j 2.17.1 and 2.25.5 does not mean that these versions are free of all vulnerabilities.

### 3.6 Vulnerability detection using OSV

The OSV integration was evaluated with packages from multiple ecosystems.

#### Log4j evaluation

| Package version | OSV findings returned |
|---|---:|
| Log4j 2.14.1 | 8 |
| Log4j 2.17.1 | 4 |
| Log4j 2.25.5 | 0 |

The results show that OSV returned different numbers of findings for the selected versions.

These counts reflect the database responses at the time of the experiment and should not be interpreted as a complete assessment of all possible security issues.

#### npm evaluation: Lodash

The npm experiment evaluated `lodash@4.17.20`.

| Metric | Result |
|---|---:|
| Package | lodash |
| Version | 4.17.20 |
| NVD findings | 0 |
| OSV findings | 4 |
| Unified findings | 4 |
| Overall severity | HIGH |
| Impacted application | npm-test-application@1.0.0 |

The system successfully identified OSV findings and associated the vulnerable package with its impacted application.

The generated security report included four OSV findings:

- GHSA-29mw-wpgm-hmr9 / CVE-2020-28500
- GHSA-35jh-r3h4-6jhm / CVE-2021-23337
- GHSA-r5fr-rjxr-66jc / CVE-2026-4800
- GHSA-xxjr-mmjv-4gpg / CVE-2025-13465

The findings were returned by the OSV integration and included in the unified report.

#### PyPI evaluation: urllib3

The PyPI experiment evaluated two versions of urllib3.

| Metric | urllib3 1.26.4 | urllib3 1.26.5 |
|---|---:|---:|
| NVD findings | 0 | 0 |
| Raw OSV findings | 21 | 20 |
| Unified findings | 11 | 10 |
| Overall severity | HIGH | HIGH |
| Impacted components | 1 | 1 |
| CRA prototype checks | 4/4 | 4/4 |

The selected regression case CVE-2021-33503 was detected in urllib3 1.26.4 and was not detected in urllib3 1.26.5.

The experiment demonstrates that the system can identify the selected version-related vulnerability difference. However, the remaining findings mean that urllib3 1.26.5 must not be described as vulnerability-free.

### 3.7 Vulnerability correlation

**Objective:** Verify whether vulnerability records from NVD and OSV can be correlated and combined.

The correlation tests evaluated vulnerability identifiers and aliases.

**Result: 7/7 assertions passed.**

The tests confirmed the expected correlation behaviour for the selected vulnerability records.

This demonstrates the tested correlation cases, rather than proving that all NVD and OSV records can always be matched correctly.

### 3.8 SBOM-scoped dependency and impact analysis

**Objective:** Verify that dependency and impact analysis can identify affected components and applications in an SBOM graph.

The system uses Neo4j to store components and dependency relationships. Dependency relationships are associated with an SBOM identifier, allowing graph queries to be scoped to an individual SBOM.

The experiments evaluated:

- Direct dependency retrieval.
- Transitive dependency retrieval.
- Reverse dependency traversal.
- Impacted application identification.
- SBOM-specific dependency relationships.

The Log4j experiments identified the expected upstream components:

- `library-a@1.0.0`
- `my-application@1.0.0`

The results demonstrate the expected dependency and impact traversal for the tested graph structures.

### 3.9 Multi-SBOM graph isolation

**Objective:** Verify that dependency relationships belonging to separate SBOM documents remain isolated.

A dedicated experiment created two SBOMs with different graph structures.

**SBOM A:**

`app-A → library-A → vulnerable-package-A`

**SBOM B:**

`app-B → library-B → vulnerable-package-B`

The experiment checked:

1. Both SBOM documents were created.
2. Components were associated with their correct SBOM.
3. Components from one SBOM were not incorrectly associated with the other.
4. Expected dependency relationships existed.
5. Dependency relationship endpoints belonged to the corresponding SBOM.
6. Cross-SBOM dependency relationships were absent.
7. Both SBOM graphs could be deleted after testing.

**Result: 21/21 assertions passed.**

This experiment provides evidence that SBOM-specific dependency relationships remain isolated for the tested distinct graph structures.

It does not establish isolation under every possible concurrent workload or every graph configuration.

### 3.10 SBOM deletion and recovery

**Objective:** Verify that deleting an SBOM removes its graph data without incorrectly deleting components still referenced by another SBOM.

The experiment created two SBOM documents sharing a component.

The following operations were tested:

1. Create two SBOM documents.
2. Store separate application components.
3. Store a shared component.
4. Verify the shared component is available to both SBOMs.
5. Delete the first SBOM.
6. Verify that its application component is removed.
7. Verify that the shared component remains available to the second SBOM.
8. Verify that the second SBOM's dependency relationship remains.
9. Delete the second SBOM.
10. Verify that its remaining components are removed.
11. Attempt to delete the already deleted SBOM.

**Result: 19/19 assertions passed.**

The experiment demonstrates the expected deletion and shared-component lifecycle behaviour for the tested scenario.

### 3.11 CRA prototype validation

**Objective:** Evaluate the implemented CRA-related validation checks.

The system includes prototype checks for selected CRA-related component and dependency information.

The final end-to-end report contained six checks:

| Check | Result |
|---|---|
| CRA-001 | Passed |
| CRA-002 | Passed |
| CRA-003 | Passed |
| CRA-004 | Passed |
| CRA-005 | Passed |
| CRA-006 | Passed with supplier warning |

The report indicated that all six implemented checks passed. CRA-006 included a warning because supplier information was missing.

Earlier experiments used a four-rule version of the prototype. Those results are separate from the later six-check end-to-end report.

**Scope qualification:** These checks are an implementation prototype. Passing them does not establish formal CRA compliance, legal conformity, or certification.

### 3.12 End-to-end application evaluation

**Objective:** Verify that the major application workflow operates from SBOM upload through security report generation.

The end-to-end experiment used a CycloneDX SBOM containing the npm package `lodash@4.17.20`.

The workflow was:

1. Upload the CycloneDX SBOM through the application.
2. Validate and parse the uploaded document.
3. Store the SBOM and its components in Neo4j.
4. Select the Lodash component.
5. Request vulnerability analysis.
6. Retrieve NVD and OSV results.
7. Identify impacted applications.
8. Execute CRA prototype checks.
9. Generate the JSON security report.

**Observed results:**

| Workflow stage | Observed result |
|---|---|
| SBOM upload | Successful |
| SBOM validation | Successful |
| Component extraction | 2 components |
| Component analysis | Successful |
| OSV vulnerability retrieval | 4 findings |
| NVD vulnerability retrieval | 0 findings |
| Unified findings | 4 |
| Overall severity | HIGH |
| Impact analysis | npm-test-application@1.0.0 identified |
| CRA prototype checks | 6/6 passed, with supplier warning |
| JSON report generation | Successful |

The generated report included component details, vulnerability information, impact analysis, severity information, and CRA prototype results.

This experiment demonstrates the integrated workflow for the selected CycloneDX test document.

### 3.13 Parser and normalization performance

**Objective:** Measure parser and normalization execution times for selected small SBOM documents.

The benchmark used four datasets:

- `cyclonedx-npm-test.json`
- `npm-nested-dependency-test.json`
- `spdx-2.3-supplier-test.json`
- `cyclonedx-log4j-2.14.1-test.json.json`

The benchmark configuration was:

| Parameter | Value |
|---|---:|
| Warm-up iterations | 100 |
| Measured iterations | 1,000 |
| Datasets | 4 |
| Operations | Parsing and normalization |

Normalization was measured separately using an already parsed document.

#### Measured results

All times are in milliseconds.

| Dataset | Parse average | Normalize average | Combined average |
|---|---:|---:|---:|
| CycloneDX npm | 0.0027 | 0.0009 | 0.0035 |
| CycloneDX nested npm | 0.0025 | 0.0003 | 0.0028 |
| SPDX supplier | 0.0019 | 0.0005 | 0.0024 |
| CycloneDX Log4j | 0.0022 | 0.0007 | 0.0029 |

All four datasets completed the benchmark operations successfully.

#### Performance interpretation

The measured values are very small and should be treated as preliminary microbenchmark observations.

The experiment measures parser and normalization operations on small local documents. It does not measure:

- Neo4j insertion or query performance.
- NVD or OSV API response time.
- Full application response time.
- Large SBOM documents.
- Concurrent uploads or requests.
- CPU and memory consumption under load.
- Performance against an external baseline tool.

Timer overhead and runtime measurement precision may materially affect values at this scale. Therefore, these measurements should not be used to claim production scalability or performance superiority.

A larger benchmark with larger SBOM files, repeated independent runs, and a defined baseline is required for stronger performance conclusions.

---

## 4. Consolidated Experimental Results

The following table summarises the principal assertion-based experiments.

| Experiment | Assertions passed | Assertions failed |
|---|---:|---:|
| SPDX parser | 13 | 0 |
| CycloneDX parser | 55 | 0 |
| SBOM membership/isolation checks | 12 | 0 |
| SBOM deletion and recovery | 19 | 0 |
| Distinct-graph isolation | 21 | 0 |
| **Total** | **120** | **0** |

The total of 120 represents the combined assertions from these four experiment groups. Other experiments, including ecosystem identification, version handling, vulnerability correlation, NVD regression, and end-to-end workflow tests, are reported separately and are not included in this total.

### Additional test results

| Test category | Result |
|---|---|
| Ecosystem identification | 5/5 matched |
| Version handling | 8/8 matched |
| Package extraction | 5/5 matched |
| Vulnerability correlation | 7/7 passed |
| NVD configuration | 7 assertions passed |
| NVD regression | 8/8 checks passed |
| Log4j selected-case evaluation | 12/12 correctly classified |
| Parser performance | 4/4 datasets completed |
| End-to-end workflow | Successfully demonstrated |

---

## 5. Discussion

The experimental results provide evidence for several implemented capabilities.

### 5.1 SBOM parsing

The SPDX and CycloneDX parser experiments successfully processed the selected documents. The combined 68 parser assertions passed, including tests for package extraction, PURL handling, dependency references, and nested dependency relationships.

### 5.2 Vulnerability identification

The NVD and OSV experiments demonstrated that the system can retrieve vulnerability information for selected packages and versions. The Log4j, Lodash, and urllib3 experiments also demonstrated that results can differ across package versions and vulnerability sources.

The vulnerability results depend on the data available from the external databases at the time of execution.

### 5.3 Dependency graph analysis

The graph experiments demonstrated direct and transitive dependency retrieval, reverse impact traversal, and SBOM-scoped dependency relationships.

The distinct-graph experiment provides additional evidence that separate SBOM dependency graphs remain isolated for the tested structures.

### 5.4 Shared-component lifecycle

The deletion experiment demonstrated that a component shared by two SBOM documents remains available after one SBOM is deleted and is removed after its final SBOM association is deleted.

### 5.5 Integrated workflow

The end-to-end experiment demonstrated the connection between document upload, parsing, graph storage, vulnerability analysis, impact analysis, CRA prototype checks, and JSON report generation.

### 5.6 Performance

The preliminary parser benchmark completed successfully on all four selected small documents. However, the measurements are too small to support meaningful claims about scalability or comparative performance. A more extensive performance experiment remains necessary.

---

## 6. Limitations and Threats to Validity

The following limitations should be considered when interpreting the results.

### 6.1 Limited test corpus

The parser experiments used selected sample documents. They do not cover every valid or malformed SPDX and CycloneDX document.

### 6.2 External vulnerability databases

NVD and OSV data can change over time. Vulnerability counts and results may differ when the experiments are repeated.

### 6.3 Limited vulnerability evaluation

The reported 100% accuracy, precision, recall, and F1-score apply only to the 12 selected Log4j/CVE test cases. They cannot be generalized to all package ecosystems or vulnerability records.

### 6.4 CRA prototype scope

The CRA checks are implemented prototype validations. They do not establish formal compliance with the Cyber Resilience Act.

### 6.5 Performance measurement limitations

The performance benchmark used four small files and measured only parsing and normalization. Timer precision, runtime overhead, and the absence of large-scale workloads limit the conclusions.

### 6.6 No comparative baseline

A controlled comparison against an external SBOM or vulnerability-scanning tool has not yet been completed. Consequently, no claim of superiority over existing tools is made.

### 6.7 No load or concurrency evaluation

The experiments do not establish performance under simultaneous uploads, high request volumes, or large production dependency graphs.

---

## 7. Conclusion

The automated evaluation demonstrated that the Centralized SBOM Management System successfully performed the tested SBOM parsing, package identification, vulnerability retrieval, vulnerability correlation, dependency analysis, graph isolation, and deletion operations.

The main findings are:

- The SPDX parser passed 13 assertions.
- The CycloneDX parser passed 55 assertions.
- Four principal graph and lifecycle experiment groups passed a combined 52 assertions.
- The selected Log4j vulnerability evaluation correctly classified all 12 selected cases.
- NVD and OSV integrations returned vulnerability information for the tested packages.
- The distinct-graph experiment passed all 21 assertions.
- The deletion and recovery experiment passed all 19 assertions.
- The end-to-end workflow successfully demonstrated SBOM upload, component analysis, impact identification, CRA prototype checks, and JSON report generation.
- The preliminary parser benchmark completed for all four selected datasets.

Overall, the results provide evidence that the implemented system performs its core functions for the tested scenarios. Further work is required to evaluate broader SBOM format coverage, large-scale performance, concurrent workloads, and comparative detection effectiveness.

The results should therefore be interpreted as an experimental evaluation of the current prototype rather than proof of production readiness or formal regulatory compliance.

---

## 8. Reproducibility

The experiments were implemented as automated TypeScript test scripts within the backend project.

Important experiment scripts include:

| Experiment | Script |
|---|---|
| SPDX parser | `backend/test/test-spdx-parser.ts` |
| CycloneDX parser | `backend/test/test-cyclonedx-parser.ts` |
| SBOM deletion and recovery | `backend/test/test-sbom-deletion.ts` |
| Distinct-graph isolation | `backend/test/test-sbom-graph-isolation.ts` |
| Parser performance | `backend/test/test-sbom-performance.ts` |

Run the tests from the backend directory using the relevant commands, for example:

```powershell
npx tsx test/test-spdx-parser.ts
npx tsx test/test-cyclonedx-parser.ts
npx tsx test/test-sbom-deletion.ts
npx tsx test/test-sbom-graph-isolation.ts
npx tsx test/test-sbom-performance.ts
```

The application requires its configured environment variables and a running Neo4j instance for tests that interact with the graph database. Vulnerability experiments may also require network access and valid API configuration.

For reproducible vulnerability results, record the execution date and preserve the relevant NVD and OSV responses or database snapshots where possible.

---

**End of Report**