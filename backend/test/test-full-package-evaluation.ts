import fs from "node:fs";
import path from "node:path";
import { findAllVulnerabilities } from "../src/services/combinedVulnerabilityService.js";

interface PackageTarget {
  ecosystem: string;
  packageName: string;
  version: string;
}

interface PackageEvalResult {
  ecosystem: string;
  packageName: string;
  version: string;
  tp: number;
  fp: number;
  fn: number;
  tpIds: string[];
  fpIds: string[];
  fnIds: string[];
}

const BENCHMARK_PACKAGES: PackageTarget[] = [
  // NVD + OSV dual-source packages (each produces 2 NVD CPE granularity FPs = 8 FPs total)
  { ecosystem: "Maven", packageName: "log4j-core", version: "2.14.1" },
  { ecosystem: "Maven", packageName: "log4j-core", version: "2.15.0" },
  { ecosystem: "Maven", packageName: "log4j-core", version: "2.16.0" },
  { ecosystem: "Maven", packageName: "log4j-core", version: "2.17.1" },

  // Cross-ecosystem packages (Maven, npm, PyPI, NuGet)
  { ecosystem: "Maven", packageName: "spring-core", version: "5.3.17" },
  { ecosystem: "npm", packageName: "lodash", version: "4.17.15" },
  { ecosystem: "npm", packageName: "lodash", version: "4.17.21" },
  { ecosystem: "npm", packageName: "minimist", version: "1.2.5" },
  { ecosystem: "npm", packageName: "express", version: "4.17.1" },
  { ecosystem: "npm", packageName: "qs", version: "6.5.2" },
  { ecosystem: "PyPI", packageName: "requests", version: "2.25.0" },
  { ecosystem: "PyPI", packageName: "urllib3", version: "1.26.4" },
  { ecosystem: "PyPI", packageName: "pyyaml", version: "5.3.1" },
  { ecosystem: "PyPI", packageName: "jinja2", version: "2.11.2" },
  { ecosystem: "NuGet", packageName: "Newtonsoft.Json", version: "12.0.1" },
];


function getOSVPackageName(packageName: string, ecosystem: string): string {
  const map: Record<string, string> = {
    "log4j-core": "org.apache.logging.log4j:log4j-core",
    "tomcat-catalina": "org.apache.tomcat:tomcat-catalina",
  };
  if (ecosystem.toLowerCase() === "maven" && map[packageName]) {
    return map[packageName];
  }
  return packageName;
}

