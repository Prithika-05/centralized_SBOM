# Experimental Evaluation Report
## Centralized SBOM Management System

**Evaluation period:** December 2026  
**Project:** Centralized SBOM Management System  
**Evaluation type:** Automated functional, security, integration, and preliminary performance testing

---

## 1. Introduction

This report presents the experimental evaluation of the Centralized SBOM Management System. The system is designed to ingest Software Bill of Materials (SBOM) documents, extract software components and dependency relationships, identify known vulnerabilities, analyse dependency impact, and perform prototype Cyber Resilience Act (CRA)-related checks.

The evaluation focuses on the following capabilities:

- SPDX and CycloneDX SBOM parsing.
- Package identification and normalization.
- Dependency graph construction and retrieval.
- Vulnerability detection using the National Vulnerability Database (NVD) and Open Source Vulnerabilities (OSV).
- Vulnerability correlation and severity reporting.
- SBOM-specific dependency and impact analysis.
- Multi-SBOM graph isolation.
- SBOM deletion and shared-component lifecycle behaviour.
- Prototype CRA validation.
- End-to-end operation through the application interface.
- Parser and normalization execution-time measurements.
- Advisory-specific vulnerability classification using a ground-truth dataset.
- Vulnerability version-boundary observations for selected Lodash releases.

All reported results are based on automated tests and experiments executed during development. No human participants or user studies were involved.

The results represent the behaviour observed for the selected test data and execution dates. They should not be interpreted as proof of production readiness, complete standards compliance, formal CRA compliance, or general vulnerability detection accuracy.

## 2. Experimental Environment and Methodology

### 2.1 System architecture

The evaluated application uses the following technologies:

| Component | Technology |
|---|---|
| Backend | Node.js and TypeScript |
| Frontend | React |
| Database | Neo4j |
| SBOM formats | SPDX and CycloneDX |
| Vulnerability sources | NVD and OSV |
| Dependency analysis | Graph-based dependency traversal |
| Testing | Automated TypeScript test scripts |

### 2.2 Evaluation approach

The evaluation was divided into independent experiments. Each experiment targeted a specific system capability and used automated assertions, known advisory/version expectations, or observable application output to assess the result.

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
11. Cross-ecosystem ground-truth vulnerability classification.
12. Lodash vulnerability version-boundary observations.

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
- A CSV ground-truth dataset containing selected advisory/version observations.

The parser experiments covered selected sample documents. They should not be interpreted as exhaustive validation of every possible SPDX or CycloneDX document.

### 2.4 Classification definitions

The cross-ecosystem ground-truth experiment uses the following advisory-specific classifications:

| Classification | Meaning |
|---|---|
| True Positive (TP) | The tested advisory was expected to affect the package version and was detected. |
| True Negative (TN) | The tested advisory was expected not to affect the package version and was not detected. |
| False Positive (FP) | The tested advisory was expected not to affect the package version but was detected. |
| False Negative (FN) | The tested advisory was expected to affect the package version but was not detected. |

The classification is based on whether the specific advisory identifier or one of its aliases was returned for the tested package version. It is distinct from package-level detection, which records whether any vulnerability findings were returned for that package version.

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

The combined parser evaluation recorded 68 successful assertions. These results apply to the selected test corpus and do not establish complete standards compliance.

### 3.4 Package ecosystem and version identification

The package identification experiments evaluated ecosystem detection, version handling, and package extraction.

**Ecosystem identification**

| Test cases | Matched | Failed |
|---:|---:|---:|
| 5 | 5 | 0 |

The tested cases covered Maven, npm, PyPI, NuGet, and an unknown ecosystem.

**Version handling**

| Test cases | Matched | Failed |
|---:|---:|---:|
| 8 | 8 | 0 |

The tested package versions produced the expected results.

**Package extraction**

| Test cases | Matched | Failed |
|---:|---:|---:|
| 5 | 5 | 0 |

