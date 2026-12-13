/**
 * Pure risk scoring function for quantum cryptographic exposure.
 *
 * Weighting model:
 * - Critical: 18 points (e.g. Shor-breakable RSA < 2048, classical DH, broken key exchange)
 * - High: 9 points (e.g. RSA-2048/3072, ECDSA, ECDH)
 * - Medium: 4 points (e.g. 3DES, Grover-weakened symmetric key sizes < 256 bits)
 * - Low: 1 point (e.g. SHA-1/MD5 legacy digests, info-level findings)
 *
 * Capped at 100 maximum.
 *
 * @param {Array|Object} input Array of finding objects or counts object { critical, high, medium, low }
 * @returns {number} Score from 0 to 100
 */
export function calculateRiskScore(input) {
  let critical = 0;
  let high = 0;
  let medium = 0;
  let low = 0;

  if (Array.isArray(input)) {
    for (const item of input) {
      const sev = (item.severity || '').toLowerCase();
      if (sev === 'critical') critical++;
      else if (sev === 'high') high++;
      else if (sev === 'medium') medium++;
      else if (sev === 'low') low++;
    }
  } else if (input && typeof input === 'object') {
    critical = Number(input.critical) || 0;
    high = Number(input.high) || 0;
    medium = Number(input.medium) || 0;
    low = Number(input.low) || 0;
  }

  const weightedSum = (critical * 18) + (high * 9) + (medium * 4) + (low * 1);
  return Math.min(100, Math.max(0, weightedSum));
}

/**
 * Categorize a score into a semantic rating tier.
 * @param {number} score 0-100
 * @returns {{ label: string, color: string, description: string }}
 */
export function getRiskTier(score) {
  if (score >= 70) {
    return {
      tier: 'CRITICAL',
      label: 'Critical Quantum Exposure',
      color: '#A12A2A',
      description: 'Multiple classical public-key primitives detected; vulnerable to Shor\'s algorithm.',
    };
  }
  if (score >= 40) {
    return {
      tier: 'ELEVATED',
      label: 'Elevated Quantum Exposure',
      color: '#C4621A',
      description: 'Key exchange or digital signatures rely on classical ECC or 2048-bit RSA.',
    };
  }
  if (score > 0) {
    return {
      tier: 'MODERATE',
      label: 'Moderate Exposure',
      color: '#A88A12',
      description: 'Limited legacy primitives or hashing calls identified.',
    };
  }
  return {
    tier: 'NEGLIGIBLE',
    label: 'No At-Risk Patterns Found',
    color: '#3F7D4E',
    description: 'No quantum-vulnerable cryptographic API calls flagged in scanned files.',
  };
}
