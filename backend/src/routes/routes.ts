import { Router } from "express";
import multer from "multer";
import fs from "fs";

import { detectSBOMFormat } from "../modules/sbom/formatDetector.js";
import { validateSBOM } from "../modules/sbom/validator.js";
import { parseSBOM } from "../modules/sbom/parser.js";
import { normalizeSBOM } from "../modules/sbom/normalizer.js";
import {
  storeSBOM,
  deleteSBOM,
  deleteAllSBOMs,
} from "../services/sbomGraphService.js";


const router = Router();

const upload = multer({
  dest: "src/modules/sbom/uploads/",
});


router.post("/upload", upload.single("sbom"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      error: "No SBOM file uploaded",
    });
  }

  try {
    // 1. Read uploaded file
    const fileContent = fs
      .readFileSync(req.file.path, "utf-8")
      .replace(/^\uFEFF/, "");

    // 2. Parse JSON separately
    let sbomData: any;

    try {
      sbomData = JSON.parse(fileContent);
    } catch (error) {
      console.error("JSON parsing failed:", error);

      return res.status(400).json({
        error: "Invalid JSON SBOM file",
        details:
          error instanceof Error ? error.message : String(error),
      });
    }

    // 3. Detect SBOM format
    const format = detectSBOMFormat(sbomData);

    if (format === "UNKNOWN") {
      return res.status(400).json({
        error: "Unsupported SBOM format",
      });
    }

    // 4. Validate SBOM
    const validation = validateSBOM(sbomData, format);

    if (!validation.valid) {
      return res.status(400).json({
        message: "SBOM validation failed",
        format,
        errors: validation.errors,
      });
    }

    // 5. Parse SBOM
    const parsedSBOM = parseSBOM(sbomData, format);

    // 6. Normalize SBOM
    const normalizedSBOM = normalizeSBOM(parsedSBOM);

    // 7. Delete previous SBOM data
    await deleteAllSBOMs();

    // 8. Store new SBOM
    const sbomId = await storeSBOM(normalizedSBOM);

    // 9. Return result
    return res.status(200).json({
      message: "SBOM uploaded successfully",
      sbomId,
      format,
      validation: {
        valid: true,
      },
      parsedSBOM,
      normalizedSBOM,
      file: {
        originalName: req.file.originalname,
        storedName: req.file.filename,
        size: req.file.size,
      },
    });

  } catch (error) {
    console.error("SBOM processing error:", error);

    return res.status(500).json({
      error: "SBOM processing failed",
      details:
        error instanceof Error ? error.message : String(error),
    });

  } finally {
    // Remove temporary uploaded file
    if (req.file?.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error("Temporary file cleanup failed:", cleanupError);
      }
    }
  }
});



router.delete("/:sbomId", async (req, res) => {
  try {
    const { sbomId } = req.params;

    if (!sbomId) {
      return res.status(400).json({
        status: "ERROR",
        message: "SBOM ID is required",
      });
    }

    const deleted = await deleteSBOM(sbomId);

    if (!deleted) {
      return res.status(404).json({
        status: "ERROR",
        message: "SBOM not found",
      });
    }

    return res.status(200).json({
      status: "OK",
      message: "SBOM deleted successfully",
      sbomId,
    });
  } catch (error) {
    console.error("SBOM deletion failed:", error);

    return res.status(500).json({
      status: "ERROR",
      message: "Failed to delete SBOM",
    });
  }
});

export default router;