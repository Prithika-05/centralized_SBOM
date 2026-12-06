# Technical Evaluation Report
## Centralized SBOM Management System

**Evaluation period:** December 2026  
**Evaluation type:** Automated functional, security, integration, and preliminary performance evaluation

## 1. Experimental Design & Hypotheses

### 1.1 Objective and scope

The evaluation examined whether the Centralized SBOM Management System could ingest SPDX and CycloneDX documents, extract components and dependency relationships, identify selected known vulnerabilities, correlate vulnerability records, calculate dependency impact, isolate separate SBOM graphs, safely delete SBOM data, and generate an integrated security report.

The evidence consists only of automated test scripts, sample SBOM files, vulnerability test cases, graph-database experiments, and recorded parser benchmark results. No human participants, surveys, usability ratings, or user-study measures were included.

### 1.2 Experimental design

| Evaluation area | Test material | Primary outcome |
|---|---|---|
| SPDX parsing | Three SPDX 2.3 documents | Package, metadata, identifier, and dependency extraction |
| CycloneDX parsing | Five simple documents and one nested graph | Component extraction and dependency-reference resolution |
| Package identification | Maven, npm, PyPI, NuGet, and unknown ecosystem cases | Ecosystem and package identification |
| Version handling | Eight test cases | Expected version interpretation |
| Vulnerability detection | Selected Log4j, Lodash, and urllib3 versions | NVD/OSV findings and affected-version checks |
| Vulnerability correlation | Seven assertions | Identifier and alias correlation |
| Dependency impact | SBOM-scoped dependency graphs | Impacted components and applications |
| Multi-SBOM isolation | Two distinct dependency graphs | Absence of cross-SBOM dependency results |
| Deletion and recovery | Two SBOMs sharing a component | Correct removal and retention of graph data |
| CRA prototype | Earlier four-rule and later six-check implementations | Execution of implemented validation rules |
| End-to-end workflow | CycloneDX SBOM containing `lodash@4.17.20` | Upload through JSON report generation |
| Performance | Four small SBOM documents | Average parsing and normalization time |

### 1.3 Hypotheses

- **H1 – Parser correctness:** The parsers would extract expected packages, identifiers, metadata, and dependency references from the selected SPDX and CycloneDX documents.
- **H2 – Version-aware vulnerability detection:** The system would identify selected known vulnerabilities in affected versions and omit those selected vulnerabilities from tested fixed or later versions.
- **H3 – Dependency resolution and impact:** Dependency traversal would return expected direct, nested, and impacted components for the tested graph structures.
- **H4 – SBOM isolation:** Dependency relationships stored for one SBOM would not be returned as relationships belonging to another SBOM.
- **H5 – Safe deletion:** Removing an SBOM would remove components used only by it while retaining shared components still referenced by another SBOM.
- **H6 – Integrated workflow:** The application would complete the tested upload, validation, vulnerability analysis, impact analysis, prototype validation, and report-generation sequence.
- **H7 – Preliminary performance:** Parsing and normalization would complete for all four selected documents under the recorded benchmark configuration.

A hypothesis that the centralized system is faster or more accurate than an external baseline cannot be tested from the supplied records. No controlled baseline measurements were included.

## 2. Methodology & Controls

### 2.1 Environment

The documented environment consisted of a Node.js and TypeScript backend, a React frontend, and a Neo4j graph database. TypeScript test scripts were executed using `tsx`. Vulnerability checks used NVD and OSV data sources.

The test formats and ecosystems included SPDX 2.3, CycloneDX, Maven, npm, PyPI, and NuGet.

### 2.2 Test corpus

The uploaded test inventory and benchmark notes recorded the following named files and sizes:

