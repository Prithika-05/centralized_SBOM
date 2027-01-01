
import neo4j from "neo4j-driver";
import dotenv from "dotenv";

if (process.env.NODE_ENV !== "production") {
  dotenv.config();
}

const NEO4J_URI = process.env.NEO4J_URI;
const NEO4J_USERNAME = process.env.NEO4J_USERNAME;
const NEO4J_PASSWORD = process.env.NEO4J_PASSWORD;

if (!NEO4J_URI || !NEO4J_USERNAME || !NEO4J_PASSWORD) {
  throw new Error("Neo4j environment variables are missing.");
}

export const neo4jDriver = neo4j.driver(
  NEO4J_URI,
  neo4j.auth.basic(
    NEO4J_USERNAME,
    NEO4J_PASSWORD
  ),
  {
    maxConnectionPoolSize: 10,
    connectionAcquisitionTimeout: 30000,
    connectionTimeout: 30000,
  }
);

// Verify connectivity when the application starts.
export async function verifyNeo4jConnection(): Promise<void> {
  try {
    await neo4jDriver.verifyConnectivity();
    console.log("Neo4j connection established successfully.");
  } catch (error) {
    console.error("Neo4j connection failed:", error);
    throw error;
  }
}
