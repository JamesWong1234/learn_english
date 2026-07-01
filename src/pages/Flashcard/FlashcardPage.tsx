import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RotateCcw,
  BookOpen,
  Plus,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Leaf,
  Sparkles,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { ReviewRecord } from '@/data/types';

type RatingValue = 0 | 1 | 2 | 3;

interface RatingConfig {
  label: string;
  value: RatingValue;
  color: string;
  hoverColor: string;
  desc: string;
}

const RATINGS: RatingConfig[] = [
  { label: '不认识', value: 0, color: 'bg-brick text-white', hoverColor: 'hover:bg-brick-dark', desc: '完全不记得' },
  { label: '有印象', value: 1, color: 'bg-amber text-white', hoverColor: 'hover:bg-amber-dark', desc: '有点模糊印象' },
  { label: '基本掌握', value: 2, color: 'bg-forest-light text-white', hoverColor: 'hover:bg-forest', desc: '能想起来' },
  { label: '完全掌握', value: 3, color: 'bg-forest text-white', hoverColor: 'hover:bg-forest-dark', desc: '非常熟练' },
];

const FlashcardPage: React.FC = () => {
  const {
    reviewRecords,
    updateReviewRecord,
    getDueReviews,
    getExpressionById,
  } = useStore();
  const initialized = useStore((s) => s.initialized);
  const navigate = useNavigate();

  // 会话队列：进入时一次性快照，整轮复习只遍历该快照，避免评分改写 reviewRecords 导致队列变短、卡片被跳过
  const [queue, setQueue] = useState<ReviewRecord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [reviewStats, setReviewStats] = useState({ total: 0, ratings: [0, 0, 0, 0] });

  // store 初始化完成后再快照当日待复习队列（避免直接进入本页时早于 App 的 initialize）
  useEffect(() => {
    if (initialized && queue.length === 0 && reviewStats.total === 0 && !isCompleted) {
      setQueue(getDueReviews());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialized]);

  const currentReview = queue[currentIndex];
  const currentExpression = currentReview ? getExpressionById(currentReview.expressionId) : undefined;

  const total = queue.length;

  const handleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  const handleRate = (rating: RatingValue) => {
    if (!currentReview) return;

    updateReviewRecord(currentReview.expressionId, rating);

    setReviewStats((prev) => ({
      total: prev.total + 1,
      ratings: prev.ratings.map((count, i) => (i === rating ? count + 1 : count)),
    }));

    setIsFlipped(false);

    if (currentIndex + 1 >= total) {
      setIsCompleted(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const resetSession = (nextQueue: ReviewRecord[]) => {
    setQueue(nextQueue);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsCompleted(false);
    setReviewStats({ total: 0, ratings: [0, 0, 0, 0] });
  };

  // 再来一轮：重新快照当日仍待复习的卡片
  const handleReset = () => resetSession(getDueReviews());

  // 复习所有卡片：把全部表达的复习记录纳入队列
  const handleReviewAll = () => resetSession(reviewRecords);

  // 没有需要复习的卡片
  if (total === 0 && !isCompleted) {
    return (
      <div className="min-h-screen bg-cream-light flex flex-col items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="w-24 h-24 mx-auto mb-6 bg-forest/10 rounded-full flex items-center justify-center">
            <Leaf className="w-12 h-12 text-forest" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-forest-dark mb-3">
            今天没有需要复习的卡片
          </h2>
          <p className="text-slate-dark mb-8 leading-relaxed">
            太棒了！所有卡片都已经安排好了。你可以去添加新的表达，或者复习所有卡片。
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/library/add')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-forest text-white rounded-xl font-medium hover:bg-forest-dark transition-colors"
            >
              <Plus className="w-5 h-5" />
              添加新表达
            </button>
            <button
              onClick={handleReviewAll}
              disabled={reviewRecords.length === 0}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-amber text-white rounded-xl font-medium hover:bg-amber-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <BookOpen className="w-5 h-5" />
              复习所有卡片
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // 完成所有复习
  if (isCompleted) {
    const percentage = Math.round(
      ((reviewStats.ratings[2] + reviewStats.ratings[3]) / reviewStats.total) * 100
    );
    const getColor = () => {
      if (percentage >= 80) return 'text-forest';
      if (percentage >= 50) return 'text-amber';
      return 'text-brick';
    };

    return (
      <div className="min-h-screen bg-cream-light flex flex-col items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-lg w-full"
        >
          <div className="w-20 h-20 mx-auto mb-6 bg-forest/10 rounded-full flex items-center justify-center">
            <Sparkles className="w-10 h-10 text-forest" />
          </div>
          <h2 className="text-2xl font-serif font-bold text-forest-dark mb-2">
            复习完成！
          </h2>
          <p className="text-slate-dark mb-6">
            共复习了 {reviewStats.total} 张卡片
          </p>

          <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
            <div className={`text-5xl font-bold ${getColor()} mb-2`}>
              {percentage}%
            </div>
            <p className="text-slate text-sm mb-4">掌握率（基本掌握 + 完全掌握）</p>

            <div className="grid grid-cols-2 gap-3 text-left">
              {RATINGS.map((r) => (
                <div key={r.value} className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${r.color.split(' ')[0]}`} />
                  <span className="text-sm text-slate-dark">{r.label}</span>
                  <span className="text-sm font-semibold text-forest-dark ml-auto">
                    {reviewStats.ratings[r.value]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-6 py-3 bg-forest text-white rounded-xl font-medium hover:bg-forest-dark transition-colors"
            >
              <RotateCcw className="w-5 h-5" />
              再来一轮
            </button>
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-cream-dark text-forest-dark rounded-xl font-medium hover:bg-cream transition-colors"
            >
              返回首页
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // 复习中
  return (
    <div className="min-h-screen bg-cream-light flex flex-col px-4 py-6">
      {/* 进度条 */}
      <div className="max-w-lg mx-auto w-full mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-forest-dark">
            复习进度
          </span>
          <span className="text-sm text-slate-dark">
            {currentIndex + 1} / {total}
          </span>
        </div>
        <div className="w-full h-2.5 bg-cream-dark rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-forest rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / total) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* 闪卡区域 */}
      <div className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full">
        {currentExpression && (
          <>
            {/* 卡片 */}
            <div
              className="w-full cursor-pointer mb-8"
              style={{ perspective: '1000px' }}
              onClick={handleFlip}
            >
              <motion.div
                className="relative w-full"
                style={{ transformStyle: 'preserve-3d' }}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.5, type: 'spring', stiffness: 260, damping: 20 }}
              >
                {/* 正面 */}
                <div
                  className="w-full bg-white rounded-2xl shadow-lg p-8 min-h-[320px] flex flex-col justify-center"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <div className="text-center">
                    <span className="inline-block px-3 py-1 bg-forest/10 text-forest text-xs font-medium rounded-full mb-4">
                      {currentExpression.scene}
                    </span>
                    <h3 className="text-3xl font-serif font-bold text-forest-dark mb-4">
                      {currentExpression.chinese}
                    </h3>
                    {currentExpression.exampleCn && (
                      <div className="bg-cream rounded-xl p-4 mt-4">
                        <p className="text-sm text-slate-dark leading-relaxed">
                          {currentExpression.exampleCn}
                        </p>
                      </div>
                    )}
                    <p className="text-slate text-sm mt-6">
                      点击卡片或下方按钮翻转查看英文
                    </p>
                  </div>
                </div>

                {/* 背面 */}
                <div
                  className="w-full bg-forest rounded-2xl shadow-lg p-8 min-h-[320px] flex flex-col justify-center absolute top-0 left-0"
                  style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                >
                  <div className="text-center">
                    <span className="inline-block px-3 py-1 bg-white/20 text-cream text-xs font-medium rounded-full mb-4">
                      English Expression
                    </span>
                    <h3 className="text-3xl font-serif font-bold text-cream mb-4">
                      {currentExpression.english}
                    </h3>
                    {currentExpression.example && (
                      <div className="bg-white/10 rounded-xl p-4 mt-4">
                        <p className="text-sm text-cream/90 leading-relaxed italic">
                          {currentExpression.example}
                        </p>
                        {currentExpression.exampleCn && (
                          <p className="text-sm text-cream/60 mt-2">
                            {currentExpression.exampleCn}
                          </p>
                        )}
                      </div>
                    )}
                    {currentExpression.note && (
                      <p className="text-cream/70 text-sm mt-4">
                        📝 {currentExpression.note}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* 翻转按钮 */}
            <button
              onClick={handleFlip}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-forest-dark rounded-xl font-medium shadow-sm hover:shadow-md transition-all mb-8"
            >
              <RotateCcw className="w-4 h-4" />
              翻转
            </button>

            {/* 评分按钮 */}
            <div className="w-full grid grid-cols-2 gap-3">
              {RATINGS.map((rating) => (
                <motion.button
                  key={rating.value}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleRate(rating.value)}
                  className={`${rating.color} ${rating.hoverColor} rounded-xl py-3.5 px-4 text-center transition-colors`}
                >
                  <div className="font-semibold text-base">{rating.label}</div>
                  <div className="text-xs opacity-80 mt-0.5">{rating.desc}</div>
                </motion.button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FlashcardPage;