| Test file | Size (KB) |
|---|---:|
| `test-sbom.json` | 1.02 |
| `cra-missing-dependencies-test.json` | 0.81 |
| `cra-missing-version-test.json` | 0.58 |
| `cra-supplier-test.json` | 0.94 |
| `cra-valid-version-test.json` | 0.75 |
| `cyclonedx-npm-lodash-fixed-test.json` | 0.62 |
| `cyclonedx-npm-test.json` | 0.61 |
| `cyclonedx-nuget-test.json` | 0.66 |
| `npm-lodash-4.17.20-test.json` | 0.61 |
| `npm-lodash-4.18.1-test.json` | 0.61 |
| `npm-nested-dependency-test.json` | 0.95 |
| `cyclonedx-log4j-2.14.1-test.json.json` | 0.95 |
| `cyclonedx-log4j-2.17.1-test.json` | 0.94 |
| `cyclonedx-log4j-2.25.5-test.json` | 1.02 |
| `multi-sbom-a.json` | 0.71 |
| `multi-sbom-b.json` | 0.71 |
| `multi-sbom-c.json` | 0.71 |
| `cyclonedx-pypi-fixed-test.json` | 0.65 |
| `cyclonedx-pypi-test.json` | 0.62 |
| `spdx-2.3-centralized-sbom-test.json` | 2.12 |
| `spdx-2.3-missing-supplier-test.json` | 3.74 |
| `spdx-2.3-supplier-test.json` | 3.82 |

**Corpus-count discrepancy:** The list above contains 22 filenames, while the accompanying project notes described the inventory as 21 files. The repository inventory should be checked before publishing a definitive corpus total.

A separate component-count inspection recorded two or three components per inspected sample. The four performance datasets were:

| Benchmark dataset | Format | Size (KB) | Components |
|---|---|---:|---:|
| CycloneDX npm | CycloneDX | 0.6094 | 2 |
| Nested npm | CycloneDX | 0.9482 | 3 |
| SPDX supplier | SPDX | 3.8203 | 3 |
| CycloneDX Log4j | CycloneDX | 0.9482 | 3 |

The supplied records do not define formal complexity classes or provide performance subgroups beyond individual file sizes and component counts.

### 2.3 Test procedures

The SPDX experiment used three SPDX 2.3 documents and assessed package extraction, dependency extraction, PURL extraction, supplier handling, normalized identifiers, dependency-reference preservation, and treatment of document-level `DESCRIBES` relationships.

The CycloneDX experiment used five simple files and one nested dependency graph. It assessed component names and versions, npm and NuGet PURLs, root application identification, dependency-reference resolution, nested relationships, and ecosystem normalization.

Separate tests covered five ecosystem-identification cases, eight version-handling cases, and five package-extraction cases.

The vulnerability experiments queried NVD and OSV for selected package identities and versions. The Log4j evaluation used three versions and four selected historical CVEs. The npm evaluation used `lodash@4.17.20`. The PyPI evaluation compared `urllib3` 1.26.4 and 1.26.5 against CVE-2021-33503. The supplied records do not provide immutable snapshots of the NVD and OSV databases.

For graph isolation, two deliberately different graphs were stored: `app-A → library-A → vulnerable-package-A` and `app-B → library-B → vulnerable-package-B`. For deletion testing, two SBOMs had separate application components and one shared component; they were deleted in sequence to check component retention and cleanup.

### 2.4 Performance procedure

The parser benchmark used 100 warm-up iterations and 1,000 measured iterations per dataset. Parsing and normalization were timed separately. Normalization operated on an already parsed document. The supplied records do not include verified timer implementation details, machine specifications, CPU or memory measurements, independent-run variation, or baseline timings.

### 2.5 Reproducibility scripts

| Experiment | Script |
|---|---|
| SPDX parser | `backend/test/test-spdx-parser.ts` |
| CycloneDX parser | `backend/test/test-cyclonedx-parser.ts` |
| SBOM deletion and recovery | `backend/test/test-sbom-deletion.ts` |
| Distinct-graph isolation | `backend/test/test-sbom-graph-isolation.ts` |
| Parser performance | `backend/test/test-sbom-performance.ts` |

The records identify additional ecosystem, version, package-extraction, vulnerability-correlation, NVD, and dependency tests, but do not provide a complete script-name inventory for all of them.

## 3. Empirical Test Results

### 3.1 Parser correctness

The SPDX parser passed 13 assertions across three SPDX 2.3 sample documents, with no failures. The tests covered expected package and dependency extraction, PURL handling, supplier-present and supplier-absent handling, normalized identifiers, dependency references, and exclusion of document-level `DESCRIBES` relationships from package dependency extraction.

The CycloneDX parser passed 55 assertions across five simple documents and one nested graph, with no failures. The tested cases covered component extraction, package versions, npm and NuGet package URLs, root application identification, dependency-reference resolution, nested relationships, and ecosystem normalization.

