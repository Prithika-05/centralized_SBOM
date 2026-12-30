
import { useRef, useState } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Download,
  FileJson,
  Network,
  Package,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import { AppShell } from "@/components/app-shell";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { normalizeSeverity } from "./utils/severity";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

type UploadedComponent = {
  id: string;
  name: string;
  version: string;
};

type FindingFilter = "all" | "nvd" | "osv";

function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<unknown>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const [componentId, setComponentId] = useState("");
  const [packageName, setPackageName] = useState("");
  const [packageVersion, setPackageVersion] = useState("");

  const [analysisResult, setAnalysisResult] = useState<unknown>(null);
  const [analysisMessage, setAnalysisMessage] = useState("");
  const [analysisLoading, setAnalysisLoading] = useState(false);

  const [reportLoading, setReportLoading] = useState(false);
  const [reportMessage, setReportMessage] = useState("");
  const [reportResult, setReportResult] = useState<unknown>(null);

  const [sbomId, setSbomId] = useState("");
  const [dragActive, setDragActive] = useState(false);

  function getUploadedComponents(): UploadedComponent[] {
    if (typeof result !== "object" || result === null) {
      return [];
    }

    const normalizedSBOM = (
      result as Record<string, any>
    ).normalizedSBOM;

    if (
      typeof normalizedSBOM !== "object" ||
      normalizedSBOM === null ||
      !Array.isArray(normalizedSBOM.components)
    ) {
      return [];
    }

    return normalizedSBOM.components.filter(
      (component: any) =>
        typeof component.id === "string" &&
        typeof component.name === "string" &&
        typeof component.version === "string"
    );
  }

  function getUploadSummary() {
    if (typeof result !== "object" || result === null) {
      return null;
    }

    const data = result as Record<string, any>;

    return {
      format: data.format ?? "Unknown",
      valid: data.validation?.valid ?? false,
      componentCount:
        data.normalizedSBOM?.components?.length ?? 0,
    };
  }

  function getAnalysisSection(
    key: string
  ): Record<string, any> | null {
    if (
      typeof analysisResult !== "object" ||
      analysisResult === null ||
      !(key in analysisResult)
    ) {
      return null;
    }

    const value = (
      analysisResult as Record<string, unknown>
    )[key];

    if (typeof value !== "object" || value === null) {
      return null;
    }

    return value as Record<string, any>;
  }

  function handleComponentSelect(selectedId: string | null) {
    if (selectedId === null) return;
    const selected = getUploadedComponents().find(
      (component) => component.id === selectedId
    );

    setComponentId(selected?.id ?? "");
    setPackageName(selected?.name ?? "");
    setPackageVersion(selected?.version ?? "");

    setAnalysisResult(null);
    setAnalysisMessage("");
    setReportResult(null);
    setReportMessage("");
  }
  function handleFileChosen(selected: File | null) {
    setFile(selected);
    setMessage("");
    setResult(null);
    setIsSuccess(false);
  }
  async function handleUpload() {
    if (!file) {
      setMessage("Please select an SBOM file first.");
      setIsSuccess(false);
      return;
    }

    const formData = new FormData();
    formData.append("sbom", file);

    setLoading(true);
    setMessage("");
    setResult(null);
    setSbomId("");
    setComponentId("");
    setPackageName("");
    setPackageVersion("");
    setIsSuccess(false);
    setAnalysisResult(null);
    setAnalysisMessage("");
    setReportResult(null);
    setReportMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/sboms/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data: unknown = await response.json();

      if (
        response.ok &&
        typeof data === "object" &&
        data !== null
      ) {
        setSbomId(
          typeof (data as Record<string, unknown>).sbomId ===
            "string"
            ? (data as Record<string, string>).sbomId
            : ""
        );
      }

      if (!response.ok) {
        setMessage("Upload failed. Check the response below.");
        setIsSuccess(false);
        setResult(data);
        return;
      }

      setMessage("SBOM uploaded successfully.");
      setIsSuccess(true);
      setResult(data);
    } catch {
      setMessage(
        "Could not connect to the backend. Check that it is running."
      );
      setIsSuccess(false);
    } finally {
      setLoading(false);
    }
  }

  async function handleAnalyze() {
    if (
      !componentId.trim() ||
      !packageName.trim() ||
      !packageVersion.trim()
    ) {
      setAnalysisMessage(
        "Please select a component from the uploaded SBOM."
      );
      return;
    }

    if (!sbomId) {
      setAnalysisMessage(
        "SBOM ID is missing. Please upload the SBOM again."
      );
      return;
    }

    setAnalysisLoading(true);
    setAnalysisMessage("");
    setAnalysisResult(null);
    setReportResult(null);
    setReportMessage("");

    try {
      const params = new URLSearchParams({
        name: packageName.trim(),
        version: packageVersion.trim(),
        sbomId,
      });

      const response = await fetch(
        `${API_BASE_URL}/api/components/${encodeURIComponent(
          componentId.trim()
        )}/analysis?${params.toString()}`
      );

      const data: unknown = await response.json();

      if (!response.ok) {
        setAnalysisMessage("Analysis failed. Check the response.");
        setAnalysisResult(data);
        return;
      }

      setAnalysisResult(data);
      setAnalysisMessage("Security analysis completed.");
    } catch {
      setAnalysisMessage(
        "Could not connect to the backend. Check that it is running."
      );
    } finally {
      setAnalysisLoading(false);
    }
  }

  async function handleGenerateReport() {
    if (
      !componentId.trim() ||
      !packageName.trim() ||
      !packageVersion.trim()
    ) {
      setReportMessage(
        "Please select a component before generating a report."
      );
      return;
    }

    if (!sbomId) {
      setReportMessage(
        "SBOM ID is missing. Please upload the SBOM again."
      );
      return;
    }

    setReportLoading(true);
    setReportMessage("");
    setReportResult(null);

    try {
      const params = new URLSearchParams({
        name: packageName.trim(),
        version: packageVersion.trim(),
        sbomId,
      });

      const response = await fetch(
        `${API_BASE_URL}/api/components/${encodeURIComponent(
          componentId.trim()
        )}/report?${params.toString()}`
      );

      const data: unknown = await response.json();

      if (!response.ok) {
        setReportMessage("Report generation failed.");
        setReportResult(data);
        return;
      }

      setReportResult(data);

      const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
      );

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download =
        `${packageName.trim()}-${packageVersion.trim()}-security-report.json`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(downloadUrl);

      setReportMessage(
        "Security report generated and downloaded successfully."
      );
    } catch {
      setReportMessage("Could not connect to the backend.");
    } finally {
      setReportLoading(false);
    }
  }

  const uploadSummary = isSuccess ? getUploadSummary() : null;
  const vulnerabilityAnalysis =
    getAnalysisSection("vulnerabilityAnalysis");
  const impactAnalysis = getAnalysisSection("impactAnalysis");
  const craValidation = getAnalysisSection("craValidation");

  const nvdFindings = Array.isArray(
    vulnerabilityAnalysis?.vulnerabilities?.nvd
  )
    ? vulnerabilityAnalysis.vulnerabilities.nvd
    : [];

  const osvFindings = Array.isArray(
    vulnerabilityAnalysis?.vulnerabilities?.osv
  )
    ? vulnerabilityAnalysis.vulnerabilities.osv
    : [];

  const unifiedFindings = Array.isArray(
    vulnerabilityAnalysis?.unifiedVulnerabilities
  )
    ? vulnerabilityAnalysis.unifiedVulnerabilities
    : null;

  const findings = unifiedFindings
    ? unifiedFindings
    : [
      ...nvdFindings.map((item: any) => ({
        ...item,
        source: "nvd",
      })),
      ...osvFindings.map((item: any) => ({
        ...item,
        source: "osv",
      })),
    ];

  const impactedComponents = Array.isArray(
    impactAnalysis?.impactedComponents
  )
    ? impactAnalysis.impactedComponents
    : [];

  const craResults = Array.isArray(craValidation?.results)
    ? craValidation.results
    : [];

  const craPassedCount = craResults.filter(
    (item: any) => item.passed
  ).length;

  const craFailedCount =
    craResults.length - craPassedCount;

  const highSeverityCount = findings.filter(
    (item: any) => {
      const severity = normalizeSeverity(item.severity);
      return severity === "HIGH" || severity === "CRITICAL";
    }
  ).length;

  function filterFindings(source: FindingFilter) {
    if (source === "all") return findings;

    return findings.filter((item: any) => {
      const sources = Array.isArray(item.sources)
        ? item.sources.map((value: string) => value.toLowerCase())
        : [];

      return (
        sources.includes(source) ||
        item.source === source
      );
    });
  }

  function severityClass(severity: unknown) {
    switch (normalizeSeverity(severity)) {
      case "CRITICAL":
        return "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400";
      case "HIGH":
        return "border-orange-500/40 bg-orange-500/10 text-orange-600 dark:text-orange-400";
      case "MEDIUM":
      case "MEDIUM":
        return "border-yellow-500/40 bg-yellow-500/10 text-yellow-700 dark:text-yellow-400";
      case "LOW":
        return "border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400";
      default:
        return "border-border bg-muted text-muted-foreground";
    }
  }

  function renderFindingsTable(items: any[]) {
    if (items.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
          <ShieldCheck className="size-8 text-muted-foreground" />
          <p className="font-medium">No findings to display</p>
          <p className="text-sm text-muted-foreground">
            No vulnerability records were returned for this selection.
          </p>
        </div>
      );
    }

    return (
      <div className="dashboard-table-scroll">
        <Table className="dashboard-findings-table">
          <TableHeader>
            <TableRow>
              <TableHead>Identifier</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Source</TableHead>
              <TableHead className="text-right">Details</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {items.map((item: any, index: number) => {
              const sources = Array.isArray(item.sources)
                ? item.sources.join(", ")
                : item.source ?? "Unknown";

              return (
                <TableRow
                  key={`${item.id ?? "finding"}-${index}`}
                >
                  <TableCell className="font-mono text-xs font-medium">
                    {item.id ?? "Unknown ID"}
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant="outline"
                      className={severityClass(item.severity)}
                    >
                      {normalizeSeverity(item.severity)}
                    </Badge>
                  </TableCell>

                  <TableCell className="min-w-[420px] max-w-xl whitespace-normal">
                    <ExpandableDescription
                      text={
                        item.description ??
                        item.summary ??
                        "No description provided."
                      }
                    />
                  </TableCell>

                  <TableCell className="text-xs text-muted-foreground">
                    {sources}
                  </TableCell>

                  <TableCell className="text-right">
                    <details className="inline-block text-left">
                      <summary className="cursor-pointer text-xs font-medium text-primary">
                        View
                      </summary>

                      <div className="mt-2 max-h-80 max-w-md overflow-y-auto rounded-lg border bg-muted/40 p-3 text-xs">
                        {item.cvssScore !== undefined && (
                          <p className="mb-2">
                            <strong>CVSS score:</strong>{" "}
                            {item.cvssScore}
                          </p>
                        )}

                        {item.matchedCPE && (
                          <p className="mb-2 break-all">
                            <strong>Matched CPE:</strong>{" "}
                            {item.matchedCPE}
                          </p>
                        )}

                        {item.matchedVersionRange && (
                          <p className="mb-2">
                            <strong>Version range:</strong>{" "}
                            {JSON.stringify(item.matchedVersionRange)}
                          </p>
                        )}

                        {Array.isArray(item.affected) && (
                          <div className="mb-2">
                            <strong>Affected package information</strong>
                            <pre className="mt-1 whitespace-pre-wrap break-words">
                              {JSON.stringify(item.affected, null, 2)}
                            </pre>
                          </div>
                        )}

                        <details>
                          <summary className="cursor-pointer font-medium">
                            Full finding data
                          </summary>
                          <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words">
                            {JSON.stringify(item, null, 2)}
                          </pre>
                        </details>
                      </div>
                    </details>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <AppShell
      onUploadClick={() => fileInputRef.current?.click()}
    >
      <main
        id="overview"
        className="mx-auto w-full max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8"
      >
        {/* Page heading */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">
                Security Dashboard
              </h1>
              <Badge variant="outline">SBOM Workspace</Badge>
            </div>

            <p className="mt-1 text-sm text-muted-foreground">
              Centralized software inventory, vulnerability analysis,
              dependency impact, and CRA prototype validation.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span
              className={`size-2 rounded-full ${isSuccess ? "bg-blue-500" : "bg-slate-400"
                }`}
            />
            {isSuccess
              ? "Latest SBOM upload accepted"
              : "Awaiting SBOM upload"}
          </div>
        </section>

        {/* KPI cards */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Components"
            value={uploadSummary?.componentCount ?? 0}
            description="Components in current SBOM"
            icon={<Package className="size-4" />}
          />

          <MetricCard
            title="Vulnerabilities"
            value={findings.length}
            description={`${highSeverityCount} high or critical findings`}
            icon={<ShieldAlert className="size-4" />}
          />

          <MetricCard
            title="Impacted Components"
            value={impactedComponents.length}
            description="Potentially affected dependencies"
            icon={<Network className="size-4" />}
          />

          <MetricCard
            title="CRA Prototype Checks"
            value={
              craResults.length
                ? `${craPassedCount}/${craResults.length}`
                : "—"
            }
            description={
              craResults.length
                ? `${craFailedCount} failed checks`
                : "Run an analysis to validate"
            }
            icon={<ShieldCheck className="size-4" />}
          />
        </section>

        {/* SBOM upload */}
        <section
          id="sbom-upload"
          className="scroll-mt-20"
        >
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3 mb-5">
                <div className="rounded-lg bg-blue-100 p-2.5">
                  <FileJson className="size-5 text-blue-700" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#344e70]">
                    SBOM Management
                  </h2>
                  <p className="text-sm text-slate-500">
                    Import an SPDX or CycloneDX SBOM file.
                  </p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-4">
                <input
                  ref={fileInputRef}
                  id="sbom-file"
                  type="file"
                  accept=".json,application/json"
                  className="sr-only"
                  onChange={(event) =>
                    handleFileChosen(event.target.files?.[0] ?? null)
                  }
                />

                <label
                  htmlFor="sbom-file"
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(event) => {
                    event.preventDefault();
                    setDragActive(false);
                    const dropped = event.dataTransfer.files?.[0];
                    if (dropped) handleFileChosen(dropped);
                  }}
                  className={`block cursor-pointer rounded-lg border border-dashed p-6 text-center transition-colors hover:bg-[#e5edf8] ${dragActive || file
                      ? "border-[#58769d] bg-[#e5edf8]"
                      : "border-slate-300"
                    }`}
                >
                  <FileJson className="dashboard-empty-icon mx-auto mb-3 size-12" />

                  {file ? (
                    <>
                      <p className="dashboard-empty-title break-all">{file.name}</p>
                      <p className="dashboard-empty-description mt-1">
                        {(file.size / 1024).toFixed(1)} KB · Click to choose a different file
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="dashboard-empty-title">Select an SBOM file</p>
                      <p className="dashboard-empty-description mt-1">
                        Click to browse or drag and drop a JSON SBOM (SPDX or CycloneDX).
                      </p>
                    </>
                  )}
                </label>

                <div className="flex justify-center">
                  <Button
                    onClick={handleUpload}
                    disabled={loading || !file}
                    className="h-11 min-w-48 !bg-[#58769d] !text-white hover:!bg-[#405c80] disabled:!opacity-50"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="mr-2 size-4 animate-spin" />
                        Processing
                      </>
                    ) : (
                      <>
                        <FileJson className="mr-2 size-4" />
                        Upload SBOM
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {file && (
                <div className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-3">
                  <div className="rounded-md bg-blue-100 p-2">
                    <FileJson className="size-5 text-blue-700" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-blue-700">
                      SELECTED SBOM FILE
                    </p>
                    <p className="truncate text-sm font-bold text-slate-800">
                      {file.name}
                    </p>
                  </div>

                  <Badge className="shrink-0 border border-blue-200 bg-white text-blue-800 hover:bg-white">
                    {(file.size / 1024).toFixed(1)} KB
                  </Badge>
                </div>
              )}
              {message && (
                <Alert
                  variant={isSuccess ? "default" : "destructive"}

                >
                  {isSuccess ? (
                    <CheckCircle2 className="size-4" />
                  ) : (
                    <AlertCircle className="size-4" />
                  )}

                  <AlertTitle className="!text-[#344e70] !font-bold">
                    {isSuccess ? "Upload successful" : "Upload status"}
                  </AlertTitle>

                  <AlertDescription>{message}</AlertDescription>
                </Alert>
              )}

              {loading && (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-12 w-full" />
                </div>
              )}

              {uploadSummary && (
                <div className="grid gap-3 border-t pt-4 sm:grid-cols-3">
                  <SummaryItem
                    label="SBOM Format"
                    value={uploadSummary.format}
                  />

                  <SummaryItem
                    label="Validation"
                    value={uploadSummary.valid ? "Passed" : "Failed"}
                  />

                  <SummaryItem
                    label="Components Identified"
                    value={uploadSummary.componentCount}
                  />
                </div>
              )}

              {result !== null && (
                <details className="rounded-lg border p-3">
                  <summary className="cursor-pointer text-sm font-medium">
                    View complete upload response
                  </summary>

                  <pre className="mt-3 max-h-96 overflow-auto rounded-md bg-muted p-3 text-xs">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </details>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Component security analysis */}
        <section
          id="security-analysis"
          className="scroll-mt-20"
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-bold text-[#344e70]">
                Security Analysis
              </CardTitle>
              <CardDescription className="dashboard-section-description">
                Select a component from the uploaded SBOM and run
                vulnerability and dependency analysis.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              {isSuccess ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="min-w-0 space-y-3">
                    <label className="dashboard-label">
                      Select Component
                    </label>
                    <Select
                      value={componentId}
                      onValueChange={handleComponentSelect}
                    >
                      <SelectTrigger className="w-full h-11 bg-white border-slate-300 text-slate-800 focus:ring-2 focus:ring-blue-200">
                        <SelectValue placeholder="Choose a component" />
                      </SelectTrigger>

                      <SelectContent
                        align="start"
                        side="bottom"
                        sideOffset={6}
                        className="z-[100] max-h-64 w-full min-w-[var(--anchor-width)] overflow-y-auto border border-slate-200 bg-white shadow-xl"
                      >
                        {getUploadedComponents().map((component) => (
                          <SelectItem
                            key={component.id}
                            value={component.id}
                            className="cursor-pointer py-3 text-sm text-slate-700 focus:bg-blue-50 focus:text-blue-800"
                          >
                            {component.name} — {component.version}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <p className="mt-2 text-xs text-slate-500">
                      Component details are populated from the normalized SBOM.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="dashboard-label">
                      Component ID
                    </label>
                    <Input
                      value={componentId}
                      readOnly
                      placeholder="Select a component"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="dashboard-label">
                      Package
                    </label>
                    <Input
                      value={packageName}
                      readOnly
                      placeholder="Package name"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="dashboard-label">
                      Version
                    </label>
                    <Input
                      value={packageVersion}
                      readOnly
                      placeholder="Package version"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
                  <FileJson className="dashboard-empty-icon mx-auto mb-3 size-12" />

                  <p className="dashboard-empty-title">
                    No SBOM selected
                  </p>

                  <p className="dashboard-empty-description mt-1">
                    Upload an SBOM before selecting a component.
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={handleAnalyze}
                  className="!bg-[#58769d] !text-white hover:!bg-[#405c80] disabled:!opacity-50"
                  disabled={
                    !isSuccess ||
                    !componentId ||
                    analysisLoading ||
                    reportLoading
                  }
                >
                  {analysisLoading ? (
                    <>
                      <RefreshCw className="mr-2 size-4 animate-spin" />
                      Analyzing
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="mr-2 size-4" />
                      Analyze Component
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  onClick={handleGenerateReport}
                  className="!border-[#58769d] !bg-white !text-[#344e70] hover:!bg-[#e5edf8] disabled:!opacity-50"
                  disabled={
                    !isSuccess ||
                    !componentId ||
                    reportLoading ||
                    analysisLoading
                  }
                >
                  {reportLoading ? (
                    <>
                      <RefreshCw className="mr-2 size-4 animate-spin" />
                      Generating
                    </>
                  ) : (
                    <>
                      <Download className="mr-2 size-4" />
                      Generate Security Report
                    </>
                  )}
                </Button>
              </div>

              {analysisMessage && (
                <Alert
                  variant={isSuccess ? "default" : "destructive"}
                  className={
                    isSuccess
                      ? "border-green-500/50 !bg-green-50 !text-green-800"
                      : ""
                  }
                >
                  {isSuccess ? (
                    <CheckCircle2 className="size-4 text-green-600" />
                  ) : (
                    <AlertCircle className="size-4" />
                  )}

                  <AlertTitle className="font-bold">
                    {isSuccess ? "Upload successful" : "Upload status"}
                  </AlertTitle>

                  <AlertDescription className={isSuccess ? "!text-green-700" : ""}>
                    {message}
                  </AlertDescription>
                </Alert>
              )}

              {reportMessage && (
                <p className="text-sm text-muted-foreground">
                  {reportMessage}
                </p>
              )}

              {reportResult !== null && (
                <details className="rounded-lg border p-3">
                  <summary className="cursor-pointer text-sm font-medium">
                    View generated security report
                  </summary>
                  <pre className="mt-3 max-h-96 overflow-auto rounded-md bg-muted p-3 text-xs">
                    {JSON.stringify(reportResult, null, 2)}
                  </pre>
                </details>
              )}

              {analysisLoading && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-40 w-full sm:col-span-2" />
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Findings and workflow status */}
        {analysisResult !== null && (
          <section
            id="vulnerabilities"
            className="grid scroll-mt-20 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]"
          >
            <Card className="min-w-0">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle>Vulnerability Findings</CardTitle>
                    <CardDescription>
                      Unified findings from the vulnerability analysis.
                    </CardDescription>
                  </div>

                  <Badge variant="outline">
                    {findings.length} findings
                  </Badge>
                </div>
              </CardHeader>

              <CardContent>
                <Tabs defaultValue="all" className="min-w-0">
                  <TabsList className="mb-4">
                    <TabsTrigger value="all">
                      All ({findings.length})
                    </TabsTrigger>
                    <TabsTrigger value="nvd">
                      NVD ({nvdFindings.length})
                    </TabsTrigger>
                    <TabsTrigger value="osv">
                      OSV ({osvFindings.length})
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="all" className="min-w-0">
                    {renderFindingsTable(filterFindings("all"))}
                  </TabsContent>

                  <TabsContent value="nvd" className="min-w-0">
                    {renderFindingsTable(filterFindings("nvd"))}
                  </TabsContent>

                  <TabsContent value="osv" className="min-w-0">
                    {renderFindingsTable(filterFindings("osv"))}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Workflow Status
                  </CardTitle>
                  <CardDescription>
                    Current processing state.
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <StatusRow
                    label="SBOM upload"
                    complete={isSuccess}
                  />
                  <StatusRow
                    label="Component analysis"
                    complete={analysisResult !== null}
                  />
                  <StatusRow
                    label="Security report"
                    complete={reportResult !== null}
                  />

                  <div className="border-t pt-3">
                    <p className="text-xs text-muted-foreground">
                      Selected component
                    </p>
                    <p className="mt-1 break-all text-sm font-medium">
                      {packageName || "None selected"}
                    </p>
                    {packageVersion && (
                      <p className="text-xs text-muted-foreground">
                        Version {packageVersion}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Vulnerability Summary
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-3">
                  <SummaryItem
                    label="Overall severity"
                    value={
                      vulnerabilityAnalysis?.severity ?? "Unknown"
                    }
                  />
                  <SummaryItem
                    label="NVD findings"
                    value={nvdFindings.length}
                  />
                  <SummaryItem
                    label="OSV findings"
                    value={osvFindings.length}
                  />
                  <SummaryItem
                    label="Unique findings"
                    value={findings.length}
                  />
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        {/* Impact analysis */}
        {analysisResult !== null && (
          <section
            id="impact-analysis"
            className="scroll-mt-20"
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle>Dependency Impact Analysis</CardTitle>
                    <CardDescription>
                      Components identified as potentially impacted by the selected vulnerable component.
                    </CardDescription>
                  </div>

                  <Badge variant="outline">
                    {impactedComponents.length} impacted
                  </Badge>
                </div>
              </CardHeader>

              <CardContent>
                {impactedComponents.length === 0 ? (
                  <EmptyState
                    icon={<Network className="size-8" />}
                    title="No impacted components returned"
                    description="The current analysis did not identify any impacted components."
                  />
                ) : (
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {impactedComponents.map(
                      (component: any, index: number) => (
                        <div
                          key={`${component.id ?? component.name}-${index}`}
                          className="rounded-lg border p-4"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                              <Package className="size-4 shrink-0 text-muted-foreground" />
                              <p className="truncate text-sm font-semibold">
                                {component.name ?? "Unknown component"}
                              </p>
                            </div>
                            <Badge variant="secondary">
                              Impacted
                            </Badge>
                          </div>

                          <p className="mt-2 text-xs text-muted-foreground">
                            Version: {component.version ?? "Unknown"}
                          </p>

                          <p className="mt-2 break-all font-mono text-xs text-muted-foreground">
                            {component.id ?? "Component ID unavailable"}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        )}

        {/* CRA validation */}
        {analysisResult !== null && (
          <section
            id="cra-validation"
            className="scroll-mt-20"
          >
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle>CRA Prototype Validation</CardTitle>
                    <CardDescription>
                      Results from the system's configured validation rules.
                      This is a prototype assessment, not formal CRA certification.
                    </CardDescription>
                  </div>

                  {craValidation && (
                    <Badge
                      variant="outline"
                      className={
                        craValidation.compliant
                          ? "border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400"
                          : "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-400"
                      }
                    >
                      {craValidation.compliant
                        ? "Prototype checks passed"
                        : "Checks require attention"}
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {!craValidation || craResults.length === 0 ? (
                  <EmptyState
                    icon={<ShieldCheck className="size-8" />}
                    title="CRA results unavailable"
                    description="No validation results were returned by the backend."
                  />
                ) : (
                  <>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <SummaryItem
                        label="Total checks"
                        value={craResults.length}
                      />
                      <SummaryItem
                        label="Passed"
                        value={craPassedCount}
                      />
                      <SummaryItem
                        label="Failed"
                        value={craFailedCount}
                      />
                    </div>

                    <div className="space-y-3">
                      {craResults.map((item: any) => {
                        const isWarning =
                          item.passed &&
                          typeof item.message === "string" &&
                          item.message.toLowerCase().startsWith("warning");

                        return (
                          <div
                            key={item.ruleId}
                            className={`rounded-lg border p-4 ${isWarning ? "border-amber-500/50 bg-amber-50" : ""
                              }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-[#344e70]">
                                {item.ruleId}: {item.ruleName}
                              </p>

                              <Badge
                                variant="outline"
                                className={
                                  isWarning
                                    ? "border-amber-500/50 bg-amber-100 text-amber-800"
                                    : item.passed
                                      ? "border-green-500/40 bg-green-500/10 text-green-700"
                                      : "border-red-500/40 bg-red-500/10 text-red-700"
                                }
                              >
                                {isWarning ? (
                                  <>
                                    <AlertTriangle className="mr-1 size-3" />
                                    Passed with warning
                                  </>
                                ) : item.passed ? (
                                  "Passed"
                                ) : (
                                  "Failed"
                                )}
                              </Badge>
                            </div>

                            <p
                              className={`mt-2 text-sm ${isWarning ? "font-medium text-amber-800" : "text-muted-foreground"
                                }`}
                            >
                              {item.message}
                            </p>

                            {(item.expected !== undefined || item.actual !== undefined) && (
                              <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                                <div className="rounded-md bg-muted/50 p-2">
                                  <p className="font-medium">Expected</p>
                                  <p className="mt-1 break-words text-muted-foreground">
                                    {item.expected ?? "Not provided"}
                                  </p>
                                </div>

                                <div className={`rounded-md p-2 ${isWarning ? "bg-amber-100" : "bg-muted/50"}`}>
                                  <p className="font-medium">Actual</p>
                                  <p className={`mt-1 break-words ${isWarning ? "text-amber-800" : "text-muted-foreground"}`}>
                                    {item.actual ?? "Not provided"}
                                  </p>
                                </div>
                              </div>
                            )}

                            {!item.passed && (
                              <div className="mt-3 rounded-md border border-red-500/20 bg-red-500/5 p-3 text-sm">
                                <p className="font-medium text-red-700 dark:text-red-400">
                                  Suggested action
                                </p>
                                <p className="mt-1 text-muted-foreground">
                                  {item.suggestedAction ??
                                    item.failureReason ??
                                    "Review the corresponding validation rule and SBOM metadata."}
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </section>
        )}

        {/* Complete response */}
        {analysisResult !== null && (
          <section>
            <details className="rounded-lg border bg-card p-4">
              <summary className="cursor-pointer text-sm font-medium">
                View complete analysis response
              </summary>

              <pre className="mt-4 max-h-[500px] overflow-auto rounded-md bg-muted p-4 text-xs">
                {JSON.stringify(analysisResult, null, 2)}
              </pre>
            </details>
          </section>
        )}

        <footer className="border-t pt-4 text-xs text-muted-foreground">
          Centralized SBOM Management System
        </footer>
      </main>
    </AppShell>
  );
}

function MetricCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="dashboard-metric-title">
            {title}
          </p>

          <p className="dashboard-metric-value mt-2">
            {value}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="dashboard-metric-icon">
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}

function SummaryItem({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-lg border bg-muted/30 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold">
        {value}
      </p>
    </div>
  );
}

function ExpandableDescription({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > 140;

  return (
    <div>
      <p
        className={`text-sm text-muted-foreground ${expanded ? "" : "line-clamp-2"
          }`}
      >
        {text}
      </p>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="mt-1 text-xs font-medium text-primary hover:underline"
        >
          {expanded ? "View less" : "View more"}
        </button>
      )}
    </div>
  );
}

function StatusRow({
  label,
  complete,
}: {
  label: string;
  complete: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm">{label}</span>

      <Badge
        variant="outline"
        className={
          complete
            ? "border-green-500/40 bg-green-500/10 text-green-700 dark:text-green-400"
            : "text-muted-foreground"
        }
      >
        {complete ? (
          <>
            <CheckCircle2 className="mr-1 size-3" />
            Complete
          </>
        ) : (
          "Pending"
        )}
      </Badge>
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
      <div className="mb-3 text-muted-foreground">
        {icon}
      </div>
      <p className="font-medium">{title}</p>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

export default App;
