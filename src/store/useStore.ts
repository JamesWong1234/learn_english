import { create } from 'zustand';
import {
  Expression,
  ReviewRecord,
  QuizRecord,
  QuizQuestion,
  DailyLog,
  AppState,
} from '@/data/types';
import { seedExpressions } from '@/data/seed';
import {
  loadState,
  saveState,
  getToday,
  generateId,
  maybeAutoSnapshot,
} from '@/utils/storage';
import { initSM2State, updateSM2 } from '@/utils/sm2';

interface StoreState extends AppState {
  initialize: () => void;
  replaceAllState: (newState: AppState) => void;
  addExpression: (expr: Expression) => void;
  addExpressions: (exprs: Expression[]) => void;
  updateExpression: (expr: Expression) => void;
  deleteExpression: (id: string) => void;
  updateReviewRecord: (expressionId: string, masteryLevel: number) => void;
  addQuizRecord: (record: QuizRecord, questions: QuizQuestion[]) => void;
  getDueReviews: () => ReviewRecord[];
  getExpressionById: (id: string) => Expression | undefined;
}

// 基于 UTC 计算前一天（与 getToday 的 UTC 基准保持一致）
const previousDay = (date: string): string => {
  const d = new Date(date + 'T00:00:00.000Z');
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().split('T')[0];
};

// 为某条表达创建一条「立即待复习、尚未真正复习」的初始复习记录
const createInitialReviewRecord = (expressionId: string): ReviewRecord => {
  const sm2 = initSM2State();
  return {
    id: generateId(),
    expressionId,
    masteryLevel: 0,
    nextReviewDate: getToday(), // 当天即 due
    intervalDays: sm2.intervalDays,
    easeFactor: sm2.easeFactor,
    repetitions: sm2.repetitions,
    reviewedAt: '', // 哨兵：尚未真正复习
  };
};

const updateDailyLog = (logs: DailyLog[], date: string, updater: (log: DailyLog) => DailyLog): DailyLog[] => {
  const idx = logs.findIndex((l) => l.date === date);
  let result: DailyLog[];
  if (idx >= 0) {
    result = [...logs];
    result[idx] = updater(result[idx]);
  } else {
    result = [...logs, updater({ date, newExpressions: 0, reviewedCount: 0, quizCount: 0, streakDays: 0 })];
  }

  // 计算连续学习天数：今天已确定则沿用，否则 = 昨天连续天数 + 1（无昨天记录则为 1）
  const todayExisting = logs.find((l) => l.date === date);
  const yesterdayLog = result.find((l) => l.date === previousDay(date));
  const streak =
    todayExisting && todayExisting.streakDays > 0
      ? todayExisting.streakDays
      : yesterdayLog
      ? yesterdayLog.streakDays + 1
      : 1;

  const tIdx = result.findIndex((l) => l.date === date);
  result[tIdx] = { ...result[tIdx], streakDays: streak };
  return result;
};

