
import { neo4jDriver } from "../src/config/neo4j.js";
import {
  storeSBOM,
  hasValidatedSBOM,
  deleteSBOM,
} from "../src/services/sbomGraphService.js";
import type { NormalizedSBOM } from "../src/modules/sbom/normalizer.js";

function component(
  id: string,
  name: string,
  dependencies: string[] = []
) {
  return {
    id,
    name,
    version: "1.0.0",
    supplier: "Isolation Test",
    packageId: `pkg:npm/${name}@1.0.0`,
    ecosystem: "npm",
    licenses: [],
    hashes: [],
    dependencies,
  };
}

const sbomA = {
  format: "CycloneDX",
  components: [
    component("isolation-app-A", "app-A", ["isolation-lib-A"]),
    component("isolation-lib-A", "library-A", ["isolation-vuln-A"]),
    component("isolation-vuln-A", "vulnerable-package-A"),
  ],
} as unknown as NormalizedSBOM;

const sbomB = {
  format: "CycloneDX",
  components: [
    component("isolation-app-B", "app-B", ["isolation-lib-B"]),
    component("isolation-lib-B", "library-B", ["isolation-vuln-B"]),
    component("isolation-vuln-B", "vulnerable-package-B"),
  ],
} as unknown as NormalizedSBOM;

let passed = 0;
let failed = 0;

function check(description: string, condition: boolean) {
  if (condition) {
    passed++;
    console.log(`PASS: ${description}`);
  } else {
    failed++;
    console.error(`FAIL: ${description}`);
  }
}

async function getRelationships(sbomId: string) {
  const session = neo4jDriver.session();

  try {
    const result = await session.executeRead((tx) =>
      tx.run(
        `
        MATCH (source:Component)-[r:DEPENDS_ON {sbomId: $sbomId}]->(target:Component)

        RETURN
          source.id AS sourceId,
          target.id AS targetId,

          EXISTS {
            MATCH (s:SBOM)
            WHERE elementId(s) = $sbomId
            MATCH (s)-[:CONTAINS]->(source)
          } AS sourceInSBOM,

          EXISTS {
            MATCH (s:SBOM)
            WHERE elementId(s) = $sbomId
            MATCH (s)-[:CONTAINS]->(target)
          } AS targetInSBOM

        ORDER BY sourceId, targetId
        `,
        { sbomId }
      )
    );

    return result.records.map((record) => ({
      sourceId: record.get("sourceId"),
      targetId: record.get("targetId"),
      sourceInSBOM: record.get("sourceInSBOM"),
      targetInSBOM: record.get("targetInSBOM"),
    }));
  } finally {
    await session.close();
  }
}

async function runTest() {
  let sbomAId: string | undefined;
  let sbomBId: string | undefined;

  console.log("========== SBOM GRAPH ISOLATION TEST ==========");

  try {
    console.log("\nCreating SBOM A...");
    sbomAId = await storeSBOM(sbomA);

    console.log("Creating SBOM B...");
    sbomBId = await storeSBOM(sbomB);

    check("Both SBOMs were created", !!sbomAId && !!sbomBId);

    if (!sbomAId || !sbomBId) {
      throw new Error("Could not create both SBOMs");
    }

    // Test component membership.
    for (const id of [
      "isolation-app-A",
      "isolation-lib-A",
      "isolation-vuln-A",
    ]) {
      check(
        `${id} belongs to SBOM A`,
        await hasValidatedSBOM(id, sbomAId)
      );

      check(
        `${id} does not belong to SBOM B`,
        !(await hasValidatedSBOM(id, sbomBId))
      );
    }

    for (const id of [
      "isolation-app-B",
      "isolation-lib-B",
      "isolation-vuln-B",
    ]) {
      check(
        `${id} belongs to SBOM B`,
        await hasValidatedSBOM(id, sbomBId)
      );

      check(
        `${id} does not belong to SBOM A`,
        !(await hasValidatedSBOM(id, sbomAId))
      );
    }

    // Expected dependency relationships.
    const expectedA = [
      "isolation-app-A->isolation-lib-A",
      "isolation-lib-A->isolation-vuln-A",
    ];

    const expectedB = [
      "isolation-app-B->isolation-lib-B",
      "isolation-lib-B->isolation-vuln-B",
    ];

    const relationshipsA = await getRelationships(sbomAId);
    const relationshipsB = await getRelationships(sbomBId);

    const actualA = relationshipsA.map(
      (r) => `${r.sourceId}->${r.targetId}`
    );

    const actualB = relationshipsB.map(
      (r) => `${r.sourceId}->${r.targetId}`
    );

    check(
      "SBOM A contains exactly its expected dependency relationships",
      JSON.stringify(actualA) === JSON.stringify(expectedA)
    );

    check(
      "SBOM B contains exactly its expected dependency relationships",
      JSON.stringify(actualB) === JSON.stringify(expectedB)
    );

    check(
      "All SBOM A dependency endpoints belong to SBOM A",
      relationshipsA.every(
        (r) => r.sourceInSBOM && r.targetInSBOM
      )
    );

    check(
      "All SBOM B dependency endpoints belong to SBOM B",
      relationshipsB.every(
        (r) => r.sourceInSBOM && r.targetInSBOM
      )
    );

    check(
      "SBOM A has no SBOM B dependency relationships",
      actualA.every((edge) => !edge.includes("-B"))
    );

    check(
      "SBOM B has no SBOM A dependency relationships",
      actualB.every((edge) => !edge.includes("-A"))
    );

  } catch (error) {
    console.error("\nTest execution error:", error);
    failed++;
  } finally {
    console.log("\nCleaning up test SBOMs...");

    if (sbomAId) {
      check("SBOM A deleted", await deleteSBOM(sbomAId));
    }

    if (sbomBId) {
      check("SBOM B deleted", await deleteSBOM(sbomBId));
    }

    console.log("\n========== TEST SUMMARY ==========");
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log(`Total: ${passed + failed}`);

    await neo4jDriver.close();

    if (failed > 0) {
      process.exitCode = 1;
    }
  }
}

runTest();
