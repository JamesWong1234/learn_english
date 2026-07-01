import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  BookOpen,
  RotateCcw,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useStore } from '@/store/useStore';
import { scenes } from '@/data/scenes';

const MASTERY_COLORS = ['#C17B6B', '#D4A853', '#3A7A5F', '#2D5F4A'];
const MASTERY_LABELS = ['未学习', '初步掌握', '熟悉', '精通'];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 120, damping: 18 } },
};

function getLast30Days(): string[] {
  const days: string[] = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

function getLast14Days(): string[] {
  const days: string[] = [];
  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

function formatDateLabel(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export default function StatsPage() {
  const expressions = useStore((s) => s.expressions);
  const reviewRecords = useStore((s) => s.reviewRecords);
  const quizRecords = useStore((s) => s.quizRecords);
  const dailyLogs = useStore((s) => s.dailyLogs);

  // Mastery distribution
  const masteryData = useMemo(() => {
    const counts = [0, 0, 0, 0];
    expressions.forEach((expr) => {
      const record = reviewRecords.find((r) => r.expressionId === expr.id);
      if (record) {
        counts[record.masteryLevel]++;
      } else {
        counts[0]++;
      }
    });
    return counts.map((count, level) => ({
      name: MASTERY_LABELS[level],
      value: count,
      level,
    }));
  }, [expressions, reviewRecords]);

  // Learning by scene
  const sceneData = useMemo(() => {
    const map = new Map<string, number>();
    scenes.forEach((scene) => {
      scene.subScenes.forEach((sub) => {
        const key = `${scene.name}-${sub.name}`;
        map.set(key, 0);
      });
    });
    expressions.forEach((expr) => {
      const scene = scenes.find((s) => s.id === expr.scene);
      const sub = scene?.subScenes.find((ss) => ss.id === expr.subScene);
      if (scene && sub) {
        const key = `${scene.name}-${sub.name}`;
        map.set(key, (map.get(key) ?? 0) + 1);
      }
    });
    return Array.from(map.entries())
      .filter(([, count]) => count > 0)
      .map(([name, count]) => ({ name, count }));
  }, [expressions]);

  // Learning calendar (last 30 days)
  const calendarDays = useMemo(() => {
    const days = getLast30Days();
    const logMap = new Map(dailyLogs.map((l) => [l.date, l]));
    return days.map((date) => {
      const log = logMap.get(date);
      const activity = log
        ? log.newExpressions + log.reviewedCount + log.quizCount
        : 0;
      return { date, activity };
    });
  }, [dailyLogs]);

  // Trend line (last 14 days)
  const trendData = useMemo(() => {
    const days = getLast14Days();
    const logMap = new Map(dailyLogs.map((l) => [l.date, l]));
    return days.map((date) => {
      const log = logMap.get(date);
      return {
        date: formatDateLabel(date),
        reviews: log?.reviewedCount ?? 0,
      };
    });
  }, [dailyLogs]);

  // Summary stats
  const summaryStats = useMemo(() => {
    const totalExpressions = expressions.length;
    // 仅统计真正复习过的记录（reviewedAt 非空），排除自动初始化记录
    const reviewedRecords = reviewRecords.filter((r) => r.reviewedAt !== '');
    const totalReviews = reviewedRecords.length;
    const avgMastery =
      reviewedRecords.length > 0
        ? reviewedRecords.reduce((sum, r) => sum + r.masteryLevel, 0) /
          reviewedRecords.length
        : 0;
    const totalQuizQuestions = quizRecords.reduce(
      (sum, q) => sum + q.totalQuestions,
      0
    );
    const totalCorrect = quizRecords.reduce(
      (sum, q) => sum + q.correctCount,
      0
    );
    const quizAccuracy =
      totalQuizQuestions > 0 ? (totalCorrect / totalQuizQuestions) * 100 : 0;

    return { totalExpressions, totalReviews, avgMastery, quizAccuracy };
  }, [expressions, reviewRecords, quizRecords]);

  const getActivityColor = (activity: number) => {
    if (activity === 0) return 'bg-cream-dark';
    if (activity <= 2) return 'bg-forest-light/50';
    return 'bg-forest';
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* Page Title */}
      <motion.div variants={item}>
        <h1 className="font-display text-3xl font-bold text-forest-dark flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-forest" />
          学习统计
        </h1>
        <p className="text-slate-dark mt-1 font-body">
          追踪你的学习进度和成长轨迹
        </p>
      </motion.div>

      {/* Summary Cards */}
      <motion.div
        variants={item}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {[
          {
            icon: BookOpen,
            label: '总表达数',
            value: summaryStats.totalExpressions,
            color: 'text-forest',
            bg: 'bg-forest/10',
          },
          {
            icon: RotateCcw,
            label: '总复习次数',
            value: summaryStats.totalReviews,
            color: 'text-amber-dark',
            bg: 'bg-amber/10',
          },
          {
            icon: Target,
            label: '平均掌握度',
            value: summaryStats.avgMastery.toFixed(1),
            color: 'text-brick-dark',
            bg: 'bg-brick/10',
          },
          {
            icon: TrendingUp,
            label: '测验正确率',
            value: `${summaryStats.quizAccuracy.toFixed(0)}%`,
            color: 'text-forest-light',
            bg: 'bg-forest-light/10',
          },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            whileHover={{ y: -2, scale: 1.02 }}
            className="bg-cream-light rounded-xl p-5 border border-cream-dark shadow-sm"
          >
            <div className={`${stat.bg} w-10 h-10 rounded-lg flex items-center justify-center mb-3`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="font-body text-sm text-slate-dark">{stat.label}</p>
            <p className="font-display text-2xl font-bold text-forest-dark mt-1">
              {stat.value}
            </p>
          </motion.div>
        ))}
      </motion.div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mastery Distribution Pie Chart */}
        <motion.div
          variants={item}
          className="bg-cream-light rounded-xl p-6 border border-cream-dark shadow-sm"
        >
          <h2 className="font-display text-lg font-bold text-forest-dark mb-4">
            掌握度分布
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={masteryData}
                cx="50%"
                cy="50%"
                outerRadius={90}
                innerRadius={50}
                dataKey="value"
                paddingAngle={2}
                label={({ name, value }) => `${name}: ${value}`}
              >
                {masteryData.map((entry, index) => (
                  <Cell key={entry.level} fill={MASTERY_COLORS[index]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#F5F0E8',
                  border: '1px solid #E8E0D0',
                  borderRadius: '8px',
                  fontFamily: 'Source Sans Pro',
                }}
              />
              <Legend
                verticalAlign="bottom"
                formatter={(value: string) => (
                  <span className="text-sm text-forest-dark font-body">
                    {value}
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Learning by Scene Bar Chart */}
        <motion.div
          variants={item}
          className="bg-cream-light rounded-xl p-6 border border-cream-dark shadow-sm"
        >
          <h2 className="font-display text-lg font-bold text-forest-dark mb-4">
            各场景学习量
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={sceneData} layout="vertical">
              <XAxis type="number" allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="name"
                width={100}
                tick={{ fontSize: 12, fill: '#1E4030' }}
              />
              <Tooltip
                contentStyle={{
                  background: '#F5F0E8',
                  border: '1px solid #E8E0D0',
                  borderRadius: '8px',
                  fontFamily: 'Source Sans Pro',
                }}
                formatter={(value: number) => [`${value} 个表达`, '数量']}
              />
              <Bar dataKey="count" fill="#2D5F4A" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Learning Calendar */}
      <motion.div
        variants={item}
        className="bg-cream-light rounded-xl p-6 border border-cream-dark shadow-sm"
      >
        <h2 className="font-display text-lg font-bold text-forest-dark mb-4">
          学习日历（近30天）
        </h2>
        <div className="grid grid-cols-10 gap-2">
          {calendarDays.map(({ date, activity }) => (
            <motion.div
              key={date}
              whileHover={{ scale: 1.15 }}
              className="flex flex-col items-center"
              title={`${date}: ${activity} 次活动`}
            >
              <div
                className={`w-full aspect-square rounded-md ${getActivityColor(activity)} transition-colors`}
              />
              <span className="text-[10px] text-slate-dark mt-1 font-body">
                {formatDateLabel(date)}
              </span>
            </motion.div>
          ))}
        </div>
        <div className="flex items-center gap-4 mt-4 text-xs font-body text-slate-dark">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm bg-cream-dark inline-block" />
            无活动
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm bg-forest-light/50 inline-block" />
            少量活动
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm bg-forest inline-block" />
            活跃
          </span>
        </div>
      </motion.div>

      {/* Trend Line */}
      <motion.div
        variants={item}
        className="bg-cream-light rounded-xl p-6 border border-cream-dark shadow-sm"
      >
        <h2 className="font-display text-lg font-bold text-forest-dark mb-4">
          复习趋势（近14天）
        </h2>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={trendData}>
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: '#6F8A9A' }}
              axisLine={{ stroke: '#E8E0D0' }}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: '#6F8A9A' }}
              axisLine={{ stroke: '#E8E0D0' }}
            />
            <Tooltip
              contentStyle={{
                background: '#F5F0E8',
                border: '1px solid #E8E0D0',
                borderRadius: '8px',
                fontFamily: 'Source Sans Pro',
              }}
              formatter={(value: number) => [`${value} 次`, '复习次数']}
            />
            <Line
              type="monotone"
              dataKey="reviews"
              stroke="#2D5F4A"
              strokeWidth={2.5}
              dot={{ fill: '#2D5F4A', r: 4 }}
              activeDot={{ r: 6, fill: '#3A7A5F' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
    </motion.div>
  );
}
