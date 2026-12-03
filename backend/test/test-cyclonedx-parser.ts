
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

import { parseSBOM } from "../src/modules/sbom/parser.js";
import { normalizeSBOM } from "../src/modules/sbom/normalizer.js";

const testDirectory = path.join(
  process.cwd(),
  "..",
  "test-files",
  "test-cyclonedx"
);

const testCases = [
  {
    file: "cyclonedx-npm-test.json",
    componentCount: 2,
    rootName: "npm-test-application",
    packageName: "lodash",
    packageVersion: "4.17.20",
    packageId: "pkg:npm/lodash@4.17.20",
    ecosystem: "npm",
  },
  {
    file: "cyclonedx-npm-lodash-fixed-test.json",
    componentCount: 2,
    rootName: "npm-fixed-test-application",
    packageName: "lodash",
    packageVersion: "4.17.21",
    packageId: "pkg:npm/lodash@4.17.21",
    ecosystem: "npm",
  },
  {
    file: "cyclonedx-nuget-test.json",
    componentCount: 2,
    rootName: "nuget-test-application",
    packageName: "Newtonsoft.Json",
    packageVersion: "12.0.1",
    packageId: "pkg:nuget/Newtonsoft.Json@12.0.1",
    ecosystem: "NuGet",
  },
  {
    file: "npm-lodash-4.18.0-test.json",
    componentCount: 2,
    rootName: "npm-test-application",
    packageName: "lodash",
    packageVersion: "4.18.0",
    packageId: "pkg:npm/lodash@4.18.0",
    ecosystem: "npm",
  },
  {
    file: "npm-lodash-4.18.1-test.json",
    componentCount: 2,
    rootName: "npm-test-application",
    packageName: "lodash",
    packageVersion: "4.18.1",
    packageId: "pkg:npm/lodash@4.18.1",
    ecosystem: "npm",
  },
];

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

function loadSBOM(filename: string) {
  const filePath = path.join(testDirectory, filename);
  const rawData = fs.readFileSync(filePath, "utf-8");
  const data = JSON.parse(rawData);

  return parseSBOM(data, "CycloneDX");
}

// Test the five simple CycloneDX files.
for (const testCase of testCases) {
  console.log(`\nTesting: ${testCase.file}`);

  const parsed = loadSBOM(testCase.file);
  const normalized = normalizeSBOM(parsed);

  check(`${testCase.file}: format is CycloneDX`, () => {
    assert.equal(parsed.format, "CycloneDX");
  });

  check(`${testCase.file}: expected component count`, () => {
    assert.equal(
      parsed.components.length,
      testCase.componentCount
    );
  });

  check(`${testCase.file}: root application extracted`, () => {
    const root = parsed.components.find(
      item => item.name === testCase.rootName
    );

    assert.ok(root);
    assert.equal(root.version, "1.0.0");
  });

  check(`${testCase.file}: package name and version extracted`, () => {
    const component = parsed.components.find(
      item => item.name === testCase.packageName
    );

    assert.ok(component);
    assert.equal(component.version, testCase.packageVersion);
  });

  check(`${testCase.file}: package PURL extracted`, () => {
    const component = parsed.components.find(
      item => item.name === testCase.packageName
    );

    assert.equal(component?.packageId, testCase.packageId);
  });

  check(`${testCase.file}: root dependency extracted`, () => {
    const root = parsed.components.find(
      item => item.name === testCase.rootName
    );

    assert.deepEqual(root?.dependencies, [
      testCase.packageId,
    ]);
  });

  check(`${testCase.file}: package has no dependencies`, () => {
    const component = parsed.components.find(
      item => item.name === testCase.packageName
    );

    assert.deepEqual(component?.dependencies, []);
  });

  check(`${testCase.file}: normalized ecosystem identified`, () => {
    const component = normalized.components.find(
      item => item.name === testCase.packageName
    );

    assert.equal(component?.ecosystem, testCase.ecosystem);
  });

  check(`${testCase.file}: normalized dependency preserved`, () => {
    const root = normalized.components.find(
      item => item.name === testCase.rootName
    );

    assert.deepEqual(root?.dependencies, [
      testCase.packageId,
    ]);
  });
}

// Test nested dependency graph.
console.log("\nTesting: npm-nested-dependency-test.json");

const nested = loadSBOM("npm-nested-dependency-test.json");
const nestedNormalized = normalizeSBOM(nested);

const appId =
  "pkg:npm/npm-nested-test-application@1.0.0";

const parentId =
  "pkg:npm/parent-package@1.0.0";

const lodashId =
  "pkg:npm/lodash@4.17.20";

check("Nested SBOM contains three components", () => {
  assert.equal(nested.components.length, 3);
});

check("Nested application is extracted", () => {
  assert.ok(
    nested.components.some(
      item => item.name === "npm-nested-test-application"
    )
  );
});

check("Parent package is extracted", () => {
  assert.ok(
    nested.components.some(
      item => item.name === "parent-package"
    )
  );
});

check("Nested Lodash package is extracted", () => {
  const lodash = nested.components.find(
    item => item.name === "lodash"
  );

  assert.ok(lodash);
  assert.equal(lodash.version, "4.17.20");
});

check("Application depends on parent package", () => {
  const app = nested.components.find(
    item => item.name === "npm-nested-test-application"
  );

  assert.deepEqual(app?.dependencies, [parentId]);
});

check("Parent package depends on Lodash", () => {
  const parent = nested.components.find(
    item => item.name === "parent-package"
  );

  assert.deepEqual(parent?.dependencies, [lodashId]);
});

check("Nested Lodash has no dependencies", () => {
  const lodash = nested.components.find(
    item => item.name === "lodash"
  );

  assert.deepEqual(lodash?.dependencies, []);
});

check("Nested graph contains exactly two dependency edges", () => {
  const edgeCount = nested.components.reduce(
    (total, component) =>
      total + component.dependencies.length,
    0
  );

  assert.equal(edgeCount, 2);
});

check("Normalized nested application ID is correct", () => {
  assert.ok(
    nestedNormalized.components.some(
      item => item.id === appId
    )
  );
});

check("Normalized nested dependency relationships are preserved", () => {
  const app = nestedNormalized.components.find(
    item => item.id === appId
  );

  const parent = nestedNormalized.components.find(
    item => item.id === parentId
  );

  assert.deepEqual(app?.dependencies, [parentId]);
  assert.deepEqual(parent?.dependencies, [lodashId]);
});

console.log("\n========== CYCLONEDX PARSER TEST SUMMARY ==========");
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
console.log(`Total:  ${passed + failed}`);

if (failed > 0) {
  process.exitCode = 1;
} else {
  console.log("All CycloneDX parser tests passed.");
}
