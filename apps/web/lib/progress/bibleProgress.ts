import type { BibleTradition } from '../../data/bible/types';
import { getBooksForTradition } from '../../data/bible/books';

export const PROGRESS_STORAGE_KEYS = {
  COMPLETED_CHAPTERS: 'understand_bible_completed_chapters',
  READING_HISTORY: 'understand_bible_reading_history',
} as const;

export const PROGRESS_CHANGE_EVENT = 'ub-progress-change';
export const HISTORY_CHANGE_EVENT = 'ub-history-change';

const MAX_HISTORY_ENTRIES = 300;
const MERGE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export interface CompletedChapterRecord {
  completedAt: string;
  editionId?: string;
}

export type CompletedChaptersMap = Record<string, CompletedChapterRecord>;

export interface ReadingHistoryEntry {
  id: string;
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
  editionId: string;
  editionCode: string;
  completed?: boolean;
  visitedAt: string;
}

export interface BookCompletionStats {
  completed: number;
  total: number;
  percent: number;
}

export interface BibleProgressSummary {
  tradition: BibleTradition;
  completedChapters: number;
  totalChapters: number;
  percent: number;
  percentLabel: string;
  otCompleted: number;
  otTotal: number;
  otPercent: number;
  ntCompleted: number;
  ntTotal: number;
  ntPercent: number;
  completedBooks: number;
  startedBooks: number;
  totalBooks: number;
  perBook: Record<string, BookCompletionStats>;
}

export function chapterKey(bookId: string, chapterNumber: number): string {
  return `${bookId.toUpperCase()}:${chapterNumber}`;
}

function roundPercent(completed: number, total: number): number {
  if (total <= 0 || completed <= 0) return 0;
  const raw = (completed / total) * 100;
  if (raw >= 100) return 100;
  return Math.round(raw * 10) / 10;
}

export function formatPercentLabel(percent: number): string {
  if (percent <= 0) return '0%';
  if (percent >= 100) return '100%';
  return Number.isInteger(percent) ? `${percent}%` : `${percent.toFixed(1)}%`;
}

export function getPreferredTradition(): BibleTradition {
  if (typeof window === 'undefined') return 'protestant';
  try {
    const prefsRaw = localStorage.getItem('understand_bible_reader_prefs');
    if (prefsRaw) {
      const parsed = JSON.parse(prefsRaw) as { tradition?: BibleTradition };
      if (
        parsed.tradition === 'protestant' ||
        parsed.tradition === 'catholic' ||
        parsed.tradition === 'orthodox'
      ) {
        return parsed.tradition;
      }
    }
    const onbRaw = localStorage.getItem('understand_bible_user_onboarding');
    if (onbRaw) {
      const parsed = JSON.parse(onbRaw) as { tradition?: BibleTradition };
      if (
        parsed.tradition === 'protestant' ||
        parsed.tradition === 'catholic' ||
        parsed.tradition === 'orthodox'
      ) {
        return parsed.tradition;
      }
    }
  } catch {
    // Ignore storage parse errors
  }
  return 'protestant';
}

export function loadCompletedChapters(): CompletedChaptersMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEYS.COMPLETED_CHAPTERS);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as CompletedChaptersMap;
    }
  } catch {
    // Ignore storage errors
  }
  return {};
}

export function saveCompletedChapters(map: CompletedChaptersMap): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      PROGRESS_STORAGE_KEYS.COMPLETED_CHAPTERS,
      JSON.stringify(map),
    );
    window.dispatchEvent(new Event(PROGRESS_CHANGE_EVENT));
  } catch {
    // Ignore storage quota/disabled errors
  }
}

export function isChapterCompleted(
  map: CompletedChaptersMap,
  bookId: string,
  chapterNumber: number,
): boolean {
  return Boolean(map[chapterKey(bookId, chapterNumber)]);
}

function syncHistoryCompletion(
  bookId: string,
  chapterNumber: number,
  completed: boolean,
): void {
  if (typeof window === 'undefined') return;
  try {
    const history = loadReadingHistory();
    let changed = false;
    const upper = bookId.toUpperCase();
    const updated = history.map((item) => {
      if (
        item.bookId.toUpperCase() === upper &&
        item.chapterNumber === chapterNumber &&
        Boolean(item.completed) !== completed
      ) {
        changed = true;
        return { ...item, completed };
      }
      return item;
    });
    if (changed) {
      localStorage.setItem(
        PROGRESS_STORAGE_KEYS.READING_HISTORY,
        JSON.stringify(updated),
      );
      window.dispatchEvent(new Event(HISTORY_CHANGE_EVENT));
    }
  } catch {
    // Ignore storage errors
  }
}

