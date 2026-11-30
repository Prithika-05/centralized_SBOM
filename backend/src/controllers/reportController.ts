
import type { Request, Response } from "express";

import {
  generateSecurityReport,
} from "../services/reportService.js";

export async function getSecurityReport(
  req: Request,
  res: Response
) {
  try {
    const componentId = String(req.params.componentId);
    const name = req.query.name as string;
    const version = req.query.version as string;
    const sbomId = String(req.query.sbomId ?? "");

    if (!sbomId) {
      res.status(400).json({
        status: "ERROR",
        message: "sbomId query parameter is required",
      });
      return;
    }

    if (!name || !version) {
      res.status(400).json({
        status: "ERROR",
        message: "Package name and version are required",
      });
      return;
    }

    const report = await generateSecurityReport(
      componentId,
      name,
      version,
      sbomId
    );

    res.json(report);
  } catch (error) {
    console.error("Failed to generate security report:", error);

    res.status(500).json({
      status: "ERROR",
      message: "Failed to generate security report",
    });
  }
}
