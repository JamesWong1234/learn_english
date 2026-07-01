import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Layers,
  HelpCircle,
  PlusCircle,
  Calendar,
  Target,
  Award,
  Database,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useStore } from '@/store/useStore';
import { exportNeeded } from '@/utils/storage';
import type { AppState, ReviewRecord, DailyLog } from '@/data/types';

const BACKUP_DISMISS_KEY = 'learn-english-backup-banner-dismissed';

export default function HomePage() {
  const navigate = useNavigate();
  const [backupDismissed, setBackupDismissed] = useState(
    () => sessionStorage.getItem(BACKUP_DISMISS_KEY) === '1'
  );
  const expressions = useStore((state: AppState) => state.expressions);
  const reviewRecords = useStore((state: AppState) => state.reviewRecords);
  const dailyLogs = useStore((state: AppState) => state.dailyLogs);

  // 根据时间生成问候语
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return '早上好';
    if (hour < 18) return '下午好';
    return '晚上好';
  };

  // 计算统计数据
  const today = new Date().toISOString().split('T')[0];
  const todayLog = dailyLogs.find((log: DailyLog) => log.date === today);

  // 今日待复习：计算今天需要复习的表达数量
  const todayReviewCount = reviewRecords.filter((record: ReviewRecord) => {
    const reviewDate = new Date(record.nextReviewDate).toISOString().split('T')[0];
    return reviewDate <= today;
  }).length;

  // 已掌握表达：复习记录中 masteryLevel >= 2 的数量
  const masteredCount = reviewRecords.filter((record: ReviewRecord) => record.masteryLevel >= 2).length;

  // 连续学习天数
  const streakDays = todayLog?.streakDays || 0;

  // 总表达数
  const totalExpressions = expressions.length;

  // 掌握度环形进度
  const masteryPct =
    totalExpressions > 0 ? Math.round((masteredCount / totalExpressions) * 100) : 0;
  const ringData = [
    { name: '已掌握', value: masteredCount },
    { name: '其余', value: Math.max(0, totalExpressions - masteredCount) },
  ];

  // 近 7 天复习趋势
  const trend7 = useMemo(() => {
    const days: { date: string; label: string; reviews: number }[] = [];
    const now = new Date();
    const logMap = new Map(dailyLogs.map((l: DailyLog) => [l.date, l]));
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const date = d.toISOString().split('T')[0];
      days.push({
        date,
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        reviews: logMap.get(date)?.reviewedCount ?? 0,
      });
    }
    return days;
  }, [dailyLogs]);

  // 统计卡片配置
  const statCards = [
    {
      label: '今日待复习',
      value: todayReviewCount,
      icon: Calendar,
      gradient: 'from-forest to-forest-light',
    },
    {
      label: '已掌握表达',
      value: masteredCount,
      icon: Target,
      gradient: 'from-amber to-amber-light',
    },
    {
      label: '连续学习天数',
      value: streakDays,
      icon: Award,
      gradient: 'from-brick to-brick-light',
    },
    {
      label: '总表达数',
      value: totalExpressions,
      icon: Database,
      gradient: 'from-slate to-slate-light',
    },
  ];

  // 每日一表达：按当天日期选定固定一条（同一天刷新不变）
  const dailyExpression = useMemo(() => {
    if (expressions.length === 0) return null;
    const dateStr = new Date().toISOString().split('T')[0];
    let hash = 0;
    for (let i = 0; i < dateStr.length; i++) {
      hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
    }
    return expressions[hash % expressions.length];
  }, [expressions]);

  // 备份提醒：有数据、超过提醒周期未导出、且本次会话未关闭
  const showBackupBanner = !backupDismissed && expressions.length > 0 && exportNeeded();
  const dismissBackupBanner = () => {
    sessionStorage.setItem(BACKUP_DISMISS_KEY, '1');
    setBackupDismissed(true);
  };

  // 动画配置
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 100,
      },
    },
  };

  return (
    <motion.div
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* 备份提醒横幅 */}
      {showBackupBanner && (
        <motion.div
          variants={itemVariants}
          className="flex items-center gap-3 bg-amber/10 border border-amber/40 rounded-xl px-4 py-3"
        >
          <ShieldAlert className="w-5 h-5 text-amber-dark flex-shrink-0" />
          <p className="flex-1 text-sm font-body text-forest-dark">
            学习进度仅存在本浏览器，建议导出备份以防丢失。
          </p>
          <button
            onClick={() => navigate('/settings')}
            className="px-3 py-1.5 bg-amber text-cream rounded-lg text-sm font-medium hover:bg-amber-dark transition-colors whitespace-nowrap"
          >
            去备份
          </button>
          <button
            onClick={dismissBackupBanner}
            aria-label="关闭提醒"
            className="text-slate hover:text-forest-dark transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {/* 欢迎区域 */}
      <motion.div variants={itemVariants}>
        <h1 className="font-display text-4xl text-forest-dark font-bold mb-2">
          {getGreeting()}！
        </h1>
        <p className="font-body text-lg text-forest-dark/70">
          开始今天的学习之旅吧
        </p>
      </motion.div>

      {/* 统计卡片网格 */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={itemVariants}
      >
        {statCards.map((card, index) => (
          <motion.div
            key={card.label}
            className={`bg-gradient-to-br ${card.gradient} rounded-xl p-6 text-cream shadow-lg hover:shadow-xl transition-shadow`}
            whileHover={{ y: -4 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            <div className="flex items-center justify-between mb-4">
              <card.icon className="w-10 h-10 text-cream/90" />
              <span className="text-4xl font-bold font-display">{card.value}</span>
            </div>
            <p className="font-body text-base text-cream/90">{card.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* 掌握进度环 + 近7天趋势 */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 环形进度 */}
        <div className="bg-cream-light border border-cream-dark rounded-xl p-6 shadow-sm">
          <h3 className="font-display text-lg text-forest-dark font-bold mb-2">掌握进度</h3>
          <div className="relative h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ringData}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={80}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell fill="#2D5F4A" />
                  <Cell fill="#E8E0D0" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-display text-3xl font-bold text-forest-dark">{masteryPct}%</span>
              <span className="text-xs text-slate-dark font-body mt-0.5">
                {masteredCount} / {totalExpressions} 已掌握
              </span>
            </div>
          </div>
        </div>

        {/* 近7天复习趋势 */}
        <div className="bg-cream-light border border-cream-dark rounded-xl p-6 shadow-sm">
          <h3 className="font-display text-lg text-forest-dark font-bold mb-2">近 7 天复习</h3>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend7} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="homeTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2D5F4A" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#2D5F4A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6F8A9A' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#F5F0E8', border: '1px solid #E8E0D0', borderRadius: 8 }}
                  formatter={(v: number) => [`${v} 次`, '复习']}
                />
                <Area
                  type="monotone"
                  dataKey="reviews"
                  stroke="#2D5F4A"
                  strokeWidth={2.5}
                  fill="url(#homeTrend)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>

      {/* 每日一表达 */}
      {dailyExpression && (
        <motion.div variants={itemVariants}>
          <h2 className="font-display text-2xl text-forest-dark font-bold mb-4">
            每日一表达
          </h2>
          <div className="bg-cream-light border-2 border-amber rounded-xl p-8 shadow-md">
            <div className="mb-4">
              <p className="font-display text-3xl text-forest-dark font-bold mb-2">
                {dailyExpression.english}
              </p>
              <p className="font-serif text-xl text-forest-dark/80">
                {dailyExpression.chinese}
              </p>
            </div>
            <div className="space-y-3 text-forest-dark/70">
              <div>
                <p className="font-body text-sm font-semibold mb-1">例句：</p>
                <p className="font-body text-base italic">
                  {dailyExpression.example}
                </p>
                <p className="font-serif text-sm mt-1">
                  {dailyExpression.exampleCn}
                </p>
              </div>
              {dailyExpression.note && (
                <div>
                  <p className="font-body text-sm font-semibold mb-1">笔记：</p>
                  <p className="font-body text-base">
                    {dailyExpression.note}
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* 快捷操作按钮 */}
      <motion.div variants={itemVariants}>
        <h2 className="font-display text-2xl text-forest-dark font-bold mb-4">
          快捷操作
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.button
            onClick={() => navigate('/flashcard')}
            className="bg-forest hover:bg-forest-dark text-cream font-body text-lg font-semibold py-4 px-6 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-3"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <BookOpen className="w-6 h-6" />
            开始复习
          </motion.button>

          <motion.button
            onClick={() => navigate('/quiz')}
            className="bg-amber hover:bg-amber-dark text-cream font-body text-lg font-semibold py-4 px-6 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-3"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <HelpCircle className="w-6 h-6" />
            开始测验
          </motion.button>

          <motion.button
            onClick={() => navigate('/library/add')}
            className="bg-brick hover:bg-brick-dark text-cream font-body text-lg font-semibold py-4 px-6 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-3"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <PlusCircle className="w-6 h-6" />
            添加表达
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
