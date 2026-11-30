
import type { Request, Response } from "express";

import {
  findImpactedComponents,
} from "../services/impactAnalysisService.js";

import {
  analyzeComponent,
} from "../services/analysisService.js";

export async function getImpactAnalysis(
  req: Request,
  res: Response
) {
  try {
    const componentId = String(req.params.componentId);
    const sbomId = String(req.query.sbomId ?? "");

    if (!sbomId) {
      res.status(400).json({
        status: "ERROR",
        message: "sbomId query parameter is required",
      });
      return;
    }

    const impactedComponents = await findImpactedComponents(
      componentId,
      sbomId
    );

    res.json({
      componentId,
      sbomId,
      impactedComponents,
    });
  } catch (error) {
    console.error("Failed to perform impact analysis:", error);

    res.status(500).json({
      status: "ERROR",
      message: "Failed to perform impact analysis",
    });
  }
}

export async function getCRAValidation(
  req: Request,
  res: Response
) {
  try {
    const componentId = String(req.params.componentId);
    const name = req.query.name as string;
    const version = req.query.version as string;
    const sbomId = String(req.query.sbomId ?? "");

    if (!name || !version || !sbomId) {
      res.status(400).json({
        status: "ERROR",
        message: "Package name, version, and sbomId are required",
      });
      return;
    }

    const result = await analyzeComponent(
      componentId,
      name,
      version,
      sbomId
    );

    res.json({
      componentId,
      ...result.craValidation,
    });
  } catch (error) {
    console.error("CRA validation failed:", error);

    res.status(500).json({
      status: "ERROR",
      message: "CRA validation failed",
    });
  }
}

export async function getComponentAnalysis(
  req: Request,
  res: Response
) {
  try {
    const componentId = String(req.params.componentId);
    const name = req.query.name as string;
    const version = req.query.version as string;
    const sbomId = String(req.query.sbomId ?? "");

    if (!name || !version || !sbomId) {
      res.status(400).json({
        status: "ERROR",
        message: "Package name, version, and sbomId are required",
      });
      return;
    }

    const result = await analyzeComponent(
      componentId,
      name,
      version,
      sbomId
    );

    res.json(result);
  } catch (error) {
    console.error("Component analysis failed:", error);

    res.status(500).json({
      status: "ERROR",
      message: "Component analysis failed",
    });
  }
}
