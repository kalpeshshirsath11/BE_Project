# Quantum-Readiness Code Scanner for Legacy Systems
**Department of Information Technology, Pune Institute of Computer Technology (PICT), Pune**  
**Final Year B.E. Project (2026–2027)**  
*Team:* Indrajit Shewale (43366), Kalpesh Shirsath (43368), Kartik Sirsilla (43369), Rajvardhan Tipugade (43375)  
*Project Guide:* Mr. V. R. Jaiswal  
*Project Reviewers:* Dr. Girish P. Potdar, Mrs. Rachna A. Karnavat  

---

## 1. Overview & Problem Context

Progress toward Cryptographically Relevant Quantum Computers (CRQCs) poses a fundamental threat to classical public-key cryptography. Shor's algorithm solves prime factorization and discrete logarithms in polynomial time, weakening RSA, Finite-Field Diffie-Hellman, and Elliptic-Curve Cryptography (ECC/ECDSA/ECDH). Furthermore, adversaries execute **Harvest-Now, Decrypt-Later (HNDL)** attacks by archiving encrypted communications today to decrypt them once capable quantum hardware arrives.

In August 2024, NIST released three standardized post-quantum cryptography (PQC) algorithms:
- **FIPS 203**: ML-KEM (Module-Lattice-Based Key-Encapsulation Mechanism)
- **FIPS 204**: ML-DSA (Module-Lattice-Based Digital Signature Standard)
- **FIPS 205**: SLH-DSA (Stateless Hash-Based Digital Signature Standard)

Organizations cannot migrate to these algorithms without visibility into where legacy cryptographic algorithms are called. This tool provides a static code scanner that locates quantum-vulnerable cryptography in Python and Java source code and outputs an actionable cryptographic inventory with PQC migration recommendations.

> **Wording & Scope Rule:** The scanner identifies *potential findings*. Detected patterns are not confirmed exploits. The tool does not modify source code, scan compiled binaries, or analyze runtime behavior.

---

## 2. Running Locally

### Prerequisites
- Node.js (v18+ recommended; tested on v22.13.0)
- npm (v9+)
- Python 3.11+ (tested on v3.13.5) & `git`

### Installation
```bash
npm install
python -m pip install -r backend/requirements.txt
```

### Start Backend & Frontend (2 terminals)
```bash
# Terminal 1: FastAPI static analysis engine on http://127.0.0.1:8000
npm run backend

# Terminal 2: Vite React UI on http://localhost:5173 (proxies /api -> :8000)
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### Run Tests
```bash
# Frontend tests (Vitest)
npm test

# Backend tests (pytest)
python -m pytest backend/tests -v
```

### Production Build
```bash
npm run build
```

---

## 3. Application Routes

| Path | Purpose |
| :--- | :--- |
| `/` | Scan launcher (GitHub URL & ZIP upload), student problem explanation, recent scan log |
| `/scan/:id/progress` | Stepped 6-stage vertical pipeline with elapsed timers and cancel control |
| `/report/:id` | Quantum risk dashboard (gauge, distribution bar, breakdown, findings table & code inspector drawer) |
| `/report/:id/print` | Clean, black-and-white print-optimized inventory report |
| `/about` | Technical architecture diagram (SVG), PICT team & guide credits, and literature survey mapping |
| `/styleguide` | Living design system guide showcasing tokens, buttons, inputs, markers, and code viewers |

---

## 4. Folder Structure

```
d:/Yash/BEPROJECT/
├── index.html                 # HTML shell with meta tags & local title
├── vite.config.js             # Vite configuration
├── tailwind.config.js         # Design tokens (warm paper, ink, teal, severity colors)
├── postcss.config.js          # PostCSS configuration
├── package.json               # Scripts (dev, build, test) and dependencies
├── README.md                  # System documentation
├── tests/
│   ├── riskScore.test.js      # Vitest tests for pure risk score calculation
│   └── filters.test.js        # Vitest tests for filter, search, sort, and summary logic
└── src/
    ├── main.jsx               # React DOM entry point
    ├── App.jsx                # Router and layout configuration
    ├── index.css              # Global styles, reset, focus rings, print stylesheet
    ├── styles/
    │   └── tokens.css         # CSS variables & local @fontsource imports
    ├── api/
    │   └── scanApi.js         # ⭐ DATA ACCESS LAYER (Replace for FastAPI backend)
    ├── mock/
    │   ├── scans.js           # 3 mock scans (Payment gateway, Clean scan, Failed archive)
    │   └── findings.js        # 21 realistic Java & Python cryptographic findings
    ├── lib/
    │   ├── riskScore.js       # Pure function: min(100, 18*crit + 9*high + 4*med + 1*low)
    │   ├── filters.js         # Multi-criteria filtering, sorting, and severity counts
    │   └── format.js          # Technical formatting (dates, durations, bytes)
    ├── components/
    │   ├── Icon.jsx           # 12 hand-drawn 16x16 inline SVG icons (1.5px stroke, square caps)
    │   ├── Button.jsx         # 3 variants (primary, secondary, ghost) at 40px height & 2px radius
    │   ├── Input.jsx          # Input with mono URL mode, prefix, and inline error validation
    │   ├── Tabs.jsx           # Dual tab selector (GitHub URL vs ZIP)
    │   ├── Badge.jsx          # Rectangular mono uppercase badges
    │   ├── SeverityMarker.jsx # Accessible marker combining glyph (●, ◆, ▲, ■) and text label
    │   ├── RiskMeter.jsx      # Pure SVG 0-100 risk dial with needle & calibrated ticks
    │   ├── StackedBar.jsx     # Pure CSS/SVG horizontal severity distribution bar
    │   ├── Table.jsx          # 15-row paginated table with sorting and selected row border
    │   ├── DetailPanel.jsx    # Accessible sliding right inspector drawer (not a modal)
    │   ├── CodeBlock.jsx      # Warm ink (#1C2024) snippet viewer with matched line highlight
    │   ├── PipelineSteps.jsx  # 6-stage vertical pipeline indicator
    │   ├── EmptyState.jsx     # Technical zero-state for clean scans and errors
    │   └── Header.jsx         # Academic header with breadcrumb and PICT watermark
    └── pages/
        ├── Home.jsx           # Scan launcher & technical overview
        ├── Progress.jsx       # Real-time pipeline monitor
        ├── Report.jsx         # Cryptographic inventory dashboard
        ├── Print.jsx          # Printable report
        ├── About.jsx          # Architecture & PICT team credits
        ├── StyleGuide.jsx     # Design system showcase
        └── NotFound.jsx       # 404 handler
