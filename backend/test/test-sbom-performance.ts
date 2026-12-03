
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";

import { detectSBOMFormat } from "../src/modules/sbom/formatDetector.js";
import { parseSBOM } from "../src/modules/sbom/parser.js";
import { normalizeSBOM } from "../src/modules/sbom/normalizer.js";

const dataDirectory = path.join(process.cwd(), "..", "test-files");

const datasets = [
  "cyclonedx-npm-test.json",
  "npm-nested-dependency-test.json",
  "spdx-2.3-supplier-test.json",
  "cyclonedx-log4j-2.14.1-test.json.json",
];

const WARMUP_RUNS = 100;
const MEASURED_RUNS = 1000;

interface TimingResult {
  file: string;
  format: string;
  components: number;
  sizeKB: number;
  parseAverageMs: number;
  normalizeAverageMs: number;
  totalAverageMs: number;
  parseMinMs: number;
  parseMaxMs: number;
  normalizeMinMs: number;
  normalizeMaxMs: number;
}

function average(values: number[]) {
  return values.reduce((sum, value) => sum + value, 0) /
    values.length;
}

function measure(
  operation: () => void,
  iterations: number
): number[] {
  const results: number[] = [];

  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    operation();
    results.push(performance.now() - start);
  }

  return results;
}

function round(value: number) {
  return Number(value.toFixed(4));
}
function findDataset(
  directory: string,
  filename: string
): string | undefined {
  const entries = fs.readdirSync(directory, {
    withFileTypes: true,
  });

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isFile() && entry.name === filename) {
      return fullPath;
    }

    if (entry.isDirectory()) {
      const found = findDataset(fullPath, filename);

      if (found) {
        return found;
      }
    }
  }

  return undefined;
}

function benchmark(filename: string): TimingResult {
  const filePath = findDataset(dataDirectory, filename);

  if (!filePath) {
    throw new Error(`Dataset not found: ${filename}`);
  }

  const raw = fs.readFileSync(filePath, "utf-8");
  const data = JSON.parse(raw);

  const format = detectSBOMFormat(data);

  if (format === "UNKNOWN") {
    throw new Error(`Unknown SBOM format: ${filename}`);
  }

  const parseOperation = () => parseSBOM(data, format);

  // Parse once, outside the normalization measurement
const parsedForNormalization = parseSBOM(data, format);

const normalizeOperation = () => {
    normalizeSBOM(parsedForNormalization);
};

  // Warm-up runs are excluded from measurements.
  for (let i = 0; i < WARMUP_RUNS; i++) {
    parseOperation();
    normalizeOperation();
  }

  const parseTimes = measure(parseOperation, MEASURED_RUNS);
  const normalizeTimes = measure(
    normalizeOperation,
    MEASURED_RUNS
  );

  const parsed = parseSBOM(data, format);
  const normalized = normalizeSBOM(parsed);

  const parseAvg = average(parseTimes);
  const normalizeAvg = average(normalizeTimes);

  return {
    file: filename,
    format,
    components: normalized.components.length,
    sizeKB: round(fs.statSync(filePath).size / 1024),
    parseAverageMs: round(parseAvg),
    normalizeAverageMs: round(normalizeAvg),
    totalAverageMs: round(parseAvg + normalizeAvg),
    parseMinMs: round(Math.min(...parseTimes)),
    parseMaxMs: round(Math.max(...parseTimes)),
    normalizeMinMs: round(Math.min(...normalizeTimes)),
    normalizeMaxMs: round(Math.max(...normalizeTimes)),
  };
}

function main() {
  console.log("========== SBOM PERFORMANCE EXPERIMENT ==========");
  console.log(`Warm-up runs: ${WARMUP_RUNS}`);
  console.log(`Measured runs: ${MEASURED_RUNS}`);

  const results: TimingResult[] = [];

  for (const filename of datasets) {
    console.log(`\nBenchmarking: ${filename}`);

    try {
      const result = benchmark(filename);
      results.push(result);
      console.log("Completed:", result);
    } catch (error) {
      console.error(`FAILED: ${filename}`, error);
      process.exitCode = 1;
    }
  }

  console.log("\n========== PERFORMANCE SUMMARY ==========");

  console.table(results);

  console.log("\nAll successful datasets:", results.length);
  console.log("Total selected datasets:", datasets.length);
}

main();