export function markChapterCompleted(
  bookId: string,
  chapterNumber: number,
  editionId?: string,
): CompletedChaptersMap {
  const map = loadCompletedChapters();
  const key = chapterKey(bookId, chapterNumber);
  if (map[key]) {
    return map;
  }
  const updated: CompletedChaptersMap = {
    ...map,
    [key]: {
      completedAt: new Date().toISOString(),
      ...(editionId ? { editionId } : {}),
    },
  };
  saveCompletedChapters(updated);
  syncHistoryCompletion(bookId, chapterNumber, true);
  return updated;
}

export function toggleChapterCompleted(
  bookId: string,
  chapterNumber: number,
  editionId?: string,
): { completed: boolean; map: CompletedChaptersMap } {
  const map = loadCompletedChapters();
  const key = chapterKey(bookId, chapterNumber);
  const nextCompleted = !map[key];
  const updated: CompletedChaptersMap = { ...map };

  if (nextCompleted) {
    updated[key] = {
      completedAt: new Date().toISOString(),
      ...(editionId ? { editionId } : {}),
    };
  } else {
    delete updated[key];
  }

  saveCompletedChapters(updated);
  syncHistoryCompletion(bookId, chapterNumber, nextCompleted);
  return { completed: nextCompleted, map: updated };
}

export function computeBibleProgress(
  map: CompletedChaptersMap,
  tradition: BibleTradition = 'protestant',
): BibleProgressSummary {
  const books = getBooksForTradition(tradition);
  let completedChapters = 0;
  let totalChapters = 0;
  let otCompleted = 0;
  let otTotal = 0;
  let ntCompleted = 0;
  let ntTotal = 0;
  let completedBooks = 0;
  let startedBooks = 0;
  const perBook: Record<string, BookCompletionStats> = {};

  for (const book of books) {
    let bookCompleted = 0;
    for (let ch = 1; ch <= book.chaptersCount; ch++) {
      if (isChapterCompleted(map, book.id, ch)) {
        bookCompleted++;
      }
    }

    totalChapters += book.chaptersCount;
    completedChapters += bookCompleted;

    if (book.testament === 'OT') {
      otTotal += book.chaptersCount;
      otCompleted += bookCompleted;
    } else {
      ntTotal += book.chaptersCount;
      ntCompleted += bookCompleted;
    }

    if (bookCompleted > 0) startedBooks++;
    if (bookCompleted >= book.chaptersCount) completedBooks++;

    perBook[book.id] = {
      completed: bookCompleted,
      total: book.chaptersCount,
      percent: roundPercent(bookCompleted, book.chaptersCount),
    };
  }

  const percent = roundPercent(completedChapters, totalChapters);

  return {
    tradition,
    completedChapters,
    totalChapters,
    percent,
    percentLabel: formatPercentLabel(percent),
    otCompleted,
    otTotal,
    otPercent: roundPercent(otCompleted, otTotal),
    ntCompleted,
    ntTotal,
    ntPercent: roundPercent(ntCompleted, ntTotal),
    completedBooks,
    startedBooks,
    totalBooks: books.length,
    perBook,
  };
}

export function loadReadingHistory(): ReadingHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEYS.READING_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed as ReadingHistoryEntry[];
    }
  } catch {
    // Ignore parse errors
  }
  return [];
}

export function saveReadingHistory(entries: ReadingHistoryEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      PROGRESS_STORAGE_KEYS.READING_HISTORY,
      JSON.stringify(entries.slice(0, MAX_HISTORY_ENTRIES)),
    );
    window.dispatchEvent(new Event(HISTORY_CHANGE_EVENT));
  } catch {
    // Ignore quota errors
  }
}