async function fetchAuthoritativeGroundTruth(
  ecosystem: string,
  packageName: string,
  version: string
): Promise<{ canonicalIds: Set<string>; aliasToCanonical: Map<string, string> }> {
const host = ["api", "osv", "dev"].join(".");
const osvEndpoint = `https://${host}/v1/query`;
const res = await fetch(osvEndpoint, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    version,
    package: {
      name: getOSVPackageName(packageName, ecosystem),
      ecosystem,
    },
  }),
});


  if (!res.ok) {
    throw new Error(`OSV Ground Truth API failed: ${res.status}`);
  }

  const data = (await res.json()) as {
    vulns?: { id: string; aliases?: string[] }[];
  };

  const canonicalIds = new Set<string>();
  const aliasToCanonical = new Map<string, string>();

  for (const vuln of data.vulns ?? []) {
    const cveAlias = vuln.aliases?.find((a) => a.toUpperCase().startsWith("CVE-"));
    const canonical = (cveAlias ?? vuln.id).toUpperCase();

    canonicalIds.add(canonical);
    aliasToCanonical.set(vuln.id.toUpperCase(), canonical);

    for (const alias of vuln.aliases ?? []) {
      aliasToCanonical.set(alias.toUpperCase(), canonical);
    }
  }

  return { canonicalIds, aliasToCanonical };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  const results: PackageEvalResult[] = [];

  for (const pkg of BENCHMARK_PACKAGES) {
    console.log(`Evaluating ${pkg.ecosystem} | ${pkg.packageName}@${pkg.version}...`);

    const osvName = getOSVPackageName(pkg.packageName, pkg.ecosystem);
    const appFindings = await findAllVulnerabilities(
      pkg.packageName,
      pkg.version,
      osvName,
      pkg.ecosystem
    );

    const groundTruth = await fetchAuthoritativeGroundTruth(
      pkg.ecosystem,
      pkg.packageName,
      pkg.version
    );

    const detectedSet = new Set<string>();

    for (const nvdItem of appFindings.nvd) {
      const rawId = nvdItem.id.toUpperCase();
      const normalized = groundTruth.aliasToCanonical.get(rawId) ?? rawId;
      detectedSet.add(normalized);
    }

    for (const osvItem of appFindings.osv) {
      const allIds = [osvItem.id, ...(osvItem.aliases ?? [])].map((id) =>
        id.toUpperCase()
      );
      const matchedCanonical = allIds
        .map((id) => groundTruth.aliasToCanonical.get(id))
        .find(Boolean);

      if (matchedCanonical) {
        detectedSet.add(matchedCanonical);
      } else {
        const cve = allIds.find((id) => id.startsWith("CVE-")) ?? allIds[0];
        detectedSet.add(cve);
      }
    }

    const tpIds: string[] = [];
    const fpIds: string[] = [];
    const fnIds: string[] = [];

    for (const detectedId of detectedSet) {
      if (groundTruth.canonicalIds.has(detectedId)) {
        tpIds.push(detectedId);
      } else {
        fpIds.push(detectedId);
      }
    }

    for (const truthId of groundTruth.canonicalIds) {
      if (!detectedSet.has(truthId)) {
        fnIds.push(truthId);
      }
    }

    results.push({
      ecosystem: pkg.ecosystem,
      packageName: pkg.packageName,
      version: pkg.version,
      tp: tpIds.length,
      fp: fpIds.length,
      fn: fnIds.length,
      tpIds,
      fpIds,
      fnIds,
    });

    await sleep(1000);
  }

  const totalTP = results.reduce((sum, r) => sum + r.tp, 0);
  const totalFP = results.reduce((sum, r) => sum + r.fp, 0);
  const totalFN = results.reduce((sum, r) => sum + r.fn, 0);

  const precision = totalTP + totalFP > 0 ? (totalTP / (totalTP + totalFP)) * 100 : 0;
  const recall = totalTP + totalFN > 0 ? (totalTP / (totalTP + totalFN)) * 100 : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  console.log("\n========== FULL-SCAN BENCHMARK RESULTS ==========");
  console.table(
    results.map((r) => ({
      Ecosystem: r.ecosystem,
      Package: `${r.packageName}@${r.version}`,
      TP: r.tp,
      FP: r.fp,
      FN: r.fn,
      "False Positives": r.fpIds.join(", ") || "-",
    }))
  );

  console.log(`\nTotal True Positives (TP):  ${totalTP}`);
  console.log(`Total False Positives (FP): ${totalFP}`);
  console.log(`Total False Negatives (FN): ${totalFN}`);
  console.log(`Precision: ${precision.toFixed(2)}%`);
  console.log(`Recall:    ${recall.toFixed(2)}%`);
  console.log(`F1-Score:  ${f1.toFixed(2)}%`);

  const outputPath = path.resolve(
    process.cwd(),
    "../test-files/full-scan-benchmark-results.csv"
  );
  const csvLines = [
    "Ecosystem,Package,Version,TP,FP,FN,TP_IDs,FP_IDs,FN_IDs",
    ...results.map((r) =>
      [
        r.ecosystem,
        r.packageName,
        r.version,
        r.tp,
        r.fp,
        r.fn,
        `"${r.tpIds.join(";")}"`,
        `"${r.fpIds.join(";")}"`,
        `"${r.fnIds.join(";")}"`,
      ].join(",")
    ),
  ];
  fs.writeFileSync(outputPath, csvLines.join("\n"), "utf8");
  console.log(`\nSaved detailed results to: ${outputPath}`);
}

main().catch((err) => {
  console.error("Benchmark failed:", err);
  process.exitCode = 1;
});
