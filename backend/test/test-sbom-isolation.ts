
import assert from "node:assert/strict";

import {
  findImpactedComponents,
  hasDependencyRelationships,
} from "../src/services/impactAnalysisService.js";

import {
  hasValidatedSBOM,
} from "../src/services/sbomGraphService.js";

const tests = [
  {
    name: "SBOM 1 - Log4j 2.14.1",
    sbomId: "4:77ebe7e0-220f-4804-aa1c-5ffad78600cb:152",
    componentId:
      "pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1",
  },
  {
    name: "SBOM 2 - Log4j 2.17.1",
    sbomId: "4:77ebe7e0-220f-4804-aa1c-5ffad78600cb:160",
    componentId:
      "pkg:maven/org.apache.logging.log4j/log4j-core@2.17.1",
  },
  {
    name: "SBOM 3 - Log4j 2.14.1",
    sbomId: "4:77ebe7e0-220f-4804-aa1c-5ffad78600cb:166",
    componentId:
      "pkg:maven/org.apache.logging.log4j/log4j-core@2.14.1",
  },
];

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

async function runTests() {
  try {
    for (const test of tests) {
      console.log(`\n========== ${test.name} ==========`);

      // 1. Check whether the vulnerable component belongs to this SBOM.
      const sourceBelongsToSBOM = await hasValidatedSBOM(
        test.componentId,
        test.sbomId
      );

      check(
        `${test.name}: source component belongs to its SBOM`,
        sourceBelongsToSBOM
      );

      // 2. Retrieve impacted components using this SBOM ID.
      const impacted = await findImpactedComponents(
        test.componentId,
        test.sbomId
      );

      console.log("Impacted components:", impacted);

      // 3. Check dependency relationship availability.
      const hasDependencies = await hasDependencyRelationships(
        test.componentId,
        test.sbomId
      );

      check(
        `${test.name}: dependency relationships available`,
        hasDependencies
      );

      // 4. Every impacted component must belong to this same SBOM.
      for (const component of impacted) {
        const belongsToSameSBOM = await hasValidatedSBOM(
          component.id,
          test.sbomId
        );

        check(
          `${test.name}: ${component.id} belongs to the same SBOM`,
          belongsToSameSBOM
        );
      }

      console.log(
        `Membership checks completed for ${impacted.length} impacted components.`
      );
    }
  } catch (error) {
    failed++;
    console.error("ISOLATION TEST ERROR:", error);
  } finally {
    console.log("\n========== ISOLATION TEST SUMMARY ==========");
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log(`Total: ${passed + failed}`);

    if (failed > 0) {
      process.exitCode = 1;
      console.log("Isolation test failed.");
    } else {
      console.log("All isolation membership checks passed.");
    }
  }
}

runTests();