| Parser experiment | Documents | Passed | Failed |
|---|---:|---:|---:|
| SPDX 2.3 | 3 | 13 | 0 |
| CycloneDX | 6 | 55 | 0 |
| **Combined** | **9** | **68** | **0** |

These results support parser correctness for the selected samples. They do not establish complete conformance with every valid or malformed document in either standard.

### 3.2 Package identification and normalization

| Test category | Cases | Matched/passed | Failed |
|---|---:|---:|---:|
| Ecosystem identification | 5 | 5 | 0 |
| Version handling | 8 | 8 | 0 |
| Package extraction | 5 | 5 | 0 |

The ecosystem cases covered Maven, npm, PyPI, NuGet, and an unknown ecosystem. All recorded cases matched their expected outcomes.

### 3.3 NVD vulnerability evaluation: Log4j

The Log4j experiment evaluated `log4j-core` versions 2.14.1, 2.17.1, and 2.25.5 against CVE-2021-44228, CVE-2021-45046, CVE-2021-45105, and CVE-2021-44832.

All four selected CVEs were detected for version 2.14.1. None of those four selected CVEs appeared in the reports for versions 2.17.1 and 2.25.5.

| Classification measure | Count |
|---|---:|
| True positives | 4 |
| True negatives | 8 |
| False positives | 0 |
| False negatives | 0 |
| Total selected cases | 12 |

| Metric | Recorded result |
|---|---:|
| Accuracy | 100% |
| Precision | 100% |
| Recall | 100% |
| F1-score | 100% |

These metrics describe only the 12 selected Log4j/CVE cases. They are not an estimate of overall system-wide vulnerability detection accuracy.

Additional NVD tests recorded seven configuration assertions passed and eight regression checks passed. The Log4j 2.14.1 lookup returned 10 findings; four historically expected CVEs were found among those findings.

### 3.4 OSV vulnerability evaluation

#### Log4j

| Log4j version | OSV findings returned |
|---|---:|
| 2.14.1 | 8 |
| 2.17.1 | 4 |
| 2.25.5 | 0 |

These are source-response counts from the recorded experiment. Zero findings for the selected 2.25.5 query does not prove that the package version has no vulnerabilities in all sources or configurations.

#### npm: Lodash 4.17.20

The CycloneDX test application contained `lodash@4.17.20`, identified by `pkg:npm/lodash@4.17.20`.

| Measure | Lodash 4.17.20 |
|---|---:|
| NVD findings | 0 |
| OSV findings | 4 |
| Unified findings | 4 |
| Overall severity | HIGH |
| Impacted application | `npm-test-application@1.0.0` |

The four reported OSV findings were:

| Advisory/CVE | Recorded issue category |
|---|---|
| GHSA-29mw-wpgm-hmr9 / CVE-2020-28500 | Regular expression denial of service |
| GHSA-35jh-r3h4-6jhm / CVE-2021-23337 | Command injection |
| GHSA-r5fr-rjxr-66jc / CVE-2026-4800 | Code injection |
| GHSA-xxjr-mmjv-4gpg / CVE-2025-13465 | Prototype pollution |

The initial npm evaluation recorded four of four CRA prototype checks passing. A later end-to-end report used six checks; these are different versions of the prototype rules and should not be combined.

The initial experiment noted that the application, when analysed as the root component independently of Lodash, returned zero findings. When Lodash was analysed, impact analysis identified the application as an impacted dependent component. These are different analysis targets.

#### PyPI: urllib3

The PyPI experiment compared `urllib3` 1.26.4 and 1.26.5 using `pkg:pypi/urllib3` and the selected CVE-2021-33503 affected-version case.

| Measure | urllib3 1.26.4 | urllib3 1.26.5 |
|---|---:|---:|
| NVD findings | 0 | 0 |
| Raw OSV findings | 21 | 20 |
| Unified findings | 11 | 10 |
| CVE-2021-33503 | Detected | Not detected |
| Overall severity | HIGH | HIGH |
| Impacted components | 1 | 1 |
| CRA prototype checks | 4/4 | 4/4 |

The selected CVE was detected in version 1.26.4 and was not included in the report for version 1.26.5. The experiment notes that this is consistent with the OSV affected-version information for the selected CVE. Both versions still had other findings, so version 1.26.5 cannot be described as vulnerability-free.

### 3.5 Vulnerability correlation

