
import type { Request, Response } from "express";
import {
  testNeo4jConnection,
} from "../services/neo4jService.js";
import {
  testNVDConnection,
} from "../services/nvdService.js";
import {
  testOSVConnection,
} from "../services/osvService.js";

export function getRoot(_req: Request, res: Response) {
  res.json({
    name: "Centralized SBOM Management System",
    status: "running",
  });
}

export function getBackendHealth(_req: Request, res: Response) {
  res.json({
    status: "OK",
    service: "SBOM Backend",
  });
}

export async function getNeo4jHealth(_req: Request, res: Response) {
  const connected = await testNeo4jConnection();

  if (!connected) {
    res.status(500).json({
      status: "ERROR",
      service: "Neo4j",
    });
    return;
  }

  res.json({
    status: "OK",
    service: "Neo4j",
  });
}

export async function getNVDHealth(_req: Request, res: Response) {
  const connected = await testNVDConnection();

  if (!connected) {
    res.status(500).json({
      status: "ERROR",
      service: "NVD",
    });
    return;
  }

  res.json({
    status: "OK",
    service: "NVD",
  });
}

export async function getOSVHealth(_req: Request, res: Response) {
  const connected = await testOSVConnection();

  if (!connected) {
    res.status(500).json({
      status: "ERROR",
      service: "OSV",
    });
    return;
  }

  res.json({
    status: "OK",
    service: "OSV",
  });
}
