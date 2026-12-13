import { mockFindingsScan1 } from "./findings.js";

/**
 * Scan data contract:
 * {
 *   id, repo, source: "github" | "zip",
 *   startedAt, durationMs, filesScanned,
 *   languages: string[],
 *   status: "running" | "done" | "failed",
 *   error?: string
 * }
 */
export const mockScans = [
  {
    id: "scan-payments-pyjava",
    repo: "pict-pqc/payments-crypto-gateway",
    source: "github",
    startedAt: "2026-10-23T14:32:00Z",
    durationMs: 8420,
    filesScanned: 48,
    languages: ["Python", "Java"],
    status: "done",
    findings: mockFindingsScan1,
  },
  {
    id: "scan-clean-microservice",
    repo: "pict-pqc/modern-aes-vault",
    source: "zip",
    startedAt: "2026-10-24T08:15:00Z",
    durationMs: 4120,
    filesScanned: 32,
    languages: ["Java"],
    status: "done",
    findings: [],
  },
  {
    id: "scan-corrupt-archive",
    repo: "legacy-core-banking-v1.zip",
    source: "zip",
    startedAt: "2026-10-24T09:10:00Z",
    durationMs: 950,
    filesScanned: 0,
    languages: [],
    status: "failed",
    error: "Archive extraction failed: malformed ZIP central directory header (code 0x02). No parseable Python or Java source files discovered.",
    findings: [],
  },
];
