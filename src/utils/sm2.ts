import { SM2State } from '@/data/types';
import { addDays } from './storage';

export const initSM2State = (): SM2State => ({
  easeFactor: 2.5,
  intervalDays: 0,
  repetitions: 0,
  nextReviewDate: new Date().toISOString(),
});

// q: 0-3
// 0 = 不认识, 1 = 有印象, 2 = 基本掌握, 3 = 完全掌握
export const updateSM2 = (state: SM2State, q: number): SM2State => {
  if (q < 2) {
    return {
      ...state,
      intervalDays: 1,
      repetitions: 0,
      easeFactor: Math.max(1.3, state.easeFactor - 0.2),
      nextReviewDate: addDays(new Date(), 1).toISOString(),
    };
  }

  const newReps = state.repetitions + 1;
  let newInterval: number;
  if (newReps === 1) newInterval = 1;
  else if (newReps === 2) newInterval = 3;
  else newInterval = Math.round(state.intervalDays * state.easeFactor);

  const newEase = Math.max(1.3, state.easeFactor + 0.1 - (3 - q) * (0.08 + (3 - q) * 0.02));

  return {
    easeFactor: newEase,
    intervalDays: newInterval,
    repetitions: newReps,
    nextReviewDate: addDays(new Date(), newInterval).toISOString(),
  };
};
