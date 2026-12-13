/**
 * Filter findings by search text, severity, language, algorithm, and detection method.
 *
 * @param {Array} findings
 * @param {Object} criteria
 * @param {string} [criteria.search]
 * @param {string} [criteria.severity] 'all' | 'critical' | 'high' | 'medium' | 'low'
 * @param {string} [criteria.language] 'all' | 'python' | 'java'
 * @param {string} [criteria.algorithm] 'all' | specific algo
 * @param {string} [criteria.detectedBy] 'all' | 'regex' | 'regex+ast'
 * @returns {Array} Filtered list
 */
export function filterFindings(findings = [], criteria = {}) {
  const {
    search = '',
    severity = 'all',
    language = 'all',
    algorithm = 'all',
    detectedBy = 'all',
  } = criteria;

  const query = search.trim().toLowerCase();

  return findings.filter((f) => {
    // Severity filter
    if (severity && severity !== 'all' && f.severity.toLowerCase() !== severity.toLowerCase()) {
      return false;
    }

    // Language filter
    if (language && language !== 'all' && f.language.toLowerCase() !== language.toLowerCase()) {
      return false;
    }

    // Algorithm filter
    if (algorithm && algorithm !== 'all' && f.algorithm.toLowerCase() !== algorithm.toLowerCase()) {
      return false;
    }

    // Detected-by filter
    if (detectedBy && detectedBy !== 'all' && f.detectedBy.toLowerCase() !== detectedBy.toLowerCase()) {
      return false;
    }

    // Text search filter (searches across file, line, algorithm, role, explanation)
    if (query) {
      const matchFile = (f.file || '').toLowerCase().includes(query);
      const matchAlgo = (f.algorithm || '').toLowerCase().includes(query);
      const matchRole = (f.role || '').toLowerCase().includes(query);
      const matchExpl = (f.explanation || '').toLowerCase().includes(query);
      const matchTarget = (f.recommendation?.target || '').toLowerCase().includes(query);
      const matchLine = String(f.line || '').includes(query);

      if (!matchFile && !matchAlgo && !matchRole && !matchExpl && !matchTarget && !matchLine) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Sort findings by a column key.
 *
 * @param {Array} findings
 * @param {string} sortKey 'severity' | 'file' | 'algorithm' | 'role' | 'line' | 'detectedBy'
 * @param {string} sortDir 'asc' | 'desc'
 * @returns {Array} Sorted list
 */
export function sortFindings(findings = [], sortKey = 'severity', sortDir = 'desc') {
  const severityRank = {
    critical: 4,
    high: 3,
    medium: 2,
    low: 1,
  };

  const sorted = [...findings].sort((a, b) => {
    if (sortKey === 'severity') {
      const aVal = severityRank[a.severity.toLowerCase()] || 0;
      const bVal = severityRank[b.severity.toLowerCase()] || 0;
      return aVal - bVal;
    }

    if (sortKey === 'line') {
      return (Number(a.line) || 0) - (Number(b.line) || 0);
    }

    const aStr = String(a[sortKey] || '').toLowerCase();
    const bStr = String(b[sortKey] || '').toLowerCase();
    return aStr.localeCompare(bStr);
  });

  return sortDir === 'desc' ? sorted.reverse() : sorted;
}

/**
 * Group findings count by severity.
 * @param {Array} findings
 * @returns {{ critical: number, high: number, medium: number, low: number, total: number }}
 */
export function summarizeSeverities(findings = []) {
  const summary = { critical: 0, high: 0, medium: 0, low: 0, total: 0 };
  for (const f of findings) {
    const sev = (f.severity || '').toLowerCase();
    if (summary[sev] !== undefined) {
      summary[sev]++;
      summary.total++;
    }
  }
  return summary;
}
