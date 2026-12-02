import type { FlashcardSRState } from '@/types';

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

const DAY_MS = 24 * 60 * 60 * 1000;

export function createInitialSRState(cardId: string, now = Date.now()): FlashcardSRState {
  return {
    cardId,
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: now,
    updatedAt: now,
  };
}

export function computeNextSRState(
  prev: FlashcardSRState | undefined,
  cardId: string,
  rating: ReviewRating,
  now = Date.now()
): FlashcardSRState {
  const base = prev ?? createInitialSRState(cardId, now);
  let { easeFactor, intervalDays, repetitions } = base;

  const qualityMap: Record<ReviewRating, number> = {
    again: 1,
    hard: 3,
    good: 4,
    easy: 5,
  };
  const q = qualityMap[rating];

  if (rating === 'again') {
    repetitions = 0;
    intervalDays = 0.01; // ~15 phút ôn lại ngay
  } else {
    if (repetitions === 0) {
      intervalDays = rating === 'easy' ? 4 : rating === 'good' ? 1 : 0.5;
    } else if (repetitions === 1) {
      intervalDays = rating === 'easy' ? 7 : rating === 'good' ? 3 : 1.5;
    } else {
      const mult = rating === 'hard' ? 1.2 : rating === 'easy' ? easeFactor * 1.3 : easeFactor;
      intervalDays = Math.max(1, Math.round(intervalDays * mult * 10) / 10);
    }
    repetitions += 1;
  }

  easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));

  return {
    cardId,
    easeFactor: Math.round(easeFactor * 100) / 100,
    intervalDays,
    repetitions,
    nextReviewAt: now + Math.round(intervalDays * DAY_MS),
    lastRating: rating,
    updatedAt: now,
  };
}