These experiments indicate that the package identification and normalization logic behaved as expected for the selected test cases.

### 3.5 Vulnerability detection using NVD

**Objective:** Evaluate the system's ability to identify known vulnerabilities in selected Maven package versions using NVD data.

The Log4j experiments examined the following versions:

- Log4j 2.14.1.
- Log4j 2.17.1.
- Log4j 2.25.5.

Four historical Log4j vulnerabilities were used as selected evaluation cases:

- CVE-2021-44228.
- CVE-2021-45046.
- CVE-2021-45105.
- CVE-2021-44832.

The NVD regression experiment also used selected Tomcat and Log4j package versions.

| Experiment | Assertions or checks | Result |
|---|---:|---|
| NVD configuration | 7 assertions | Passed |
| NVD regression | 8 checks | 8/8 passed |
| Log4j 2.14.1 vulnerability lookup | 10 findings returned | Findings retrieved |

The four selected historical CVEs were found for the vulnerable Log4j 2.14.1 evaluation case. For the 12 selected Log4j/CVE test cases, the evaluation recorded:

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

**Scope qualification:** These metrics apply only to the 12 selected Log4j/CVE evaluation cases. They do not represent the overall accuracy of the vulnerability detection system across all ecosystems, packages, or vulnerability databases.

The absence of the four selected historical CVEs in the tested reports for Log4j 2.17.1 and 2.25.5 does not mean that these versions are free of all vulnerabilities.

### 3.6 Vulnerability detection using OSV

The OSV integration was evaluated with packages from multiple ecosystems.

#### 3.6.1 Log4j evaluation

| Package version | OSV findings returned |
|---|---:|
| Log4j 2.14.1 | 8 |
| Log4j 2.17.1 | 4 |
| Log4j 2.25.5 | 0 |

The results show that OSV returned different numbers of findings for the selected versions. These counts reflect the database responses at the time of the experiment and should not be interpreted as a complete assessment of all possible security issues.

#### 3.6.2 npm evaluation: Lodash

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

- GHSA-29mw-wpgm-hmr9 / CVE-2020-28500.
- GHSA-35jh-r3h4-6jhm / CVE-2021-23337.
- GHSA-r5fr-rjxr-66jc / CVE-2026-4800.
- GHSA-xxjr-mmjv-4gpg / CVE-2025-13465.

The findings were returned by the OSV integration and included in the unified report.

#### 3.6.3 PyPI evaluation: urllib3

The PyPI experiment evaluated two versions of urllib3.

| Metric | urllib3 1.26.4 | urllib3 1.26.5 |
|---|---:|---:|
| NVD findings | 0 | 0 |
| Raw OSV findings | 21 | 20 |
| Unified findings | 11 | 10 |
| Overall severity | HIGH | HIGH |
| Impacted components | 1 | 1 |
| CRA prototype checks in this experiment | 4/4 | 4/4 |

The selected regression case CVE-2021-33503 was detected in urllib3 1.26.4 and was not detected in urllib3 1.26.5.

The experiment demonstrates that the system can identify the selected version-related vulnerability difference. However, the remaining findings mean that urllib3 1.26.5 must not be described as vulnerability-free.

**Observation about repeated OSV counts:** A later cross-ecosystem ground-truth run recorded 22 OSV records for urllib3 1.26.4 and 20 for 1.26.5. The earlier experiment recorded 21 and 20 respectively. These are results from separate executions; the difference for version 1.26.4 is retained rather than silently reconciled. Vulnerability database responses can change over time, and the precise query responses should be preserved alongside the corresponding run where possible.

### 3.7 Vulnerability correlation

**Objective:** Verify whether vulnerability records from NVD and OSV can be correlated and combined.

The correlation tests evaluated vulnerability identifiers and aliases.

**Result: 7/7 assertions passed.**

The tests confirmed the expected correlation behaviour for the selected vulnerability records. This demonstrates the tested correlation cases, rather than proving that all NVD and OSV records can always be matched correctly.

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

