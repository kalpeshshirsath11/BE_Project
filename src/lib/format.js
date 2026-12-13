/**
 * Format timestamps in clear technical ISO-like dates.
 * @param {string|number|Date} dateStr
 * @returns {string} e.g. "2026-10-24 09:30 UTC"
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    return d.toISOString().replace('T', ' ').substring(0, 16) + ' UTC';
  } catch {
    return String(dateStr);
  }
}

/**
 * Format milliseconds into human readable seconds.
 * @param {number} ms
 * @returns {string} e.g. "8.4s" or "420ms"
 */
export function formatDuration(ms) {
  if (typeof ms !== 'number' || isNaN(ms)) return '0.0s';
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

/**
 * Format file sizes in KB/MB.
 * @param {number} bytes
 * @returns {string}
 */
export function formatBytes(bytes) {
  if (typeof bytes !== 'number' || isNaN(bytes)) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Return file basename from path.
 * @param {string} path
 * @returns {string}
 */
export function getBasename(path) {
  if (!path) return '';
  const parts = path.split(/[\/\\]/);
  return parts[parts.length - 1];
}
