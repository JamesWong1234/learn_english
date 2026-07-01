import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Save, Lightbulb } from 'lucide-react';
import { scenes } from '@/data/scenes';
import { useStore } from '@/store/useStore';
import { Expression } from '@/data/types';

type Difficulty = 'beginner' | 'intermediate' | 'advanced';

const difficultyOptions: { id: Difficulty; label: string }[] = [
  { id: 'beginner', label: '初级' },
  { id: 'intermediate', label: '中级' },
  { id: 'advanced', label: '高级' },
];

const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

const AddExpressionPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  const addExpression = useStore((s) => s.addExpression);
  const updateExpression = useStore((s) => s.updateExpression);
  const expressions = useStore((s) => s.expressions);
  const editingExpr = useMemo(
    () => (id ? expressions.find((e) => e.id === id) : undefined),
    [id, expressions],
  );

  const [english, setEnglish] = useState('');
  const [chinese, setChinese] = useState('');
  const [scene, setScene] = useState('work');
  const [subScene, setSubScene] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [example, setExample] = useState('');
  const [exampleCn, setExampleCn] = useState('');
  const [note, setNote] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  // 编辑模式：表达加载后回填表单（仅回填一次，避免覆盖用户输入）
  const filledRef = useRef(false);
  useEffect(() => {
    if (editingExpr && !filledRef.current) {
      filledRef.current = true;
      setEnglish(editingExpr.english);
      setChinese(editingExpr.chinese);
      setScene(editingExpr.scene);
      setSubScene(editingExpr.subScene);
      setDifficulty(editingExpr.difficulty);
      setExample(editingExpr.example);
      setExampleCn(editingExpr.exampleCn);
      setNote(editingExpr.note);
      setTagsInput(editingExpr.tags.join(', '));
    }
  }, [editingExpr]);

  const currentScene = useMemo(
    () => scenes.find((s) => s.id === scene),
    [scene],
  );

  // 智能建议：同子场景（无则同场景）的已有表达，作为搭配参考
  const suggestions = useMemo(() => {
    return expressions
      .filter((e) => e.id !== id && e.scene === scene && (!subScene || e.subScene === subScene))
      .slice(0, 5);
  }, [expressions, scene, subScene, id]);

  const handleSceneChange = (newScene: string) => {
    setScene(newScene);
    setSubScene('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!english.trim() || !chinese.trim()) return;

    const data = {
      english: english.trim(),
      chinese: chinese.trim(),
      scene,
      subScene: subScene || currentScene?.subScenes[0]?.id || '',
      difficulty,
      example: example.trim(),
      exampleCn: exampleCn.trim(),
      note: note.trim(),
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    if (isEditing && editingExpr) {
      updateExpression({ ...editingExpr, ...data });
    } else {
      addExpression({ ...data, id: generateId(), createdAt: new Date().toISOString() } as Expression);
    }
    navigate('/library');
  };

  return (
    <div className="min-h-screen bg-cream-light pb-10">
      {/* Header */}
      <div className="bg-forest px-4 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={() => navigate('/library')}
            className="text-cream/80 hover:text-cream transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-cream text-xl font-display font-bold">
            {isEditing ? '编辑表达' : '添加表达'}
          </h1>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="px-4 pt-5">
        <div className="bg-cream-light rounded-2xl shadow-sm border border-cream-dark/40 p-5 space-y-5">
          {/* English expression */}
          <div>
            <label className="block text-sm font-medium text-forest-dark font-body mb-1.5">
              英文表达 <span className="text-brick">*</span>
            </label>
            <input
              type="text"
              value={english}
              onChange={(e) => setEnglish(e.target.value)}
              placeholder="e.g. Let's circle back on this."
              required
              className="w-full px-3 py-2.5 rounded-lg border border-cream-dark bg-white text-forest-dark text-sm font-body placeholder:text-slate/60 focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30 transition-colors"
            />
          </div>

          {/* Chinese meaning */}
          <div>
            <label className="block text-sm font-medium text-forest-dark font-body mb-1.5">
              中文含义 <span className="text-brick">*</span>
            </label>
            <input
              type="text"
              value={chinese}
              onChange={(e) => setChinese(e.target.value)}
              placeholder="e.g. 我们稍后再回到这个话题。"
              required
              className="w-full px-3 py-2.5 rounded-lg border border-cream-dark bg-white text-forest-dark text-sm font-body placeholder:text-slate/60 focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30 transition-colors"
            />
          </div>

          {/* Scene selector */}
          <div>
            <label className="block text-sm font-medium text-forest-dark font-body mb-1.5">
              场景
            </label>
            <select
              value={scene}
              onChange={(e) => handleSceneChange(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-cream-dark bg-white text-forest-dark text-sm font-body focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30 transition-colors appearance-none"
            >
              {scenes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sub-scene selector */}
          <div>
            <label className="block text-sm font-medium text-forest-dark font-body mb-1.5">
              子场景
            </label>
            <select
              value={subScene}
              onChange={(e) => setSubScene(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-cream-dark bg-white text-forest-dark text-sm font-body focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30 transition-colors appearance-none"
            >
              <option value="">请选择子场景</option>
              {currentScene?.subScenes.map((ss) => (
                <option key={ss.id} value={ss.id}>
                  {ss.name} — {ss.description}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty selector */}
          <div>
            <label className="block text-sm font-medium text-forest-dark font-body mb-2">
              难度
            </label>
            <div className="flex gap-3">
              {difficultyOptions.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border cursor-pointer transition-all text-sm font-medium ${
                    difficulty === opt.id
                      ? 'border-forest bg-forest/10 text-forest'
                      : 'border-cream-dark bg-white text-slate-dark hover:border-forest/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="difficulty"
                    value={opt.id}
                    checked={difficulty === opt.id}
                    onChange={() => setDifficulty(opt.id)}
                    className="sr-only"
                  />
                  <div
                    className={`w-2.5 h-2.5 rounded-full border-2 ${
                      difficulty === opt.id
                        ? 'border-forest bg-forest'
                        : 'border-slate bg-transparent'
                    }`}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          {/* Example sentence */}
          <div>
            <label className="block text-sm font-medium text-forest-dark font-body mb-1.5">
              例句
            </label>
            <textarea
              value={example}
              onChange={(e) => setExample(e.target.value)}
              placeholder="e.g. That's a great point. Let's circle back on it after the agenda."
              rows={3}
              className="w-full px-3 py-2.5 rounded-lg border border-cream-dark bg-white text-forest-dark text-sm font-body placeholder:text-slate/60 focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30 transition-colors resize-none"
            />
          </div>

          {/* Example Chinese translation */}
          <div>
            <label className="block text-sm font-medium text-forest-dark font-body mb-1.5">
              例句翻译
            </label>
            <input
              type="text"
              value={exampleCn}
              onChange={(e) => setExampleCn(e.target.value)}
              placeholder="e.g. 说得好。我们等议程结束后再回来讨论这个。"
              className="w-full px-3 py-2.5 rounded-lg border border-cream-dark bg-white text-forest-dark text-sm font-body placeholder:text-slate/60 focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30 transition-colors"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-forest-dark font-body mb-1.5">
              笔记
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="用法说明、易混淆点、记忆技巧等..."
              rows={3}
              className="w-full px-3 py-2.5 rounded-lg border border-cream-dark bg-white text-forest-dark text-sm font-body placeholder:text-slate/60 focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30 transition-colors resize-none"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-forest-dark font-body mb-1.5">
              标签
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="用逗号分隔，如：会议, 常用, 地道"
              className="w-full px-3 py-2.5 rounded-lg border border-cream-dark bg-white text-forest-dark text-sm font-body placeholder:text-slate/60 focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30 transition-colors"
            />
            {tagsInput && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tagsInput
                  .split(',')
                  .map((t) => t.trim())
                  .filter(Boolean)
                  .map((tag, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-full text-[11px] bg-amber/15 text-amber-dark font-body"
                    >
                      #{tag}
                    </span>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* 智能建议：同场景相关表达 */}
        {suggestions.length > 0 && (
          <div className="mt-5 bg-amber/5 border border-amber/30 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-forest-dark font-body mb-1 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber" />
              相关表达参考
            </h3>
            <p className="text-xs text-slate-dark font-body mb-3">
              同场景下已有的表达，避免重复、也可作为搭配灵感
            </p>
            <ul className="space-y-2">
              {suggestions.map((s) => (
                <li
                  key={s.id}
                  className="bg-white rounded-lg border border-cream-dark px-3 py-2"
                >
                  <p className="text-sm font-medium text-forest-dark font-body">{s.english}</p>
                  <p className="text-xs text-slate-dark font-body">{s.chinese}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={!english.trim() || !chinese.trim()}
          className="w-full mt-6 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-forest text-cream font-body font-semibold text-sm shadow-sm hover:bg-forest-dark active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-forest"
        >
          {isEditing ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isEditing ? '保存修改' : '添加表达'}
        </button>
      </form>
    </div>
  );
};

export default AddExpressionPage;
