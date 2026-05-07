import { Criterion, Alternative, CalculationResult } from '@/types';

export function calculateWP(criteria: Criterion[], alternatives: Alternative[]): CalculationResult {
  const steps: any[] = [];
  
  const totalWeight = criteria.reduce((sum, c) => sum + c.weight, 0);
  const normalizedWeights = criteria.map(c => c.weight / totalWeight);
  
  steps.push({
    title: 'Normalisasi Bobot',
    data: criteria.map((c, i) => ({
      criterion: c.name,
      weight: c.weight,
      normalizedWeight: normalizedWeights[i],
    })),
  });
  
  const scores: Record<string, number> = {};
  alternatives.forEach(a => {
    let score = 1;
    criteria.forEach((c, i) => {
      const value = a.scores[c.id] || 0;
      const weight = normalizedWeights[i];
      if (c.type === 'benefit') {
        score *= Math.pow(value, weight);
      } else {
          score *= Math.pow(value, -weight);
        }
    });
    scores[a.id] = score;
  });
  
  steps.push({
    title: 'Perhitungan Vektor S',
    data: alternatives.map(a => ({
      alternative: a.name,
      score: scores[a.id],
    })),
  });
  
  const totalScore = Object.values(scores).reduce((sum, s) => sum + s, 0);
  const finalScores: Record<string, number> = {};
  alternatives.forEach(a => {
    finalScores[a.id] = scores[a.id] / totalScore;
  });
  
  steps.push({
    title: 'Perhitungan Vektor V (Skor Akhir)',
    data: alternatives.map(a => ({
      alternative: a.name,
      score: finalScores[a.id],
    })),
  });
  
  const rankings = Object.entries(finalScores)
    .sort(([, a], [, b]) => b - a)
    .map(([alternativeId, score], index) => ({
      alternativeId,
      score,
      rank: index + 1,
    }));
  
  steps.push({
    title: 'Ranking Akhir',
    data: rankings.map(r => ({
      rank: r.rank,
      alternative: alternatives.find(a => a.id === r.alternativeId)?.name,
      score: r.score,
    })),
  });
  
  return {
    method: 'WP',
    scores: finalScores,
    rankings,
    steps,
  };
}