import { Expression } from '@/data/types';
import { generateId } from './storage';

export type QuizType = 'choice' | 'fill' | 'match';
export type QuizMode = QuizType | 'mixed';

// 单道题目（已固定好选项与答案，渲染期间不再变化）
export interface QuizItem {
  id: string;
  quizId: string;
  expressionId: string;
  questionType: QuizType;
  promptMain: string; // 主问题文本（中文 / 英文 / 带空格例句）
  promptSub: string; // 辅助提示
  options: string[]; // 选择题/匹配题选项；填空题为空
  correctAnswer: string; // 正确答案（英文或中文）
}

const shuffle = <T>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const pickDistractors = (pool: Expression[], excludeId: string, n: number): Expression[] =>
  shuffle(pool.filter((e) => e.id !== excludeId)).slice(0, n);

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// 选择题选项（英文）
export const getChoiceOptions = (target: Expression, all: Expression[]): string[] => {
  const distractors = pickDistractors(all, target.id, 3);
  return shuffle([target, ...distractors]).map((e) => e.english);
};

// 中英匹配选项（中文释义）
const getMatchOptions = (target: Expression, all: Expression[]): string[] => {
  const distractors = pickDistractors(all, target.id, 3);
  return shuffle([target, ...distractors]).map((e) => e.chinese);
};

// 填空题题干：把例句中的目标表达挖空；若例句不含该表达，则退化为给中文提示
const makeFillPrompt = (expr: Expression): string => {
  if (expr.example && expr.example.toLowerCase().includes(expr.english.toLowerCase())) {
    return expr.example.replace(new RegExp(escapeRegExp(expr.english), 'i'), '______');
  }
  return `请根据中文写出地道表达：`;
};

// 填空题答案归一化比较（忽略大小写、首尾空格与结尾标点）
export const normalizeAnswer = (s: string): string =>
  s.trim().toLowerCase().replace(/[.!?。，,；;]+$/g, '').trim();

export const generateQuizItems = (
  quizId: string,
  pool: Expression[],
  all: Expression[],
  count: number,
  mode: QuizMode
): QuizItem[] => {
  const selected = shuffle(pool).slice(0, Math.min(count, pool.length));
  const types: QuizType[] = ['choice', 'fill', 'match'];

  return selected.map((expr) => {
    const type: QuizType =
      mode === 'mixed' ? types[Math.floor(Math.random() * types.length)] : mode;

    if (type === 'fill') {
      return {
        id: generateId(),
        quizId,
        expressionId: expr.id,
        questionType: 'fill',
        promptMain: makeFillPrompt(expr),
        promptSub: expr.chinese,
        options: [],
        correctAnswer: expr.english,
      };
    }

    if (type === 'match') {
      return {
        id: generateId(),
        quizId,
        expressionId: expr.id,
        questionType: 'match',
        promptMain: expr.english,
        promptSub: expr.example || '',
        options: getMatchOptions(expr, all),
        correctAnswer: expr.chinese,
      };
    }

    return {
      id: generateId(),
      quizId,
      expressionId: expr.id,
      questionType: 'choice',
      promptMain: expr.chinese,
      promptSub: expr.exampleCn || '',
      options: getChoiceOptions(expr, all),
      correctAnswer: expr.english,
    };
  });
};