export const useStore = create<StoreState>((set, get) => ({
  expressions: [],
  reviewRecords: [],
  quizRecords: [],
  quizQuestions: [],
  dailyLogs: [],
  initialized: false,

  initialize: () => {
    const saved = loadState();
    if (saved && saved.initialized) {
      // 迁移/自愈：为缺少复习记录的表达补建初始记录（兼容旧版本数据）
      const existingIds = new Set(saved.reviewRecords.map((r) => r.expressionId));
      const missing = saved.expressions
        .filter((e) => !existingIds.has(e.id))
        .map((e) => createInitialReviewRecord(e.id));
      const reviewRecords = missing.length
        ? [...saved.reviewRecords, ...missing]
        : saved.reviewRecords;
      const migrated: AppState = { ...saved, reviewRecords, initialized: true };
      set(migrated);
      if (missing.length) saveState(migrated);
      maybeAutoSnapshot(migrated);
    } else {
      const state: AppState = {
        expressions: seedExpressions,
        reviewRecords: seedExpressions.map((e) => createInitialReviewRecord(e.id)),
        quizRecords: [],
        quizQuestions: [],
        dailyLogs: [],
        initialized: true,
      };
      set(state);
      saveState(state);
      maybeAutoSnapshot(state);
    }
  },

  replaceAllState: (newState: AppState) => {
    const normalized: AppState = { ...newState, initialized: true };
    set(normalized);
    saveState(normalized);
  },

  addExpression: (expr: Expression) => {
    set((state) => {
      const today = getToday();
      const newLogs = updateDailyLog(state.dailyLogs, today, (log) => ({
        ...log,
        newExpressions: log.newExpressions + 1,
      }));
      const newState: AppState = {
        ...state,
        expressions: [...state.expressions, expr],
        reviewRecords: [...state.reviewRecords, createInitialReviewRecord(expr.id)],
        dailyLogs: newLogs,
      };
      saveState(newState);
      return newState;
    });
  },

  addExpressions: (exprs: Expression[]) => {
    if (exprs.length === 0) return;
    set((state) => {
      const today = getToday();
      const newLogs = updateDailyLog(state.dailyLogs, today, (log) => ({
        ...log,
        newExpressions: log.newExpressions + exprs.length,
      }));
      const newState: AppState = {
        ...state,
        expressions: [...state.expressions, ...exprs],
        reviewRecords: [
          ...state.reviewRecords,
          ...exprs.map((e) => createInitialReviewRecord(e.id)),
        ],
        dailyLogs: newLogs,
      };
      saveState(newState);
      return newState;
    });
  },

  updateExpression: (expr: Expression) => {
    set((state) => {
      const newState: AppState = {
        ...state,
        expressions: state.expressions.map((e) => (e.id === expr.id ? expr : e)),
      };
      saveState(newState);
      return newState;
    });
  },

  deleteExpression: (id: string) => {
    set((state) => {
      // 删除表达，同时清理其复习记录与测验题（保留测验汇总记录）
      const newState: AppState = {
        ...state,
        expressions: state.expressions.filter((e) => e.id !== id),
        reviewRecords: state.reviewRecords.filter((r) => r.expressionId !== id),
        quizQuestions: state.quizQuestions.filter((q) => q.expressionId !== id),
      };
      saveState(newState);
      return newState;
    });
  },

  updateReviewRecord: (expressionId: string, masteryLevel: number) => {
    set((state) => {
      const existingIdx = state.reviewRecords.findIndex((r) => r.expressionId === expressionId);
      const existing = existingIdx >= 0
        ? state.reviewRecords[existingIdx]
        : null;

      const sm2State = existing
        ? {
            easeFactor: existing.easeFactor,
            intervalDays: existing.intervalDays,
            repetitions: existing.repetitions,
            nextReviewDate: existing.nextReviewDate,
          }
        : initSM2State();

      const updatedSM2 = updateSM2(sm2State, masteryLevel);

      const newRecord: ReviewRecord = {
        id: existing?.id ?? generateId(),
        expressionId,
        masteryLevel,
        nextReviewDate: updatedSM2.nextReviewDate,
        intervalDays: updatedSM2.intervalDays,
        easeFactor: updatedSM2.easeFactor,
        repetitions: updatedSM2.repetitions,
        reviewedAt: new Date().toISOString(),
      };

      const newRecords = existingIdx >= 0
        ? state.reviewRecords.map((r, i) => (i === existingIdx ? newRecord : r))
        : [...state.reviewRecords, newRecord];

      const today = getToday();
      const newLogs = updateDailyLog(state.dailyLogs, today, (log) => ({
        ...log,
        reviewedCount: log.reviewedCount + 1,
      }));

      const newState: AppState = {
        ...state,
        reviewRecords: newRecords,
        dailyLogs: newLogs,
      };
      saveState(newState);
      return newState;
    });
  },

  addQuizRecord: (record: QuizRecord, questions: QuizQuestion[]) => {
    set((state) => {
      const today = getToday();
      const newLogs = updateDailyLog(state.dailyLogs, today, (log) => ({
        ...log,
        quizCount: log.quizCount + 1,
      }));
      const newState: AppState = {
        ...state,
        quizRecords: [...state.quizRecords, record],
        quizQuestions: [...state.quizQuestions, ...questions],
        dailyLogs: newLogs,
      };
      saveState(newState);
      return newState;
    });
  },

  getDueReviews: () => {
    const state = get();
    const today = getToday();
    return state.reviewRecords.filter((r) => r.nextReviewDate <= today);
  },

  getExpressionById: (id: string) => {
    const state = get();
    return state.expressions.find((e) => e.id === id);
  },
}));
