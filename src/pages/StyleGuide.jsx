import React, { useState } from "react";
import { Button } from "../components/Button.jsx";
import { Input } from "../components/Input.jsx";
import { Badge } from "../components/Badge.jsx";
import { SeverityMarker } from "../components/SeverityMarker.jsx";
import { RiskMeter } from "../components/RiskMeter.jsx";
import { StackedBar } from "../components/StackedBar.jsx";
import { CodeBlock } from "../components/CodeBlock.jsx";
import { Table } from "../components/Table.jsx";
import { Icon } from "../components/Icon.jsx";

export function StyleGuide() {
  const [testInput, setTestInput] = useState("github.com/torvalds/linux");
  const [errorInput, setErrorInput] = useState("https://invalid-url.com");

  const sampleSnippet = {
    startLine: 40,
    lines: [
      "def initiate_rsa_handshake():",
      "    # Generating legacy RSA key without PQC padding",
      "    key = rsa.generate_private_key(public_exponent=65537, key_size=1024)",
      "    return key.sign(b'auth_handshake')",
      "    # Return generated signature",
    ],
  };

  const sampleFindings = [
    {
      id: "demo-01",
      severity: "critical",
      algorithm: "RSA-1024",
      role: "signature",
      file: "services/auth/crypto.py",
      line: 42,
      detectedBy: "regex+ast",
      language: "python",
      snippet: sampleSnippet,
      explanation: "Modulus length 1024 is breakable via Shor's algorithm.",
      recommendation: { target: "ML-DSA", note: "Upgrade to ML-DSA-65." },
    },
    {
      id: "demo-02",
      severity: "high",
      algorithm: "ECDH",
      role: "key exchange",
      file: "services/network/tls.java",
      line: 88,
      detectedBy: "regex+ast",
      language: "java",
      snippet: sampleSnippet,
      explanation: "Elliptic curve discrete log is quantum vulnerable.",
      recommendation: { target: "ML-KEM", note: "Upgrade to ML-KEM-768." },
    },
    {
      id: "demo-03",
      severity: "medium",
      algorithm: "DESede",
      role: "symmetric encryption",
      file: "services/storage/vault.java",
      line: 15,
      detectedBy: "regex",
      language: "java",
      snippet: sampleSnippet,
      explanation: "Triple-DES effective key space halved by Grover's algorithm.",
      recommendation: { target: "AES-256-GCM", note: "Use AES-256-GCM." },
    },
    {
      id: "demo-04",
      severity: "low",
      algorithm: "SHA-1",
      role: "hashing",
      file: "services/utils/hash.py",
      line: 23,
      detectedBy: "regex",
      language: "python",
      snippet: sampleSnippet,
      explanation: "Deprecated hash algorithm; collision risk.",
      recommendation: { target: "SHA-256/SHA-3", note: "Use SHA-256." },
    },
  ];

  const [selectedDemo, setSelectedDemo] = useState(sampleFindings[0]);

  return (
    <div className="max-w-container mx-auto px-4 py-8 space-y-10 text-left">
      {/* Header */}
      <div className="border-b border-rule-strong pb-4">
        <div className="font-mono text-xs uppercase tracking-wider text-teal font-semibold">
          00 DESIGN SYSTEM SPECIFICATION
        </div>
        <h1 className="text-2xl font-bold font-sans text-ink mt-1">
          Component Styleguide & Token Living Document
        </h1>
        <p className="text-sm text-ink-muted mt-1 max-w-2xl">
          Designed for the B.E. final-year project at PICT Pune. Visual language modeled after engineering manuals, paper archives, and laboratory test notebooks.
        </p>
      </div>

      {/* 01 Tokens & Colors */}
      <section className="space-y-3">
        <div className="font-mono text-xs uppercase tracking-[0.04em] text-ink font-semibold flex items-center gap-2">
          <span className="text-teal">01</span>
          <span>Color & Surface Palette</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 text-xs font-mono">
          <div className="p-3 bg-paper-canvas border border-rule-subtle rounded-[2px]">
            <div className="w-full h-8 bg-paper-canvas border border-rule-subtle mb-2"></div>
            <div className="font-bold text-ink">#F3F0E8</div>
            <div className="text-[10px] text-ink-muted">Paper Canvas</div>
          </div>
          <div className="p-3 bg-paper-surface border border-rule-subtle rounded-[2px]">
            <div className="w-full h-8 bg-paper-surface border border-rule-subtle mb-2"></div>
            <div className="font-bold text-ink">#FBF9F4</div>
            <div className="text-[10px] text-ink-muted">Card Surface</div>
          </div>
          <div className="p-3 bg-paper-sunken border border-rule-subtle rounded-[2px]">
            <div className="w-full h-8 bg-paper-sunken border border-rule-subtle mb-2"></div>
            <div className="font-bold text-ink">#E9E5DA</div>
            <div className="text-[10px] text-ink-muted">Sunken / Gutter</div>
          </div>
          <div className="p-3 bg-paper-surface border border-rule-subtle rounded-[2px]">
            <div className="w-full h-8 bg-ink mb-2"></div>
            <div className="font-bold text-ink">#1C2024</div>
            <div className="text-[10px] text-ink-muted">Ink (Text)</div>
          </div>
          <div className="p-3 bg-paper-surface border border-rule-subtle rounded-[2px]">
            <div className="w-full h-8 bg-teal mb-2"></div>
            <div className="font-bold text-ink">#0E5A52</div>
            <div className="text-[10px] text-ink-muted">Deep Teal Accent</div>
          </div>
          <div className="p-3 bg-paper-surface border border-rule-subtle rounded-[2px]">
            <div className="w-full h-8 bg-teal-tint border border-teal/20 mb-2"></div>
            <div className="font-bold text-ink">#DCE9E6</div>
            <div className="text-[10px] text-ink-muted">Teal Tint</div>
          </div>
        </div>

        {/* Severity Colors */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono pt-2">
          <div className="p-3 bg-sev-critbg border border-sev-critical/30 rounded-[2px]">
            <div className="w-full h-6 bg-sev-critical mb-1.5"></div>
            <div className="font-bold text-sev-critical">CRITICAL #A12A2A</div>
            <div className="text-[10px] text-sev-critical/80">Shor Vulnerable (RSA &lt; 2048)</div>
          </div>
          <div className="p-3 bg-sev-highbg border border-sev-high/30 rounded-[2px]">
            <div className="w-full h-6 bg-sev-high mb-1.5"></div>
            <div className="font-bold text-sev-high">HIGH #C4621A</div>
            <div className="text-[10px] text-sev-high/80">Quantum Exposed (ECC/ECDSA)</div>
          </div>
          <div className="p-3 bg-sev-medbg border border-sev-medium/30 rounded-[2px]">
            <div className="w-full h-6 bg-sev-medium mb-1.5"></div>
            <div className="font-bold text-sev-medium">MEDIUM #A88A12</div>
            <div className="text-[10px] text-sev-medium/80">Grover Weakened (3DES)</div>
          </div>
          <div className="p-3 bg-sev-lowbg border border-sev-low/30 rounded-[2px]">
            <div className="w-full h-6 bg-sev-low mb-1.5"></div>
            <div className="font-bold text-sev-low">LOW #3F7D4E</div>
            <div className="text-[10px] text-sev-low/80">Legacy Digest (SHA-1/MD5)</div>
          </div>
        </div>
      </section>

      {/* 02 Buttons */}
      <section className="space-y-3">
        <div className="font-mono text-xs uppercase tracking-[0.04em] text-ink font-semibold flex items-center gap-2">
          <span className="text-teal">02</span>
          <span>Button Variants & States (Exact 40px, 2px radius, no pills)</span>
        </div>
        <div className="p-5 bg-paper-surface border border-rule-subtle rounded-[2px] space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="primary">Primary Action</Button>
            <Button variant="primary" icon={<Icon name="upload" />}>
              Upload Source ZIP
            </Button>
            <Button variant="secondary">Secondary Action</Button>
            <Button variant="secondary" icon={<Icon name="download" />}>
              Download JSON
            </Button>
            <Button variant="ghost">Ghost Link Button</Button>
            <Button variant="primary" disabled>
              Disabled Primary
            </Button>
            <Button variant="secondary" disabled>
              Disabled Secondary
            </Button>
          </div>
        </div>
      </section>

      {/* 03 Form Controls & Inputs */}
      <section className="space-y-3">
        <div className="font-mono text-xs uppercase tracking-[0.04em] text-ink font-semibold flex items-center gap-2">
          <span className="text-teal">03</span>
          <span>Inputs & Validation</span>
        </div>
        <div className="p-5 bg-paper-surface border border-rule-subtle rounded-[2px] grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="GitHub Repository URL (Valid)"
            value={testInput}
            onChange={(e) => setTestInput(e.target.value)}
            isMono
            prefix="https://"
            helperText="Format: github.com/owner/repository"
          />
          <Input
            label="Repository URL with Error"
            value={errorInput}
            onChange={(e) => setErrorInput(e.target.value)}
            isMono
            error="Invalid host. Must be a public github.com/owner/repo URL."
          />
        </div>
      </section>

      {/* 04 Badges & Severity Markers */}
      <section className="space-y-3">
        <div className="font-mono text-xs uppercase tracking-[0.04em] text-ink font-semibold flex items-center gap-2">
          <span className="text-teal">04</span>
          <span>Badges & Accessible Severity Markers</span>
        </div>
        <div className="p-5 bg-paper-surface border border-rule-subtle rounded-[2px] space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <SeverityMarker severity="critical" />
            <SeverityMarker severity="high" />
            <SeverityMarker severity="medium" />
            <SeverityMarker severity="low" />
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-rule-subtle">
            <Badge variant="teal">ML-KEM (FIPS 203)</Badge>
            <Badge variant="teal">ML-DSA (FIPS 204)</Badge>
            <Badge variant="neutral">Python</Badge>
            <Badge variant="neutral">Java</Badge>
            <Badge variant="planned">JavaScript (Planned)</Badge>
            <Badge variant="planned">Go (Planned)</Badge>
            <Badge variant="outline">AST + Regex</Badge>
          </div>
        </div>
      </section>

      {/* 05 Charts: Risk Meter & Stacked Bar */}
      <section className="space-y-3">
        <div className="font-mono text-xs uppercase tracking-[0.04em] text-ink font-semibold flex items-center gap-2">
          <span className="text-teal">05</span>
          <span>Pure SVG & CSS Visualizations (No chart library)</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 bg-paper-surface border border-rule-subtle rounded-[2px] flex flex-col items-center">
            <div className="font-mono text-xs text-ink-muted mb-2">Score 84 (Critical)</div>
            <RiskMeter score={84} />
          </div>
          <div className="p-5 bg-paper-surface border border-rule-subtle rounded-[2px] flex flex-col items-center">
            <div className="font-mono text-xs text-ink-muted mb-2">Score 42 (Elevated)</div>
            <RiskMeter score={42} />
          </div>
          <div className="p-5 bg-paper-surface border border-rule-subtle rounded-[2px] flex flex-col justify-between">
            <div>
              <div className="font-mono text-xs text-ink-muted mb-3">Severity Distribution Bar</div>
              <StackedBar
                summary={{ critical: 4, high: 9, medium: 5, low: 3, total: 21 }}
                height={16}
                showLegend={true}
              />
            </div>
            <div className="mt-4 pt-3 border-t border-rule-subtle text-xs text-ink-muted font-mono">
              Formula: min(100, 18×crit + 9×high + 4×med + 1×low)
            </div>
          </div>
        </div>
      </section>

      {/* 06 Code Viewer */}
      <section className="space-y-3">
        <div className="font-mono text-xs uppercase tracking-[0.04em] text-ink font-semibold flex items-center gap-2">
          <span className="text-teal">06</span>
          <span>Code Block (Dark Ink #1C2024, Line Gutter, Severity Left Bar)</span>
        </div>
        <CodeBlock
          snippet={sampleSnippet}
          highlightLine={42}
          severity="critical"
          filePath="services/payment/crypto_signer.py"
          language="python"
        />
      </section>

      {/* 07 Findings Table */}
      <section className="space-y-3">
        <div className="font-mono text-xs uppercase tracking-[0.04em] text-ink font-semibold flex items-center gap-2">
          <span className="text-teal">07</span>
          <span>Findings Table (Dense 1px borders, active row accent indicator)</span>
        </div>
        <Table
          findings={sampleFindings}
          selectedFinding={selectedDemo}
          onSelectFinding={(f) => setSelectedDemo(f)}
        />
      </section>
    </div>
  );
}
