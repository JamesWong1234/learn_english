import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, BookOpen, ChevronDown, ChevronUp, Sparkles, Pencil, Trash2, Plus, Upload } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { scenes } from '@/data/scenes';

const difficultyOptions = [
  { id: 'all', label: '全部' },
  { id: 'beginner', label: '初级' },
  { id: 'intermediate', label: '中级' },
  { id: 'advanced', label: '高级' },
];

const sceneOptions = [
  { id: 'all', label: '全部' },
  { id: 'work', label: '工作' },
  { id: 'life', label: '生活' },
];

const difficultyBorder: Record<string, string> = {
  beginner: 'border-l-green-500',
  intermediate: 'border-l-amber',
  advanced: 'border-l-brick',
};

const difficultyBadge: Record<string, { bg: string; text: string }> = {
  beginner: { bg: 'bg-green-100', text: 'text-green-800' },
  intermediate: { bg: 'bg-amber-100', text: 'text-amber-dark' },
  advanced: { bg: 'bg-brick/15', text: 'text-brick-dark' },
};

const difficultyLabel: Record<string, string> = {
  beginner: '初级',
  intermediate: '中级',
  advanced: '高级',
};

const getSceneName = (sceneId: string) => {
  return scenes.find((s) => s.id === sceneId)?.name ?? sceneId;
};

const getSubSceneName = (sceneId: string, subSceneId: string) => {
  const scene = scenes.find((s) => s.id === sceneId);
  return scene?.subScenes.find((ss) => ss.id === subSceneId)?.name ?? subSceneId;
};