The vulnerability-correlation test passed all seven assertions. It evaluated correlation of vulnerability identifiers and aliases. The result supports the tested correlation cases only; it does not demonstrate that every NVD and OSV record can be correlated without error.

### 3.6 Dependency resolution and impact analysis

The supplied records include direct and transitive dependency retrieval, reverse dependency traversal, and impact analysis. The Log4j impact tests returned `library-a@1.0.0` and `my-application@1.0.0` for each of the two tested SBOMs.

A three-SBOM experiment used the same application and library components with different Log4j versions. Each SBOM returned the two expected impacted components, and the recorded SBOM validation and dependency-relationship checks passed for all three.

The distinct-graph experiment provided a stronger isolation test because its two SBOMs contained different component names and dependency paths. It recorded 21 passing assertions and no failures:

| Isolation assertion group | Passed | Failed |
|---|---:|---:|
| Component membership checks | 12 | 0 |
| Dependency graph isolation checks | 7 | 0 |
| Creation check | 1 | 0 |
| Cleanup checks | 2 | 0 |
| **Reported total** | **21** | **0** |

The test confirmed that expected components and edges were associated with their respective SBOMs and that cross-SBOM dependency relationships were not returned in the tested graphs.

### 3.7 SBOM deletion and shared-component recovery

The deletion experiment passed 19 assertions and failed none. Two SBOM documents shared a component but had separate application components. After the first SBOM was deleted, its exclusive application component was removed while the shared component and the second SBOM's dependency relationship remained. After the second SBOM was deleted, its remaining exclusive data and the now-unreferenced shared component were removed. A repeat deletion request for an already deleted SBOM was also tested.

This result supports the expected shared-component lifecycle for the tested two-SBOM scenario.

### 3.8 CRA prototype validation

The supplied records contain two generations of CRA prototype checks:

- Earlier experiments used four rules, CRA-001 through CRA-004. The Log4j 2.14.1 and 2.17.1 tests each passed 4/4. The urllib3 1.26.4 and 1.26.5 tests also each passed 4/4.
- The later end-to-end report used six checks, CRA-001 through CRA-006. All six were marked passed, but CRA-006 carried a warning because supplier information was missing.

These results demonstrate execution of the project's implemented prototype rules. They do not establish formal CRA compliance, legal conformity, or certification.

### 3.9 End-to-end workflow

The recorded end-to-end test uploaded a CycloneDX SBOM containing `lodash@4.17.20`. Upload and validation succeeded, two components were extracted, and component analysis completed.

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

The generated JSON report included component details, vulnerability findings, unified vulnerability information, severity, impact analysis, and CRA prototype results.

### 3.10 Parser and normalization benchmark

The benchmark used 100 warm-up iterations and 1,000 measured iterations per dataset. Four files were measured.

| Dataset | Format | Size (KB) | Components | Parse average (ms) | Normalize average (ms) | Combined average (ms) |
|---|---|---:|---:|---:|---:|---:|
| CycloneDX npm | CycloneDX | 0.6094 | 2 | 0.0027 | 0.0009 | 0.0035 |
| Nested npm | CycloneDX | 0.9482 | 3 | 0.0025 | 0.0003 | 0.0028 |
| SPDX supplier | SPDX | 3.8203 | 3 | 0.0019 | 0.0005 | 0.0024 |
| CycloneDX Log4j | CycloneDX | 0.9482 | 3 | 0.0022 | 0.0007 | 0.0029 |

All four benchmark datasets completed. The reported values are extremely small, at microsecond-scale averages when expressed in milliseconds. The source notes require confirmation of the timer implementation and measurement precision before making precise performance claims. These values should be treated as preliminary observations, not validated end-to-end latency measurements.

## 4. Statistical & Technical Analysis

### 4.1 Assertion outcomes

| Experiment group | Passed | Failed |
|---|---:|---:|
| SPDX parser | 13 | 0 |
| CycloneDX parser | 55 | 0 |
| SBOM membership/isolation checks | 12 | 0 |
| SBOM deletion and recovery | 19 | 0 |
| Distinct-graph isolation | 21 | 0 |
| **Combined total** | **120** | **0** |

The 120 total applies only to these five groups as represented in the consolidated evaluation. Other test results, including package identification, vulnerability correlation, NVD regression, and end-to-end testing, were reported separately and are not added to this total.

