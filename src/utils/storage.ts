import { AppState } from '@/data/types';

const STORAGE_KEY = 'learn-english-app-state';

export const loadState = (): AppState | null => {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) return null;
    return JSON.parse(serialized);
  } catch {
    return null;
  }
};

export const saveState = (state: AppState): void => {
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // ignore
  }
};

export const getToday = (): string => {
  return new Date().toISOString().split('T')[0];
};

export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// ===== 备份 / 快照 / 导出提醒 =====

const SNAPSHOT_KEY = 'learn-english-snapshots';
const LAST_EXPORT_KEY = 'learn-english-last-export';
export const MAX_SNAPSHOTS = 10;
export const EXPORT_REMINDER_DAYS = 7;
export const EXPORT_VERSION = 1;

export interface Snapshot {
  id: string;
  createdAt: string; // ISO
  source: 'auto' | 'manual';
  expressionCount: number;
  reviewedCount: number;
  state: AppState;
}

export interface ExportPayload {
  app: 'learn-english';
  version: number;
  exportedAt: string;
  state: AppState;
}

const isAppState = (v: any): v is AppState =>
  !!v &&
  typeof v === 'object' &&
  Array.isArray(v.expressions) &&
  Array.isArray(v.reviewRecords) &&
  Array.isArray(v.quizRecords) &&
  Array.isArray(v.dailyLogs);

// 导出为带信封的 JSON 字符串
export const serializeExport = (state: AppState): string => {
  const payload: ExportPayload = {
    app: 'learn-english',
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    state,
  };
  return JSON.stringify(payload, null, 2);
};

// 解析导入文件，兼容「信封格式」与「裸 AppState」，校验失败抛错
export const parseImport = (text: string): AppState => {
  const data = JSON.parse(text);
  const candidate =
    data && data.app === 'learn-english' && data.state ? data.state : data;
  if (!isAppState(candidate)) {
    throw new Error('文件格式不正确：缺少必要的学习数据字段');
  }
  return { ...candidate, initialized: true } as AppState;
};

// 触发浏览器下载（需在用户点击事件中调用）
export const downloadJson = (filename: string, text: string): void => {
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const loadSnapshots = (): Snapshot[] => {
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY);
    return raw ? (JSON.parse(raw) as Snapshot[]) : [];
  } catch {
    return [];
  }
};

const persistSnapshots = (snaps: Snapshot[]): void => {
  try {
    localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snaps));
  } catch {
    // 忽略（容量超限等）
  }
};

export const addSnapshot = (
  state: AppState,
  source: 'auto' | 'manual'
): Snapshot[] => {
  const snapshot: Snapshot = {
    id: generateId(),
    createdAt: new Date().toISOString(),
    source,
    expressionCount: state.expressions.length,
    reviewedCount: state.reviewRecords.filter((r) => r.reviewedAt !== '').length,
    state,
  };
  const next = [snapshot, ...loadSnapshots()].slice(0, MAX_SNAPSHOTS);
  persistSnapshots(next);
  return next;
};

export const deleteSnapshot = (id: string): Snapshot[] => {
  const next = loadSnapshots().filter((s) => s.id !== id);
  persistSnapshots(next);
  return next;
};

// 每天首次打开时自动快照一次（避免每次刷新都生成）
export const maybeAutoSnapshot = (state: AppState): void => {
  const lastAuto = loadSnapshots().find((s) => s.source === 'auto');
  if (lastAuto && lastAuto.createdAt.split('T')[0] === getToday()) return;
  addSnapshot(state, 'auto');
};

export const getLastExport = (): string | null => {
  try {
    return localStorage.getItem(LAST_EXPORT_KEY);
  } catch {
    return null;
  }
};

export const setLastExport = (iso: string): void => {
  try {
    localStorage.setItem(LAST_EXPORT_KEY, iso);
  } catch {
    // 忽略
  }
};

// 是否该提醒导出：从未导出，或距上次导出已超过提醒天数
export const exportNeeded = (): boolean => {
  const last = getLastExport();
  if (!last) return true;
  const days = (Date.now() - new Date(last).getTime()) / 86_400_000;
  return days >= EXPORT_REMINDER_DAYS;
};