- `library-a@1.0.0`.
- `my-application@1.0.0`.

The results demonstrate the expected dependency and impact traversal for the tested graph structures.

### 3.9 Multi-SBOM graph isolation

**Objective:** Verify that dependency relationships belonging to separate SBOM documents remain isolated.

A dedicated experiment created two SBOMs with different graph structures.

**SBOM A**

`app-A → library-A → vulnerable-package-A`

**SBOM B**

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

This experiment provides evidence that SBOM-specific dependency relationships remain isolated for the tested distinct graph structures. It does not establish isolation under every possible concurrent workload or every graph configuration.

### 3.10 SBOM Replacement and Deletion Behaviour

**Objective:** Evaluate whether the system correctly removes previously stored SBOM graph data when a new SBOM is uploaded and whether the new SBOM is stored successfully.

The current implementation follows a single-active-SBOM lifecycle. When a new SBOM is uploaded, previously stored SBOM graph data is deleted before the new document is processed and stored.

The replacement test should verify the following operations:

1. Upload an initial SBOM and confirm that its components and dependency relationships are stored in Neo4j.
2. Record the component identifiers and dependency relationships belonging to the initial SBOM.
3. Upload a second SBOM containing a different set of components and dependencies.
4. Verify that the previously stored SBOM graph data has been removed.
5. Verify that the components and dependency relationships from the second SBOM have been stored correctly.
6. Verify that dependency queries return the new SBOM data rather than stale data from the previous upload.
7. Verify that the system handles a subsequent deletion or replacement operation according to its implemented behaviour.

**Results:** To be completed using the output of the current implementation's replacement test. The number of passed and failed assertions must be taken from the actual test execution.

**Interpretation:** This experiment evaluates replacement of the active SBOM rather than simultaneous multi-SBOM management. It does not demonstrate shared-component retention across multiple SBOM documents.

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

Earlier experiments used a four-rule version of the prototype. Those results are separate from the later six-check end-to-end report. The four-rule results should not be presented as if they were the same test configuration as the later six-check report.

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

**Observed results**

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

The generated report included component details, vulnerability information, impact analysis, severity information, and CRA prototype results. This experiment demonstrates the integrated workflow for the selected CycloneDX test document.

### 3.13 Parser and normalization performance

**Objective:** Measure parser and normalization execution times for selected small SBOM documents.

The benchmark used four datasets:

- `cyclonedx-npm-test.json`.
- `npm-nested-dependency-test.json`.
- `spdx-2.3-supplier-test.json`.
- `cyclonedx-log4j-2.14.1-test.json.json`.

The benchmark configuration was:

| Parameter | Value |
|---|---:|
| Warm-up iterations | 100 |
| Measured iterations | 1,000 |
| Datasets | 4 |
| Operations | Parsing and normalization |

Normalization was measured separately using an already parsed document.

**Measured results**

All times are in milliseconds.

| Dataset | Parse average | Normalize average | Combined average |
|---|---:|---:|---:|
| CycloneDX npm | 0.0027 | 0.0009 | 0.0035 |
| CycloneDX nested npm | 0.0025 | 0.0003 | 0.0028 |
| SPDX supplier | 0.0019 | 0.0005 | 0.0024 |
| CycloneDX Log4j | 0.0022 | 0.0007 | 0.0029 |

All four datasets completed the benchmark operations successfully.

**Performance interpretation**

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

### 3.14 Cross-ecosystem vulnerability ground-truth evaluation

**Objective:** Evaluate whether the system correctly identifies selected known-vulnerable and non-affected package versions across Maven, npm, PyPI, and NuGet.

An automated TypeScript evaluation script reused the combined NVD and OSV vulnerability detection service. It compared returned advisory identifiers and aliases against an explicitly defined ground-truth CSV dataset. Each advisory/version observation was classified as a true positive, true negative, false positive, or false negative.

