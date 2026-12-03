
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

import { parseSBOM } from "../src/modules/sbom/parser.js";
import { normalizeSBOM } from "../src/modules/sbom/normalizer.js";

const testFiles = [
  "spdx-2.3-centralized-sbom-test.json",
  "spdx-2.3-missing-supplier-test.json",
  "spdx-2.3-supplier-test.json",
];

const testDirectory = path.join(
  process.cwd(),
  "..",
  "test-files",
  "test-spdx"
);

let passed = 0;
let failed = 0;

function check(description: string, test: () => void) {
  try {
    test();
    passed++;
    console.log(`PASS: ${description}`);
  } catch (error) {
    failed++;
    console.error(`FAIL: ${description}`);
    console.error(error);
  }
}

function loadAndParse(filename: string) {
  const filePath = path.join(testDirectory, filename);
  const rawData = fs.readFileSync(filePath, "utf-8");
  const data = JSON.parse(rawData);

  return parseSBOM(data, "SPDX");
}

const baseline = loadAndParse(testFiles[0]);
const missingSupplier = loadAndParse(testFiles[1]);
const supplierPresent = loadAndParse(testFiles[2]);

// 1. Format and component extraction
check("SPDX format is identified", () => {
  assert.equal(baseline.format, "SPDX");
});

check("Three packages are extracted", () => {
  assert.equal(baseline.components.length, 3);
});

check("Expected package names are extracted", () => {
  const names = baseline.components
    .map(component => component.name)
    .sort();

  assert.deepEqual(names, [
    "library-a",
    "log4j-core",
    "my-application",
  ]);
});

// 2. Package metadata and PURL extraction
check("Library A PURL is extracted", () => {
  const component = baseline.components.find(
    item => item.name === "library-a"
  );

  assert.equal(
    component?.packageId,
    "pkg:npm/library-a@1.0.0"
  );
});

check("Log4j PURL is extracted", () => {
  const component = baseline.components.find(
    item => item.name === "log4j-core"
  );

  assert.equal(
    component?.packageId,
    "pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1"
  );
});

// 3. Dependency extraction
check("Application depends on Library A", () => {
  const application = baseline.components.find(
    item => item.name === "my-application"
  );

  assert.deepEqual(application?.dependencies, [
    "pkg:npm/library-a@1.0.0",
  ]);
});

check("Library A depends on Log4j", () => {
  const library = baseline.components.find(
    item => item.name === "library-a"
  );

  assert.deepEqual(library?.dependencies, [
    "pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1",
  ]);
});

check("Log4j has no dependencies", () => {
  const log4j = baseline.components.find(
    item => item.name === "log4j-core"
  );

  assert.deepEqual(log4j?.dependencies, []);
});

check("Exactly two dependency edges are extracted", () => {
  const edgeCount = baseline.components.reduce(
    (total, component) =>
      total + component.dependencies.length,
    0
  );

  assert.equal(edgeCount, 2);
});

// 4. Supplier metadata
check("Missing supplier remains undefined", () => {
  const log4j = missingSupplier.components.find(
    item => item.name === "log4j-core"
  );

  assert.equal(log4j?.supplier, undefined);
});

check("Present supplier is extracted correctly", () => {
  const log4j = supplierPresent.components.find(
    item => item.name === "log4j-core"
  );

  assert.equal(
    log4j?.supplier,
    "Organization: Apache Software Foundation"
  );
});

// 5. Normalization
check("Normalized component IDs are correct", () => {
  const normalized = normalizeSBOM(baseline);

  const ids = normalized.components
    .map(component => component.id)
    .sort();

  assert.deepEqual(ids, [
    "my-application@1.0.0",
    "pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1",
    "pkg:npm/library-a@1.0.0",
  ]);
});

check("Normalized dependency relationships are preserved", () => {
  const normalized = normalizeSBOM(baseline);

  const application = normalized.components.find(
    item => item.name === "my-application"
  );

  const library = normalized.components.find(
    item => item.name === "library-a"
  );

  assert.deepEqual(application?.dependencies, [
    "pkg:npm/library-a@1.0.0",
  ]);

  assert.deepEqual(library?.dependencies, [
    "pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1",
  ]);
});

console.log("\n========== SPDX PARSER TEST SUMMARY ==========");
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
console.log(`Total:  ${passed + failed}`);

if (failed > 0) {
  process.exitCode = 1;
} else {
  console.log("All SPDX parser tests passed.");
}
