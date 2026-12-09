'use client';

import { useState, useEffect, useMemo, useRef, type ChangeEvent } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { getBook } from '../../../data/bible/books';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import {
  loadCompletedChapters,
  loadReadingHistory,
  computeBibleProgress,
  getPreferredTradition,
  toggleChapterCompleted,
  removeReadingHistoryEntry,
  clearReadingHistory,
  exportLocalStudyBackup,
  importLocalStudyBackup,
  isChapterCompleted,
  PROGRESS_CHANGE_EVENT,
  HISTORY_CHANGE_EVENT,
  type CompletedChaptersMap,
  type ReadingHistoryEntry,
} from '../../../lib/progress/bibleProgress';
import styles from '../../../components/pages/pages.module.css';
import histStyles from './history.module.css';

const INTL_LOCALE_MAP: Record<string, string> = {
  en: 'en-US',
  te: 'te-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  ur: 'ur-PK',
  ar: 'ar-EG',
  es: 'es-ES',
  pt: 'pt-BR',
  fr: 'fr-FR',
  de: 'de-DE',
  ru: 'ru-RU',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  id: 'id-ID',
  sw: 'sw-KE',
};

function toLocalYmd(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return '1970-01-01';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDateHeading(ymd: string, locale: Locale): string {
  try {
    const [y, m, d] = ymd.split('-').map(Number);
    const dt = new Date(y || 2026, (m || 1) - 1, d || 1);
    const intlLocale = INTL_LOCALE_MAP[locale] || 'en-US';
    return new Intl.DateTimeFormat(intlLocale, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(dt);
  } catch {
    return ymd;
  }
}

function formatEntryTime(iso: string, locale: Locale): string {
  try {
    const intlLocale = INTL_LOCALE_MAP[locale] || 'en-US';
    return new Intl.DateTimeFormat(intlLocale, {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(11, 16);
  }
}

interface DateHistoryGroup {
  dateKey: string;
  label: string;
  relativeBadge: string | null;
  entries: ReadingHistoryEntry[];
}

export default function HistoryPage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const tHistory = useTranslations('history');

  const [history, setHistory] = useState<ReadingHistoryEntry[]>([]);
  const [completedMap, setCompletedMap] = useState<CompletedChaptersMap>({});
  const [tradition, setTradition] = useState<
    'protestant' | 'catholic' | 'orthodox'
  >('protestant');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>('all');
  const [expandedDates, setExpandedDates] = useState<Record<string, boolean>>(
    {},
  );
  const [todayYmd, setTodayYmd] = useState<string>('');
  const [yesterdayYmd, setYesterdayYmd] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const now = new Date();
    const yest = new Date(now);
    yest.setDate(now.getDate() - 1);
    setTodayYmd(toLocalYmd(now));
    setYesterdayYmd(toLocalYmd(yest));

    const refresh = () => {
      const entries = loadReadingHistory();
      setHistory(entries);
      setCompletedMap(loadCompletedChapters());
      setTradition(getPreferredTradition());
      if (entries[0]) {
        const latestKey = toLocalYmd(entries[0].visitedAt);
        setExpandedDates((prev) =>
          Object.keys(prev).length === 0 ? { [latestKey]: true } : prev,
        );
      }
    };
    refresh();
    window.addEventListener(PROGRESS_CHANGE_EVENT, refresh);
    window.addEventListener(HISTORY_CHANGE_EVENT, refresh);
    return () => {
      window.removeEventListener(PROGRESS_CHANGE_EVENT, refresh);
      window.removeEventListener(HISTORY_CHANGE_EVENT, refresh);
    };
  }, []);

  const bibleProgress = useMemo(
    () => computeBibleProgress(completedMap, tradition),
    [completedMap, tradition],
  );

  // Group history chronologically by local calendar date (newest date first)
  const dateGroups = useMemo<DateHistoryGroup[]>(() => {
    const grouped = new Map<string, ReadingHistoryEntry[]>();
    for (const entry of history) {
      const dk = toLocalYmd(entry.visitedAt);
      const list = grouped.get(dk) ?? [];
      list.push(entry);
      grouped.set(dk, list);
    }
    const keys = Array.from(grouped.keys()).sort((a, b) => b.localeCompare(a));
    return keys.map((dk) => ({
      dateKey: dk,
      label: formatDateHeading(dk, locale),
      relativeBadge:
        todayYmd && dk === todayYmd
          ? tHistory('todayBadge')
          : yesterdayYmd && dk === yesterdayYmd
            ? tHistory('yesterdayBadge')
            : null,
      entries: grouped.get(dk) ?? [],
    }));
  }, [history, locale, todayYmd, yesterdayYmd, tHistory]);

  const visibleGroups = useMemo(() => {
    if (selectedDateFilter === 'all') return dateGroups;
    return dateGroups.filter((g) => g.dateKey === selectedDateFilter);
  }, [dateGroups, selectedDateFilter]);

  const allExpanded =
    visibleGroups.length > 0 &&
    visibleGroups.every((g) => Boolean(expandedDates[g.dateKey]));

  const toggleDateGroup = (dk: string) => {
    setExpandedDates((prev) => ({ ...prev, [dk]: !prev[dk] }));
  };

  const handleToggleExpandAll = () => {
    const nextState = !allExpanded;
    const next: Record<string, boolean> = { ...expandedDates };
    for (const g of visibleGroups) {
      next[g.dateKey] = nextState;
    }
    setExpandedDates(next);
  };

  const handleToggleComplete = (entry: ReadingHistoryEntry) => {
    const res = toggleChapterCompleted(
      entry.bookId,
      entry.chapterNumber,
      entry.editionId,
    );
    setCompletedMap(res.map);
    setHistory(loadReadingHistory());
  };

  const handleRemoveEntry = (id: string) => {
    setHistory(removeReadingHistoryEntry(id));
  };

  const handleClearHistory = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearReadingHistory();
    setHistory([]);
    setConfirmClear(false);
    setStatusMessage(tHistory('clearedMessage'));
  };

  const handleDownloadBackup = () => {
    try {
      const json = exportLocalStudyBackup();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `understand-bible-local-history-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusMessage(tHistory('downloadedMessage'));
    } catch {
      setStatusMessage(tHistory('downloadErrorMessage'));
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = importLocalStudyBackup(text);
      setCompletedMap(loadCompletedChapters());
      setHistory(loadReadingHistory());
      setStatusMessage(
        `${tHistory('restoredPrefix')}: ${res.importedChapters} / ${res.importedHistory}`,
      );
    } catch {
      setStatusMessage(tHistory('invalidBackupMessage'));
    } finally {
      e.target.value = '';
    }
  };

  return (
    <>
      <PageHeader title={tHistory('title')} subtitle={tHistory('subtitle')} />
      <PageContent>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Bible Completion Progress Overview */}
          <section
            className={styles.featurePanel}
            aria-label={tHistory('completionHeading')}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
                marginBottom: '12px',
              }}
            >
              <div>
                <h2 className={styles.featurePanelTitle} style={{ margin: 0 }}>
                  {tHistory('completionHeading')}
                </h2>
                <p
                  className={styles.featurePanelDesc}
                  style={{ marginBlockStart: '4px', marginBlockEnd: 0 }}
                >
                  {bibleProgress.completedChapters} {tHistory('ofWord')}{' '}
                  {bibleProgress.totalChapters} {tHistory('chaptersUnit')}{' '}
                  {tHistory('completedSuffix')} ({bibleProgress.completedBooks}{' '}
                  {tHistory('booksFinished')} · {bibleProgress.startedBooks}{' '}
                  {tHistory('startedWord')})
                </p>
              </div>
              <span className={styles.accentBadge}>
                {tHistory('localDeviceBadge')}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '13px',
                fontWeight: 600,
                marginBottom: '6px',
              }}
            >
              <span>{tHistory('overallCompleted')}</span>
              <span>{bibleProgress.percentLabel}</span>
            </div>
            <div
              style={{
                height: '10px',
                borderRadius: '9999px',
                backgroundColor: 'var(--color-border-subtle)',
                overflow: 'hidden',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${bibleProgress.percent}%`,
                  backgroundColor: 'var(--color-primary)',
                  borderRadius: '9999px',
                  transition: 'width 0.35s ease',
                }}
              />
            </div>

            <div className={`${styles.grid} ${styles.grid3}`}>
              <div className={styles.featureCard}>
                <div className={styles.featureMeta}>
                  {tHistory('oldTestament')}
                </div>
                <div
                  className={styles.featureCardTitle}
                  style={{ fontSize: '1.15rem', marginTop: '4px' }}
                >
                  {bibleProgress.otCompleted} / {bibleProgress.otTotal}{' '}
                  {tHistory('chaptersUnit')}
                </div>
                <div className={styles.featureDesc}>
                  {bibleProgress.otPercent}% {tHistory('completedSuffix')}
                </div>
              </div>

              <div className={styles.featureCard}>
                <div className={styles.featureMeta}>
                  {tHistory('newTestament')}
                </div>
                <div
                  className={styles.featureCardTitle}
                  style={{ fontSize: '1.15rem', marginTop: '4px' }}
                >
                  {bibleProgress.ntCompleted} / {bibleProgress.ntTotal}{' '}
                  {tHistory('chaptersUnit')}
                </div>
                <div className={styles.featureDesc}>
                  {bibleProgress.ntPercent}% {tHistory('completedSuffix')}
                </div>
              </div>

              <div className={styles.featureCard}>
                <div className={styles.featureMeta}>
                  {tHistory('canonAndBooks')}
                </div>
                <div
                  className={styles.featureCardTitle}
                  style={{ fontSize: '1.15rem', marginTop: '4px' }}
                >
                  {bibleProgress.completedBooks} / {bibleProgress.totalBooks}{' '}
                  {tHistory('booksUnit')}
                </div>
                <div style={{ marginTop: '8px' }}>
                  <Link
                    href="/read/books"
                    locale={locale}
                    className={styles.featureLink}
                  >
                    <span>{tHistory('inspectBooksProgress')}</span>
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Local Storage & File Backup Controls */}
          <section
            className={styles.featurePanel}
            aria-label={tHistory('backupHeading')}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <h2 className={styles.featurePanelTitle} style={{ margin: 0 }}>
                  {tHistory('backupHeading')}
                </h2>
                <p
                  className={styles.featurePanelDesc}
                  style={{ marginBlockStart: '4px', marginBlockEnd: 0 }}
                >
                  {tHistory('backupDesc')}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                  onClick={handleDownloadBackup}
                >
                  {tHistory('exportBackup')}
                </button>
                <button
                  type="button"
                  className={styles.themeBtn}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {tHistory('importBackup')}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  aria-label={tHistory('importBackup')}
                />
                {history.length > 0 && (
                  <button
                    type="button"
                    className={styles.themeBtn}
                    onClick={handleClearHistory}
                  >
                    {confirmClear
                      ? tHistory('confirmClearAll')
                      : tHistory('clearHistory')}
                  </button>
                )}
              </div>
            </div>

            {statusMessage && (
              <p
                className={styles.featureMeta}
                style={{ marginTop: '10px', fontWeight: 600 }}
                role="status"
              >
                {statusMessage}
              </p>
            )}
          </section>

          {/* Date-Grouped Dropdowns + Clean Aligned Columns */}
          <section
            className={styles.featurePanel}
            aria-label={tHistory('logHeading')}
            data-testid="history-by-date-section"
          >
            <div className={histStyles.toolbarRow}>
              <h2 className={styles.featurePanelTitle} style={{ margin: 0 }}>
                {tHistory('logHeading')} ({history.length})
              </h2>

              {history.length > 0 && (
                <div className={histStyles.controlsGroup}>
                  <select
                    value={selectedDateFilter}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedDateFilter(val);
                      if (val !== 'all') {
                        setExpandedDates((prev) => ({ ...prev, [val]: true }));
                      }
                    }}
                    className={histStyles.dateFilterSelect}
                    aria-label={tHistory('allDatesOption')}
                    data-testid="history-date-filter"
                  >
                    <option value="all">
                      {tHistory('allDatesOption')} ({dateGroups.length})
                    </option>
                    {dateGroups.map((g) => (
                      <option key={g.dateKey} value={g.dateKey}>
                        {g.relativeBadge ? `${g.relativeBadge} · ` : ''}
                        {g.label} ({g.entries.length})
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className={histStyles.toggleAllBtn}
                    onClick={handleToggleExpandAll}
                    data-testid="history-expand-all-btn"
                  >
                    {allExpanded
                      ? tHistory('collapseAllDates')
                      : tHistory('expandAllDates')}
                  </button>
                </div>
              )}
            </div>

            {history.length === 0 ? (
              <div className={styles.placeholderBox}>
                <div style={{ fontWeight: 600, marginBottom: '6px' }}>
                  {tHistory('emptyTitle')}
                </div>
                <div style={{ marginBottom: '16px' }}>
                  {tHistory('emptyDesc')}
                </div>
                <Link
                  href="/read?book=GEN&chapter=1&verse=1"
                  locale={locale}
                  className={styles.themeBtn}
                  style={{ textDecoration: 'none', display: 'inline-block' }}
                >
                  {tHistory('beginGen1')}
                </Link>
              </div>
            ) : (
              <div className={histStyles.groupsStack}>
                {visibleGroups.map((group) => {
                  const isOpen =
                    selectedDateFilter !== 'all' ||
                    Boolean(expandedDates[group.dateKey]);
                  return (
                    <div
                      key={group.dateKey}
                      className={histStyles.dateGroup}
                      data-testid={`history-date-group-${group.dateKey}`}
                    >
                      <button
                        type="button"
                        className={histStyles.dateHeaderBtn}
                        onClick={() => toggleDateGroup(group.dateKey)}
                        aria-expanded={isOpen}
                      >
                        <div className={histStyles.dateHeaderLeft}>
                          <span
                            className={`${histStyles.chevron} ${isOpen ? histStyles.chevronOpen : ''}`}
                            aria-hidden="true"
                          >
                            ▾
                          </span>
                          {group.relativeBadge && (
                            <span className={histStyles.dayBadge}>
                              {group.relativeBadge}
                            </span>
                          )}
                          <span className={histStyles.dateTitle}>
                            {group.label}
                          </span>
                        </div>
                        <div className={histStyles.dateHeaderRight}>
                          <span className={histStyles.countPill}>
                            {group.entries.length} {tHistory('entriesUnit')}
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className={histStyles.tableWrap}>
                          <div className={histStyles.columnHeader} role="row">
                            <span>{tHistory('colTime')}</span>
                            <span>{tHistory('colPassage')}</span>
                            <span>{tHistory('colEdition')}</span>
                            <span>{tHistory('colStatus')}</span>
                            <span style={{ textAlign: 'end' }}>
                              {tHistory('colAction')}
                            </span>
                          </div>

                          {group.entries.map((entry) => {
                            const book = getBook(entry.bookId, tradition);
                            const bookLabel =
                              book.names[locale] || book.names.en;
                            const completed =
                              Boolean(entry.completed) ||
                              isChapterCompleted(
                                completedMap,
                                entry.bookId,
                                entry.chapterNumber,
                              );

                            return (
                              <div
                                key={entry.id}
                                className={histStyles.tableRow}
                                role="row"
                              >
                                <span className={histStyles.cellTime}>
                                  {formatEntryTime(entry.visitedAt, locale)}
                                </span>

                                <span className={histStyles.cellPassage}>
                                  {bookLabel} {entry.chapterNumber}:
                                  {entry.verseNumber}
                                </span>

                                <span className={histStyles.cellEdition}>
                                  <span className={histStyles.editionPill}>
                                    {entry.editionCode}
                                  </span>
                                </span>

                                <span className={histStyles.cellStatus}>
                                  <button
                                    type="button"
                                    className={`${histStyles.statusBtn} ${completed ? histStyles.statusBtnDone : ''}`}
                                    onClick={() => handleToggleComplete(entry)}
                                    aria-pressed={completed}
                                  >
                                    {completed
                                      ? tHistory('statusCompleted')
                                      : tHistory('markCompleteBtn')}
                                  </button>
                                </span>

                                <span className={histStyles.cellAction}>
                                  <Link
                                    href={`/read?book=${entry.bookId}&chapter=${entry.chapterNumber}&verse=${entry.verseNumber}`}
                                    locale={locale}
                                    className={histStyles.readActionLink}
                                  >
                                    {tHistory('readLink')}
                                  </Link>
                                  <button
                                    type="button"
                                    className={histStyles.removeIconBtn}
                                    onClick={() => handleRemoveEntry(entry.id)}
                                    aria-label={tHistory('removeTitle')}
                                    title={tHistory('removeTitle')}
                                  >
                                    ✕
                                  </button>
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </PageContent>
    </>
  );
}