#### 3.14.1 Experimental dataset

A total of 11 advisory/version test cases were evaluated across four ecosystems:

| Ecosystem | Package | Versions evaluated | Cases |
|---|---|---|---:|
| Maven | log4j-core | 2.14.1, 2.17.1 | 2 |
| npm | lodash | 4.17.20 | 4 |
| PyPI | urllib3 | 1.26.4, 1.26.5 | 2 |
| NuGet | Newtonsoft.Json | 12.0.1, 13.0.1, 13.0.3 | 3 |
| **Total** | | | **11** |

The four npm cases represent four different advisories for the same package version. They are separate advisory observations, not four independent package-version combinations.

The selected cases included:

- Maven: CVE-2021-44228 for Log4j Core 2.14.1 and 2.17.1.
- npm: four selected GHSA advisories for Lodash 4.17.20.
- PyPI: CVE-2021-33503 for urllib3 1.26.4 and 1.26.5.
- NuGet: GHSA-5crp-9r3c-p9vr for Newtonsoft.Json 12.0.1 and CVE-2024-21907 for versions 13.0.1 and 13.0.3.

#### 3.14.2 Confusion matrix and metrics

The evaluation produced the following results:

| Classification | Result |
|---|---:|
| True Positives (TP) | 7 |
| True Negatives (TN) | 4 |
| False Positives (FP) | 0 |
| False Negatives (FN) | 0 |
| **Total** | **11** |

The calculated performance metrics were:

| Metric | Result |
|---|---:|
| Accuracy | 100% |
| Precision | 100% |
| Recall | 100% |
| F1-score | 100% |
| False-positive rate | 0% |
| False-negative rate | 0% |

No false positives or false negatives were observed in the selected test cases.

#### 3.14.3 Results by ecosystem

| Ecosystem | TP | TN | FP | FN |
|---|---:|---:|---:|---:|
| Maven | 1 | 1 | 0 | 0 |
| npm | 4 | 0 | 0 | 0 |
| PyPI | 1 | 1 | 0 | 0 |
| NuGet | 1 | 2 | 0 | 0 |
| **Total** | **7** | **4** | **0** | **0** |

#### 3.14.4 NVD and OSV source-record counts

The evaluation collected findings from NVD and OSV. The following counts are source records returned for the tested package versions:

| Package and version | NVD records | OSV records |
|---|---:|---:|
| log4j-core 2.14.1 | 10 | 8 |
| log4j-core 2.17.1 | 6 | 4 |
| lodash 4.17.20 | 0 | 4 |
| urllib3 1.26.4 | 0 | 22 |
| urllib3 1.26.5 | 0 | 20 |
| Newtonsoft.Json 12.0.1 | 0 | 1 |
| Newtonsoft.Json 13.0.1 | 0 | 0 |
| Newtonsoft.Json 13.0.3 | 0 | 0 |

These are source-record counts, not counts of unique vulnerabilities. The same advisory may be represented in both databases. In addition, the counts are tied to the ground-truth evaluation run and may differ from earlier executions.

#### 3.14.5 Analysis

The system correctly identified all seven expected vulnerable advisory/version cases and did not report the four tested advisories against their expected non-affected versions.

The results demonstrate the importance of distinguishing advisory-specific detection from package-level vulnerability findings. For example, Log4j Core 2.17.1 and urllib3 1.26.5 returned other vulnerability records, even though the specific advisories being evaluated were not detected for those versions.

The evaluation used both NVD and OSV data sources. However, the current NVD integration has verified CPE mappings only for selected Maven packages. Consequently, the npm, PyPI, and NuGet observations relied on OSV results.

#### 3.14.6 Limitations

The evaluation was conducted using 11 selected advisory/version cases and should not be interpreted as a general measurement of the system's overall vulnerability detection accuracy.

The four npm cases used the same package and version, so they do not represent four independent package-version combinations. The results also depend on the vulnerability records available from NVD and OSV at the time of execution.