```

---

## 5. Data Contract

The mock data layer strictly adheres to the following JSON schema. Next semester's FastAPI backend will emit identical payloads:

### Scan Metadata
```typescript
interface Scan {
  id: string;                                   // Unique scan ID e.g. "scan-payments-pyjava"
  repo: string;                                 // "pict-pqc/payments-crypto-gateway"
  source: "github" | "zip";                     // Input origin
  startedAt: string;                            // ISO-8601 string
  durationMs: number;                           // Execution duration in ms
  filesScanned: number;                         // Total source files analyzed
  languages: string[];                          // ["Python", "Java"]
  status: "running" | "done" | "failed";
  error?: string;                               // Set if status === "failed"
  findings?: Finding[];
}
```

### Finding Record
```typescript
interface Finding {
  id: string;                                   // "find-01"
  file: string;                                 // "services/payment/crypto_signer.py"
  line: number;                                 // Line number in file
  language: "python" | "java";
  algorithm: string;                            // "RSA-1024", "ECDH", "3DES", "SHA-1"
  role: "key exchange" | "signature" | "symmetric encryption" | "hashing";
  severity: "critical" | "high" | "medium" | "low";
  detectedBy: "regex" | "regex+ast";            // If "regex", flagged for manual review
  snippet: {
    startLine: number;
    lines: string[];
  };
  explanation: string;                          // Technical cryptanalysis rationale
  recommendation: {
    target: "ML-KEM" | "ML-DSA" | "SLH-DSA" | "AES-256-GCM" | "SHA-256/SHA-3";
    note: string;                               // Migration guidance
  };
}
```

---

## 6. Backend Integration Guide (FastAPI Next Semester)

To connect the real static analysis engine next semester, **modify only one file**: [`src/api/scanApi.js`](src/api/scanApi.js).

No changes to UI components, tables, or drawer screens are necessary.

### Replacement Mapping in `src/api/scanApi.js`:

```javascript
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export async function getRecentScans() {
  const res = await fetch(`${BASE_URL}/scans`);
  return res.json();
}

export async function getScanById(id) {
  const res = await fetch(`${BASE_URL}/scans/${id}`);
  return res.json();
}

export async function startScan({ source, repo, fileName, fileSize, languages }) {
  if (source === "github") {
    const res = await fetch(`${BASE_URL}/scans`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source: "github", repo, languages }),
    });
    return res.json();
  } else {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("languages", JSON.stringify(languages));
    const res = await fetch(`${BASE_URL}/scans/upload`, {
      method: "POST",
      body: formData,
    });
    return res.json();
  }
}
```
#   B E _ P r o j e c t  
 