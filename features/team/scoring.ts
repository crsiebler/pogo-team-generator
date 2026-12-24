import type { PokemonContributionRiskTier } from '@/lib/types';
type OptimizerScoreGrade = 'A' | 'B' | 'C' | 'D' | 'F';

export type ThreatProfile = 'elite' | 'strong' | 'neutral' | 'weak';

export function getThreatProfile(score: number): ThreatProfile {
  if (score <= 0.15) {
    return 'elite';
  }

  if (score <= 0.3) {
    return 'strong';
  }

  if (score <= 0.45) {
    return 'neutral';
  }

  return 'weak';
}

export function getOptimizerScoreGrade(score: number): OptimizerScoreGrade {
  const displayedScore = Number(formatScore(score));

  if (displayedScore >= 0.9) {
    return 'A';
  }

  if (displayedScore >= 0.75) {
    return 'B';
  }

  if (displayedScore >= 0.55) {
    return 'C';
  }

  if (displayedScore >= 0.4) {
    return 'D';
  }

  return 'F';
}

export function formatScore(score: number): string {
  return score.toFixed(2);
}

export function formatRiskTier(riskTier: PokemonContributionRiskTier): string {
  if (riskTier === 'moderate') {
    return 'Moderate';
  }

  return riskTier === 'high' ? 'High' : 'Low';
}
