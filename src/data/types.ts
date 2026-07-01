// 表达项
export interface Expression {
  id: string;
  english: string;
  chinese: string;
  scene: string;
  subScene: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  example: string;
  exampleCn: string;
  note: string;
  tags: string[];
  createdAt: string;
}

// SM-2 状态
export interface SM2State {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewDate: string;
}

// 复习记录
export interface ReviewRecord {
  id: string;
  expressionId: string;
  masteryLevel: number; // 0-3
  nextReviewDate: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  reviewedAt: string; // 空串表示尚未真正复习过（仅自动初始化）
}

// 测验记录
export interface QuizRecord {
  id: string;
  quizType: 'choice' | 'fill' | 'match';
  scope: string;
  totalQuestions: number;
  correctCount: number;
  completedAt: string;
  durationSeconds: number;
}

// 测验题目
export interface QuizQuestion {
  id: string;
  quizId: string;
  expressionId: string;
  questionType: 'choice' | 'fill' | 'match';
  userAnswer: string;
  isCorrect: boolean;
}

// 每日日志
export interface DailyLog {
  date: string; // YYYY-MM-DD
  newExpressions: number;
  reviewedCount: number;
  quizCount: number;
  streakDays: number;
}

// 应用状态
export interface AppState {
  expressions: Expression[];
  reviewRecords: ReviewRecord[];
  quizRecords: QuizRecord[];
  quizQuestions: QuizQuestion[];
  dailyLogs: DailyLog[];
  initialized: boolean;
}
