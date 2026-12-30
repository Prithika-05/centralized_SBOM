
import express from "express";
import dotenv from "dotenv";
import { loadEnvFile } from "node:process";

loadEnvFile(".env.production");

import sbomRoutes from "./routes/routes.js";

import { setupMiddleware } from "./middleware/setupMiddleware.js";

import {
  getRoot,
  getBackendHealth,
  getNeo4jHealth,
  getNVDHealth,
  getOSVHealth,
} from "./controllers/healthController.js";

import {
  getTransitiveDependenciesController,
} from "./controllers/dependencyController.js";

import {
  getComponentVulnerabilities,
  getAllComponentVulnerabilities,
  getVulnerabilityAnalysis,
} from "./controllers/vulnerabilityController.js";

import {
  getImpactAnalysis,
  getCRAValidation,
  getComponentAnalysis,
} from "./controllers/analysisController.js";

import {
  getSecurityReport,
} from "./controllers/reportController.js";

dotenv.config({
  path: process.env.NODE_ENV === "production" ? ".env.production" : ".env",
});

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware configuration
setupMiddleware(app);

// Root and health endpoints
app.get("/", getRoot);
app.get("/api/health", getBackendHealth);
app.get("/api/health/neo4j", getNeo4jHealth);
app.get("/api/health/nvd", getNVDHealth);
app.get("/api/health/osv", getOSVHealth);

// Dependency endpoint
app.get(
  "/api/components/:componentId/dependencies/transitive",
  getTransitiveDependenciesController
);

// Vulnerability endpoints
app.get(
  "/api/components/:componentId/vulnerabilities",
  getComponentVulnerabilities
);

app.get(
  "/api/components/:componentId/vulnerabilities/all",
  getAllComponentVulnerabilities
);

app.get(
  "/api/components/:componentId/vulnerability-analysis",
  getVulnerabilityAnalysis
);

// Analysis endpoints
app.get(
  "/api/components/:componentId/impact-analysis",
  getImpactAnalysis
);

app.get(
  "/api/components/:componentId/cra-validation",
  getCRAValidation
);

app.get(
  "/api/components/:componentId/analysis",
  getComponentAnalysis
);

// Report endpoint
app.get(
  "/api/components/:componentId/report",
  getSecurityReport
);

// SBOM routes
app.use("/api/sboms", sbomRoutes);


// Start server
app.listen(Number(PORT), "0.0.0.0", () => {
  console.log(`SBOM backend running on port ${PORT}`);
});