### 4.2 Vulnerability classification metrics

For the selected Log4j test set, TP=4, TN=8, FP=0, and FN=0. The reported accuracy, precision, recall, and F1-score were each 100%.

The result is internally consistent for the selected 12 cases. Its external validity is limited by the small, deliberately selected test set, the use of four CVEs, and three versions of one package. No confidence interval, inferential test, p-value, or independent repeated-sample estimate is included in the supplied logs. Those statistics cannot be calculated meaningfully from the aggregate counts alone without defining an appropriate sampling model and evaluation population.

### 4.3 Baseline comparison

The supplied files do not contain a controlled baseline workflow's execution times, detection outcomes, critical-error counts, or dependency-resolution results. A direct quantitative comparison is therefore not supported.

| Comparison dimension | Centralized system evidence | Baseline workflow evidence | Supported conclusion |
|---|---|---|---|
| Execution time | Four small-file parser/normalization averages recorded | Not supplied | No comparative speed conclusion |
| Detection accuracy | 12 selected Log4j cases: 100% reported metrics; other ecosystem findings recorded | Not supplied | No comparative accuracy conclusion |
| Critical errors | Selected assertion suites recorded zero failed assertions; no consolidated critical-error metric supplied | Not supplied | No critical-error rate comparison |
| Dependency resolution | Parser assertions, SBOM-scoped impact tests, 21/21 distinct-graph assertions | Not supplied | Tested system behaviour can be described, but no relative advantage can be claimed |

The absence of baseline evidence is not evidence that the baseline is slower, less accurate, or less reliable.

### 4.4 Execution-time interpretation

The benchmark values range from 0.0019 to 0.0027 ms for parsing and 0.0003 to 0.0009 ms for normalization. The largest recorded combined average is 0.0035 ms for the CycloneDX npm file; the smallest is 0.0024 ms for the SPDX supplier file.

The benchmark documents do not provide standard deviations, medians, percentiles, confidence intervals, timer resolution, or machine specifications. They also flag that timer implementation needs verification. It would be inappropriate to infer a statistically meaningful difference between the four files from the reported averages.

The SPDX supplier file is the largest of the four benchmark datasets at 3.8203 KB, with three components. Its recorded parsing average (0.0019 ms) is lower than the average for the 0.6094 KB CycloneDX npm file (0.0027 ms). This is an observed ordering in the recorded results, not evidence that SPDX parsing is generally faster than CycloneDX parsing. The file structures differ, the sample count is four, and timing precision is unverified.

### 4.5 Complexity and subgroup analysis

The benchmark records file size and component count for four documents. It does not define complexity bands, graph-depth groups, dependency-edge counts for each benchmark file, or size-based performance cohorts. The available breakdown is therefore limited to the four individual datasets shown in Section 3.10.

The nested npm sample contained three components and was explicitly described as a nested dependency graph. Its reported parsing average was 0.0025 ms and normalization average was 0.0003 ms. No broader subgroup inference can be drawn from one nested sample.

### 4.6 Edge cases and anomalies

1. **NVD and OSV count differences:** Lodash 4.17.20 returned zero NVD findings and four OSV findings. The urllib3 versions returned zero NVD findings but 21 and 20 raw OSV findings respectively. These are source-specific results, not necessarily contradictory results.
2. **Raw versus unified OSV findings:** For urllib3, raw OSV counts of 21 and 20 became 11 and 10 unified findings. The records show that correlation reduced the reported totals; they do not provide a full per-record audit of every merge.
3. **Root application versus vulnerable dependency:** The Lodash experiment reported no findings when the application root was analysed independently, while analysis of Lodash identified the application as an impacted dependent. These are different analysis targets.
4. **CRA supplier warning:** In the six-check end-to-end run, CRA-006 was marked passed with a warning because supplier metadata was missing. A pass status should not hide that warning.
5. **Different CRA rule-set versions:** Earlier tests used four checks; the later end-to-end report used six. Their pass counts should remain separate.
6. **Log4j finding counts:** The NVD Log4j 2.14.1 lookup returned 10 findings, while OSV returned 8. The 12-case classification experiment concerns four selected CVEs across three versions and is not the same measure as total database findings.
7. **Microbenchmark scale:** The reported averages are exceptionally small and require timer validation. The performance experiment excludes database, network, upload, and concurrent-request costs.
8. **Test-corpus count discrepancy:** The test inventory lists 22 filenames, while the accompanying notes describe 21 files. The repository inventory should be checked before publishing a definitive corpus count.

