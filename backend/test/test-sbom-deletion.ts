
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

    // Create two SBOMs sharing the same component.
    sbomAId = await storeSBOM(
      createSBOM(appAId, `${runId}-application-a`)
    );

    sbomBId = await storeSBOM(
      createSBOM(appBId, `${runId}-application-b`)
    );

    console.log("SBOM A:", sbomAId);
    console.log("SBOM B:", sbomBId);

    // Test 1: Initial SBOM membership.
    check(
      "Application A belongs to SBOM A",
      await hasValidatedSBOM(appAId, sbomAId)
    );

    check(
      "Application B belongs to SBOM B",
      await hasValidatedSBOM(appBId, sbomBId)
    );

    check(
      "Shared component belongs to SBOM A",
      await hasValidatedSBOM(sharedId, sbomAId)
    );

    check(
      "Shared component belongs to SBOM B",
      await hasValidatedSBOM(sharedId, sbomBId)
    );

    // Test 2: Initial dependency relationships.
    const impactA = await findImpactedComponents(sharedId, sbomAId);
    const impactB = await findImpactedComponents(sharedId, sbomBId);

    check(
      "SBOM A impact analysis returns only Application A",
      impactA.length === 1 && impactA[0].id === appAId
    );

    check(
      "SBOM B impact analysis returns only Application B",
      impactB.length === 1 && impactB[0].id === appBId
    );

    // Test 3: Delete SBOM A.
    check(
      "Deleting SBOM A succeeds",
      await deleteSBOM(sbomAId)
    );

    // Test 4: Verify SBOM A components are no longer members.
    check(
      "Application A is removed",
      !(await hasValidatedSBOM(appAId, sbomAId))
    );

    check(
      "Shared component is no longer in SBOM A",
      !(await hasValidatedSBOM(sharedId, sbomAId))
    );

    // Test 5: Verify SBOM B remains intact.
    check(
      "Application B remains in SBOM B",
      await hasValidatedSBOM(appBId, sbomBId)
    );

    check(
      "Shared component remains in SBOM B",
      await hasValidatedSBOM(sharedId, sbomBId)
    );

    check(
      "SBOM B dependency relationships remain available",
      await hasDependencyRelationships(sharedId, sbomBId)
    );

    const remainingImpactB = await findImpactedComponents(
      sharedId,
      sbomBId
    );

    check(
      "SBOM B impact analysis still returns Application B",
      remainingImpactB.length === 1 &&
      remainingImpactB[0].id === appBId
    );

    // Test 6: SBOM A relationships have been removed.
    const remainingImpactA = await findImpactedComponents(
      sharedId,
      sbomAId
    );

    check(
      "SBOM A dependency relationships have been removed",
      remainingImpactA.length === 0
    );

    check(
      "SBOM A no longer has dependency relationships",
      !(await hasDependencyRelationships(sharedId, sbomAId))
    );

    // Test 7: Delete the remaining SBOM.
    check(
      "Deleting SBOM B succeeds",
      await deleteSBOM(sbomBId)
    );

    check(
      "Application B is removed",
      !(await hasValidatedSBOM(appBId, sbomBId))
    );

    check(
      "Shared component is removed after its final SBOM is deleted",
      !(await hasValidatedSBOM(sharedId, sbomBId))
    );

    // Test 8: Deleting a nonexistent SBOM returns false.
    check(
      "Deleting an already deleted SBOM returns false",
      !(await deleteSBOM(sbomAId))
    );

  } catch (error) {
    failed++;
    console.error("DELETION TEST ERROR:", error);
  } finally {
    // Cleanup in case a test fails before normal deletion.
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