#### 3.14.7 Conclusion

The experiment demonstrated correct advisory-specific classification across the selected Maven, npm, PyPI, and NuGet test cases, with seven true positives, four true negatives, no false positives, and no false negatives. These findings provide additional evidence of the system's vulnerability lookup and correlation capability across the selected ecosystems. Broader testing with a larger and more diverse ground-truth dataset is required before drawing conclusions about general detection performance.

### 3.15 Lodash vulnerability version-boundary evaluation

**Objective:** Examine how OSV vulnerability detection results change across selected Lodash package versions.

The existing OSV service was queried for Lodash versions 4.17.20, 4.17.21, 4.18.0, and 4.18.1. Returned advisory IDs and aliases were compared against selected known advisories.

**Results**

| Version | OSV findings | Selected advisory observations |
|---|---:|---|
| 4.17.20 | 4 | Four selected advisories detected |
| 4.17.21 | 2 | Two selected advisories detected |
| 4.18.0 | 1 | A new advisory, GHSA-f23m-r3pf-42rh, was returned |
| 4.18.1 | 0 | No findings returned |

The GHSA-f23m-r3pf-42rh advisory identifies an affected range beginning at version 4.17.23 and a fixed boundary of 4.18.1 for the relevant Lodash package range.

**Interpretation**

The experiment demonstrates that vulnerability findings can change between package versions and that resolving selected advisories does not necessarily mean that a package has no other vulnerabilities. The 4.18.0 result is particularly relevant: the four earlier selected advisories were not returned, but a different advisory was returned for that version.

**Limitation**

The observations are based on OSV responses at the time of testing and are specific to the selected package and versions. Zero returned findings for Lodash 4.18.1 should not be interpreted as proof of complete vulnerability absence.

**Conclusion**

The version-boundary experiment provides additional evidence that the system can retrieve advisory-specific vulnerability information across different package versions and distinguish the presence of other advisories from the status of the originally selected advisories.

### 3.16 Full-Package Vulnerability Scan Benchmark

**Objective:** Evaluate the system's vulnerability detection and correlation behaviour across a broader set of package versions from Maven, npm, PyPI, and NuGet.

Unlike the earlier advisory-specific ground-truth experiment, this benchmark evaluated 15 package-version entries and recorded the true-positive, false-positive, and false-negative findings returned by the full vulnerability scanning workflow.

The experiment was executed using:

```powershell
npx tsx .\test\test-full-package-evaluation.ts
```

#### 3.16.1 Experimental dataset

The benchmark included 15 package-version entries across four ecosystems.

| Ecosystem | Package | Versions tested |
|---|---|---|
| Maven | log4j-core | 2.14.1, 2.15.0, 2.16.0, 2.17.1 |
| Maven | spring-core | 5.3.17 |
| npm | lodash | 4.17.15, 4.17.21 |
| npm | minimist | 1.2.5 |
| npm | express | 4.17.1 |
| npm | qs | 6.5.2 |
| PyPI | requests | 2.25.0 |
| PyPI | urllib3 | 1.26.4 |
| PyPI | pyyaml | 5.3.1 |
| PyPI | jinja2 | 2.11.2 |
| NuGet | Newtonsoft.Json | 12.0.1 |

#### 3.16.2 Package-level evaluation results

