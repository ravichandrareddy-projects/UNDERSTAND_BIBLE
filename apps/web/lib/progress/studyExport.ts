'use client';

import type { Row } from 'write-excel-file/browser';
import { getBook } from '../../data/bible/books';
import type {
  CompletedChaptersMap,
  ReadingHistoryEntry,
} from './bibleProgress';
import {
  getPreferredTradition,
  loadCompletedChapters,
  loadReadingHistory,
} from './bibleProgress';

export interface BookmarkEntry {
  bookId?: string;
  chapterNumber?: number;
  verseNumber?: number;
  reference?: string;
  note?: string;
  text?: string;
  createdAt?: string;
  savedAt?: string;
}

export interface HighlightEntry {
  bookId?: string;
  chapterNumber?: number;
  verseNumber?: number;
  reference?: string;
  color?: string;
  note?: string;
  updatedAt?: string;
}

export interface StudyExportSnapshot {
  appName: string;
  exportedAt: string;
  profileName: string;
  profileEmail: string;
  tradition: string;
  completedChapters: CompletedChaptersMap;
  readingHistory: ReadingHistoryEntry[];
  bookmarks: BookmarkEntry[];
  highlights: HighlightEntry[];
}

function safeReadArray<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function buildStudyExportSnapshot(profile?: {
  name?: string;
  email?: string;
}): StudyExportSnapshot {
  const highlightsRaw = (() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem('understand_bible_highlights');
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) return parsed as HighlightEntry[];
      if (parsed && typeof parsed === 'object') {
        return Object.entries(parsed as Record<string, unknown>).map(
          ([ref, val]) => {
            if (typeof val === 'string') {
              return { reference: ref, color: val };
            }
            if (val && typeof val === 'object') {
              return { reference: ref, ...(val as HighlightEntry) };
            }
            return { reference: ref };
          },
        );
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  })();

  return {
    appName: 'Understand Bible',
    exportedAt: new Date().toISOString(),
    profileName: profile?.name?.trim() || 'Local Reader',
    profileEmail: profile?.email?.trim() || 'Not signed in',
    tradition: getPreferredTradition(),
    completedChapters: loadCompletedChapters(),
    readingHistory: loadReadingHistory(),
    bookmarks: safeReadArray<BookmarkEntry>('understand_bible_bookmarks'),
    highlights: highlightsRaw,
  };
}

function resolveChapterLabel(key: string): { book: string; chapter: string } {
  const [bookId = '', ch = ''] = key.split(':');
  try {
    const book = getBook(bookId);
    return { book: book.names.en || bookId, chapter: ch };
  } catch {
    return { book: bookId, chapter: ch };
  }
}

function formatDateCell(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
}

