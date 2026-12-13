import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { getScanById } from "../api/scanApi.js";
import { calculateRiskScore } from "../lib/riskScore.js";
import { filterFindings, sortFindings, summarizeSeverities } from "../lib/filters.js";
import { formatDate, formatDuration } from "../lib/format.js";
import { RiskMeter } from "../components/RiskMeter.jsx";
import { StackedBar } from "../components/StackedBar.jsx";
import { Table } from "../components/Table.jsx";
import { DetailPanel } from "../components/DetailPanel.jsx";
import { Badge } from "../components/Badge.jsx";
import { Button } from "../components/Button.jsx";
import { EmptyState } from "../components/EmptyState.jsx";
import { Icon } from "../components/Icon.jsx";

export function Report() {
  const { id } = useParams();

  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters and table state
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [algorithmFilter, setAlgorithmFilter] = useState("all");
  const [sortKey, setSortKey] = useState("severity");
  const [sortDir, setSortDir] = useState("desc");

  // Selected finding for sliding inspector panel
  const [selectedFinding, setSelectedFinding] = useState(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // Copy status feedback
  const [copiedJson, setCopiedJson] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const data = await getScanById(id);
        setScan(data);
      } catch (err) {
        setError(err.message || "Failed to load report");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const rawFindings = scan?.findings || [];

  // Summary counts
  const severitySummary = useMemo(() => {
    return summarizeSeverities(rawFindings);
  }, [rawFindings]);

  // Pure Risk Score
  const riskScore = useMemo(() => {
    return calculateRiskScore(rawFindings);
  }, [rawFindings]);

  // Breakdown by Algorithm
  const algoBreakdown = useMemo(() => {
    const counts = {
      RSA: 0,
      "ECC / ECDSA / ECDH": 0,
      "Diffie-Hellman": 0,
      "DES / 3DES": 0,
      "SHA-1 / MD5": 0,
      Other: 0,
    };
    for (const f of rawFindings) {
      const a = (f.algorithm || "").toUpperCase();
      if (a.includes("RSA")) counts["RSA"]++;
      else if (a.includes("EC") || a.includes("ECDSA") || a.includes("ECDH")) counts["ECC / ECDSA / ECDH"]++;
      else if (a.includes("DH") || a.includes("DIFFIE")) counts["Diffie-Hellman"]++;
      else if (a.includes("DES")) counts["DES / 3DES"]++;
      else if (a.includes("SHA-1") || a.includes("MD5") || a.includes("SHA1")) counts["SHA-1 / MD5"]++;
      else counts["Other"]++;
    }
    return counts;
  }, [rawFindings]);

  // Breakdown by Role
  const roleBreakdown = useMemo(() => {
    const counts = {
      "Key Exchange": 0,
      "Signature": 0,
      "Symmetric Encryption": 0,
      "Hashing / Digest": 0,
    };
    for (const f of rawFindings) {
      const r = (f.role || "").toLowerCase();
      if (r.includes("key exchange") || r.includes("agreement")) counts["Key Exchange"]++;
      else if (r.includes("signature") || r.includes("signing")) counts["Signature"]++;
      else if (r.includes("symmetric") || r.includes("encryption")) counts["Symmetric Encryption"]++;
      else if (r.includes("hash") || r.includes("digest")) counts["Hashing / Digest"]++;
    }
    return counts;
  }, [rawFindings]);

  // Filtered & Sorted findings
  const displayedFindings = useMemo(() => {
    const filtered = filterFindings(rawFindings, {
      search,
      severity: severityFilter,
      language: languageFilter,
      algorithm: algorithmFilter,
    });
    return sortFindings(filtered, sortKey, sortDir);
  }, [rawFindings, search, severityFilter, languageFilter, algorithmFilter, sortKey, sortDir]);

  const handleSelectFinding = (finding) => {
    setSelectedFinding(finding);
    setIsPanelOpen(true);
  };

  const handleCopyJson = () => {
    const payload = JSON.stringify(
      {
        scanMetadata: {
          id: scan.id,
          repo: scan.repo,
          source: scan.source,
          startedAt: scan.startedAt,
          durationMs: scan.durationMs,
          filesScanned: scan.filesScanned,
          languages: scan.languages,
          status: scan.status,
          riskScore,
        },
        findings: rawFindings,
      },
      null,
      2
    );

    navigator.clipboard?.writeText(payload);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleDownloadJson = () => {
    const payload = JSON.stringify(
      {
        scanMetadata: scan,
        riskScore,
        findingsSummary: severitySummary,
        findings: rawFindings,
      },
      null,
      2
    );

    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pqc-audit-report-${scan.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="max-w-container mx-auto px-4 py-16 text-center font-mono text-xs text-ink-muted">
        Loading cryptographic audit report...
      </div>
    );
  }

  if (error || !scan) {
    return (
      <div className="max-w-container mx-auto px-4 py-16 text-center space-y-4">
        <EmptyState
          title="Audit Report Not Found"
          description={error || "Could not retrieve the specified scan identifier."}
          icon="warning"
          status="error"
          actionLabel="Back to Scan Launcher"
          onAction={() => (window.location.href = "/")}
        />
      </div>
    );
  }

  // Handle Failed Scans (e.g. Scan 3 corrupt archive)
  if (scan.status === "failed") {
    return (
      <div className="max-w-container mx-auto px-4 py-10 space-y-6 text-left">
        <div className="border-b border-rule-subtle pb-4 flex items-center justify-between">
          <div>
            <span className="font-mono text-xs uppercase text-sev-critical font-bold">
              ANALYSIS FAILED
            </span>
            <h1 className="text-2xl font-bold font-sans text-ink">{scan.repo}</h1>
          </div>
          <Badge variant="critical">STATUS: FAILED</Badge>
        </div>

        <EmptyState
          title="Static Analysis Pipeline Terminated"
          description={scan.error || "The scanner was unable to extract or parse the specified repository archive."}
          icon="warning"
          status="error"
          actionLabel="Return to New Scan"
          onAction={() => (window.location.href = "/")}
        />
      </div>
    );
  }

  return (
    <div className="max-w-container mx-auto px-4 py-8 space-y-8 text-left relative">
      {/* 01 Report Header & Actions */}
      <div className="bg-paper-surface border border-rule-strong p-6 rounded-[2px] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule-subtle pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-wider text-teal font-semibold">
                POST-QUANTUM READINESS AUDIT REPORT
              </span>
              <span className="text-rule-subtle">•</span>
              <Badge variant="teal" size="sm">
                ID: {scan.id}
              </Badge>
            </div>
            <h1 className="text-2xl font-bold font-sans text-ink break-all">
              {scan.repo}
            </h1>
            <div className="text-xs text-ink-muted font-sans flex flex-wrap items-center gap-3">
              <span>Scanned: {formatDate(scan.startedAt)}</span>
              <span>•</span>
              <span>Files Scanned: <strong>{scan.filesScanned}</strong></span>
              <span>•</span>
              <span>Duration: <strong>{formatDuration(scan.durationMs)}</strong></span>
              <span>•</span>
              <span>Languages: <strong>{scan.languages?.join(", ")}</strong></span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={<Icon name={copiedJson ? "check" : "copy"} size={13} />}
              onClick={handleCopyJson}
            >
              {copiedJson ? "Copied" : "Copy JSON"}
            </Button>

            <Button
              variant="secondary"
              size="sm"
              icon={<Icon name="download" size={13} />}
              onClick={handleDownloadJson}
            >
              Download JSON
            </Button>

            <Link to={`/report/${scan.id}/print`} target="_blank">
              <Button
                variant="primary"
                size="sm"
                icon={<Icon name="file" size={13} />}
              >
                Print Report
              </Button>
            </Link>
          </div>
        </div>

        {/* Disclaimer Line */}
        <div className="text-[11px] font-mono text-ink-muted flex items-start gap-2 bg-paper-sunken p-2.5 border border-rule-subtle rounded-[2px]">
          <Icon name="info" size={14} className="text-teal mt-0.5 flex-shrink-0" />
          <span>
            <strong>Assessment Disclaimer:</strong> Detected patterns indicate potential quantum exposure based on static syntax heuristics. A pattern match does not constitute a confirmed exploit. The scanner does not modify source code or verify runtime behavior.
          </span>
        </div>
      </div>

      {/* 02 Risk Summary Row (Score Gauge, Distribution Bar, Breakdown Cards) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Risk Score Meter (4 cols) */}
        <div className="lg:col-span-4 bg-paper-surface border border-rule-subtle p-5 rounded-[2px] flex flex-col justify-between">
          <div className="font-mono text-xs font-semibold uppercase text-ink flex items-center gap-2 border-b border-rule-subtle pb-2">
            <span className="text-teal">01</span>
            <span>Quantum Exposure Index</span>
          </div>

          <div className="py-4">
            <RiskMeter score={riskScore} />
          </div>

          <div className="border-t border-rule-subtle pt-2.5 text-[10px] font-mono text-ink-muted text-center">
            Weighted calculation: min(100, 18×C + 9×H + 4×M + 1×L)
          </div>
        </div>

        {/* Right: Severity Distribution & Cryptographic Breakdowns (8 cols) */}
        <div className="lg:col-span-8 bg-paper-surface border border-rule-subtle p-5 rounded-[2px] flex flex-col justify-between space-y-4">
          <div>
            <div className="font-mono text-xs font-semibold uppercase text-ink flex items-center gap-2 border-b border-rule-subtle pb-2 mb-3">
              <span className="text-teal">02</span>
              <span>Severity Breakdown ({severitySummary.total} Total Findings)</span>
            </div>

            <StackedBar
              summary={severitySummary}
              height={18}
              showLegend={true}
            />
          </div>

          {/* Breakdown Matrices */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-rule-subtle">
            {/* By Algorithm */}
            <div className="bg-paper-canvas p-3 border border-rule-subtle rounded-[2px]">
              <div className="text-[11px] font-mono uppercase tracking-[0.04em] font-semibold text-ink mb-2">
                Breakdown by Algorithm
              </div>
              <ul className="space-y-1 text-xs font-mono">
                {Object.entries(algoBreakdown).map(([algo, count]) => (
                  <li key={algo} className="flex items-center justify-between py-0.5 border-b border-rule-subtle/50 last:border-b-0">
                    <span className="text-ink-muted">{algo}</span>
                    <span className="font-semibold text-ink">{count}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* By Role */}
            <div className="bg-paper-canvas p-3 border border-rule-subtle rounded-[2px]">
              <div className="text-[11px] font-mono uppercase tracking-[0.04em] font-semibold text-ink mb-2">
                Breakdown by Role
              </div>
              <ul className="space-y-1 text-xs font-mono">
                {Object.entries(roleBreakdown).map(([role, count]) => (
                  <li key={role} className="flex items-center justify-between py-0.5 border-b border-rule-subtle/50 last:border-b-0">
                    <span className="text-ink-muted">{role}</span>
                    <span className="font-semibold text-ink">{count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 03 Findings Section with Filters & Table */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule-subtle pb-2">
          <div className="font-mono text-xs font-semibold uppercase text-ink flex items-center gap-2">
            <span className="text-teal">03</span>
            <span>Cryptographic Asset Findings ({displayedFindings.length} of {rawFindings.length})</span>
          </div>
          <span className="text-xs font-mono text-ink-muted">
            Click any row to open the line-by-line inspector
          </span>
        </div>

        {/* Filter Controls Bar */}
        <div className="p-3 bg-paper-surface border border-rule-subtle rounded-[2px] flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <span className="absolute left-2.5 top-2.5 text-ink-muted pointer-events-none">
                <Icon name="search" size={14} />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by file, algorithm, role, explanation..."
                className="w-full h-[36px] pl-8 pr-3 bg-paper-canvas border border-rule-subtle rounded-[2px] text-xs font-mono text-ink outline-none focus:border-teal placeholder:text-ink-faint"
              />
            </div>
          </div>

          {/* Severity Filter */}
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <span className="text-ink-muted">Severity:</span>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="h-[36px] px-2.5 bg-paper-canvas border border-rule-subtle rounded-[2px] text-xs font-mono text-ink outline-none focus:border-teal"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical (●)</option>
              <option value="high">High (◆)</option>
              <option value="medium">Medium (▲)</option>
              <option value="low">Low (■)</option>
            </select>
          </div>

          {/* Language Filter */}
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <span className="text-ink-muted">Language:</span>
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="h-[36px] px-2.5 bg-paper-canvas border border-rule-subtle rounded-[2px] text-xs font-mono text-ink outline-none focus:border-teal"
            >
              <option value="all">All Languages</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
            </select>
          </div>

          {/* Reset Filters */}
          {(search || severityFilter !== "all" || languageFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSeverityFilter("all");
                setLanguageFilter("all");
              }}
              className="text-xs font-mono text-teal underline px-2 hover:text-teal-hover"
            >
              Reset
            </button>
          )}
        </div>

        {/* Empty Findings State (Clean microservice scan) */}
        {rawFindings.length === 0 ? (
          <EmptyState
            title="No Quantum-Vulnerable Patterns Flagged"
            description="The static analysis engine scanned all files and identified no calls to classical RSA, ECC, or deprecated symmetric primitives."
            icon="check"
            status="success"
            actionLabel="Return to Scan Launcher"
            onAction={() => (window.location.href = "/")}
          />
        ) : (
          /* Findings Table */
          <Table
            findings={displayedFindings}
            selectedFinding={selectedFinding}
            onSelectFinding={handleSelectFinding}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={(key, dir) => {
              setSortKey(key);
              setSortDir(dir);
            }}
            pageSize={15}
          />
        )}
      </div>

      {/* 04 Slide-in Right Detail Panel (not a modal) */}
      <DetailPanel
        finding={selectedFinding}
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
      />
    </div>
  );
}
