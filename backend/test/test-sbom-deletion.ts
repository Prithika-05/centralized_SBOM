
import assert from "node:assert/strict";

import type { NormalizedSBOM } from "../src/modules/sbom/normalizer.js";

import {
  storeSBOM,
  deleteSBOM,
  hasValidatedSBOM,
} from "../src/services/sbomGraphService.js";

import {
  findImpactedComponents,
  hasDependencyRelationships,
} from "../src/services/impactAnalysisService.js";

const runId = `deletion-test-${Date.now()}`;

const appAId = `${runId}-application-a@1.0.0`;
const appBId = `${runId}-application-b@1.0.0`;
const sharedId = `pkg:npm/${runId}-shared@1.0.0`;

let sbomAId: string | undefined;
let sbomBId: string | undefined;

let passed = 0;
let failed = 0;

function check(name: string, condition: boolean) {
  try {
    assert.equal(condition, true);
    passed++;
    console.log(`PASS: ${name}`);
  } catch (error) {
    failed++;
    console.error(`FAIL: ${name}`);
    console.error(error);
  }
}

function createSBOM(
  applicationId: string,
  applicationName: string
): NormalizedSBOM {
  return {
    format: "CycloneDX",
    components: [
      {
        id: applicationId,
        name: applicationName,
        version: "1.0.0",
        packageId: undefined,
        supplier: undefined,
        ecosystem: undefined,
        dependencies: [sharedId],
        licenses: [],
        hashes: [],
      },
      {
        id: sharedId,
        name: `${runId}-shared`,
        version: "1.0.0",
        packageId: sharedId,
        ecosystem: "npm",
        dependencies: [],
        licenses: [],
        hashes: [],
      },
    ],
  };
}

async function runTests() {
  try {
    console.log("\n========== SBOM DELETION AND RECOVERY TEST ==========");

    // Test 1: Store the first SBOM.
    sbomAId = await storeSBOM(
      createSBOM(appAId, `${runId}-application-a`)
    );

    check(
      "SBOM A is stored successfully",
      await hasValidatedSBOM(appAId, sbomAId)
    );

    check(
      "SBOM A shared component is stored",
      await hasValidatedSBOM(sharedId, sbomAId)
    );

    check(
      "SBOM A dependency relationship exists",
      await hasDependencyRelationships(sharedId, sbomAId)
    );

    const impactA = await findImpactedComponents(sharedId, sbomAId);

    check(
      "SBOM A impact analysis identifies Application A",
      impactA.length === 1 && impactA[0].id === appAId
    );

    // Test 2: Delete the first SBOM.
    check(
      "Deleting SBOM A succeeds",
      await deleteSBOM(sbomAId)
    );

    check(
      "Application A is removed",
      !(await hasValidatedSBOM(appAId, sbomAId))
    );

    check(
      "Shared component is removed",
      !(await hasValidatedSBOM(sharedId, sbomAId))
    );

    check(
      "SBOM A dependency relationships are removed",
      !(await hasDependencyRelationships(sharedId, sbomAId))
    );

    check(
      "Deleting SBOM A again returns false",
      !(await deleteSBOM(sbomAId))
    );

    // Test 3: Store a new SBOM after deletion.
    sbomBId = await storeSBOM(
      createSBOM(appBId, `${runId}-application-b`)
    );

    check(
      "SBOM B can be stored after SBOM A deletion",
      await hasValidatedSBOM(appBId, sbomBId)
    );

    check(
      "SBOM B shared component is stored",
      await hasValidatedSBOM(sharedId, sbomBId)
    );

    check(
      "SBOM B dependency relationship exists",
      await hasDependencyRelationships(sharedId, sbomBId)
    );

    const impactB = await findImpactedComponents(sharedId, sbomBId);

    check(
      "SBOM B impact analysis identifies Application B",
      impactB.length === 1 && impactB[0].id === appBId
    );

    // Test 4: Delete the second SBOM.
    check(
      "Deleting SBOM B succeeds",
      await deleteSBOM(sbomBId)
    );

    check(
      "Application B is removed",
      !(await hasValidatedSBOM(appBId, sbomBId))
    );

    check(
      "SBOM B shared component is removed",
      !(await hasValidatedSBOM(sharedId, sbomBId))
    );

  } catch (error) {
    failed++;
    console.error("DELETION TEST ERROR:", error);
  } finally {
    // Clean up only the test SBOMs created by this experiment.
    try {
      if (sbomAId) await deleteSBOM(sbomAId);
      if (sbomBId) await deleteSBOM(sbomBId);
    } catch (cleanupError) {
      failed++;
      console.error("CLEANUP ERROR:", cleanupError);
    }

    console.log("\n========== DELETION TEST SUMMARY ==========");
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log(`Total: ${passed + failed}`);

    if (failed > 0) {
      process.exitCode = 1;
      console.log("Deletion experiment failed.");
    } else {
      console.log("All deletion and recovery tests passed.");
    }
  }
}

runTests();