export function recordReadingHistory(input: {
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
  editionId: string;
  editionCode: string;
  completed?: boolean;
}): ReadingHistoryEntry[] {
  if (typeof window === 'undefined') return [];

  const completedMap = loadCompletedChapters();
  const isAlreadyDone =
    Boolean(input.completed) ||
    isChapterCompleted(completedMap, input.bookId, input.chapterNumber);
  const nowIso = new Date().toISOString();
  const nowMs = Date.now();
  const current = loadReadingHistory();
  const upperBookId = input.bookId.toUpperCase();

  const latest = current[0];
  if (
    latest &&
    latest.bookId.toUpperCase() === upperBookId &&
    latest.chapterNumber === input.chapterNumber &&
    latest.editionId === input.editionId
  ) {
    const latestMs = Date.parse(latest.visitedAt);
    if (!Number.isNaN(latestMs) && nowMs - latestMs <= MERGE_WINDOW_MS) {
      const updated = [
        {
          ...latest,
          verseNumber: input.verseNumber,
          completed: isAlreadyDone,
          visitedAt: nowIso,
        },
        ...current.slice(1),
      ];
      saveReadingHistory(updated);
      return updated;
    }
  }

  const nextEntry: ReadingHistoryEntry = {
    id: `${upperBookId}_${input.chapterNumber}_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
    bookId: upperBookId,
    chapterNumber: input.chapterNumber,
    verseNumber: input.verseNumber,
    editionId: input.editionId,
    editionCode: input.editionCode,
    completed: isAlreadyDone,
    visitedAt: nowIso,
  };

  const nextList = [nextEntry, ...current].slice(0, MAX_HISTORY_ENTRIES);
  saveReadingHistory(nextList);
  return nextList;
}

export function removeReadingHistoryEntry(id: string): ReadingHistoryEntry[] {
  const updated = loadReadingHistory().filter((entry) => entry.id !== id);
  saveReadingHistory(updated);
  return updated;
}

export function clearReadingHistory(): void {
  saveReadingHistory([]);
}

/** Builds a portable local backup JSON string for desktop or mobile filesystem saving. */
export function exportLocalStudyBackup(): string {
  const payload: Record<string, unknown> = {
    app: 'Understand Bible',
    version: 1,
    exportedAt: new Date().toISOString(),
    completedChapters: loadCompletedChapters(),
    readingHistory: loadReadingHistory(),
  };

  if (typeof window !== 'undefined') {
    const safeReadJson = (key: string) => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    };
    payload.lastPosition = safeReadJson('understand_bible_last_reading_pos');
    payload.bookmarks = safeReadJson('understand_bible_bookmarks');
    payload.highlights = safeReadJson('understand_bible_highlights');
    payload.weekDays = safeReadJson('understand_bible_week_days');
  }

  return JSON.stringify(payload, null, 2);
}

/** Merges a portable backup JSON into local device storage. */
export function importLocalStudyBackup(jsonText: string): {
  importedChapters: number;
  importedHistory: number;
} {
  const parsed = JSON.parse(jsonText) as {
    completedChapters?: CompletedChaptersMap;
    readingHistory?: ReadingHistoryEntry[];
  };

  const currentChapters = loadCompletedChapters();
  let importedChapters = 0;
  if (
    parsed.completedChapters &&
    typeof parsed.completedChapters === 'object' &&
    !Array.isArray(parsed.completedChapters)
  ) {
    const merged: CompletedChaptersMap = { ...currentChapters };
    for (const [k, v] of Object.entries(parsed.completedChapters)) {
      if (v && typeof v.completedAt === 'string' && !merged[k]) {
        merged[k] = v;
        importedChapters++;
      }
    }
    saveCompletedChapters(merged);
  }

  const currentHistory = loadReadingHistory();
  let importedHistory = 0;
  if (Array.isArray(parsed.readingHistory)) {
    const seen = new Set(currentHistory.map((h) => h.id));
    const additions = parsed.readingHistory.filter(
      (h) =>
        h &&
        typeof h.id === 'string' &&
        typeof h.bookId === 'string' &&
        typeof h.chapterNumber === 'number' &&
        !seen.has(h.id),
    );
    importedHistory = additions.length;
    const mergedHistory = [...currentHistory, ...additions]
      .sort((a, b) => Date.parse(b.visitedAt) - Date.parse(a.visitedAt))
      .slice(0, MAX_HISTORY_ENTRIES);
    saveReadingHistory(mergedHistory);
  }

  return { importedChapters, importedHistory };
}
