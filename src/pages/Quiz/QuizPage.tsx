import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Home,
  Target,
  Award,
  Clock,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import {
  generateQuizItems,
  normalizeAnswer,
  type QuizItem,
  type QuizMode,
} from '@/utils/quizGenerator';
import { generateId } from '@/utils/storage';
import type { Expression, QuizQuestion, QuizRecord } from '@/data/types';

type QuizPhase = 'setup' | 'in-progress' | 'results';

interface QuizAnswer {
  itemId: string;
  expressionId: string;
  questionType: QuizItem['questionType'];
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
}

const formatDuration = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const QuizPage: React.FC = () => {
  const navigate = useNavigate();
  const { expressions, addQuizRecord } = useStore();

  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [scope, setScope] = useState<string>('all');
  const [difficulty, setDifficulty] = useState<string>('all');
  const [mode, setMode] = useState<QuizMode>('mixed');
  const [questionCount, setQuestionCount] = useState(10);
  const [items, setItems] = useState<QuizItem[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [fillInput, setFillInput] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);

  // 计时
  const startRef = useRef<number>(0);
  const [elapsed, setElapsed] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState(0);

  useEffect(() => {
    if (phase !== 'in-progress') return;
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const filteredExpressions = useMemo(() => {
    let filtered = [...expressions];
    if (scope !== 'all') {
      filtered = filtered.filter((e: Expression) => e.scene === scope);
    }
    if (difficulty !== 'all') {
      filtered = filtered.filter((e: Expression) => e.difficulty === difficulty);
    }
    return filtered;
  }, [expressions, scope, difficulty]);

  const handleStartQuiz = () => {
    if (filteredExpressions.length < 4) {
      alert('可用表达不足，至少需要 4 个表达才能生成题目');
      return;
    }

    const quizId = generateId();
    const generated = generateQuizItems(
      quizId,
      filteredExpressions,
      expressions,
      questionCount,
      mode
    );

    setItems(generated);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setSelectedOption(null);
    setFillInput('');
    setShowFeedback(false);
    setElapsed(0);
    startRef.current = Date.now();
    setPhase('in-progress');
  };

  const recordAnswer = (userAnswer: string) => {
    const item = items[currentQuestionIndex];
    const isCorrect =
      item.questionType === 'fill'
        ? normalizeAnswer(userAnswer) === normalizeAnswer(item.correctAnswer)
        : userAnswer === item.correctAnswer;

    const answer: QuizAnswer = {
      itemId: item.id,
      expressionId: item.expressionId,
      questionType: item.questionType,
      prompt: item.promptMain,
      userAnswer,
      correctAnswer: item.correctAnswer,
      isCorrect,
    };
    setAnswers((prev) => [...prev, answer]);
    setShowFeedback(true);
  };

  const handleSelectOption = (option: string) => {
    if (showFeedback) return;
    setSelectedOption(option);
    recordAnswer(option);
  };

  const handleSubmitFill = () => {
    if (showFeedback || !fillInput.trim()) return;
    recordAnswer(fillInput.trim());
  };

  const handleNext = () => {
    if (currentQuestionIndex + 1 >= items.length) {
      const duration = Math.floor((Date.now() - startRef.current) / 1000);
      setDurationSeconds(duration);

      const correctCount = answers.filter((a) => a.isCorrect).length;
      const quizRecord: QuizRecord = {
        id: generateId(),
        quizType: mode === 'mixed' ? 'choice' : mode,
        scope,
        totalQuestions: items.length,
        correctCount,
        completedAt: new Date().toISOString(),
        durationSeconds: duration,
      };

      const quizQuestions: QuizQuestion[] = answers.map((a) => ({
        id: a.itemId,
        quizId: quizRecord.id,
        expressionId: a.expressionId,
        questionType: a.questionType,
        userAnswer: a.userAnswer,
        isCorrect: a.isCorrect,
      }));

      addQuizRecord(quizRecord, quizQuestions);
      setPhase('results');
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setFillInput('');
      setShowFeedback(false);
    }
  };

  const handleReset = () => {
    setPhase('setup');
    setItems([]);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setSelectedOption(null);
    setFillInput('');
    setShowFeedback(false);
  };

  // ===== 设置阶段 =====
  if (phase === 'setup') {
    return (
      <div className="min-h-screen bg-cream-light px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-serif font-bold text-forest-dark mb-2">测验中心</h1>
            <p className="text-slate-dark mb-8">测试你的掌握程度</p>

            <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
              <h2 className="text-lg font-semibold text-forest-dark mb-4">测验设置</h2>

              {/* 范围选择 */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-dark mb-2">选择范围</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: 'all', label: '全部' },
                    { value: 'work', label: '工作' },
                    { value: 'life', label: '生活' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setScope(option.value)}
                      className={`py-2.5 px-4 rounded-xl font-medium transition-all ${
                        scope === option.value
                          ? 'bg-forest text-white shadow-md'
                          : 'bg-cream text-slate-dark hover:bg-cream-dark'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 难度选择 */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-dark mb-2">选择难度</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { value: 'all', label: '全部' },
                    { value: 'beginner', label: '初级' },
                    { value: 'intermediate', label: '中级' },
                    { value: 'advanced', label: '高级' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setDifficulty(option.value)}
                      className={`py-2.5 px-3 rounded-xl font-medium transition-all text-sm ${
                        difficulty === option.value
                          ? 'bg-forest text-white shadow-md'
                          : 'bg-cream text-slate-dark hover:bg-cream-dark'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 题型选择 */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-dark mb-2">题型</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { value: 'mixed', label: '混合' },
                    { value: 'choice', label: '选择题' },
                    { value: 'fill', label: '填空题' },
                    { value: 'match', label: '中英匹配' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setMode(option.value as QuizMode)}
                      className={`py-2.5 px-2 rounded-xl font-medium transition-all text-sm ${
                        mode === option.value
                          ? 'bg-forest text-white shadow-md'
                          : 'bg-cream text-slate-dark hover:bg-cream-dark'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 题目数量 */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-dark mb-2">
                  题目数量: {questionCount}
                </label>
                <input
                  type="range"
                  min="5"
                  max="20"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full h-2 bg-cream-dark rounded-lg appearance-none cursor-pointer accent-forest"
                />
                <div className="flex justify-between text-xs text-slate mt-1">
                  <span>5</span>
                  <span>20</span>
                </div>
              </div>

              {/* 可用表达数量 */}
              <div className="bg-cream rounded-xl p-4 mb-6">
                <p className="text-sm text-slate-dark">
                  可用表达:{' '}
                  <span className="font-semibold text-forest-dark">
                    {filteredExpressions.length}
                  </span>{' '}
                  个
                </p>
                {filteredExpressions.length < 4 && (
                  <p className="text-xs text-brick mt-1">至少需要 4 个表达才能生成题目</p>
                )}
              </div>

              {/* 开始按钮 */}
              <button
                onClick={handleStartQuiz}
                disabled={filteredExpressions.length < 4}
                className="w-full py-3.5 bg-forest text-white rounded-xl font-semibold hover:bg-forest-dark transition-colors disabled:bg-slate disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Target className="w-5 h-5" />
                开始测验
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ===== 测验进行中 =====
  if (phase === 'in-progress') {
    const currentItem = items[currentQuestionIndex];
    const isFill = currentItem.questionType === 'fill';
    const typeLabel =
      currentItem.questionType === 'fill'
        ? '填空题'
        : currentItem.questionType === 'match'
        ? '中英匹配'
        : '选择题';

    return (
      <div className="min-h-screen bg-cream-light px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* 进度指示 */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-forest-dark">
                题目 {currentQuestionIndex + 1} / {items.length}
              </span>
              <span className="flex items-center gap-3 text-sm text-slate-dark">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {formatDuration(elapsed)}
                </span>
                <span>
                  {Math.round(((currentQuestionIndex + 1) / items.length) * 100)}%
                </span>
              </span>
            </div>
            <div className="w-full h-2 bg-cream-dark rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-forest rounded-full"
                initial={{ width: 0 }}
                animate={{
                  width: `${((currentQuestionIndex + 1) / items.length) * 100}%`,
                }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* 题目卡片 */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestionIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-2xl shadow-sm p-8 mb-6"
            >
              <div className="text-center mb-8">
                <span className="inline-block px-3 py-1 bg-forest/10 text-forest text-xs font-medium rounded-full mb-4">
                  {typeLabel}
                </span>
                <h2 className="text-2xl font-serif font-bold text-forest-dark">
                  {currentItem.promptMain}
                </h2>
                {currentItem.promptSub && (
                  <p className="text-sm text-slate-dark mt-3 italic">{currentItem.promptSub}</p>
                )}
              </div>

              {/* 填空题：文本输入 */}
              {isFill ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={fillInput}
                    onChange={(e) => setFillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSubmitFill();
                    }}
                    disabled={showFeedback}
                    autoFocus
                    placeholder="输入英文表达..."
                    className={`w-full py-4 px-6 rounded-xl border-2 text-center text-lg font-medium focus:outline-none transition-all ${
                      showFeedback
                        ? answers[answers.length - 1]?.isCorrect
                          ? 'border-forest bg-forest/5 text-forest'
                          : 'border-brick bg-brick/5 text-brick'
                        : 'border-cream-dark focus:border-forest text-forest-dark'
                    }`}
                  />
                  {!showFeedback && (
                    <button
                      onClick={handleSubmitFill}
                      disabled={!fillInput.trim()}
                      className="w-full py-3 bg-forest text-white rounded-xl font-semibold hover:bg-forest-dark transition-colors disabled:bg-slate disabled:cursor-not-allowed"
                    >
                      提交答案
                    </button>
                  )}
                  {showFeedback && !answers[answers.length - 1]?.isCorrect && (
                    <p className="text-center text-sm text-forest">
                      正确答案：{currentItem.correctAnswer}
                    </p>
                  )}
                </div>
              ) : (
                /* 选择题 / 中英匹配：固定选项 */
                <div className="space-y-3">
                  {currentItem.options.map((option, idx) => {
                    const isSelected = selectedOption === option;
                    const isCorrect = option === currentItem.correctAnswer;
                    const showCorrect = showFeedback && isCorrect;
                    const showWrong = showFeedback && isSelected && !isCorrect;

                    return (
                      <motion.button
                        key={idx}
                        whileHover={!showFeedback ? { scale: 1.01 } : {}}
                        whileTap={!showFeedback ? { scale: 0.99 } : {}}
                        onClick={() => handleSelectOption(option)}
                        disabled={showFeedback}
                        className={`w-full py-4 px-6 rounded-xl font-medium text-left transition-all ${
                          showCorrect
                            ? 'bg-forest text-white shadow-md'
                            : showWrong
                            ? 'bg-brick text-white shadow-md'
                            : isSelected
                            ? 'bg-cream-dark text-forest-dark'
                            : 'bg-cream text-slate-dark hover:bg-cream-dark'
                        } ${showFeedback ? 'cursor-not-allowed' : ''}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="flex-1">{option}</span>
                          {showCorrect && <CheckCircle2 className="w-5 h-5 ml-2" />}
                          {showWrong && <XCircle className="w-5 h-5 ml-2" />}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* 下一题按钮 */}
          {showFeedback && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={handleNext}
              className="w-full py-3.5 bg-forest text-white rounded-xl font-semibold hover:bg-forest-dark transition-colors flex items-center justify-center gap-2"
            >
              {currentQuestionIndex + 1 >= items.length ? '查看结果' : '下一题'}
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          )}
        </div>
      </div>
    );
  }

  // ===== 结果阶段 =====
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const percentage = items.length > 0 ? Math.round((correctCount / items.length) * 100) : 0;

  const getScoreColor = () => {
    if (percentage >= 80) return 'text-forest';
    if (percentage >= 50) return 'text-amber';
    return 'text-brick';
  };

  const getScoreMessage = () => {
    if (percentage >= 90) return '太棒了！你已经掌握了大部分内容！';
    if (percentage >= 70) return '做得不错！继续保持！';
    if (percentage >= 50) return '还需要多加练习哦！';
    return '别灰心，多复习几遍就好了！';
  };

  return (
    <div className="min-h-screen bg-cream-light px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          {/* 分数显示 */}
          <div className="bg-white rounded-2xl shadow-sm p-8 mb-6 text-center">
            <div className="w-20 h-20 mx-auto mb-4 bg-forest/10 rounded-full flex items-center justify-center">
              <Award className="w-10 h-10 text-forest" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-forest-dark mb-2">测验完成！</h2>
            <p className="text-slate-dark mb-6">{getScoreMessage()}</p>

            <div className={`text-6xl font-bold ${getScoreColor()} mb-2`}>{percentage}%</div>
            <p className="text-slate text-sm mb-2">
              答对 {correctCount} / {items.length} 题
            </p>
            <p className="text-slate text-sm mb-6 flex items-center justify-center gap-1">
              <Clock className="w-4 h-4" />
              用时 {formatDuration(durationSeconds)}
            </p>

            {/* 分数条 */}
            <div className="w-full h-3 bg-cream-dark rounded-full overflow-hidden mb-6">
              <motion.div
                className={`h-full rounded-full ${
                  percentage >= 80 ? 'bg-forest' : percentage >= 50 ? 'bg-amber' : 'bg-brick'
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 0.8, delay: 0.2 }}
              />
            </div>

            {/* 操作按钮 */}
            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex-1 py-3 bg-forest text-white rounded-xl font-semibold hover:bg-forest-dark transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                再来一次
              </button>
              <button
                onClick={() => navigate('/')}
                className="flex-1 py-3 bg-cream-dark text-forest-dark rounded-xl font-semibold hover:bg-cream transition-colors flex items-center justify-center gap-2"
              >
                <Home className="w-5 h-5" />
                返回首页
              </button>
            </div>
          </div>

          {/* 答题详情 */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-forest-dark mb-4">答题详情</h3>
            <div className="space-y-3">
              {answers.map((answer, idx) => (
                <div
                  key={answer.itemId}
                  className={`p-4 rounded-xl border-2 ${
                    answer.isCorrect ? 'border-forest/20 bg-forest/5' : 'border-brick/20 bg-brick/5'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-forest-dark mb-1">
                        {idx + 1}. {answer.prompt}
                      </p>
                      <p className="text-xs text-slate-dark">
                        你的答案:{' '}
                        <span className={answer.isCorrect ? 'text-forest' : 'text-brick'}>
                          {answer.userAnswer || '（未作答）'}
                        </span>
                      </p>
                      {!answer.isCorrect && (
                        <p className="text-xs text-forest mt-1">
                          正确答案: {answer.correctAnswer}
                        </p>
                      )}
                    </div>
                    {answer.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-forest flex-shrink-0 ml-2" />
                    ) : (
                      <XCircle className="w-5 h-5 text-brick flex-shrink-0 ml-2" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default QuizPage;
