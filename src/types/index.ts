export type CriterionType = 'benefit' | 'cost';

export interface Criterion {
  id: string;
  name: string;
  weight: number;
  type: CriterionType;
  order: number;
}

export interface Alternative {
  id: string;
  name: string;
  scores: Record<string, number>;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  criteria: Criterion[];
  alternatives: Alternative[];
  history: HistoryEntry[];
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  type: 'created' | 'updated' | 'weight_changed' | 'calculated';
  description: string;
}

export interface CalculationResult {
  method: 'SAW' | 'WP' | 'SMART';
  scores: Record<string, number>;
  rankings: Array<{ alternativeId: string; score: number; rank: number }>;
  steps: CalculationStep[];
}

export interface CalculationStep {
  title: string;
  description?: string;
  data: any;
}

export interface ComparisonResult {
  alternativeId: string;
  alternativeName: string;
  sawRank: number;
  wpRank: number;
  smartRank: number;
  averageRank: number;
}