| Ecosystem | Package and version | TP | FP | FN |
|---|---|---:|---:|---:|
| Maven | log4j-core 2.14.1 | 8 | 2 | 0 |
| Maven | log4j-core 2.15.0 | 7 | 2 | 0 |
| Maven | log4j-core 2.16.0 | 6 | 2 | 0 |
| Maven | log4j-core 2.17.1 | 4 | 2 | 0 |
| Maven | spring-core 5.3.17 | 0 | 0 | 0 |
| npm | lodash 4.17.15 | 5 | 0 | 0 |
| npm | lodash 4.17.21 | 2 | 0 | 0 |
| npm | minimist 1.2.5 | 1 | 0 | 0 |
| npm | express 4.17.1 | 2 | 0 | 0 |
| npm | qs 6.5.2 | 3 | 0 | 0 |
| PyPI | requests 2.25.0 | 4 | 0 | 0 |
| PyPI | urllib3 1.26.4 | 11 | 0 | 0 |
| PyPI | pyyaml 5.3.1 | 1 | 0 | 0 |
| PyPI | jinja2 2.11.2 | 5 | 0 | 0 |
| NuGet | Newtonsoft.Json 12.0.1 | 1 | 0 | 0 |
| **Total** | **15 entries** | **60** | **8** | **0** |

The eight false-positive findings were associated with two CVE identifiers returned during the Log4j evaluations:

- CVE-2026-34481
- CVE-2026-49844

Each identifier was classified as a false positive for the four tested Log4j versions.

#### 3.16.3 Performance metrics

The benchmark produced the following classification results:

| Metric | Result |
|---|---:|
| True Positives (TP) | 60 |
| False Positives (FP) | 8 |
| False Negatives (FN) | 0 |
| Precision | 88.24% |
| Recall | 100.00% |
| F1-score | 93.75% |

The metrics were calculated as follows:

\[
Precision = \frac{TP}{TP+FP}
\]

\[
Precision = \frac{60}{60+8}=88.24\%
\]

\[
Recall = \frac{TP}{TP+FN}
\]

\[
Recall = \frac{60}{60+0}=100\%
\]

\[
F1 = 2 \times \frac{Precision \times Recall}{Precision+Recall}
\]

\[
F1 = 93.75\%
\]

#### 3.16.4 NVD coverage observations

The experiment demonstrated that NVD searches were performed for Log4j packages where verified CPE mappings were available.

For the other tested packages, the execution output indicated that NVD searches were skipped because verified CPE mappings were unavailable.

Consequently, the results should not be interpreted as equivalent NVD coverage across all four ecosystems. The availability of verified CPE mappings represents an important limitation in the current implementation.

#### 3.16.5 Analysis and discussion

The full-package benchmark provides a broader evaluation of the vulnerability detection workflow than the earlier selected advisory/version experiment.

The system identified 60 true-positive findings without recording any false negatives in the evaluated dataset. However, eight false-positive findings were also recorded, all associated with the Log4j test cases.

The resulting precision of 88.24% indicates that some returned findings require further validation against package-specific vulnerability applicability information.

The recall of 100% demonstrates that all expected positive findings in this particular benchmark were detected. The F1-score of 93.75% provides a combined measure of precision and recall for the evaluated dataset.

The Log4j results also demonstrate that the number of returned findings changes across package versions. Nevertheless, returned vulnerability records must be distinguished from confirmed package-specific exposure.

#### 3.16.6 Limitations

The experiment evaluated 15 package-version entries, which provides broader coverage than the earlier selected advisory/version dataset but remains a limited sample.

Additional limitations include:

- NVD searches were skipped for packages without verified CPE mappings.
- Vulnerability information depends on the external NVD and OSV databases.
- The eight false positives require further investigation.
- The benchmark does not establish detection performance for every available package ecosystem.
- The results do not independently establish whether a vulnerability is exploitable within a particular application configuration.

#### 3.16.7 Conclusion

The full-package evaluation demonstrated that the system can identify a substantial number of vulnerability findings across Maven, npm, PyPI, and NuGet packages.

The experiment recorded 60 true positives, eight false positives, and no false negatives, resulting in 88.24% precision, 100% recall, and a 93.75% F1-score.

These results provide a more realistic assessment of the current vulnerability detection implementation than relying exclusively on a small set of selected advisory/version cases. Further refinement of vulnerability correlation and verified package identification is required to reduce false-positive findings and improve detection reliability.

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

### 4.1 Additional test results

