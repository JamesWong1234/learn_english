import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings as SettingsIcon,
  Download,
  Upload,
  Camera,
  History,
  RotateCcw,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { AppState } from '@/data/types';
import {
  serializeExport,
  parseImport,
  downloadJson,
  loadSnapshots,
  addSnapshot,
  deleteSnapshot,
  getLastExport,
  setLastExport,
  exportNeeded,
  getToday,
  type Snapshot,
} from '@/utils/storage';

type Notice = { type: 'success' | 'error' | 'info'; text: string } | null;

const formatDateTime = (iso: string): string => {
  const d = new Date(iso);
  const p = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

const reviewedCount = (s: AppState) =>
  s.reviewRecords.filter((r) => r.reviewedAt !== '').length;

export default function SettingsPage() {
  const store = useStore();
  const replaceAllState = useStore((s) => s.replaceAllState);

  const fileRef = useRef<HTMLInputElement>(null);
  const [snapshots, setSnapshots] = useState<Snapshot[]>(() => loadSnapshots());
  const [lastExport, setLastExportState] = useState<string | null>(() => getLastExport());
  const [notice, setNotice] = useState<Notice>(null);

  const currentState: AppState = useMemo(
    () => ({
      expressions: store.expressions,
      reviewRecords: store.reviewRecords,
      quizRecords: store.quizRecords,
      quizQuestions: store.quizQuestions,
      dailyLogs: store.dailyLogs,
      initialized: store.initialized,
    }),
    [store]
  );

  const totalReviewed = reviewedCount(currentState);

  const handleExport = () => {
    try {
      downloadJson(`learn-english-backup-${getToday()}.json`, serializeExport(currentState));
      const now = new Date().toISOString();
      setLastExport(now);
      setLastExportState(now);
      setNotice({ type: 'success', text: '已导出备份文件，请妥善保存到本地或网盘。' });
    } catch {
      setNotice({ type: 'error', text: '导出失败，请重试。' });
    }
  };

  const handleImportClick = () => fileRef.current?.click();

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // 允许重复选择同一文件
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseImport(text);
      const ok = window.confirm(
        `将用导入的数据覆盖当前进度：\n表达 ${imported.expressions.length} 条、复习记录 ${reviewedCount(imported)} 条。\n\n建议先「立即创建快照」以便回滚。确定导入吗？`
      );
      if (!ok) return;
      replaceAllState(imported);
      setSnapshots(loadSnapshots());
      setNotice({ type: 'success', text: '导入成功，进度已恢复。' });
    } catch (err) {
      setNotice({
        type: 'error',
        text: `导入失败：${err instanceof Error ? err.message : '无法解析文件'}`,
      });
    }
  };

  const handleSnapshot = () => {
    setSnapshots(addSnapshot(currentState, 'manual'));
    setNotice({ type: 'success', text: '已创建当前进度的快照。' });
  };

  const handleRestore = (snap: Snapshot) => {
    const ok = window.confirm(
      `回滚到 ${formatDateTime(snap.createdAt)} 的快照？\n当前未保存到文件的进度将被覆盖。`
    );
    if (!ok) return;
    replaceAllState(snap.state);
    setNotice({ type: 'success', text: '已回滚到所选快照。' });
  };

  const handleDeleteSnapshot = (id: string) => {
    setSnapshots(deleteSnapshot(id));
  };

  const reminder = exportNeeded();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 max-w-3xl"
    >
      {/* 标题 */}
      <div>
        <h1 className="font-display text-3xl font-bold text-forest-dark flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-forest" />
          设置 · 数据备份
        </h1>
        <p className="text-slate-dark mt-1 font-body">
          学习进度仅保存在本浏览器中，请定期导出备份，避免清除缓存或更换设备时丢失。
        </p>
      </div>

      {/* 通知 */}
      {notice && (
        <div
          className={`flex items-start gap-2 rounded-xl p-4 text-sm font-body border ${
            notice.type === 'success'
              ? 'bg-forest/5 border-forest/30 text-forest-dark'
              : notice.type === 'error'
              ? 'bg-brick/5 border-brick/30 text-brick-dark'
              : 'bg-amber/10 border-amber/30 text-amber-dark'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          ) : notice.type === 'error' ? (
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          ) : (
            <Info className="w-5 h-5 flex-shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* 导出 / 导入 */}
      <section className="bg-cream-light rounded-2xl border border-cream-dark shadow-sm p-6">
        <h2 className="font-display text-lg font-bold text-forest-dark mb-1">导出与导入</h2>
        <p className="text-sm text-slate-dark font-body mb-4">
          导出会下载一个 JSON 文件，包含全部表达、复习记录、测验与日志。换设备或重装系统时用「导入」即可恢复。
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-forest text-cream rounded-xl font-medium hover:bg-forest-dark transition-colors"
          >
            <Download className="w-5 h-5" />
            导出备份
          </button>
          <button
            onClick={handleImportClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-cream-dark text-forest-dark rounded-xl font-medium hover:bg-cream transition-colors"
          >
            <Upload className="w-5 h-5" />
            导入恢复
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        <div
          className={`mt-4 text-sm font-body flex items-center gap-2 ${
            reminder ? 'text-brick-dark' : 'text-slate-dark'
          }`}
        >
          {reminder ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {lastExport
            ? `上次导出：${formatDateTime(lastExport)}${reminder ? '（已超过 7 天，建议再次导出）' : ''}`
            : '你还从未导出过备份，强烈建议立即导出一次。'}
        </div>
      </section>

      {/* 自动快照 */}
      <section className="bg-cream-light rounded-2xl border border-cream-dark shadow-sm p-6">
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-display text-lg font-bold text-forest-dark flex items-center gap-2">
            <History className="w-5 h-5 text-forest" />
            自动快照
          </h2>
          <button
            onClick={handleSnapshot}
            className="inline-flex items-center gap-2 px-4 py-2 bg-amber text-cream rounded-lg text-sm font-medium hover:bg-amber-dark transition-colors"
          >
            <Camera className="w-4 h-4" />
            立即创建快照
          </button>
        </div>
        <p className="text-sm text-slate-dark font-body mb-4">
          每天首次打开应用会自动保存一份快照（最多保留 10 份），可一键回滚，防止应用内误操作。
          注意：快照同样存在本浏览器，<span className="text-brick-dark font-medium">清除浏览器数据会一并清掉</span>，长期备份请用上方导出。
        </p>

        {snapshots.length === 0 ? (
          <p className="text-sm text-slate font-body py-4 text-center">暂无快照</p>
        ) : (
          <ul className="space-y-2">
            {snapshots.map((snap) => (
              <li
                key={snap.id}
                className="flex items-center justify-between gap-3 bg-white rounded-xl border border-cream-dark px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-forest-dark font-body flex items-center gap-2">
                    {formatDateTime(snap.createdAt)}
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        snap.source === 'auto'
                          ? 'bg-slate/15 text-slate-dark'
                          : 'bg-amber/15 text-amber-dark'
                      }`}
                    >
                      {snap.source === 'auto' ? '自动' : '手动'}
                    </span>
                  </p>
                  <p className="text-xs text-slate-dark font-body mt-0.5">
                    表达 {snap.expressionCount} 条 · 已复习 {snap.reviewedCount} 条
                  </p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => handleRestore(snap)}
                    title="回滚到此快照"
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-forest/10 text-forest rounded-lg text-xs font-medium hover:bg-forest/20 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    回滚
                  </button>
                  <button
                    onClick={() => handleDeleteSnapshot(snap.id)}
                    title="删除此快照"
                    className="p-1.5 text-slate hover:text-brick transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 当前数据概览 */}
      <section className="bg-cream-light rounded-2xl border border-cream-dark shadow-sm p-6">
        <h2 className="font-display text-lg font-bold text-forest-dark mb-3">当前数据</h2>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-white rounded-xl border border-cream-dark py-3">
            <p className="font-display text-2xl font-bold text-forest-dark">
              {currentState.expressions.length}
            </p>
            <p className="text-xs text-slate-dark font-body mt-0.5">表达</p>
          </div>
          <div className="bg-white rounded-xl border border-cream-dark py-3">
            <p className="font-display text-2xl font-bold text-forest-dark">{totalReviewed}</p>
            <p className="text-xs text-slate-dark font-body mt-0.5">已复习</p>
          </div>
          <div className="bg-white rounded-xl border border-cream-dark py-3">
            <p className="font-display text-2xl font-bold text-forest-dark">
              {currentState.quizRecords.length}
            </p>
            <p className="text-xs text-slate-dark font-body mt-0.5">测验次数</p>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
