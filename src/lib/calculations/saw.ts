import { Criterion, Alternative, CalculationResult } from '@/types';

export function calculateSAW(criteria: Criterion[], alternatives: Alternative[]): CalculationResult {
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
  
  const maxValues: Record<string, number> = {};
  const minValues: Record<string, number> = {};
  criteria.forEach(c => {
    const values = alternatives.map(a => a.scores[c.id] || 0);
    maxValues[c.id] = Math.max(...values);
    minValues[c.id] = Math.min(...values);
  });
  
  const normalizedMatrix: Record<string, Record<string, number>> = {};
  alternatives.forEach(a => {
    normalizedMatrix[a.id] = {};
    criteria.forEach(c => {
      const value = a.scores[c.id] || 0;
      if (c.type === 'benefit') {
        normalizedMatrix[a.id][c.id] = value / maxValues[c.id];
      } else {
        normalizedMatrix[a.id][c.id] = minValues[c.id] / value;
      }
    });
  });
  
  steps.push({
    title: 'Matriks Normalisasi',
    data: alternatives.map(a => ({
      alternative: a.name,
      ...Object.fromEntries(
        criteria.map(c => [c.name, normalizedMatrix[a.id][c.id]])
      ),
    })),
  });
  
  const scores: Record<string, number> = {};
  alternatives.forEach(a => {
    let score = 0;
    criteria.forEach((c, i) => {
      score += normalizedMatrix[a.id][c.id] * normalizedWeights[i];
    });
    scores[a.id] = score;
  });
  
  steps.push({
    title: 'Perhitungan Skor Akhir',
    data: alternatives.map(a => ({
      alternative: a.name,
      score: scores[a.id],
    })),
  });
  
  const rankings = Object.entries(scores)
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
    method: 'SAW',
    scores,
    rankings,
    steps,
  };
}