const LibraryPage: React.FC = () => {
  const navigate = useNavigate();
  const expressions = useStore((s) => s.expressions);
  const reviewRecords = useStore((s) => s.reviewRecords);
  const deleteExpression = useStore((s) => s.deleteExpression);

  const [search, setSearch] = useState('');
  const [sceneFilter, setSceneFilter] = useState('all');
  const [subSceneFilter, setSubSceneFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const currentScene = scenes.find((s) => s.id === sceneFilter);

  const filtered = useMemo(() => {
    return expressions.filter((expr) => {
      if (search) {
        const q = search.toLowerCase();
        const match =
          expr.english.toLowerCase().includes(q) ||
          expr.chinese.includes(q) ||
          expr.tags.some((t) => t.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (sceneFilter !== 'all' && expr.scene !== sceneFilter) return false;
      if (subSceneFilter !== 'all' && expr.subScene !== subSceneFilter) return false;
      if (difficultyFilter !== 'all' && expr.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [expressions, search, sceneFilter, subSceneFilter, difficultyFilter]);

  const getMasteryLevel = (exprId: string) => {
    const record = reviewRecords.find((r) => r.expressionId === exprId);
    return record?.masteryLevel ?? 0;
  };

  const handleSceneChange = (id: string) => {
    setSceneFilter(id);
    setSubSceneFilter('all');
  };

  return (
    <div className="min-h-screen bg-cream-light pb-20">
      {/* Header */}
      <div className="bg-forest px-4 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-cream text-xl font-display font-bold">表达库</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/library/import')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cream/15 text-cream text-xs font-medium hover:bg-cream/25 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              批量导入
            </button>
            <button
              onClick={() => navigate('/library/add')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber text-cream text-xs font-medium hover:bg-amber-dark transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              添加
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索表达..."
            className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-cream/15 text-cream placeholder-cream/50 border border-cream/20 focus:outline-none focus:border-amber focus:ring-1 focus:ring-amber text-sm font-body"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-cream/60 hover:text-cream"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="px-4 pt-4 space-y-3">
        {/* Scene chips */}
        <div className="flex flex-wrap gap-2">
          {sceneOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => handleSceneChange(opt.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                sceneFilter === opt.id
                  ? 'bg-forest text-cream shadow-sm'
                  : 'bg-cream-dark/50 text-slate-dark hover:bg-cream-dark'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Sub-scene chips */}
        <AnimatePresence>
          {currentScene && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSubSceneFilter('all')}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    subSceneFilter === 'all'
                      ? 'bg-forest-light text-cream shadow-sm'
                      : 'bg-cream-dark/50 text-slate-dark hover:bg-cream-dark'
                  }`}
                >
                  全部
                </button>
                {currentScene.subScenes.map((ss) => (
                  <button
                    key={ss.id}
                    onClick={() => setSubSceneFilter(ss.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      subSceneFilter === ss.id
                        ? 'bg-forest-light text-cream shadow-sm'
                        : 'bg-cream-dark/50 text-slate-dark hover:bg-cream-dark'
                    }`}
                  >
                    {ss.name}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Difficulty chips */}
        <div className="flex flex-wrap gap-2">
          {difficultyOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setDifficultyFilter(opt.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                difficultyFilter === opt.id
                  ? 'bg-forest text-cream shadow-sm'
                  : 'bg-cream-dark/50 text-slate-dark hover:bg-cream-dark'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="px-4 pt-4 pb-2">
        <p className="text-xs text-slate-dark font-body">
          共 {filtered.length} 条表达
        </p>
      </div>

      {/* Expression Cards Grid */}
      <div className="px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <AnimatePresence>
          {filtered.map((expr, idx) => {
            const isExpanded = expandedId === expr.id;
            const mastery = getMasteryLevel(expr.id);
            const masteryDots = [0, 1, 2, 3];

            return (
              <motion.div
                key={expr.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, delay: idx * 0.03 }}
                onClick={() => setExpandedId(isExpanded ? null : expr.id)}
                className={`bg-cream-light rounded-xl border-l-4 ${difficultyBorder[expr.difficulty]} shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer overflow-hidden`}
              >
                <div className="p-4">
                  {/* Top row: badges */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex gap-1.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-forest/10 text-forest">
                        {getSceneName(expr.scene)}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate/15 text-slate-dark">
                        {getSubSceneName(expr.scene, expr.subScene)}
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${difficultyBadge[expr.difficulty].bg} ${difficultyBadge[expr.difficulty].text}`}
                    >
                      {difficultyLabel[expr.difficulty]}
                    </span>
                  </div>

                  {/* English expression */}
                  <h3 className="font-display text-base text-forest-dark font-semibold leading-snug mb-1">
                    {expr.english}
                  </h3>

                  {/* Chinese meaning */}
                  <p className="text-sm text-slate-dark font-body mb-2">
                    {expr.chinese}
                  </p>

                  {/* Mastery indicator */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-slate">掌握度</span>
                    <div className="flex gap-0.5">
                      {masteryDots.map((level) => (
                        <div
                          key={level}
                          className={`w-2 h-2 rounded-full ${
                            level <= mastery
                              ? level === 0
                                ? 'bg-slate/30'
                                : 'bg-forest'
                              : 'bg-cream-dark'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Expand indicator */}
                  <div className="flex justify-end mt-2">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate" />
                    )}
                  </div>

                  {/* Expanded content */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-3 mt-1 border-t border-cream-dark/60 space-y-2">
                          {expr.example && (
                            <div>
                              <p className="text-[11px] text-slate font-medium mb-0.5 flex items-center gap-1">
                                <BookOpen className="w-3 h-3" /> 例句
                              </p>
                              <p className="text-sm text-forest-dark font-body italic">
                                {expr.example}
                              </p>
                              <p className="text-xs text-slate-dark font-body mt-0.5">
                                {expr.exampleCn}
                              </p>
                            </div>
                          )}
                          {expr.note && (
                            <div>
                              <p className="text-[11px] text-slate font-medium mb-0.5 flex items-center gap-1">
                                <Sparkles className="w-3 h-3" /> 笔记
                              </p>
                              <p className="text-xs text-slate-dark font-body leading-relaxed">
                                {expr.note}
                              </p>
                            </div>
                          )}
                          {expr.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {expr.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-1.5 py-0.5 rounded text-[10px] bg-amber/15 text-amber-dark"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* 操作：编辑 / 删除 */}
                          <div className="flex items-center gap-2 pt-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/library/edit/${expr.id}`);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-forest/10 text-forest hover:bg-forest/20 transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              编辑
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (
                                  window.confirm(`确定删除「${expr.english}」吗？\n该表达的复习记录也会一并清除。`)
                                ) {
                                  deleteExpression(expr.id);
                                }
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-brick/10 text-brick-dark hover:bg-brick/20 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              删除
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-slate">
          <Search className="w-10 h-10 mb-3 opacity-40" />
          <p className="text-sm font-body">没有找到匹配的表达</p>
          <p className="text-xs mt-1 opacity-70">试试调整筛选条件</p>
        </div>
      )}
    </div>
  );
};

export default LibraryPage;
