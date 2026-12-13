import React from "react";
import { Badge } from "../components/Badge.jsx";
import { Icon } from "../components/Icon.jsx";

export function About() {
  const teamMembers = [
    { name: "Indrajit Shewale", roll: "43366", role: "Detection Engine & AST Traversal" },
    { name: "Kalpesh Shirsath", roll: "43368", role: "Knowledge Base & PQC Rule Mappings" },
    { name: "Kartik Sirsilla", roll: "43369", role: "Input Routing & Repository Parser" },
    { name: "Rajvardhan Tipugade", roll: "43375", role: "Frontend Architecture & Report UI" },
  ];

  const surveySections = [
    {
      id: "RQ1 / Sec III",
      title: "Quantum Threats and PQC Foundations",
      focus: "Shor's algorithm impact on RSA/ECC/DH; Grover's algorithm halving symmetric security; Harvest-Now, Decrypt-Later (HNDL) risk windows.",
    },
    {
      id: "Sec III-B",
      title: "Standards and Library Readiness (NIST FIPS 203/204/205)",
      focus: "August 2024 standards: ML-KEM (lattice key encapsulation), ML-DSA (lattice signatures), SLH-DSA (stateless hash signatures). Library adoption lag.",
    },
    {
      id: "Sec III-C",
      title: "Cryptographic Inventory and Migration Planning",
      focus: "Software Bill of Materials (SBOM) & Cryptographic Bill of Materials (CBOM). Discovery as prerequisite for crypto-agility.",
    },
    {
      id: "Sec IV-A",
      title: "Static Code Analysis for Cryptographic Detection",
      focus: "Review of CryptoLint, CrySL, and CryptoGuard. Crucial distinction: finding API misuse vs detecting quantum algorithm exposure.",
    },
    {
      id: "Sec IV-C",
      title: "Regular Expressions and Abstract Syntax Tree (AST) Analysis",
      focus: "Why regex alone yields noisy alerts in comments; how AST syntax nodes filter false positives and locate exact callable methods.",
    },
    {
      id: "Sec VI / VIII",
      title: "Synthesis of Research Gaps & Proposed Scanner Direction",
      focus: "Building a lightweight, source-level scanner combining regex and AST parsing to output actionable PQC migration reports without requiring binary compilation.",
    },
  ];

  return (
    <div className="max-w-container mx-auto px-4 py-8 space-y-12 text-left">
      {/* Academic Header */}
      <div className="border-b border-rule-strong pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="teal">B.E. PROJECT 2026–27</Badge>
          <span className="text-rule-subtle">|</span>
          <span className="font-mono text-xs text-ink-muted">
            Pune Institute of Computer Technology (PICT), Pune
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-sans text-ink mt-2">
          Quantum-Readiness Code Scanner for Legacy Systems
        </h1>
        <p className="text-xs sm:text-sm text-ink-muted mt-1 max-w-3xl leading-relaxed">
          A static analysis system designed to discover classical cryptographic primitives (RSA, ECC, Diffie-Hellman, 3DES, SHA-1) in legacy software and generate structured migration guidance aligned with NIST post-quantum standards.
        </p>
      </div>

      {/* 01 Architectural Pipeline Diagram (Plain SVG) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-rule-subtle pb-2">
          <div className="font-mono text-xs uppercase tracking-[0.04em] font-semibold text-ink flex items-center gap-2">
            <span className="text-teal">01</span>
            <span>System Architecture Overview</span>
          </div>
          <span className="font-mono text-xs text-ink-muted">6-Stage Static Analysis Pipeline</span>
        </div>

        <div className="p-6 bg-paper-surface border border-rule-subtle rounded-[2px] overflow-x-auto">
          <svg
            viewBox="0 0 960 260"
            className="w-full min-w-[800px] h-auto select-none font-mono"
            role="img"
            aria-label="6-Stage System Architecture Diagram: Input Handler, Language Router, Detection Engine, Knowledge Base, Finding Aggregator, Report Generator"
          >
            {/* Stage 1: Input Handler */}
            <g transform="translate(10, 20)">
              <rect width="135" height="180" fill="#FBF9F4" stroke="#1C2024" strokeWidth="1.5" rx="2" />
              <rect width="135" height="32" fill="#E9E5DA" stroke="#1C2024" strokeWidth="1.5" rx="2" />
              <text x="67" y="21" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1C2024">
                1. Input Handler
              </text>
              <text x="67" y="75" textAnchor="middle" fontSize="10" fill="#1C2024">
                GitHub Repo URL
              </text>
              <line x1="20" y1="90" x2="115" y2="90" stroke="#CFC9BA" strokeWidth="1" strokeDasharray="3 3" />
              <text x="67" y="110" textAnchor="middle" fontSize="10" fill="#1C2024">
                ZIP Archive
              </text>
              <rect x="15" y="135" width="105" height="40" fill="#DCE9E6" stroke="#0E5A52" strokeWidth="1" rx="2" />
              <text x="67" y="152" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0E5A52">
                Extract & Enumerate
              </text>
              <text x="67" y="165" textAnchor="middle" fontSize="8" fill="#0E5A52">
                File Tree Filter
              </text>
            </g>

            {/* Arrow 1 -> 2 */}
            <path d="M145 110 L170 110" stroke="#0E5A52" strokeWidth="2" markerEnd="url(#arrow)" />

            {/* Stage 2: Language Router */}
            <g transform="translate(170, 20)">
              <rect width="135" height="180" fill="#FBF9F4" stroke="#1C2024" strokeWidth="1.5" rx="2" />
              <rect width="135" height="32" fill="#E9E5DA" stroke="#1C2024" strokeWidth="1.5" rx="2" />
              <text x="67" y="21" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1C2024">
                2. Language Router
              </text>
              <rect x="15" y="48" width="105" height="26" fill="#F3F0E8" stroke="#CFC9BA" strokeWidth="1" rx="2" />
              <text x="67" y="65" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1C2024">
                Python (.py)
              </text>
              <rect x="15" y="82" width="105" height="26" fill="#F3F0E8" stroke="#CFC9BA" strokeWidth="1" rx="2" />
              <text x="67" y="99" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1C2024">
                Java (.java)
              </text>
              <rect x="15" y="116" width="105" height="24" fill="#E9E5DA" stroke="#CFC9BA" strokeWidth="1" strokeDasharray="2 2" rx="2" />
              <text x="67" y="132" textAnchor="middle" fontSize="9" fill="#5E6670">
                JS / Go (Planned)
              </text>
              <text x="67" y="165" textAnchor="middle" fontSize="9" fill="#5E6670">
                Route to Parsers
              </text>
            </g>

            {/* Arrow 2 -> 3 */}
            <path d="M305 110 L330 110" stroke="#0E5A52" strokeWidth="2" />

            {/* Stage 3: Detection Engine (Dual-layer) */}
            <g transform="translate(330, 20)">
              <rect width="150" height="180" fill="#FBF9F4" stroke="#1C2024" strokeWidth="1.5" rx="2" />
              <rect width="150" height="32" fill="#E9E5DA" stroke="#1C2024" strokeWidth="1.5" rx="2" />
              <text x="75" y="21" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1C2024">
                3. Detection Engine
              </text>
              <rect x="12" y="48" width="126" height="48" fill="#F3F0E8" stroke="#CFC9BA" strokeWidth="1" rx="2" />
              <text x="75" y="66" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#1C2024">
                Layer 1: Regex Rules
              </text>
              <text x="75" y="82" textAnchor="middle" fontSize="8" fill="#5E6670">
                Imports & API Keywords
              </text>
              <rect x="12" y="105" width="126" height="52" fill="#DCE9E6" stroke="#0E5A52" strokeWidth="1" rx="2" />
              <text x="75" y="123" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0E5A52">
                Layer 2: AST Traversal
              </text>
              <text x="75" y="138" textAnchor="middle" fontSize="8" fill="#0E5A52">
                Call Node Verification
              </text>
              <text x="75" y="150" textAnchor="middle" fontSize="8" fill="#0E5A52">
                (Filters comments)
              </text>
            </g>

            {/* Arrow 3 -> 4 */}
            <path d="M480 110 L505 110" stroke="#0E5A52" strokeWidth="2" />

            {/* Stage 4: Knowledge Base */}
            <g transform="translate(505, 20)">
              <rect width="135" height="180" fill="#FBF9F4" stroke="#1C2024" strokeWidth="1.5" rx="2" />
              <rect width="135" height="32" fill="#E9E5DA" stroke="#1C2024" strokeWidth="1.5" rx="2" />
              <text x="67" y="21" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1C2024">
                4. Knowledge Base
              </text>
              <text x="67" y="55" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#1C2024">
                Quantum Hardness
              </text>
              <text x="67" y="70" textAnchor="middle" fontSize="8" fill="#5E6670">
                Shor (RSA/ECC)
              </text>
              <text x="67" y="85" textAnchor="middle" fontSize="8" fill="#5E6670">
                Grover (Symmetric)
              </text>
              <line x1="20" y1="100" x2="115" y2="100" stroke="#CFC9BA" strokeWidth="1" />
              <text x="67" y="120" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0E5A52">
                NIST FIPS Mappings
              </text>
              <text x="67" y="135" textAnchor="middle" fontSize="8" fill="#1C2024">
                ML-KEM • ML-DSA
              </text>
              <text x="67" y="148" textAnchor="middle" fontSize="8" fill="#1C2024">
                SLH-DSA • AES-256
              </text>
            </g>

            {/* Arrow 4 -> 5 */}
            <path d="M640 110 L665 110" stroke="#0E5A52" strokeWidth="2" />

            {/* Stage 5: Finding Aggregator */}
            <g transform="translate(665, 20)">
              <rect width="135" height="180" fill="#FBF9F4" stroke="#1C2024" strokeWidth="1.5" rx="2" />
              <rect width="135" height="32" fill="#E9E5DA" stroke="#1C2024" strokeWidth="1.5" rx="2" />
              <text x="67" y="21" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1C2024">
                5. Aggregator
              </text>
              <text x="67" y="60" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#1C2024">
                Deduplication
              </text>
              <text x="67" y="78" textAnchor="middle" fontSize="8" fill="#5E6670">
                Collate across files
              </text>
              <text x="67" y="105" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#1C2024">
                Severity Rating
              </text>
              <text x="67" y="122" textAnchor="middle" fontSize="8" fill="#5E6670">
                Critical, High, Med, Low
              </text>
              <text x="67" y="150" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#1C2024">
                Context Extraction
              </text>
              <text x="67" y="165" textAnchor="middle" fontSize="8" fill="#5E6670">
                Source Snippet Slice
              </text>
            </g>

            {/* Arrow 5 -> 6 */}
            <path d="M800 110 L825 110" stroke="#0E5A52" strokeWidth="2" />

            {/* Stage 6: Report Generator */}
            <g transform="translate(825, 20)">
              <rect width="125" height="180" fill="#FBF9F4" stroke="#1C2024" strokeWidth="1.5" rx="2" />
              <rect width="125" height="32" fill="#0E5A52" stroke="#1C2024" strokeWidth="1.5" rx="2" />
              <text x="62" y="21" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#FBF9F4">
                6. Report Generator
              </text>
              <text x="62" y="60" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#1C2024">
                Exposure Score
              </text>
              <text x="62" y="75" textAnchor="middle" fontSize="8" fill="#5E6670">
                0–100 Weighted Index
              </text>
              <text x="62" y="100" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#1C2024">
                Interactive UI
              </text>
              <text x="62" y="115" textAnchor="middle" fontSize="8" fill="#5E6670">
                Code Inspector Drawer
              </text>
              <text x="62" y="140" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#1C2024">
                Data Export
              </text>
              <text x="62" y="155" textAnchor="middle" fontSize="8" fill="#5E6670">
                JSON • Clean Printout
              </text>
            </g>

            {/* Flow line below */}
            <path d="M77 205 L77 235 L887 235 L887 205" fill="none" stroke="#CFC9BA" strokeWidth="1" strokeDasharray="4 4" />
            <text x="480" y="248" textAnchor="middle" fontSize="10" fill="#5E6670">
              Decoupled API Contract (scanApi.js) • Seamless FastAPI Backend Integration
            </text>
          </svg>
        </div>
      </section>

      {/* 02 Project Credits (Team, Guide, Reviewers) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-rule-subtle pb-2">
          <div className="font-mono text-xs uppercase tracking-[0.04em] font-semibold text-ink flex items-center gap-2">
            <span className="text-teal">02</span>
            <span>Project Contributors & Mentorship</span>
          </div>
          <span className="font-mono text-xs text-ink-muted">Academic Year 2026–2027</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Team Members */}
          <div className="bg-paper-surface border border-rule-subtle p-5 rounded-[2px] space-y-3">
            <div className="font-mono text-xs uppercase font-bold text-ink">
              Student Project Team (B.E. Information Technology)
            </div>
            <div className="divide-y divide-rule-subtle">
              {teamMembers.map((m) => (
                <div key={m.roll} className="py-2.5 flex items-start justify-between font-mono text-xs">
                  <div>
                    <div className="font-bold text-ink">{m.name}</div>
                    <div className="text-ink-muted text-[11px] font-sans mt-0.5">{m.role}</div>
                  </div>
                  <Badge variant="neutral" size="sm">
                    Roll: {m.roll}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Guide & College */}
          <div className="bg-paper-surface border border-rule-subtle p-5 rounded-[2px] space-y-4">
            <div className="space-y-2">
              <div className="font-mono text-xs uppercase font-bold text-ink">
                Project Guide
              </div>
              <div className="p-3 bg-paper-canvas border border-rule-subtle rounded-[2px] font-mono text-xs">
                <div className="font-bold text-ink text-sm">Mr. V. R. Jaiswal</div>
                <div className="text-ink-muted text-[11px] font-sans">
                  Department of Information Technology, PICT Pune
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-xs uppercase font-bold text-ink">
                Project Reviewers
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                <div className="p-2.5 bg-paper-canvas border border-rule-subtle rounded-[2px]">
                  <div className="font-bold text-ink">Dr. Girish P. Potdar</div>
                  <div className="text-[10px] text-ink-muted font-sans">Project Reviewer</div>
                </div>
                <div className="p-2.5 bg-paper-canvas border border-rule-subtle rounded-[2px]">
                  <div className="font-bold text-ink">Mrs. Rachna A. Karnavat</div>
                  <div className="text-[10px] text-ink-muted font-sans">Project Reviewer</div>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-rule-subtle font-mono text-[11px] text-ink-muted">
              <div>Society for Computer Technology & Research's</div>
              <div className="font-bold text-ink">PUNE INSTITUTE OF COMPUTER TECHNOLOGY</div>
              <div>Survey No. 27, Pune-Satara Road, Dhankawadi, Pune - 411043</div>
            </div>
          </div>
        </div>
      </section>

      {/* 03 Literature Survey Reference Sections */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-rule-subtle pb-2">
          <div className="font-mono text-xs uppercase tracking-[0.04em] font-semibold text-ink flex items-center gap-2">
            <span className="text-teal">03</span>
            <span>Literature Survey Structure (Research Foundations)</span>
          </div>
          <span className="font-mono text-xs text-ink-muted">Survey Paper Mapping</span>
        </div>

        <div className="bg-paper-surface border border-rule-subtle rounded-[2px] divide-y divide-rule-subtle">
          {surveySections.map((sec) => (
            <div key={sec.id} className="p-4 flex flex-col md:flex-row md:items-start gap-3 text-left">
              <div className="md:w-36 flex-shrink-0">
                <Badge variant="teal" size="sm">
                  {sec.id}
                </Badge>
              </div>
              <div className="space-y-1">
                <div className="font-mono text-xs font-bold text-ink uppercase">
                  {sec.title}
                </div>
                <p className="text-xs text-ink-muted font-sans leading-relaxed">
                  {sec.focus}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 04 Planned Empirical Evaluation Note */}
      <section className="p-5 bg-paper-sunken border border-rule-subtle rounded-[2px] text-xs space-y-2">
        <div className="font-mono text-xs font-bold text-ink uppercase flex items-center gap-1.5">
          <Icon name="info" size={14} className="text-teal" />
          <span>Evaluation Roadmap (Semester 2 Planned Work)</span>
        </div>
        <p className="text-ink leading-relaxed">
          The completed backend engine will be benchmarked on a curated sample of <strong>50–100 open-source repositories</strong> across Python and Java to evaluate detection precision, false-positive suppression via AST traversal, and run time per thousand lines of code. This frontend delivers the complete operator interface and data contracts for that evaluation phase.
        </p>
      </section>
    </div>
  );
}