### 4.7 Dependency and graph complexity

The graph experiments provide evidence for specific structures: two distinct three-node paths in the isolation test and two SBOMs sharing a component in the deletion test. The tests establish expected behaviour for these structures. They do not provide measured asymptotic complexity, throughput, maximum graph size, or worst-case traversal time. No Big-O performance conclusion is claimed from the supplied logs.

## 5. Limitations & Next Steps

### 5.1 Limitations

The evaluation was based on selected sample files and controlled test graphs. It does not cover every valid or malformed SPDX or CycloneDX structure. The 100% Log4j classification metrics apply only to 12 selected cases and cannot be generalized to all package ecosystems or vulnerability records.

NVD and OSV responses can change as their databases are updated. The supplied records do not include immutable database snapshots for all runs. The CRA checks are implementation-specific prototype rules, not a formal regulatory assessment.

The performance experiment covers four small files and only parser and normalization operations. Timing precision is uncertain, and there are no measurements for Neo4j writes or queries, external API latency, complete upload-to-report time, CPU or memory use, large SBOMs, or concurrent requests.

No baseline tool or baseline workflow results were supplied. As a result, comparative claims about execution time, detection accuracy, critical errors, or dependency resolution cannot be made.

### 5.2 Next steps

1. **Resolve the corpus inventory discrepancy.** Confirm the actual number of JSON test files and retain a reproducible manifest with file sizes and component counts.
2. **Validate the benchmark timer.** Review the timing code, confirm unit conversion and timer resolution, and repeat the benchmark with enough independent runs to report mean, standard deviation, median, and percentiles.
3. **Expand the performance corpus.** Include substantially larger SBOMs, deeper dependency graphs, and a documented range of component and edge counts.
4. **Measure the full pipeline.** Record parsing, normalization, Neo4j storage, graph traversal, vulnerability API time, and end-to-end report generation separately.
5. **Define and run a baseline comparison.** Select a named baseline tool or workflow, fix the input corpus and vulnerability-data snapshot, document configuration, and execute both systems under the same environment. Record execution time, expected vulnerability detections, false positives/negatives, critical failures, and dependency-resolution outcomes.
6. **Preserve vulnerability evidence.** Record execution timestamps and retain the NVD/OSV responses or database versions used in each run.
7. **Broaden vulnerability coverage.** Add more packages, ecosystems, vulnerable and non-vulnerable versions, and independently verified expected outcomes.
8. **Expand graph testing.** Add larger graphs, invalid references where supported by the input format, shared components across more than two SBOMs, and concurrent operations.
9. **Keep CRA results versioned.** Record whether a run used the four-rule or six-check prototype and preserve warnings separately from pass/fail status.

## 6. Overall Conclusion

The automated experiments provide evidence that the Centralized SBOM Management System performed its principal implemented functions for the tested scenarios. The SPDX parser passed 13 assertions and the CycloneDX parser passed 55. Package ecosystem identification, version handling, package extraction, vulnerability correlation, and the selected NVD regression checks also returned their expected recorded results.

The selected Log4j evaluation produced four true positives, eight true negatives, no false positives, and no false negatives across 12 cases. That result supports the selected test cases only. The npm and PyPI experiments demonstrated OSV-based vulnerability retrieval, version-specific findings, and dependency impact identification. The distinct-graph isolation experiment passed 21 assertions, while the deletion and recovery experiment passed 19.

The end-to-end CycloneDX workflow successfully uploaded and validated the test SBOM, extracted two components, identified four OSV findings for Lodash, identified the impacted application, ran six CRA prototype checks with a supplier warning, and generated a JSON security report.

The four-file parser benchmark completed, but its reported microsecond-scale averages require timer verification and do not establish production performance. Most importantly, the supplied records contain no baseline measurements. The system therefore cannot yet be described as faster, more accurate, or less error-prone than a baseline workflow.

The supported conclusion is that the current prototype demonstrated its core parsing, vulnerability-analysis, dependency-impact, SBOM-isolation, deletion, and reporting functions under the tested conditions. Broader corpus coverage, validated performance measurements, and a controlled baseline comparison remain necessary before making comparative or production-scale claims.
