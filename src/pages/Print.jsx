import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getScanById } from "../api/scanApi.js";
import { calculateRiskScore } from "../lib/riskScore.js";
import { summarizeSeverities } from "../lib/filters.js";
import { formatDate, formatDuration } from "../lib/format.js";

export function Print() {
  const { id } = useParams();
  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getScanById(id);
        setScan(data);
      } catch (err) {
        console.error("Print load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (loading) {
    return <div className="p-8 font-mono text-xs">Generating printable document...</div>;
  }

  if (!scan) {
    return <div className="p-8 font-mono text-xs">Scan #{id} not found.</div>;
  }

  const findings = scan.findings || [];
  const score = calculateRiskScore(findings);
  const summary = summarizeSeverities(findings);

  return (
    <div className="bg-white text-black min-h-screen p-8 max-w-4xl mx-auto font-sans text-xs">
      {/* Print Control Bar (Hidden on print) */}
      <div className="no-print mb-6 p-3 bg-gray-100 border border-gray-300 rounded flex items-center justify-between font-mono text-xs">
        <div>
          <span>Print Preview Mode (ID: {scan.id})</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 bg-black text-white font-semibold rounded hover:bg-gray-800"
          >
            Trigger Print (Ctrl+P)
          </button>
          <Link
            to={`/report/${scan.id}`}
            className="px-3 py-1.5 border border-gray-400 bg-white text-black rounded hover:bg-gray-50"
          >
            Back to Interactive Report
          </Link>
        </div>
      </div>

      {/* Academic Header */}
      <div className="border-b-2 border-black pb-4 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <div className="font-mono text-[10px] uppercase font-bold tracking-wider text-gray-700">
              Pune Institute of Computer Technology (PICT), Pune
            </div>
            <div className="font-mono text-[10px] text-gray-600">
              Department of Information Technology • Final Year B.E. Project
            </div>
            <h1 className="text-xl font-bold font-sans mt-2">
              Quantum-Readiness Code Scanner — Audit Inventory Report
            </h1>
          </div>
          <div className="text-right font-mono text-[10px]">
            <div>Standard: NIST FIPS 203/204/205</div>
            <div>Generated: {formatDate(new Date())}</div>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-300 grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
          <div>
            <span className="text-gray-600">Target:</span> <strong>{scan.repo}</strong>
          </div>
          <div>
            <span className="text-gray-600">Scan ID:</span> {scan.id}
          </div>
          <div>
            <span className="text-gray-600">Files Scanned:</span> {scan.filesScanned}
          </div>
          <div>
            <span className="text-gray-600">Duration:</span> {formatDuration(scan.durationMs)}
          </div>
        </div>
      </div>

      {/* Summary Box */}
      <div className="border border-black p-4 mb-6 grid grid-cols-3 gap-4">
        <div>
          <div className="font-mono text-[10px] uppercase text-gray-600">
            Quantum Exposure Score
          </div>
          <div className="text-3xl font-bold font-mono mt-1">
            {score} <span className="text-sm font-normal text-gray-600">/ 100</span>
          </div>
        </div>
        <div className="col-span-2">
          <div className="font-mono text-[10px] uppercase text-gray-600 mb-1">
            Finding Distribution ({summary.total} Total)
          </div>
          <div className="flex items-center gap-4 font-mono text-[11px]">
            <div>Critical: <strong>{summary.critical}</strong></div>
            <div>High: <strong>{summary.high}</strong></div>
            <div>Medium: <strong>{summary.medium}</strong></div>
            <div>Low: <strong>{summary.low}</strong></div>
          </div>
          <p className="mt-2 text-[10px] text-gray-600 leading-normal font-sans">
            Disclaimer: Static pattern matches represent potential exposure requiring manual engineering validation. The scanner does not alter source code or evaluate binary runtime behavior.
          </p>
        </div>
      </div>

      {/* Findings Listing */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold font-mono uppercase tracking-wider border-b border-black pb-1">
          Detailed Cryptographic Findings Inventory
        </h2>

        {findings.length === 0 ? (
          <div className="py-6 text-center font-mono text-gray-600">
            No quantum-vulnerable cryptographic patterns detected in scanned files.
          </div>
        ) : (
          <table className="w-full text-left border-collapse border border-black font-mono text-[11px]">
            <thead>
              <tr className="bg-gray-100 border-b border-black">
                <th className="p-2 border-r border-black w-24">Severity</th>
                <th className="p-2 border-r border-black w-28">Algorithm</th>
                <th className="p-2 border-r border-black w-32">Role</th>
                <th className="p-2 border-r border-black">File : Line</th>
                <th className="p-2 w-32">NIST PQC Target</th>
              </tr>
            </thead>
            <tbody>
              {findings.map((f, idx) => (
                <React.Fragment key={f.id}>
                  <tr className="border-t border-black bg-white">
                    <td className="p-2 border-r border-black font-bold uppercase">
                      {f.severity}
                    </td>
                    <td className="p-2 border-r border-black font-semibold">
                      {f.algorithm}
                    </td>
                    <td className="p-2 border-r border-black capitalize">
                      {f.role}
                    </td>
                    <td className="p-2 border-r border-black">
                      {f.file}:{f.line}
                    </td>
                    <td className="p-2 font-bold">
                      {f.recommendation?.target || "—"}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400 bg-gray-50 text-[10px] font-sans">
                    <td colSpan={5} className="p-2 text-gray-800 leading-relaxed">
                      <strong>Rationale:</strong> {f.explanation}
                      <br />
                      <strong>Guidance:</strong> {f.recommendation?.note}
                    </td>
                  </tr>
                </React.Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Sign-off / Academic Credits */}
      <div className="mt-8 pt-6 border-t border-black grid grid-cols-2 gap-4 font-mono text-[10px] text-gray-700">
        <div>
          <div>Project Guide: Mr. V. R. Jaiswal</div>
          <div>Project Reviewers: Dr. G. P. Potdar, Mrs. R. A. Karnavat</div>
        </div>
        <div className="text-right">
          <div>Team: Indrajit Shewale (43366), Kalpesh Shirsath (43368)</div>
          <div>Kartik Sirsilla (43369), Rajvardhan Tipugade (43375)</div>
        </div>
      </div>
    </div>
  );
}