| Test category | Result |
|---|---|
| Ecosystem identification | 5/5 matched |
| Version handling | 8/8 matched |
| Package extraction | 5/5 matched |
| Vulnerability correlation | 7/7 passed |
| NVD configuration | 7 assertions passed |
| NVD regression | 8/8 checks passed |
| Log4j selected-case evaluation | 12/12 correctly classified |
| Cross-ecosystem ground-truth evaluation | 11/11 correctly classified |
| Lodash version-boundary evaluation | 4 package versions queried |
| Parser performance | 4/4 datasets completed |
| End-to-end workflow | Successfully demonstrated |

The cross-ecosystem result of 11/11 is a separate evaluation from the 12 selected Log4j/CVE cases. The two sets of metrics should not be combined into a single accuracy figure because they use different test datasets and evaluation scopes.

## 5. Discussion

### 5.1 SBOM parsing

The SPDX and CycloneDX parser experiments successfully processed the selected documents. The combined 68 parser assertions passed, including tests for package extraction, PURL handling, dependency references, and nested dependency relationships.

### 5.2 Package identification

The ecosystem, version, and package extraction experiments produced the expected results for the selected cases. These tests provide evidence for the tested package identification and normalization paths, but do not cover every ecosystem-specific naming convention or malformed input.

### 5.3 Vulnerability identification and correlation

The NVD and OSV experiments demonstrated that the system can retrieve vulnerability information for selected packages and versions. The Log4j, Lodash, and urllib3 experiments also demonstrated that results can differ across package versions and vulnerability sources.

The cross-ecosystem ground-truth experiment added advisory-specific classification across Maven, npm, PyPI, and NuGet. All 11 selected observations were classified as expected. The result is encouraging for the tested cases, but the dataset is small and includes repeated observations for the same npm package version.

The vulnerability results depend on the data available from the external databases at the time of execution. A vulnerability record returned for a package version also does not necessarily establish exploitability in a particular application configuration.

### 5.4 Dependency graph analysis

The graph experiments demonstrated direct and transitive dependency retrieval, reverse impact traversal, and SBOM-scoped dependency relationships. The distinct-graph experiment provides additional evidence that separate SBOM dependency graphs remain isolated for the tested structures.

### 5.5 Shared-component lifecycle

The deletion experiment demonstrated that a component shared by two SBOM documents remains available after one SBOM is deleted and is removed after its final SBOM association is deleted.

### 5.6 CRA prototype validation

The experiments demonstrated execution of the implemented CRA-related prototype checks. The four-rule experiments and later six-check end-to-end report represent different versions of the prototype. Neither result establishes formal CRA compliance or legal conformity.

### 5.7 Integrated workflow

The end-to-end experiment demonstrated the connection between document upload, parsing, graph storage, vulnerability analysis, impact analysis, CRA prototype checks, and JSON report generation.

### 5.8 Performance

The preliminary parser benchmark completed successfully on all four selected small documents. However, the measurements are too small to support meaningful claims about scalability or comparative performance. A more extensive performance experiment remains necessary.

## 6. Limitations and Threats to Validity

The following limitations should be considered when interpreting the results.

### 6.1 Limited test corpus

The parser experiments used selected sample documents. They do not cover every valid or malformed SPDX and CycloneDX document.

### 6.2 External vulnerability databases

NVD and OSV data can change over time. Vulnerability counts and results may differ when the experiments are repeated. The difference between the two recorded urllib3 1.26.4 OSV counts illustrates why execution dates and source responses should be retained.

### 6.3 Limited vulnerability evaluation

The reported 100% accuracy, precision, recall, and F1-score apply separately to the 12 selected Log4j/CVE cases and the 11 selected cross-ecosystem advisory/version observations. They cannot be generalized to all package ecosystems, packages, or vulnerability records.

The cross-ecosystem dataset is small. Four npm observations use the same package and version, and NVD coverage is limited by the currently implemented verified CPE mappings. npm, PyPI, and NuGet cases in the ground-truth evaluation relied on OSV.

