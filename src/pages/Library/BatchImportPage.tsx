import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, FileText, CheckCircle2, AlertTriangle, Download } from 'lucide-react';
import { scenes } from '@/data/scenes';
import { useStore } from '@/store/useStore';
import type { Expression } from '@/data/types';

type Difficulty = 'beginner' | 'intermediate' | 'advanced';

const difficultyOptions: { id: Difficulty; label: string }[] = [
  { id: 'beginner', label: '初级' },
  { id: 'intermediate', label: '中级' },
  { id: 'advanced', label: '高级' },
];

interface ParsedRow {
  line: number;
  english: string;
  chinese: string;
  example: string;
  exampleCn: string;
  note: string;
  tags: string[];
  valid: boolean;
  error?: string;
}

const SAMPLE = `# 每行一条：英文 | 中文 | 例句 | 例句翻译 | 笔记 | 标签(用;分隔)
# 只有前两项必填，# 开头的行会被忽略
Let's touch base tomorrow. | 我们明天联系一下 | Let's touch base tomorrow to sync up. | 我们明天联系一下同步进展 | touch base=简短沟通 | 协作;常用
I'm swamped. | 我忙得不可开交 | Sorry, I'm swamped this week. | 抱歉这周我忙翻了 |  | 日常
Let's play it by ear. | 我们见机行事吧 |  |  | play it by ear=随机应变 | 习语`;

const parseText = (text: string): ParsedRow[] => {
  const rows: ParsedRow[] = [];
  text.split('\n').forEach((raw, idx) => {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    // 兼容 Excel 复制（Tab 分隔）与手写竖线分隔
    const delim = raw.includes('\t') ? '\t' : '|';
    const parts = raw.split(delim).map((p) => p.trim());
    const [english = '', chinese = '', example = '', exampleCn = '', note = '', tagsStr = ''] = parts;
    const tags = tagsStr ? tagsStr.split(/[;,，、]/).map((t) => t.trim()).filter(Boolean) : [];
    const valid = !!english && !!chinese;
    rows.push({
      line: idx + 1,
      english,
      chinese,
      example,
      exampleCn,
      note,
      tags,
      valid,
      error: valid ? undefined : '缺少英文或中文',
    });
  });
  return rows;
};

