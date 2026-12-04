import { neo4jDriver } from "../config/neo4j.js";
import { NormalizedSBOM } from "../modules/sbom/normalizer.js";


export async function deleteAllSBOMs(): Promise<void> {
  const session = neo4jDriver.session();

  try {
    await session.executeWrite(async (tx) => {
      await tx.run(`
        MATCH (s:SBOM)
        OPTIONAL MATCH (s)-[:CONTAINS]->(c:Component)
        WITH collect(DISTINCT s) AS sboms,
             collect(DISTINCT c) AS components

        OPTIONAL MATCH ()-[r:DEPENDS_ON]-()
        WITH sboms, components, collect(DISTINCT r) AS relationships

        FOREACH (rel IN relationships | DELETE rel)
        FOREACH (sbom IN sboms | DETACH DELETE sbom)

        WITH components
        UNWIND components AS component
        WITH DISTINCT component
        WHERE NOT EXISTS {
          MATCH (:SBOM)-[:CONTAINS]->(component)
        }
        DETACH DELETE component
      `);
    });
  } finally {
    await session.close();
  }
}

export async function storeSBOM(
  sbom: NormalizedSBOM
): Promise<string> {
  const session = neo4jDriver.session();

  try {
    return await session.executeWrite(async (tx) => {
      const result = await tx.run(
        `
        CREATE (s:SBOM {
          format: $format,
          validated: true
        })
        RETURN elementId(s) AS sbomId
        `,
        { format: sbom.format }
      );

      const sbomId = result.records[0].get("sbomId");

      // Create components belonging to this SBOM.
      for (const component of sbom.components) {
        await tx.run(
          `
          MATCH (s:SBOM)
          WHERE elementId(s) = $sbomId

          CREATE (c:Component {
            id: $id,
            name: $name,
            version: $version,
            supplier: $supplier,
            packageId: $packageId,
            ecosystem: $ecosystem,
            licenses: $licenses,
            hashes: $hashes
          })

          CREATE (s)-[:CONTAINS]->(c)
          `,
          {
            sbomId,
            id: component.id,
            name: component.name,
            version: component.version,
            supplier: component.supplier ?? null,
            packageId: component.packageId ?? null,
            ecosystem: component.ecosystem ?? null,
            licenses: component.licenses,
            hashes: component.hashes,
          }
        );
      }

      // Create dependency relationships within this SBOM.
      for (const component of sbom.components) {
        for (const dependency of component.dependencies) {
          await tx.run(
            `
            MATCH (source:Component {id: $sourceId})
                  <-[:CONTAINS]-(s:SBOM)
            WHERE elementId(s) = $sbomId

            MATCH (s)-[:CONTAINS]->
                  (target:Component {id: $targetId})

            CREATE (source)-[:DEPENDS_ON {
              sbomId: $sbomId
            }]->(target)
            `,
            {
              sbomId,
              sourceId: component.id,
              targetId: dependency,
            }
          );
        }
      }

      return sbomId;
    });
  } finally {
    await session.close();
  }
}



export async function hasValidatedSBOM(
  componentId: string,
  sbomId: string
): Promise<boolean> {
  const session = neo4jDriver.session();

  try {
    const result = await session.executeRead(async (tx) => {
      return tx.run(
        `
        MATCH (s:SBOM)-[:CONTAINS]->(c:Component {id: $componentId})
        WHERE elementId(s) = $sbomId
          AND s.validated = true
        RETURN count(s) > 0 AS validated
        `,
        { componentId, sbomId }
      );
    });

    return result.records[0].get("validated");
  } finally {
    await session.close();
  }
}


export async function getComponentMetadata(
  componentId: string,
  sbomId: string
): Promise<{
  name: string | null;
  version: string | null;
  supplier: string | null;
} | null> {
  const session = neo4jDriver.session();

  try {
    const result = await session.executeRead(async (tx) => {
      return tx.run(
        `
        MATCH (s:SBOM)-[:CONTAINS]->(c:Component {id: $componentId})
        WHERE elementId(s) = $sbomId
        RETURN
          c.name AS name,
          c.version AS version,
          c.supplier AS supplier
        LIMIT 1
        `,
        { componentId, sbomId }
      );
    });

    if (result.records.length === 0) {
      return null;
    }

    const record = result.records[0];

    return {
      name: record.get("name") ?? null,
      version: record.get("version") ?? null,
      supplier: record.get("supplier") ?? null,
    };
  } finally {
    await session.close();
  }
}


export async function deleteSBOM(
  sbomId: string
): Promise<boolean> {
  const session = neo4jDriver.session();

  try {
    return await session.executeWrite(async (tx) => {
      // Find the SBOM and collect its component IDs.
      const result = await tx.run(
        `
        MATCH (s:SBOM)
        WHERE elementId(s) = $sbomId

        OPTIONAL MATCH (s)-[:CONTAINS]->(c:Component)

        WITH s, collect(DISTINCT c.id) AS componentIds

        // Remove only dependency relationships belonging to this SBOM.
        OPTIONAL MATCH ()-[r:DEPENDS_ON {sbomId: $sbomId}]-()
        DELETE r

        WITH s, componentIds

        // Delete the SBOM node.
        DETACH DELETE s

        RETURN componentIds
        `,
        { sbomId }
      );

      // SBOM does not exist.
      if (result.records.length === 0) {
        return false;
      }

      const componentIds = result.records[0].get(
        "componentIds"
      ) as string[];

      // Delete only components that are no longer used.
      for (const componentId of componentIds) {
        await tx.run(
          `
          MATCH (c:Component {id: $componentId})

          WHERE NOT EXISTS {
            MATCH (:SBOM)-[:CONTAINS]->(c)
          }

          AND NOT EXISTS {
            MATCH (c)-[:DEPENDS_ON]-()
          }

          DELETE c
          `,
          { componentId }
        );
      }

      return true;
    });
  } finally {
    await session.close();
  }
}
