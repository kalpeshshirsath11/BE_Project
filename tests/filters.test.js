import { describe, it, expect } from 'vitest';
import { filterFindings, sortFindings, summarizeSeverities } from '../src/lib/filters.js';

const mockFindings = [
  {
    id: 'f-1',
    file: 'payment/crypto.py',
    line: 42,
    language: 'python',
    algorithm: 'RSA',
    role: 'signature',
    severity: 'critical',
    detectedBy: 'regex+ast',
    explanation: 'RSA-1024 generates weak public keys broken by Shor\'s algorithm.',
    recommendation: { target: 'ML-DSA' },
  },
  {
    id: 'f-2',
    file: 'gateway/Auth.java',
    line: 88,
    language: 'java',
    algorithm: 'ECDSA',
    role: 'signature',
    severity: 'high',
    detectedBy: 'regex+ast',
    explanation: 'Elliptic curve signatures vulnerable to quantum discrete log attacks.',
    recommendation: { target: 'ML-DSA' },
  },
  {
    id: 'f-3',
    file: 'storage/Legacy.java',
    line: 12,
    language: 'java',
    algorithm: 'DESede',
    role: 'symmetric encryption',
    severity: 'medium',
    detectedBy: 'regex',
    explanation: 'Triple-DES uses 112/168-bit key lengths.',
    recommendation: { target: 'AES-256-GCM' },
  },
  {
    id: 'f-4',
    file: 'utils/Hash.py',
    line: 9,
    language: 'python',
    algorithm: 'SHA-1',
    role: 'hashing',
    severity: 'low',
    detectedBy: 'regex',
    explanation: 'SHA-1 is deprecated for collision risks.',
    recommendation: { target: 'SHA-256/SHA-3' },
  },
];

describe('filterFindings', () => {
  it('filters by severity correctly', () => {
    const results = filterFindings(mockFindings, { severity: 'critical' });
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('f-1');
  });

  it('filters by language correctly', () => {
    const javaResults = filterFindings(mockFindings, { language: 'java' });
    expect(javaResults).toHaveLength(2);
  });

  it('filters by search term matching file, algorithm, or explanation', () => {
    const rsaSearch = filterFindings(mockFindings, { search: 'RSA' });
    expect(rsaSearch).toHaveLength(1);
    expect(rsaSearch[0].algorithm).toBe('RSA');

    const pythonFile = filterFindings(mockFindings, { search: 'crypto.py' });
    expect(pythonFile).toHaveLength(1);

    const descMatch = filterFindings(mockFindings, { search: 'collision' });
    expect(descMatch).toHaveLength(1);
    expect(descMatch[0].algorithm).toBe('SHA-1');
  });

  it('filters by detectedBy method', () => {
    const regexOnly = filterFindings(mockFindings, { detectedBy: 'regex' });
    expect(regexOnly).toHaveLength(2);
  });
});

describe('sortFindings', () => {
  it('sorts by severity descending (critical -> high -> medium -> low)', () => {
    const sorted = sortFindings(mockFindings, 'severity', 'desc');
    expect(sorted[0].severity).toBe('critical');
    expect(sorted[1].severity).toBe('high');
    expect(sorted[2].severity).toBe('medium');
    expect(sorted[3].severity).toBe('low');
  });

  it('sorts by line number ascending', () => {
    const sorted = sortFindings(mockFindings, 'line', 'asc');
    expect(sorted[0].line).toBe(9);
    expect(sorted[3].line).toBe(88);
  });
});

describe('summarizeSeverities', () => {
  it('accurately counts severities', () => {
    const summary = summarizeSeverities(mockFindings);
    expect(summary).toEqual({
      critical: 1,
      high: 1,
      medium: 1,
      low: 1,
      total: 4,
    });
  });
});