const BatchImportPage: React.FC = () => {
  const navigate = useNavigate();
  const addExpressions = useStore((s) => s.addExpressions);
  const fileRef = useRef<HTMLInputElement>(null);

  const [text, setText] = useState('');
  const [scene, setScene] = useState('work');
  const [subScene, setSubScene] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('intermediate');

  const currentScene = useMemo(() => scenes.find((s) => s.id === scene), [scene]);
  const rows = useMemo(() => parseText(text), [text]);
  const validRows = rows.filter((r) => r.valid);
  const invalidRows = rows.filter((r) => !r.valid);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setText(await file.text());
  };

  const handleImport = () => {
    if (validRows.length === 0) return;
    const subSceneId = subScene || currentScene?.subScenes[0]?.id || '';
    const now = Date.now();
    const exprs: Expression[] = validRows.map((r, i) => ({
      id: `${now}-${i}-${Math.random().toString(36).slice(2, 8)}`,
      english: r.english,
      chinese: r.chinese,
      scene,
      subScene: subSceneId,
      difficulty,
      example: r.example,
      exampleCn: r.exampleCn,
      note: r.note,
      tags: r.tags,
      createdAt: new Date().toISOString(),
    }));
    addExpressions(exprs);
    navigate('/library');
  };

  return (
    <div className="min-h-screen bg-cream-light pb-10">
      {/* Header */}
      <div className="bg-forest px-4 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-1">
          <button
            onClick={() => navigate('/library')}
            className="text-cream/80 hover:text-cream transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-cream text-xl font-display font-bold">批量导入</h1>
        </div>
        <p className="text-cream/70 text-sm font-body ml-8">
          一次粘贴多条，快速建立你的表达库
        </p>
      </div>

      <div className="px-4 pt-5 max-w-3xl">
        {/* 格式说明 */}
        <div className="bg-amber/5 border border-amber/30 rounded-xl p-4 mb-4">
          <p className="text-sm font-semibold text-forest-dark font-body mb-1 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-amber" />
            格式：每行一条，用 <code className="bg-cream-dark px-1 rounded">|</code> 分隔
          </p>
          <p className="text-xs text-slate-dark font-body">
            英文 | 中文 | 例句 | 例句翻译 | 笔记 | 标签(用 ; 分隔)　—　只有<b>英文、中文</b>必填，其余可留空。
            也支持直接从 Excel 复制粘贴（Tab 分隔）。
          </p>
        </div>

        {/* 批量默认设置 */}
        <div className="bg-cream-light border border-cream-dark rounded-xl p-4 mb-4 space-y-3">
          <p className="text-sm font-semibold text-forest-dark font-body">
            这批表达统一归类为：
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={scene}
              onChange={(e) => {
                setScene(e.target.value);
                setSubScene('');
              }}
              className="px-3 py-2 rounded-lg border border-cream-dark bg-white text-forest-dark text-sm font-body focus:outline-none focus:border-forest"
            >
              {scenes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={subScene}
              onChange={(e) => setSubScene(e.target.value)}
              className="px-3 py-2 rounded-lg border border-cream-dark bg-white text-forest-dark text-sm font-body focus:outline-none focus:border-forest"
            >
              <option value="">{currentScene?.subScenes[0]?.name}（默认）</option>
              {currentScene?.subScenes.map((ss) => (
                <option key={ss.id} value={ss.id}>
                  {ss.name}
                </option>
              ))}
            </select>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              className="px-3 py-2 rounded-lg border border-cream-dark bg-white text-forest-dark text-sm font-body focus:outline-none focus:border-forest"
            >
              {difficultyOptions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
          <p className="text-xs text-slate font-body">
            导入后可在表达库里逐条编辑修改场景/难度。
          </p>
        </div>

        {/* 输入区 */}
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-semibold text-forest-dark font-body">粘贴内容</label>
          <div className="flex gap-2">
            <button
              onClick={() => setText(SAMPLE)}
              className="text-xs px-2.5 py-1 rounded-lg bg-cream-dark text-forest-dark hover:bg-cream transition-colors"
            >
              填入示例
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="text-xs px-2.5 py-1 rounded-lg bg-cream-dark text-forest-dark hover:bg-cream transition-colors inline-flex items-center gap-1"
            >
              <Upload className="w-3.5 h-3.5" />
              导入文件
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.csv,text/plain,text/csv"
              onChange={handleFile}
              className="hidden"
            />
          </div>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          placeholder="Let's circle back on this. | 我们稍后再聊这个 | ... "
          className="w-full px-3 py-2.5 rounded-lg border border-cream-dark bg-white text-forest-dark text-sm font-mono placeholder:text-slate/60 focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30 resize-y"
        />

        {/* 预览 */}
        {rows.length > 0 && (
          <div className="mt-4">
            <div className="flex items-center gap-4 mb-2 text-sm font-body">
              <span className="flex items-center gap-1 text-forest">
                <CheckCircle2 className="w-4 h-4" />
                {validRows.length} 条可导入
              </span>
              {invalidRows.length > 0 && (
                <span className="flex items-center gap-1 text-brick-dark">
                  <AlertTriangle className="w-4 h-4" />
                  {invalidRows.length} 条有问题（将跳过）
                </span>
              )}
            </div>
            <div className="border border-cream-dark rounded-xl overflow-hidden max-h-72 overflow-y-auto">
              <table className="w-full text-sm font-body">
                <thead className="bg-cream-dark/40 text-slate-dark text-xs sticky top-0">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">英文</th>
                    <th className="text-left px-3 py-2 font-medium">中文</th>
                    <th className="text-left px-3 py-2 font-medium w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr
                      key={i}
                      className={`border-t border-cream-dark/50 ${r.valid ? '' : 'bg-brick/5'}`}
                    >
                      <td className="px-3 py-2 text-forest-dark">{r.english || <span className="text-brick">—</span>}</td>
                      <td className="px-3 py-2 text-slate-dark">{r.chinese || <span className="text-brick">—</span>}</td>
                      <td className="px-3 py-2">
                        {r.valid ? (
                          <CheckCircle2 className="w-4 h-4 text-forest" />
                        ) : (
                          <span title={r.error}>
                            <AlertTriangle className="w-4 h-4 text-brick" />
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 导入按钮 */}
        <button
          onClick={handleImport}
          disabled={validRows.length === 0}
          className="w-full mt-5 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-forest text-cream font-body font-semibold text-sm shadow-sm hover:bg-forest-dark active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-4 h-4" />
          导入 {validRows.length > 0 ? `${validRows.length} 条` : ''}
        </button>
      </div>
    </div>
  );
};

export default BatchImportPage;
