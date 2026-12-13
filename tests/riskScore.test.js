import { describe, it, expect } from 'vitest';
import { calculateRiskScore, getRiskTier } from '../src/lib/riskScore.js';

describe('calculateRiskScore', () => {
  it('calculates score based on weighted sum formula', () => {
    // 1 crit (18) + 1 high (9) + 1 med (4) + 1 low (1) = 32
    const score = calculateRiskScore({ critical: 1, high: 1, medium: 1, low: 1 });
    expect(score).toBe(32);
  });

  it('caps the score at 100', () => {
    // 10 criticals = 180 -> capped at 100
    const score = calculateRiskScore({ critical: 10, high: 2, medium: 0, low: 0 });
    expect(score).toBe(100);
  });

  it('handles empty input gracefully', () => {
    expect(calculateRiskScore({})).toBe(0);
    expect(calculateRiskScore([])).toBe(0);
    expect(calculateRiskScore(null)).toBe(0);
  });

  it('calculates score directly from finding array', () => {
    const findings = [
      { severity: 'critical' },
      { severity: 'high' },
      { severity: 'high' },
      { severity: 'low' },
    ];
    // 18 + 9 + 9 + 1 = 37
    expect(calculateRiskScore(findings)).toBe(37);
  });
});

describe('getRiskTier', () => {
  it('returns CRITICAL for scores >= 70', () => {
    expect(getRiskTier(75).tier).toBe('CRITICAL');
    expect(getRiskTier(100).tier).toBe('CRITICAL');
  });

  it('returns ELEVATED for scores >= 40 and < 70', () => {
    expect(getRiskTier(40).tier).toBe('ELEVATED');
    expect(getRiskTier(69).tier).toBe('ELEVATED');
  });

  it('returns MODERATE for scores > 0 and < 40', () => {
    expect(getRiskTier(1).tier).toBe('MODERATE');
    expect(getRiskTier(39).tier).toBe('MODERATE');
  });

  it('returns NEGLIGIBLE for 0', () => {
    expect(getRiskTier(0).tier).toBe('NEGLIGIBLE');
  });
});