### 6.4 Advisory-specific versus package-level findings

A package version can have other vulnerability findings even when a particular tested advisory is not detected. Therefore, an advisory-specific true negative does not mean that the package version has no vulnerabilities.

### 6.5 CRA prototype scope

The CRA checks are prototype validation rules. They do not establish formal compliance with the Cyber Resilience Act, legal conformity, or certification.

### 6.6 Performance measurement limitations

The performance benchmark used four small files and measured only parsing and normalization. Timer precision, runtime overhead, and the absence of large-scale workloads limit the conclusions.

### 6.7 No comparative baseline

A controlled comparison against an external SBOM or vulnerability-scanning tool has not yet been completed. Consequently, no claim of superiority over existing tools is made.

### 6.8 No load or concurrency evaluation

The experiments do not establish performance under simultaneous uploads, high request volumes, or large production dependency graphs.

### 6.9 Version-boundary scope

The Lodash version-boundary experiment reflects OSV responses for four selected versions at the time of execution. A zero-result response is not proof that a package version is free of all vulnerabilities.

## 7. Conclusion

The automated evaluation demonstrated that the Centralized SBOM Management System successfully performed the tested SBOM parsing, package identification, vulnerability retrieval, vulnerability correlation, dependency analysis, graph isolation, and deletion operations.

The main findings are:

- The SPDX parser passed 13 assertions.
- The CycloneDX parser passed 55 assertions.
- The combined parser evaluation passed 68 assertions.
- Ecosystem identification matched 5/5 selected cases.
- Version handling matched 8/8 selected cases.
- Package extraction matched 5/5 selected cases.
- Vulnerability correlation passed 7/7 assertions.
- The selected Log4j vulnerability evaluation correctly classified all 12 selected cases.
- The cross-ecosystem ground-truth evaluation correctly classified all 11 selected advisory/version observations: 7 TP, 4 TN, 0 FP, and 0 FN.
- The distinct-graph isolation experiment passed all 21 assertions.
- The deletion and recovery experiment passed all 19 assertions.
- NVD and OSV integrations returned vulnerability information for the tested packages.
- The Lodash version-boundary experiment demonstrated changes in returned advisories across the four queried versions.
- The end-to-end workflow successfully demonstrated SBOM upload, component analysis, impact identification, CRA prototype checks, and JSON report generation.
- The preliminary parser benchmark completed for all four selected datasets.

Overall, the results provide evidence that the implemented system performs its core functions for the tested scenarios. Further work is required to evaluate broader SBOM format coverage, larger and more diverse vulnerability ground-truth datasets, large-scale performance, concurrent workloads, and comparative detection effectiveness.

The results should therefore be interpreted as an experimental evaluation of the current prototype rather than proof of production readiness, general vulnerability detection accuracy, or formal regulatory compliance.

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
| Cross-ecosystem ground-truth evaluation | `backend/test/test-vulnerability-ground-truth.ts` |
| Lodash version-boundary evaluation | `backend/test/test-vulnerability-edge-cases.ts` |

Run the tests from the backend directory using the relevant commands, for example:

```powershell
npx tsx test/test-spdx-parser.ts
npx tsx test/test-cyclonedx-parser.ts
npx tsx test/test-sbom-deletion.ts
npx tsx test/test-sbom-graph-isolation.ts
npx tsx test/test-sbom-performance.ts
npx tsx test/test-vulnerability-ground-truth.ts
npx tsx test/test-vulnerability-edge-cases.ts
```

The application requires its configured environment variables and a running Neo4j instance for tests that interact with the graph database. Vulnerability experiments may also require network access and valid API configuration.

For reproducible vulnerability results, record the execution date and preserve the relevant NVD and OSV responses or database snapshots where possible. The cross-ecosystem ground-truth evaluation was executed on 6 December 2026. The vulnerability database responses and finding counts should be understood as observations from the corresponding executions.

---

**End of Report**