export async function exportStudyWorkbookXlsx(
  snapshot: StudyExportSnapshot,
): Promise<string> {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const dateStamp = snapshot.exportedAt.slice(0, 10);
  const fileName = `understand-bible-study-report-${dateStamp}.xlsx`;

  const completedEntries = Object.entries(snapshot.completedChapters).sort(
    (a, b) => Date.parse(b[1].completedAt) - Date.parse(a[1].completedAt),
  );

  const headerStyle = {
    fontWeight: 'bold' as const,
    backgroundColor: '#183d32',
    color: '#f7f4ea',
  };

  const summaryRows: Row[] = [
    [
      { value: 'Field', ...headerStyle },
      { value: 'Value', ...headerStyle },
    ],
    [{ value: 'Application' }, { value: snapshot.appName }],
    [{ value: 'Reader Name' }, { value: snapshot.profileName }],
    [{ value: 'Email' }, { value: snapshot.profileEmail }],
    [{ value: 'Bible Tradition' }, { value: snapshot.tradition }],
    [{ value: 'Exported At' }, { value: formatDateCell(snapshot.exportedAt) }],
    [{ value: 'Completed Chapters' }, { value: completedEntries.length }],
    [
      { value: 'Reading History Entries' },
      { value: snapshot.readingHistory.length },
    ],
    [{ value: 'Saved Bookmarks' }, { value: snapshot.bookmarks.length }],
    [{ value: 'Highlights' }, { value: snapshot.highlights.length }],
  ];

  const completedRows: Row[] = [
    [
      { value: 'Book', ...headerStyle },
      { value: 'Chapter', ...headerStyle },
      { value: 'Edition', ...headerStyle },
      { value: 'Completed At', ...headerStyle },
    ],
    ...completedEntries.map(([key, rec]): Row => {
      const { book, chapter } = resolveChapterLabel(key);
      return [
        { value: book },
        { value: Number(chapter) || chapter },
        { value: rec.editionId || '—' },
        { value: formatDateCell(rec.completedAt) },
      ];
    }),
  ];

  const historyRows: Row[] = [
    [
      { value: 'Visited At', ...headerStyle },
      { value: 'Passage', ...headerStyle },
      { value: 'Edition', ...headerStyle },
      { value: 'Completed', ...headerStyle },
    ],
    ...snapshot.readingHistory.map((h): Row => {
      const { book } = resolveChapterLabel(`${h.bookId}:${h.chapterNumber}`);
      return [
        { value: formatDateCell(h.visitedAt) },
        { value: `${book} ${h.chapterNumber}:${h.verseNumber}` },
        { value: h.editionCode || h.editionId },
        { value: h.completed ? 'Yes' : 'No' },
      ];
    }),
  ];

  const notesRows: Row[] = [
    [
      { value: 'Type', ...headerStyle },
      { value: 'Reference', ...headerStyle },
      { value: 'Color / Details', ...headerStyle },
      { value: 'Saved At', ...headerStyle },
    ],
    ...snapshot.bookmarks.map((bm): Row => {
      const ref =
        bm.reference ||
        (bm.bookId
          ? `${resolveChapterLabel(`${bm.bookId}:${bm.chapterNumber ?? 1}`).book} ${bm.chapterNumber ?? 1}:${bm.verseNumber ?? 1}`
          : 'Bookmark');
      return [
        { value: 'Bookmark' },
        { value: ref },
        { value: bm.note || bm.text || 'Saved verse' },
        { value: formatDateCell(bm.savedAt || bm.createdAt) },
      ];
    }),
    ...snapshot.highlights.map((hl): Row => {
      const ref =
        hl.reference ||
        (hl.bookId
          ? `${resolveChapterLabel(`${hl.bookId}:${hl.chapterNumber ?? 1}`).book} ${hl.chapterNumber ?? 1}:${hl.verseNumber ?? 1}`
          : 'Highlight');
      return [
        { value: 'Highlight' },
        { value: ref },
        {
          value:
            [hl.color, hl.note].filter(Boolean).join(' · ') || 'Highlighted',
        },
        { value: formatDateCell(hl.updatedAt) },
      ];
    }),
  ];

  await writeXlsxFile([
    {
      sheet: 'Summary',
      columns: [{ width: 28 }, { width: 38 }],
      data: summaryRows,
    },
    {
      sheet: 'Completed Chapters',
      columns: [{ width: 22 }, { width: 12 }, { width: 16 }, { width: 24 }],
      data: completedRows,
    },
    {
      sheet: 'Reading History',
      columns: [{ width: 24 }, { width: 22 }, { width: 16 }, { width: 14 }],
      data: historyRows,
    },
    {
      sheet: 'Bookmarks & Highlights',
      columns: [{ width: 14 }, { width: 22 }, { width: 42 }, { width: 24 }],
      data: notesRows,
    },
  ]).toFile(fileName);

  return fileName;
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function buildStudyReportHtml(snapshot: StudyExportSnapshot): string {
  const completedEntries = Object.entries(snapshot.completedChapters).sort(
    (a, b) => Date.parse(b[1].completedAt) - Date.parse(a[1].completedAt),
  );

  const completedTableRows =
    completedEntries.length > 0
      ? completedEntries
          .map(([key, rec]) => {
            const { book, chapter } = resolveChapterLabel(key);
            return `<tr><td>${escapeHtml(book)} ${escapeHtml(chapter)}</td><td>${escapeHtml(rec.editionId || '—')}</td><td>${escapeHtml(formatDateCell(rec.completedAt))}</td></tr>`;
          })
          .join('')
      : `<tr><td colspan="3" class="empty">No completed chapters recorded yet.</td></tr>`;

  const historyTableRows =
    snapshot.readingHistory.length > 0
      ? snapshot.readingHistory
          .slice(0, 100)
          .map((h) => {
            const { book } = resolveChapterLabel(
              `${h.bookId}:${h.chapterNumber}`,
            );
            return `<tr><td>${escapeHtml(formatDateCell(h.visitedAt))}</td><td>${escapeHtml(book)} ${h.chapterNumber}:${h.verseNumber}</td><td>${escapeHtml(h.editionCode || h.editionId)}</td><td>${h.completed ? 'Completed' : 'Visited'}</td></tr>`;
          })
          .join('')
      : `<tr><td colspan="4" class="empty">No reading history entries recorded yet.</td></tr>`;

  const bookmarkTableRows =
    snapshot.bookmarks.length > 0 || snapshot.highlights.length > 0
      ? [
          ...snapshot.bookmarks.map((bm) => {
            const ref =
              bm.reference ||
              (bm.bookId
                ? `${resolveChapterLabel(`${bm.bookId}:${bm.chapterNumber ?? 1}`).book} ${bm.chapterNumber ?? 1}:${bm.verseNumber ?? 1}`
                : 'Bookmark');
            return `<tr><td>Bookmark</td><td>${escapeHtml(ref)}</td><td>${escapeHtml(bm.note || bm.text || 'Saved verse')}</td></tr>`;
          }),
          ...snapshot.highlights.map((hl) => {
            const ref =
              hl.reference ||
              (hl.bookId
                ? `${resolveChapterLabel(`${hl.bookId}:${hl.chapterNumber ?? 1}`).book} ${hl.chapterNumber ?? 1}:${hl.verseNumber ?? 1}`
                : 'Highlight');
            return `<tr><td>Highlight</td><td>${escapeHtml(ref)}</td><td>${escapeHtml([hl.color, hl.note].filter(Boolean).join(' · ') || 'Highlighted')}</td></tr>`;
          }),
        ].join('')
      : `<tr><td colspan="3" class="empty">No bookmarks or highlights saved yet.</td></tr>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Understand Bible — Study Report (${escapeHtml(snapshot.exportedAt.slice(0, 10))})</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: 'Noto Sans', 'Noto Sans Telugu', 'Noto Naskh Arabic', system-ui, sans-serif;
      color: #292b28;
      background: #ffffff;
      margin: 0;
      padding: 28px 34px;
      line-height: 1.5;
    }
    header {
      border-bottom: 2px solid #183d32;
      padding-bottom: 12px;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
    }
    h1 {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 28px;
      color: #183d32;
      margin: 0;
    }
    .meta { font-size: 12px; color: #5a5d58; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 24px;
    }
    .kpi {
      border: 1px solid #d4cfc2;
      border-radius: 8px;
      padding: 12px;
      background: #f7f4ea;
    }
    .kpi-label {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #7d6737;
    }
    .kpi-val {
      font-size: 22px;
      font-weight: 700;
      color: #183d32;
      margin-top: 2px;
    }
    h2 {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 19px;
      color: #183d32;
      margin: 20px 0 8px;
      border-bottom: 1px solid #e5e0d3;
      padding-bottom: 4px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      margin-bottom: 12px;
    }
    th, td {
      border: 1px solid #e5e0d3;
      padding: 6px 8px;
      text-align: left;
      vertical-align: top;
    }
    th {
      background: #183d32;
      color: #f7f4ea;
      font-weight: 600;
    }
    tr:nth-child(even) td { background: #faf8f3; }
    .empty { color: #787570; font-style: italic; text-align: center; }
    footer {
      margin-top: 24px;
      font-size: 11px;
      color: #787570;
      border-top: 1px solid #e5e0d3;
      padding-top: 8px;
    }
    @media print {
      body { padding: 14px; }
      h2 { page-break-after: avoid; }
      table { page-break-inside: auto; }
      tr { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>Understand Bible — Study Report</h1>
      <div class="meta">${escapeHtml(snapshot.profileName)} · ${escapeHtml(snapshot.profileEmail)} · Tradition: ${escapeHtml(snapshot.tradition)}</div>
    </div>
    <div class="meta">Exported ${escapeHtml(formatDateCell(snapshot.exportedAt))}</div>
  </header>

  <div class="kpi-grid">
    <div class="kpi"><div class="kpi-label">Completed Chapters</div><div class="kpi-val">${completedEntries.length}</div></div>
    <div class="kpi"><div class="kpi-label">Reading Entries</div><div class="kpi-val">${snapshot.readingHistory.length}</div></div>
    <div class="kpi"><div class="kpi-label">Saved Bookmarks</div><div class="kpi-val">${snapshot.bookmarks.length}</div></div>
    <div class="kpi"><div class="kpi-label">Highlights</div><div class="kpi-val">${snapshot.highlights.length}</div></div>
  </div>

  <h2>Completed Chapters</h2>
  <table>
    <thead><tr><th>Chapter</th><th>Edition</th><th>Completed At</th></tr></thead>
    <tbody>${completedTableRows}</tbody>
  </table>

  <h2>Reading History</h2>
  <table>
    <thead><tr><th>Date</th><th>Passage</th><th>Edition</th><th>Status</th></tr></thead>
    <tbody>${historyTableRows}</tbody>
  </table>

  <h2>Bookmarks &amp; Highlights</h2>
  <table>
    <thead><tr><th>Type</th><th>Reference</th><th>Details</th></tr></thead>
    <tbody>${bookmarkTableRows}</tbody>
  </table>

  <footer>Generated locally by Understand Bible. All Scripture notes remain private on your device.</footer>
</body>
</html>`;
}

export function openStudyReportPdf(snapshot: StudyExportSnapshot): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  const html = buildStudyReportHtml(snapshot);
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  document.body.appendChild(iframe);

  const win = iframe.contentWindow;
  if (!win) {
    iframe.remove();
    return false;
  }

  win.document.open();
  win.document.write(html);
  win.document.close();

  window.setTimeout(() => {
    try {
      win.focus();
      win.print();
    } finally {
      window.setTimeout(() => iframe.remove(), 1500);
    }
  }, 250);

  return true;
}
