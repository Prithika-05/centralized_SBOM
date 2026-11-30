
import type { Request, Response } from "express";
import {
  getTransitiveDependencies,
} from "../services/dependencyService.js";

export async function getTransitiveDependenciesController(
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

    const result = await getTransitiveDependencies(
      componentId,
      sbomId
    );

    res.json(result);
  } catch (error) {
    console.error(
      "Failed to retrieve transitive dependencies:",
      error
    );

    res.status(500).json({
      status: "ERROR",
      message: "Failed to retrieve transitive dependencies",
    });
  }
}
