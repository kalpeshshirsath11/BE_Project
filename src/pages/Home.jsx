import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Tabs } from "../components/Tabs.jsx";
import { Input } from "../components/Input.jsx";
import { Button } from "../components/Button.jsx";
import { Badge } from "../components/Badge.jsx";
import { SeverityMarker } from "../components/SeverityMarker.jsx";
import { Icon } from "../components/Icon.jsx";
import { getRecentScans, startScan } from "../api/scanApi.js";
import { formatDate, formatDuration, formatBytes } from "../lib/format.js";
import { summarizeSeverities } from "../lib/filters.js";

export function Home() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("github");
  const [githubUrl, setGithubUrl] = useState("github.com/pict-pqc/payments-crypto-gateway");
  const [urlError, setUrlError] = useState("");
  const [zipFile, setZipFile] = useState(null);
  const [zipError, setZipError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [languages, setLanguages] = useState({
    python: true,
    java: true,
    javascript: false,
    go: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [recentScans, setRecentScans] = useState([]);
  const [loadingScans, setLoadingScans] = useState(true);
  const [scansError, setScansError] = useState("");

  useEffect(() => {
    loadScans();
  }, []);

  const loadScans = async () => {
    try {
      setScansError("");
      const data = await getRecentScans();
      setRecentScans(data);
    } catch (err) {
      console.error("Failed to load scans", err);
      setScansError(err.message || "Failed to load recent scans from backend.");
    } finally {
      setLoadingScans(false);
    }
  };

  const validateGithubUrl = (url) => {
    const clean = url.trim().replace(/^https?:\/\//, "");
    const regex = /^github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\/.*)?$/;
    if (!clean) return "Repository URL is required.";
    if (!regex.test(clean)) {
      return "URL must follow the format: github.com/owner/repository";
    }
    return "";
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setUrlError("");
    setZipError("");
    setSubmitError("");
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleSelectedFile = (file) => {
    if (!file.name.toLowerCase().endsWith(".zip")) {
      setZipError("Only .zip source archives are currently supported.");
      setZipFile(null);
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setZipError("Archive exceeds maximum allowed size of 50 MB.");
      setZipFile(null);
      return;
    }
    setZipError("");
    setSubmitError("");
    setZipFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (activeTab === "github") {
      const err = validateGithubUrl(githubUrl);
      if (err) {
        setUrlError(err);
        return;
      }
      setUrlError("");
    } else {
      if (!zipFile) {
        setZipError("Please select or drop a source ZIP archive to proceed.");
        return;
      }
      setZipError("");
    }

    const selectedLangs = [];
    if (languages.python) selectedLangs.push("Python");
    if (languages.java) selectedLangs.push("Java");

    setIsSubmitting(true);
    try {
      const scan = await startScan({
        source: activeTab,
        repo: activeTab === "github" ? githubUrl.trim().replace(/^https?:\/\//, "") : undefined,
        file: activeTab === "zip" ? zipFile : undefined,
        languages: selectedLangs,
      });

      // Route to progress page
      navigate(`/scan/${scan.id}/progress`);
    } catch (err) {
      console.error("Failed to launch scan", err);
      setSubmitError(err.message || "Failed to launch static analysis scan.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-container mx-auto px-4 py-8 space-y-12 text-left">
      {/* 2-Column Main Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Plain-Language Technical Context */}
        <div className="lg:col-span-6 space-y-5">
          <div className="border-b border-rule-subtle pb-3">
            <span className="font-mono text-xs uppercase tracking-wider text-teal font-semibold">
              01 PROBLEM STATEMENT & BACKGROUND
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold font-sans text-ink mt-1">
              Quantum-Readiness Code Scanner
            </h1>
            <div className="text-xs font-mono text-ink-muted mt-0.5">
              Source-Level Cryptographic Asset Discovery & NIST PQC Alignment
            </div>
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-ink leading-relaxed font-sans">
            <p>
              Most software in production relies on public-key cryptography like RSA, Diffie-Hellman, and elliptic curves for authentication, secure channels, and digital signatures. A sufficiently large quantum computer running Shor’s algorithm can break these mathematical assumptions by solving integer factorization and discrete logarithms in polynomial time. Even before quantum machines reach that scale, adversaries can harvest encrypted traffic today and store it until decryption becomes viable (Harvest-Now, Decrypt-Later).
            </p>

            <p>
              In August 2024, NIST released the first finalized post-quantum standards: <strong>FIPS 203</strong> (ML-KEM for key encapsulation), <strong>FIPS 204</strong> (ML-DSA for digital signatures), and <strong>FIPS 205</strong> (SLH-DSA for stateless signatures). Organizations cannot begin migrating until they know which algorithms, libraries, and call sites exist in their codebase. In older enterprise applications, cryptographic logic is scattered across multiple packages without an up-to-date inventory.
            </p>

            <p>
              This tool analyzes Python and Java code to build an actionable inventory of cryptographic calls. By pairing regular-expression rules with Abstract Syntax Tree (AST) traversal, it filters out comments and unrelated identifiers, estimates quantum risk, and maps flagged patterns to NIST-recommended replacements.
            </p>
          </div>

          {/* Quick Notice Card */}
          <div className="p-3.5 bg-paper-sunken border border-rule-subtle rounded-[2px] text-xs space-y-1">
            <div className="font-mono text-[11px] font-bold text-ink uppercase flex items-center gap-1.5">
              <Icon name="info" size={13} className="text-teal" />
              <span>Assessment Scope Note</span>
            </div>
            <p className="text-ink-muted leading-relaxed">
              This scanner identifies <em>potential findings</em> from static source patterns. It does not scan compiled binaries, inspect runtime behavior, or automatically rewrite code. Findings require engineering review before changes are committed.
            </p>
          </div>
        </div>

        {/* Right Column: Scan Launcher Form */}
        <div className="lg:col-span-6">
          <div className="bg-paper-surface border border-rule-strong p-6 rounded-[2px] shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-5">
            <div className="flex items-center justify-between border-b border-rule-subtle pb-3">
              <div>
                <span className="font-mono text-xs uppercase tracking-wider text-teal font-semibold">
                  02 SCAN LAUNCHER
                </span>
                <h2 className="text-lg font-bold font-sans text-ink">
                  Scan Source Repository
                </h2>
              </div>
              <span className="text-xs font-mono text-ink-muted">STEP 1 OF 2</span>
            </div>

            {/* Dual Tabs */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-[0.04em] text-ink font-medium mb-1.5">
                Input Source
              </label>
              <Tabs
                activeTab={activeTab}
                onChange={handleTabChange}
                tabs={[
                  { id: "github", label: "GitHub URL", icon: <Icon name="link" size={13} /> },
                  { id: "zip", label: "Upload ZIP", icon: <Icon name="upload" size={13} /> },
                ]}
              />
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Tab 1: GitHub Input */}
              {activeTab === "github" ? (
                <div>
                  <Input
                    label="Repository Address"
                    id="github-url-input"
                    value={githubUrl}
                    onChange={(e) => {
                      setGithubUrl(e.target.value);
                      if (urlError) setUrlError("");
                    }}
                    placeholder="github.com/organization/project"
                    prefix="https://"
                    isMono
                    error={urlError}
                    helperText="Specify a public GitHub repository. Branch: default (main/master)."
                    required
                  />
                </div>
              ) : (
                /* Tab 2: ZIP Drag & Drop */
                <div>
                  <label className="block text-xs font-mono uppercase tracking-[0.04em] text-ink font-medium mb-1.5">
                    Source Archive (ZIP)
                  </label>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleFileDrop}
                    className={`border-2 border-dashed rounded-[2px] p-6 text-center cursor-pointer transition-colors duration-120 ${
                      isDragging
                        ? "border-teal bg-teal-tint/30"
                        : zipFile
                        ? "border-teal bg-paper-sunken"
                        : "border-rule-subtle hover:border-ink bg-paper-canvas/50"
                    }`}
                    onClick={() => document.getElementById("zip-file-input")?.click()}
                  >
                    <input
                      type="file"
                      id="zip-file-input"
                      accept=".zip"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleSelectedFile(e.target.files[0]);
                        }
                      }}
                    />

                    {zipFile ? (
                      <div className="flex items-center justify-center gap-3">
                        <Icon name="file" size={24} className="text-teal" />
                        <div className="text-left font-mono text-xs">
                          <div className="font-semibold text-ink">{zipFile.name}</div>
                          <div className="text-ink-muted">{formatBytes(zipFile.size)}</div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setZipFile(null);
                          }}
                          className="ml-2 text-ink-muted hover:text-sev-critical p-1"
                          title="Remove file"
                          aria-label="Remove uploaded ZIP"
                        >
                          <Icon name="close" size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <Icon name="upload" size={24} className="mx-auto text-ink-muted mb-2" />
                        <div className="font-mono text-xs text-ink font-medium">
                          Drag and drop archive here, or <span className="text-teal underline">browse</span>
                        </div>
                        <div className="text-[11px] text-ink-muted font-mono">
                          Maximum archive size: 50 MB (.zip format only)
                        </div>
                      </div>
                    )}
                  </div>
                  {zipError && (
                    <p className="mt-1.5 text-xs text-sev-critical font-mono flex items-center gap-1">
                      <span aria-hidden="true">▲</span>
                      <span>{zipError}</span>
                    </p>
                  )}
                </div>
              )}

              {/* Language Checkboxes */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-[0.04em] text-ink font-medium mb-2">
                  Target Languages
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {/* Python */}
                  <label className="flex items-center gap-2 p-2.5 bg-paper-sunken border border-rule-subtle rounded-[2px] cursor-pointer hover:bg-paper-canvas">
                    <input
                      type="checkbox"
                      checked={languages.python}
                      onChange={(e) =>
                        setLanguages({ ...languages, python: e.target.checked })
                      }
                      className="rounded-[2px] accent-teal h-4 w-4"
                    />
                    <span className="font-mono font-medium text-ink">Python (.py)</span>
                  </label>

                  {/* Java */}
                  <label className="flex items-center gap-2 p-2.5 bg-paper-sunken border border-rule-subtle rounded-[2px] cursor-pointer hover:bg-paper-canvas">
                    <input
                      type="checkbox"
                      checked={languages.java}
                      onChange={(e) =>
                        setLanguages({ ...languages, java: e.target.checked })
                      }
                      className="rounded-[2px] accent-teal h-4 w-4"
                    />
                    <span className="font-mono font-medium text-ink">Java (.java)</span>
                  </label>

                  {/* JavaScript (Planned) */}
                  <div className="flex items-center justify-between p-2.5 bg-paper-canvas border border-dashed border-rule-subtle rounded-[2px] opacity-60">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        disabled
                        checked={false}
                        className="rounded-[2px] h-4 w-4 cursor-not-allowed"
                      />
                      <span className="font-mono text-ink-muted">JavaScript (.js)</span>
                    </div>
                    <Badge variant="planned" size="sm">
                      Planned
                    </Badge>
                  </div>

                  {/* Go (Planned) */}
                  <div className="flex items-center justify-between p-2.5 bg-paper-canvas border border-dashed border-rule-subtle rounded-[2px] opacity-60">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        disabled
                        checked={false}
                        className="rounded-[2px] h-4 w-4 cursor-not-allowed"
                      />
                      <span className="font-mono text-ink-muted">Go (.go)</span>
                    </div>
                    <Badge variant="planned" size="sm">
                      Planned
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2 border-t border-rule-subtle space-y-2">
                {submitError && (
                  <p className="text-xs text-sev-critical font-mono flex items-start gap-1.5 bg-sev-critbg/60 border border-sev-critical/40 p-2 rounded-[2px]">
                    <span aria-hidden="true">▲</span>
                    <span>{submitError}</span>
                  </p>
                )}
                <Button
                  type="submit"
                  variant="primary"
                  className="w-full"
                  disabled={isSubmitting || (!languages.python && !languages.java)}
                  icon={<Icon name="arrowRight" size={14} />}
                  iconPosition="right"
                >
                  {isSubmitting ? "Initializing Scan Pipeline..." : "Start Quantum-Readiness Scan"}
                </Button>
                <div className="text-[11px] font-mono text-ink-muted text-center">
                  Static analysis runs via local FastAPI AST + Regex engine
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Below: Recent Scans Section */}
      <section className="space-y-4 pt-6 border-t border-rule-subtle">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-teal font-semibold">
              03 AUDIT HISTORY
            </span>
            <h2 className="text-xl font-bold font-sans text-ink">
              Recent Code Scans
            </h2>
          </div>
          <span className="font-mono text-xs text-ink-muted">
            {recentScans.length} scans logged
          </span>
        </div>

        {loadingScans ? (
          <div className="p-8 text-center font-mono text-xs text-ink-muted border border-rule-subtle bg-paper-surface">
            Loading recent scan history...
          </div>
        ) : scansError ? (
          <div className="p-6 text-center font-mono text-xs text-sev-critical border border-sev-critical/40 bg-sev-critbg/40 rounded-[2px]">
            {scansError}
          </div>
        ) : recentScans.length === 0 ? (
          <div className="p-8 text-center font-mono text-xs text-ink-muted border border-rule-subtle bg-paper-surface">
            No scans recorded yet. Initiate your first scan above.
          </div>
        ) : (
          <div className="overflow-x-auto border border-rule-subtle rounded-[2px] bg-paper-surface">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-paper-sunken border-b border-rule-strong font-mono text-[11px] uppercase tracking-[0.04em] text-ink">
                  <th className="py-2.5 px-3 font-semibold">Target Repository</th>
                  <th className="py-2.5 px-3 font-semibold w-24">Source</th>
                  <th className="py-2.5 px-3 font-semibold w-40">Scan Date</th>
                  <th className="py-2.5 px-3 font-semibold w-24">Files</th>
                  <th className="py-2.5 px-3 font-semibold w-36">Findings Summary</th>
                  <th className="py-2.5 px-3 font-semibold w-28">Status</th>
                  <th className="py-2.5 px-3 font-semibold text-right w-28">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-subtle text-xs font-mono">
                {recentScans.map((scan) => {
                  const summary = summarizeSeverities(scan.findings || []);
                  const isDone = scan.status === "done";
                  const isFailed = scan.status === "failed";

                  return (
                    <tr
                      key={scan.id}
                      className="hover:bg-paper-sunken/60 transition-colors duration-120"
                    >
                      <td className="py-3 px-3">
                        <div className="font-semibold text-ink text-sm font-mono truncate max-w-xs">
                          {scan.repo}
                        </div>
                        <div className="text-[11px] text-ink-muted font-sans flex items-center gap-1.5 mt-0.5">
                          <span>{scan.languages?.join(", ") || "Auto-detected"}</span>
                          <span>•</span>
                          <span>{formatDuration(scan.durationMs)}</span>
                        </div>
                      </td>

                      <td className="py-3 px-3 uppercase text-[11px]">
                        <Badge variant="neutral" size="sm">
                          {scan.source}
                        </Badge>
                      </td>

                      <td className="py-3 px-3 text-ink-muted text-[11px]">
                        {formatDate(scan.startedAt)}
                      </td>

                      <td className="py-3 px-3 text-ink">
                        {scan.filesScanned} files
                      </td>

                      <td className="py-3 px-3">
                        {isFailed ? (
                          <span className="text-sev-critical text-[11px]">No data</span>
                        ) : summary.total === 0 ? (
                          <span className="text-sev-low font-semibold text-[11px]">
                            0 findings
                          </span>
                        ) : (
                          <div className="flex items-center gap-1">
                            {summary.critical > 0 && (
                              <span className="px-1.5 py-0.2 bg-sev-critbg text-sev-critical text-[10px] font-bold rounded-[2px]" title={`${summary.critical} Critical`}>
                                {summary.critical}C
                              </span>
                            )}
                            {summary.high > 0 && (
                              <span className="px-1.5 py-0.2 bg-sev-highbg text-sev-high text-[10px] font-bold rounded-[2px]" title={`${summary.high} High`}>
                                {summary.high}H
                              </span>
                            )}
                            {summary.medium > 0 && (
                              <span className="px-1.5 py-0.2 bg-sev-medbg text-sev-medium text-[10px] font-bold rounded-[2px]" title={`${summary.medium} Medium`}>
                                {summary.medium}M
                              </span>
                            )}
                            {summary.low > 0 && (
                              <span className="px-1.5 py-0.2 bg-sev-lowbg text-sev-low text-[10px] font-bold rounded-[2px]" title={`${summary.low} Low`}>
                                {summary.low}L
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        {isDone && (
                          <Badge variant="teal" size="sm">
                            Completed
                          </Badge>
                        )}
                        {isFailed && (
                          <Badge variant="critical" size="sm">
                            Failed
                          </Badge>
                        )}
                        {scan.status === "running" && (
                          <Badge variant="neutral" size="sm">
                            Running
                          </Badge>
                        )}
                      </td>

                      <td className="py-3 px-3 text-right">
                        {isDone ? (
                          <Link
                            to={`/report/${scan.id}`}
                            className="inline-flex items-center gap-1 text-teal font-semibold hover:underline text-xs"
                          >
                            <span>Report</span>
                            <Icon name="chevron" size={12} />
                          </Link>
                        ) : isFailed ? (
                          <Link
                            to={`/report/${scan.id}`}
                            className="inline-flex items-center gap-1 text-ink-muted hover:text-ink text-xs underline"
                          >
                            Details
                          </Link>
                        ) : (
                          <Link
                            to={`/scan/${scan.id}/progress`}
                            className="text-teal font-semibold text-xs hover:underline"
                          >
                            View
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
