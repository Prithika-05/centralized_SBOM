import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal, UploadCloud, FileJson, CheckCircle2, AlertCircle, ShieldAlert } from "lucide-react";
import { normalizeSeverity } from "./utils/severity";
import "./App.css";

function App() {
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
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  function handleComponentSelect(selectedId: string) {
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

  function getUploadedComponents(): {
    id: string;
    name: string;
    version: string;
  }[] {
    if (typeof result !== "object" || result === null) {
      return [];
    }

    const normalizedSBOM = (result as Record<string, any>).normalizedSBOM;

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
      componentCount: data.normalizedSBOM?.components?.length ?? 0,
    };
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

    try {
      const response = await fetch(
        "http://localhost:5000/api/sboms/upload",
        { method: "POST", body: formData }
      );

      const data: unknown = await response.json();

      if (response.ok && typeof data === "object" && data !== null) {
        setSbomId(
          typeof (data as Record<string, unknown>).sbomId === "string"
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
      setMessage("Could not connect to the backend. Check that it is running.");
      setIsSuccess(false);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteSBOM() {
    if (!sbomId) {
      setDeleteMessage("SBOM ID is missing.");
      setDeleteSuccess(false);
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this SBOM? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeleteLoading(true);
    setDeleteMessage("");
    setDeleteSuccess(false);

    try {
      const response = await fetch(
        `http://localhost:5000/api/sboms/${encodeURIComponent(sbomId)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        setDeleteMessage(data.message ?? "SBOM deletion failed.");
        return;
      }

      setDeleteMessage("SBOM deleted successfully.");
      setDeleteSuccess(true);

      // Clear the deleted SBOM from the frontend.
      setSbomId("");
      setResult(null);
      setFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setComponentId("");
      setPackageName("");
      setPackageVersion("");
      setAnalysisResult(null);
      setAnalysisMessage("");
      setReportResult(null);
      setReportMessage("");
      setMessage("");
      setIsSuccess(false);

    } catch {
      setDeleteMessage("Could not connect to the backend.");
    } finally {
      setDeleteLoading(false);
    }
  }

  async function handleAnalyze() {
    if (!componentId.trim() || !packageName.trim() || !packageVersion.trim()) {
      setAnalysisMessage("Please enter all component details.");
      return;
    }

    setAnalysisLoading(true);
    setAnalysisMessage("");
    setAnalysisResult(null);

    try {
      if (!sbomId) {
        setAnalysisMessage("SBOM ID is missing. Please upload the SBOM again.");
        return;
      }

      const params = new URLSearchParams({
        name: packageName.trim(),
        version: packageVersion.trim(),
        sbomId: sbomId,
      });

      const response = await fetch(
        `http://localhost:5000/api/components/${encodeURIComponent(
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
    if (!componentId.trim() || !packageName.trim() || !packageVersion.trim()) {
      setReportMessage("Please enter all component details.");
      return;
    }

    if (!sbomId) {
      setReportMessage("SBOM ID is missing. Please upload the SBOM again.");
      return;
    }

    setReportLoading(true);
    setReportMessage("");
    setReportResult(null);

    try {
      const params = new URLSearchParams({
        name: packageName.trim(),
        version: packageVersion.trim(),
        sbomId: sbomId,
      });

      const response = await fetch(
        `http://localhost:5000/api/components/${encodeURIComponent(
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
      link.download = `${packageName.trim()}-${packageVersion.trim()}-security-report.json`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(downloadUrl);

      setReportMessage("Security report generated and downloaded successfully.");
    } catch {
      setReportMessage("Could not connect to the backend.");
    } finally {
      setReportLoading(false);
    }
  }


  function getAnalysisSection(key: string): Record<string, any> | null {
    if (
      typeof analysisResult !== "object" ||
      analysisResult === null ||
      !(key in analysisResult)
    ) {
      return null;
    }

    const value = (analysisResult as Record<string, unknown>)[key];

    if (typeof value !== "object" || value === null) {
      return null;
    }

    return value as Record<string, any>;
  }

  function renderVulnerabilityList(
    source: "nvd" | "osv"
  ) {
    const vulnerabilityAnalysis = getAnalysisSection(
      "vulnerabilityAnalysis"
    );

    const vulnerabilities =
      vulnerabilityAnalysis?.vulnerabilities?.[source];

    if (!Array.isArray(vulnerabilities) || vulnerabilities.length === 0) {
      return <p>No findings returned by {source.toUpperCase()}.</p>;
    }

    return (
      <div className="vulnerability-list">
        {vulnerabilities.map((vulnerability: any, index: number) => (
          <article
            className="vulnerability-item"
            key={`${vulnerability.id ?? source}-${index}`}
          >
            <div className="vulnerability-heading">
              <strong>{vulnerability.id ?? "Unknown ID"}</strong>
              <span className="severity-label">
                {normalizeSeverity(vulnerability.severity)}
              </span>
            </div>

            <p>
              {vulnerability.description ??
                vulnerability.summary ??
                "No description provided."}
            </p>

            {vulnerability.cvssScore !== undefined && (
              <p>CVSS score: {vulnerability.cvssScore}</p>
            )}
            {source === "nvd" && vulnerability.matchedCPE && (
              <div className="cpe-evidence">
                <strong>CPE Matching Evidence</strong>

                <p>
                  Matched CPE: {vulnerability.matchedCPE}
                </p>

                {vulnerability.matchedVersionRange && (
                  <div>
                    <p>
                      Start including:{" "}
                      {vulnerability.matchedVersionRange.startIncluding ?? "Not specified"}
                    </p>

                    <p>
                      Start excluding:{" "}
                      {vulnerability.matchedVersionRange.startExcluding ?? "Not specified"}
                    </p>

                    <p>
                      End including:{" "}
                      {vulnerability.matchedVersionRange.endIncluding ?? "Not specified"}
                    </p>

                    <p>
                      End excluding:{" "}
                      {vulnerability.matchedVersionRange.endExcluding ?? "Not specified"}
                    </p>
                  </div>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    );
  }

  function renderImpactedComponents() {
    const impactAnalysis = getAnalysisSection("impactAnalysis");
    const components = impactAnalysis?.impactedComponents;

    if (!Array.isArray(components) || components.length === 0) {
      return <p>No impacted components were returned.</p>;
    }

    return (
      <div className="vulnerability-list">
        {components.map((component: any, index: number) => (
          <article
            className="vulnerability-item"
            key={`${component.id ?? component.name}-${index}`}
          >
            <strong>{component.name ?? "Unknown component"}</strong>
            <p>Version: {component.version ?? "Unknown"}</p>
            <p>Component ID: {component.id ?? "Unavailable"}</p>
          </article>
        ))}
      </div>
    );
  }

  return (
    // CENTERED LAYOUT CONTAINER
    <div className="min-h-screen w-full flex items-start justify-center px-4 py-8 sm:px-6 lg:px-8 relative">

      {/* Ambient Glow Effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-green-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* MAIN FORM CARD */}
      <main className="w-full max-w-6xl relative z-10 space-y-6">

        {/* Header / Title Block */}
        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex items-center justify-center gap-2 mb-2">
            <Terminal className="h-6 w-6 text-green-400 animate-pulse" />
            <h1 className="text-2xl font-bold tracking-tighter text-green-400 uppercase">
              CreatorHub Security
            </h1>
          </div>
          <p className="text-xs text-green-600/70 font-mono uppercase tracking-widest">
            System Status: ONLINE // Backend: ACTIVE
          </p>
        </div>

        {/* Panel 1: SBOM Upload */}
        <Card className="shadow-[0_0_40px_-10px_rgba(34,197,94,0.15)] border-green-500/20 bg-black/80 backdrop-blur-xl">
          <CardHeader className="pb-4 border-b border-green-500/10">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-950/30 rounded border border-green-500/20">
                <FileJson className="h-5 w-5 text-green-400" />
              </div>
              <div>
                <CardTitle className="text-base font-bold text-green-400 uppercase tracking-wide">
                  SBOM Management
                </CardTitle>
                <CardDescription className="text-green-600/60 text-xs mt-0.5">
                  Upload SPDX or CycloneDX files
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-6 space-y-5">
            <div className="space-y-2">
              <label htmlFor="sbom-file" className="text-xs font-bold text-green-500 uppercase tracking-wider flex items-center gap-2">
                <span className="w-1 h-1 bg-green-500 rounded-full"></span>
                Target File
              </label>
              <Input
                ref={fileInputRef}
                id="sbom-file"
                type="file"
                accept=".json,application/json"
                onChange={(event) => {
                  setFile(event.target.files?.[0] ?? null);
                  setMessage("");
                  setResult(null);
                  setIsSuccess(false);
                }}
                className="cursor-pointer file:text-green-400 file:font-bold file:bg-green-950/20 file:border file:border-green-500/20 file:rounded file:px-3 file:py-1 hover:file:bg-green-900/30 transition-all bg-black/50 border-green-500/20 focus:border-green-400 focus:ring-green-500/20 text-green-300 placeholder:text-green-800 text-sm"
              />
              {file && (
                <p className="text-[10px] text-green-500/70 flex items-center gap-1.5 bg-green-950/10 p-1.5 rounded border border-green-500/10 font-mono truncate">
                  <CheckCircle2 className="h-3 w-3 shrink-0" />
                  {file.name}
                </p>
              )}
            </div>

            <Button
              onClick={handleUpload}
              disabled={loading || !file}
              className="w-full bg-green-600 hover:bg-green-500 text-black font-bold shadow-[0_0_15px_-3px_rgba(34,197,94,0.4)] hover:shadow-[0_0_20px_-3px_rgba(34,197,94,0.6)] transition-all duration-300 border-0 h-9 text-sm uppercase tracking-wider"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Terminal className="h-3.5 w-3.5 animate-spin" />
                  Processing...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <UploadCloud className="h-3.5 w-3.5" />
                  Upload SBOM
                </span>
              )}
            </Button>

            {message && (
              <Alert
                variant={isSuccess ? "default" : "destructive"}
                className={`${isSuccess ? "bg-green-950/20 text-green-400 border-green-500/30" : "bg-red-950/20 text-red-400 border-red-500/30"
                  } backdrop-blur-sm py-3`}
              >
                {isSuccess ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
                <AlertTitle className="text-xs font-bold uppercase">{isSuccess ? "Success" : "Error"}</AlertTitle>
                <AlertDescription className="text-xs mt-0.5 font-mono opacity-90">{message}</AlertDescription>
              </Alert>
            )}
            {isSuccess && result !== null && (
              <div className="rounded-lg border border-green-500/20 bg-green-950/10 p-4 space-y-3">

                <div className="flex items-center gap-2 text-green-400">
                  <CheckCircle2 className="h-5 w-5" />
                  <h3 className="font-semibold text-sm">
                    SBOM Processing Summary
                  </h3>
                </div>

                {(() => {
                  const summary = getUploadSummary();

                  if (!summary) return null;

                  return (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded bg-black/40 p-3">
                        <p className="text-xs text-green-600">SBOM Format</p>
                        <p className="text-sm font-semibold text-green-300">
                          {summary.format}
                        </p>
                      </div>

                      <div className="rounded bg-black/40 p-3">
                        <p className="text-xs text-green-600">Validation</p>
                        <p className="text-sm font-semibold text-green-300">
                          {summary.valid ? "Passed" : "Failed"}
                        </p>
                      </div>

                      <div className="rounded bg-black/40 p-3 col-span-2">
                        <p className="text-xs text-green-600">
                          Components Identified
                        </p>
                        <p className="text-xl font-bold text-green-300">
                          {summary.componentCount}
                        </p>
                      </div>
                    </div>
                  );
                })()}

                <p className="text-xs text-green-500/70">
                  Your SBOM has been processed successfully.
                </p>

                <details className="mt-2">
                  <summary className="cursor-pointer text-xs text-green-400">
                    View complete upload response
                  </summary>
                  <pre className="result mt-2">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </details>

              </div>
            )}

            {sbomId && isSuccess && (
              <div className="space-y-2">
                <Button
                  onClick={handleDeleteSBOM}
                  disabled={deleteLoading || loading}
                  variant="destructive"
                  className="w-full h-9 text-sm font-bold uppercase tracking-wider"
                >
                  {deleteLoading ? "Deleting SBOM..." : "Delete SBOM"}
                </Button>

                {deleteMessage && (
                  <Alert
                    variant={deleteSuccess ? "default" : "destructive"}
                  >
                    {deleteSuccess ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <AlertCircle className="h-4 w-4" />
                    )}
                    <AlertDescription>
                      {deleteMessage}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Panel 2: Component Analysis */}
        <Card className="shadow-[0_0_40px_-10px_rgba(6,182,212,0.15)] border-cyan-500/20 bg-black/80 backdrop-blur-xl">
          <CardHeader className="pb-4 border-b border-cyan-500/10">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-950/30 rounded border border-cyan-500/20">
                <ShieldAlert className="h-5 w-5 text-cyan-400" />
              </div>
              <div>
                <CardTitle className="text-base font-bold text-cyan-400 uppercase tracking-wide">
                  Security Analysis
                </CardTitle>
                <CardDescription className="text-cyan-600/60 text-xs mt-0.5">
                  Vulnerability & CRA compliance check
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-6 space-y-4">

            {isSuccess && (
              <div className="space-y-2">
                <label
                  htmlFor="componentSelect"
                  className="text-xs font-bold text-cyan-500 uppercase tracking-wider"
                >
                  Select Component
                </label>

                <select
                  id="componentSelect"
                  value={componentId}
                  onChange={(event) => handleComponentSelect(event.target.value)}
                  className="w-full h-10 rounded-md bg-black/50 border border-cyan-500/20 px-3 text-sm text-cyan-300 focus:border-cyan-400 focus:outline-none"
                >
                  <option value="">Choose a component from the uploaded SBOM</option>

                  {getUploadedComponents().map((component) => (
                    <option key={component.id} value={component.id}>
                      {component.name} — {component.version}
                    </option>
                  ))}
                </select>

                <p className="text-xs text-cyan-600/70">
                  Select a component to automatically populate its details.
                </p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold text-cyan-500 uppercase tracking-wider">
                Component ID
              </label>

              <Input
                value={componentId}
                readOnly
                placeholder="Select a component above"
                className="bg-black/50 border-cyan-500/20 text-cyan-300 font-mono text-sm"
              />
              <p className="text-xs text-cyan-600/70">
                Automatically populated from the normalized SBOM.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-bold text-cyan-500 uppercase tracking-wider">
                  Package
                </label>

                <Input
                  value={packageName}
                  readOnly
                  placeholder="Package name"
                  className="bg-black/50 border-cyan-500/20 text-cyan-300 font-mono text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-cyan-500 uppercase tracking-wider">
                  Version
                </label>

                <Input
                  value={packageVersion}
                  readOnly
                  placeholder="Package version"
                  className="bg-black/50 border-cyan-500/20 text-cyan-300 font-mono text-sm"
                />
              </div>
            </div>
            <Button
              onClick={handleAnalyze}
              disabled={analysisLoading}
              className="w-full bg-cyan-600 hover:bg-cyan-500 text-black font-bold shadow-[0_0_15px_-3px_rgba(6,182,212,0.4)] hover:shadow-[0_0_20px_-3px_rgba(6,182,212,0.6)] transition-all duration-300 border-0 h-9 text-sm uppercase tracking-wider mt-2"
            >
              {analysisLoading ? (
                <span className="flex items-center gap-2">
                  <Terminal className="h-3.5 w-3.5 animate-spin" />
                  Scanning...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Analyze Component
                </span>
              )}
            </Button>

            <Button
              onClick={handleGenerateReport}
              disabled={reportLoading || analysisLoading}
              className="w-full bg-green-600 hover:bg-green-500 text-black font-bold h-9 text-sm uppercase tracking-wider"
            >
              {reportLoading ? "Generating Report..." : "Generate Security Report"}
            </Button>

            {reportMessage && (
              <p className="text-xs text-green-400 font-mono">
                {reportMessage}
              </p>
            )}

            {reportResult !== null && (
              <details className="dashboard-card">
                <summary>View Generated Security Report</summary>
                <pre className="result">
                  {JSON.stringify(reportResult, null, 2)}
                </pre>
              </details>
            )}

            {analysisMessage && (
              <Alert className="mt-2 bg-cyan-950/20 border-cyan-500/30 text-cyan-400 backdrop-blur-sm py-3">
                <Terminal className="h-3.5 w-3.5" />
                <AlertDescription className="text-xs font-mono">{analysisMessage}</AlertDescription>
              </Alert>
            )}

            {/* Updated Dashboard View */}
            {analysisResult !== null && (
              <div className="dashboard-grid">
                <article className="dashboard-card col-span-full">
                  <h3>Vulnerability Analysis</h3>
                  {getAnalysisSection("vulnerabilityAnalysis") ? (
                    <>
                      <p>
                        Severity:{" "}
                        {getAnalysisSection("vulnerabilityAnalysis")?.severity ?? "Unknown"}
                      </p>
                      <p>
                        NVD findings:{" "}
                        {getAnalysisSection("vulnerabilityAnalysis")
                          ?.vulnerabilities?.nvd?.length ?? 0}
                      </p>
                      <p>
                        OSV findings:{" "}
                        {getAnalysisSection("vulnerabilityAnalysis")
                          ?.vulnerabilities?.osv?.length ?? 0}
                      </p>
                      <h4>Unified Vulnerability Findings</h4>

                      <p>
                        Unique vulnerabilities:{" "}
                        {getAnalysisSection("vulnerabilityAnalysis")
                          ?.unifiedVulnerabilities?.length ?? 0}
                      </p>

                      {getAnalysisSection("vulnerabilityAnalysis")
                        ?.unifiedVulnerabilities?.map((vulnerability: any) => (
                          <div key={vulnerability.id} className="vulnerability-item">
                            <h5>{vulnerability.id}</h5>

                            <p>Severity: {vulnerability.severity}</p>

                            <p>
                              Sources: {vulnerability.sources?.join(", ")}
                            </p>

                            <p>{vulnerability.description}</p>
                            {Array.isArray(vulnerability.affected) &&
                              vulnerability.affected.length > 0 && (
                                <div className="cpe-evidence">
                                  <strong>OSV Affected-Version Information</strong>

                                  {vulnerability.affected.map(
                                    (affectedItem: any, affectedIndex: number) => (
                                      <div key={affectedIndex}>
                                        <p>
                                          Package:{" "}
                                          {affectedItem.package?.name ?? "Unknown"}
                                        </p>

                                        <p>
                                          Ecosystem:{" "}
                                          {affectedItem.package?.ecosystem ?? "Unknown"}
                                        </p>

                                        {affectedItem.package?.purl && (
                                          <p>
                                            Package URL: {affectedItem.package.purl}
                                          </p>
                                        )}

                                        {affectedItem.ranges?.map(
                                          (range: any, rangeIndex: number) => (
                                            <div key={rangeIndex}>
                                              <p>Range type: {range.type ?? "Unknown"}</p>

                                              {range.events?.map(
                                                (event: any, eventIndex: number) => (
                                                  <p key={eventIndex}>
                                                    {event.introduced !== undefined &&
                                                      `Introduced: ${event.introduced}`}
                                                    {event.fixed !== undefined &&
                                                      `Fixed: ${event.fixed}`}
                                                    {event.last_affected !== undefined &&
                                                      `Last affected: ${event.last_affected}`}
                                                    {event.limit !== undefined &&
                                                      `Limit: ${event.limit}`}
                                                  </p>
                                                )
                                              )}
                                            </div>
                                          )
                                        )}

                                        {Array.isArray(affectedItem.versions) &&
                                          affectedItem.versions.length > 0 && (
                                            <details>
                                              <summary>
                                                View affected versions (
                                                {affectedItem.versions.length}
                                                )
                                              </summary>

                                              <p>
                                                {affectedItem.versions.join(", ")}
                                              </p>
                                            </details>
                                          )}
                                      </div>
                                    )
                                  )}
                                </div>
                              )}
                            {vulnerability.cvssScore !== undefined && (
                              <p>CVSS Score: {vulnerability.cvssScore}</p>
                            )}

                            {vulnerability.matchedCPE && (
                              <div className="cpe-evidence">
                                <strong>CPE Matching Evidence</strong>

                                <p>Matched CPE: {vulnerability.matchedCPE}</p>

                                {vulnerability.matchedVersionRange && (
                                  <div>
                                    <p>
                                      Start including:{" "}
                                      {vulnerability.matchedVersionRange.startIncluding ?? "Not specified"}
                                    </p>

                                    <p>
                                      Start excluding:{" "}
                                      {vulnerability.matchedVersionRange.startExcluding ?? "Not specified"}
                                    </p>

                                    <p>
                                      End including:{" "}
                                      {vulnerability.matchedVersionRange.endIncluding ?? "Not specified"}
                                    </p>

                                    <p>
                                      End excluding:{" "}
                                      {vulnerability.matchedVersionRange.endExcluding ?? "Not specified"}
                                    </p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      <h4>NVD Findings</h4>
                      {renderVulnerabilityList("nvd")}

                      <p className="text-sm text-muted-foreground">
                        OSV findings are consolidated in the Unified Vulnerability Findings
                        section above, with duplicate identifiers merged.
                      </p>
                    </>
                  ) : (
                    <p>Vulnerability results are unavailable.</p>
                  )}
                </article>

                <article className="dashboard-card">
                  <h3>Impact Analysis</h3>

                  <p>
                    Potentially impacted components:{" "}
                    {getAnalysisSection("impactAnalysis")
                      ?.impactedComponents?.length ?? 0}
                  </p>

                  {renderImpactedComponents()}
                </article>


                <article className="dashboard-card">
                  <h3>CRA Validation</h3>

                  {getAnalysisSection("craValidation") ? (
                    (() => {
                      const cra = getAnalysisSection("craValidation");
                      const results = Array.isArray(cra?.results) ? cra.results : [];
                      const passedCount = results.filter(
                        (item: any) => item.passed
                      ).length;
                      const failedCount = results.length - passedCount;

                      return (
                        <div className="space-y-4">
                          <p>
                            Result:{" "}
                            <strong>
                              {cra?.compliant
                                ? "All prototype checks passed"
                                : "Some prototype checks failed"}
                            </strong>
                          </p>

                          <p>
                            Checks passed: {passedCount} / {results.length}
                          </p>

                          <p>
                            Checks failed: {failedCount}
                          </p>

                          <div className="space-y-3">

                            {results.map((item: any) => {
                              const isWarning =
                                item.passed && Boolean(item.failureReason);

                              return (
                                <div
                                  key={item.ruleId}
                                  className="vulnerability-item"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <strong>
                                      {item.ruleId}: {item.ruleName}
                                    </strong>

                                    <span
                                      className={
                                        isWarning
                                          ? "text-yellow-400 font-semibold"
                                          : item.passed
                                            ? "text-green-400 font-semibold"
                                            : "text-red-400 font-semibold"
                                      }
                                    >
                                      {isWarning
                                        ? "WARNING"
                                        : item.passed
                                          ? "PASSED"
                                          : "FAILED"}
                                    </span>
                                  </div>

                                  <p>{item.message}</p>

                                  <div className="mt-2 space-y-2 text-sm">
                                    <p>
                                      <strong>Expected:</strong>{" "}
                                      {item.expected ?? "Not provided"}
                                    </p>

                                    <p>
                                      <strong>Actual:</strong>{" "}
                                      {item.actual ?? "Not provided"}
                                    </p>

                                    {(!item.passed || isWarning) && (
                                      <div
                                        className={
                                          isWarning
                                            ? "rounded border border-yellow-500/30 bg-yellow-950/20 p-3 space-y-2"
                                            : "rounded border border-red-500/30 bg-red-950/20 p-3 space-y-2"
                                        }
                                      >
                                        <p
                                          className={
                                            isWarning
                                              ? "text-yellow-400 font-semibold"
                                              : "text-red-400 font-semibold"
                                          }
                                        >
                                          {isWarning ? "Warning details" : "Failure reason"}
                                        </p>

                                        <p>
                                          {item.failureReason ??
                                            item.message ??
                                            "No additional details provided."}
                                        </p>

                                        <p className="text-cyan-400 font-semibold">
                                          Suggested action
                                        </p>

                                        <p>
                                          {item.suggestedAction ??
                                            "Check the backend logs and the corresponding validation rule."}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}

                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <p>CRA results are unavailable.</p>
                  )}
                </article>
                <details className="dashboard-card raw-details col-span-full">
                  <summary>View complete analysis response</summary>
                  <pre className="result">
                    {JSON.stringify(analysisResult, null, 2)}
                  </pre>
                </details>
              </div>
            )}
          </CardContent>
        </Card>

      </main>
    </div>
  );
}

export default App;