import type { VariantId } from '../../data/analysisData';

export type JudgmentChoice = 'eligible' | 'ineligible';

export interface VariantCompletionPayload {
  variant: VariantId;
  judgment: JudgmentChoice;
  isCorrect: boolean;
  durationSec: number;
  clickCount: number;
  scrollCount: number;
}

export interface VariantRatedResult extends VariantCompletionPayload {
  rating: number; // 1~5점
  completedAt: string;
}
