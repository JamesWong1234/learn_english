import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Plus, Sparkles, BookOpen } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Expression } from '@/data/types';

const recommendExpressions: Expression[] = [
  {
    id: 'rec-work-001',
    english: "Let's touch base tomorrow.",
    chinese: '我们明天联系一下。',
    scene: 'work',
    subScene: 'collaboration',
    difficulty: 'intermediate',
    example: "Let's touch base tomorrow to discuss the progress.",
    exampleCn: '我们明天联系一下讨论进展。',
    note: '"touch base" 是联系、碰面的意思。',
    tags: ['协作', '约定', '常用'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-work-002',
    english: "I'll loop you in.",
    chinese: '我会把你加进来。',
    scene: 'work',
    subScene: 'email',
    difficulty: 'intermediate',
    example: "I'll loop you in on the email thread.",
    exampleCn: '我会把你加到邮件线程里。',
    note: '"loop someone in" 是让人参与、知情的意思。',
    tags: ['邮件', '沟通', '地道'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-work-003',
    english: "Let's sync up later.",
    chinese: '我们稍后同步一下。',
    scene: 'work',
    subScene: 'meeting',
    difficulty: 'intermediate',
    example: "Let's sync up later this week to align on the plan.",
    exampleCn: '我们本周晚些时候同步一下，对齐计划。',
    note: '"sync up" 是同步信息、对齐进度的意思。',
    tags: ['会议', '同步', '常用'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-work-004',
    english: "I'll take the lead on this.",
    chinese: '我来负责这个。',
    scene: 'work',
    subScene: 'collaboration',
    difficulty: 'intermediate',
    example: "Don't worry, I'll take the lead on this project.",
    exampleCn: '别担心，我来负责这个项目。',
    note: '"take the lead" 是主导、负责的意思。',
    tags: ['协作', '责任', '常用'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-work-005',
    english: "Let's brainstorm this.",
    chinese: '我们来头脑风暴一下。',
    scene: 'work',
    subScene: 'meeting',
    difficulty: 'beginner',
    example: "This is a tricky problem. Let's brainstorm some solutions.",
    exampleCn: '这是个棘手的问题。我们来头脑风暴一些解决方案。',
    note: '"brainstorm" 是头脑风暴、集思广益的意思。',
    tags: ['会议', '创意', '常用'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-life-001',
    english: "Let's grab coffee sometime.",
    chinese: '我们找个时间喝咖啡吧。',
    scene: 'life',
    subScene: 'social',
    difficulty: 'beginner',
    example: "It was great meeting you. Let's grab coffee sometime.",
    exampleCn: '很高兴认识你。我们找个时间喝咖啡吧。',
    note: '"grab coffee" 是喝咖啡的随意表达。',
    tags: ['社交', '约会', '地道'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-life-002',
    english: "I'm down for whatever.",
    chinese: '我都可以。',
    scene: 'life',
    subScene: 'social',
    difficulty: 'intermediate',
    example: "What do you want to do tonight? - I'm down for whatever.",
    exampleCn: '今晚想做什么？- 我都可以。',
    note: '"I\'m down" 表示愿意、同意。',
    tags: ['社交', '随意', '地道'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-life-003',
    english: "Let's call it a day.",
    chinese: '今天就到这里吧。',
    scene: 'life',
    subScene: 'daily',
    difficulty: 'intermediate',
    example: "We've done enough. Let's call it a day.",
    exampleCn: '我们已经做得够多了。今天就到这里吧。',
    note: '"call it a day" 是结束一天工作的意思。',
    tags: ['办公', '结束', '地道'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-life-004',
    english: "I'll sleep on it.",
    chinese: '我考虑一下再决定。',
    scene: 'life',
    subScene: 'daily',
    difficulty: 'intermediate',
    example: "That's a big decision. I'll sleep on it and let you know tomorrow.",
    exampleCn: '这是个重大的决定。我考虑一下再决定，明天告诉你。',
    note: '"sleep on it" 是考虑一晚再决定的意思。',
    tags: ['日常', '决策', '地道'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-life-005',
    english: "Let's play it by ear.",
    chinese: '我们见机行事吧。',
    scene: 'life',
    subScene: 'daily',
    difficulty: 'advanced',
    example: "I'm not sure about the plan yet. Let's play it by ear.",
    exampleCn: '我还不确定计划。我们见机行事吧。',
    note: '"play it by ear" 是随机应变、见机行事的意思。',
    tags: ['日常', '灵活', '习语'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-work-006',
    english: "Can you give me a hand?",
    chinese: '你能帮我一下吗？',
    scene: 'work',
    subScene: 'collaboration',
    difficulty: 'beginner',
    example: "I'm stuck on this task. Can you give me a hand?",
    exampleCn: '我卡在这个任务上了。你能帮我一下吗？',
    note: '"give someone a hand" 是帮助某人的意思。',
    tags: ['协作', '求助', '常用'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-work-007',
    english: "Let's wrap this up.",
    chinese: '我们把这件事收尾吧。',
    scene: 'work',
    subScene: 'meeting',
    difficulty: 'intermediate',
    example: "We're running out of time. Let's wrap this up.",
    exampleCn: '我们快没时间了。我们把这件事收尾吧。',
    note: '"wrap up" 是结束、收尾的意思。',
    tags: ['会议', '结束', '常用'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-life-006',
    english: "I'm pumped!",
    chinese: '我好激动！',
    scene: 'life',
    subScene: 'emotion',
    difficulty: 'intermediate',
    example: "I'm so pumped for the concert tonight!",
    exampleCn: '我对今晚的演唱会感到好激动！',
    note: '"pumped" 表示非常兴奋、激动。',
    tags: ['情感', '兴奋', '地道'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-life-007',
    english: "Let's wing it.",
    chinese: '我们随机应变吧。',
    scene: 'life',
    subScene: 'social',
    difficulty: 'advanced',
    example: "We don't have a plan. Let's just wing it.",
    exampleCn: '我们没有计划。就随机应变吧。',
    note: '"wing it" 是即兴发挥、随机应变的意思。',
    tags: ['社交', '即兴', '地道'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-work-008',
    english: "I'll follow up on this.",
    chinese: '我会跟进这个。',
    scene: 'work',
    subScene: 'email',
    difficulty: 'beginner',
    example: "Thanks for the update. I'll follow up on this next week.",
    exampleCn: '谢谢更新。我下周会跟进这个。',
    note: '"follow up" 是跟进的意思。',
    tags: ['邮件', '跟进', '常用'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-work-009',
    english: "Let's get everyone on the same page.",
    chinese: '让我们达成共识。',
    scene: 'work',
    subScene: 'meeting',
    difficulty: 'intermediate',
    example: "Before we proceed, let's get everyone on the same page.",
    exampleCn: '在继续之前，让我们达成共识。',
    note: '"on the same page" 是达成共识、意见一致的意思。',
    tags: ['会议', '共识', '地道'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-life-008',
    english: "I'm swamped with work.",
    chinese: '我工作忙得不可开交。',
    scene: 'life',
    subScene: 'daily',
    difficulty: 'intermediate',
    example: "Sorry I can't make it. I'm swamped with work this week.",
    exampleCn: '抱歉我去不了。我这周工作忙得不可开交。',
    note: '"swamped" 是非常忙碌的意思。',
    tags: ['日常', '忙碌', '地道'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-life-009',
    english: "Let's catch up soon.",
    chinese: '我们很快聚聚吧。',
    scene: 'life',
    subScene: 'social',
    difficulty: 'beginner',
    example: "It was great seeing you. Let's catch up soon.",
    exampleCn: '很高兴见到你。我们很快聚聚吧。',
    note: '"catch up" 是叙旧、聚聚的意思。',
    tags: ['社交', '叙旧', '常用'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-work-010',
    english: "I'll keep you posted.",
    chinese: '我会随时通知你。',
    scene: 'work',
    subScene: 'collaboration',
    difficulty: 'intermediate',
    example: "Don't worry, I'll keep you posted on any changes.",
    exampleCn: '别担心，有任何变化我会随时通知你。',
    note: '"keep someone posted" 是随时通知某人的意思。',
    tags: ['协作', '沟通', '地道'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rec-life-010',
    english: "I'm on cloud nine.",
    chinese: '我高兴极了。',
    scene: 'life',
    subScene: 'emotion',
    difficulty: 'advanced',
    example: "I got the job! I'm on cloud nine!",
    exampleCn: '我得到那份工作了！我高兴极了！',
    note: '"on cloud nine" 是非常高兴、兴奋的意思。',
    tags: ['情感', '开心', '习语'],
    createdAt: new Date().toISOString(),
  },
];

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

export default function DiscoverPage() {
  const expressions = useStore((s) => s.expressions);
  const reviewRecords = useStore((s) => s.reviewRecords);
  const addExpression = useStore((s) => s.addExpression);

  const availableExpressions = useMemo(() => {
    const existingIds = new Set(expressions.map((e) => e.id));
    return recommendExpressions.filter((e) => !existingIds.has(e.id));
  }, [expressions]);

  const tips = useMemo(() => {
    const result: string[] = [];
    if (expressions.length < 10) {
      result.push('开始添加一些表达吧！');
    }
    const unreviewedCount = expressions.filter(
      (e) => !reviewRecords.find((r) => r.expressionId === e.id)
    ).length;
    if (unreviewedCount > 5) {
      result.push('别忘了复习今天的内容');
    }
    if (reviewRecords.length > 10) {
      result.push('继续保持学习势头！');
    }
    if (result.length === 0) {
      result.push('每天坚持学习，进步看得见！');
    }
    return result;
  }, [expressions, reviewRecords]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-forest-light/20 text-forest-dark';
      case 'intermediate':
        return 'bg-amber/20 text-amber-dark';
      case 'advanced':
        return 'bg-brick/20 text-brick-dark';
      default:
        return 'bg-slate/20 text-slate-dark';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return '初级';
      case 'intermediate':
        return '中级';
      case 'advanced':
        return '高级';
      default:
        return difficulty;
    }
  };

  const handleAdd = (expr: Expression) => {
    addExpression(expr);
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
          <Lightbulb className="w-8 h-8 text-amber" />
          灵感推荐
        </h1>
        <p className="text-slate-dark mt-1 font-body">
          发现新的表达，丰富你的英语库
        </p>
      </motion.div>

      {/* Learning Tips */}
      <motion.div
        variants={item}
        className="bg-gradient-to-br from-amber/10 to-cream-light rounded-xl p-6 border border-amber/30 shadow-sm"
      >
        <h2 className="font-display text-lg font-bold text-forest-dark mb-3 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber" />
          学习建议
        </h2>
        <ul className="space-y-2">
          {tips.map((tip, idx) => (
            <motion.li
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-start gap-2 text-forest-dark font-body"
            >
              <span className="text-amber mt-0.5">•</span>
              <span>{tip}</span>
            </motion.li>
          ))}
        </ul>
      </motion.div>

      {/* Recommended Expressions */}
      <motion.div variants={item}>
        <h2 className="font-display text-xl font-bold text-forest-dark mb-4 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-forest" />
          为你推荐
        </h2>
        {availableExpressions.length === 0 ? (
          <div className="bg-cream-light rounded-xl p-8 border border-cream-dark text-center">
            <p className="text-slate-dark font-body">
              所有推荐表达都已添加到你的库中！
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableExpressions.map((expr) => (
              <motion.div
                key={expr.id}
                whileHover={{ y: -4, scale: 1.02 }}
                className="bg-cream-light rounded-xl p-5 border border-cream-dark shadow-sm flex flex-col"
              >
                <div className="flex-1">
                  <p className="font-display text-lg font-bold text-forest-dark mb-1">
                    {expr.english}
                  </p>
                  <p className="font-body text-sm text-slate-dark mb-3">
                    {expr.chinese}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="text-xs px-2 py-1 rounded-full bg-forest/10 text-forest-dark font-body">
                      {expr.scene === 'work' ? '工作' : '生活'}
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-body ${getDifficultyColor(
                        expr.difficulty
                      )}`}
                    >
                      {getDifficultyLabel(expr.difficulty)}
                    </span>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleAdd(expr)}
                  className="w-full mt-auto bg-forest text-cream rounded-lg py-2 font-body text-sm flex items-center justify-center gap-2 hover:bg-forest-light transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  添加
                </motion.button>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
