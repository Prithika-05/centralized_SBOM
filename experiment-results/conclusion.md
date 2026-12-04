# Chapter: Conclusion and Future Work

## 1. Conclusion

The Centralized SBOM Management System was developed to provide a centralized approach to managing Software Bills of Materials (SBOMs), analysing software dependencies, identifying known vulnerabilities, and understanding the potential impact of vulnerable components.

The system supports SPDX and CycloneDX SBOM formats and processes their component and dependency information into a graph-based representation using Neo4j. This representation enables dependency analysis and identification of applications potentially affected by vulnerable components.

The implemented vulnerability analysis integrates information from the National Vulnerability Database (NVD) and the Open Source Vulnerabilities (OSV) database. The system combines the retrieved findings to provide a consolidated view of component security risks.

The project also implements dependency-based impact analysis, SBOM-specific dependency isolation, SBOM deletion and recovery, prototype Cyber Resilience Act validation checks, and JSON security report generation.

Experimental testing demonstrated successful processing of the selected SPDX and CycloneDX documents. The distinct-graph isolation experiment confirmed that the tested SBOM dependency relationships remained separate. The deletion experiment demonstrated that shared components were retained while still referenced by another SBOM.

The end-to-end application test further demonstrated the integration of SBOM upload, validation, vulnerability analysis, impact analysis, prototype CRA checks, and security report generation.

Based on the implementation and experiments conducted, the project achieved its main technical objectives within the tested environment.

## 2. Project Contributions

The main contributions of the project include:

1. **Centralized SBOM management:** A common system for uploading and processing SBOM documents.
2. **Multi-format support:** Processing of SPDX and CycloneDX SBOM formats.
3. **Graph-based dependency management:** Representation of components and dependency relationships using Neo4j.
4. **Vulnerability identification:** Integration of NVD and OSV vulnerability information.
5. **Impact analysis:** Identification of applications affected by vulnerable components through dependency relationships.
6. **SBOM isolation:** Storage and retrieval of SBOM-specific dependency relationships.
7. **Security reporting:** Generation of consolidated JSON security reports.
8. **Prototype CRA validation:** Implementation of initial validation checks related to SBOM availability, vulnerability analysis, dependencies, impact analysis, and component metadata.

## 3. Limitations

Although the system successfully demonstrated its main implemented features, several limitations remain.

- Parser testing covered selected sample documents rather than every possible SPDX and CycloneDX specification feature.
- Performance testing used small SBOM documents and did not establish scalability for large enterprise environments.
- Vulnerability analysis depends on external vulnerability databases and their available information.
- The current CRA checks are prototype validation rules and do not establish formal regulatory compliance.
- Further testing is required for concurrent users, large dependency graphs, and production deployment.
- Additional vulnerability data sources and broader package ecosystem coverage could improve analysis capabilities.

## 4. Future Work

The following improvements could be considered in future development:

### 4.1 Scalability and Performance

Evaluate the system using larger SBOM documents containing thousands of components and dependency relationships. Database query optimization, caching, and asynchronous processing could also be investigated.

### 4.2 Expanded Vulnerability Intelligence

Additional vulnerability intelligence sources could be integrated to improve coverage and provide more comprehensive vulnerability information.

### 4.3 Advanced Dependency Analysis

Further work could include more advanced dependency traversal, dependency path visualization, and improved analysis of indirect vulnerabilities.

### 4.4 Enhanced CRA Validation

The existing prototype checks could be expanded through a detailed mapping to applicable Cyber Resilience Act requirements and supporting technical evidence.

### 4.5 Automated SBOM Monitoring

Future versions could periodically reanalyse stored SBOMs and notify users when new vulnerabilities are identified in previously uploaded components.

### 4.6 Production Readiness

Authentication, role-based access control, audit logging, deployment automation, and stronger operational monitoring could be added to support organizational use.

## 5. Final Remarks

The project demonstrates how centralized SBOM management and graph-based dependency analysis can support software supply-chain security activities.

By combining SBOM processing, vulnerability intelligence, dependency impact analysis, and security reporting, the system provides a foundation for identifying and understanding software component risks.

The experimental results provide evidence that the implemented features operate successfully for the tested scenarios. Further development and broader validation would be required before deployment in a production enterprise environment.