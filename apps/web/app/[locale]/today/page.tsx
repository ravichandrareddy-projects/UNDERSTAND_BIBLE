'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { getBook } from '../../../data/bible/books';
import { getDailyWord } from '../../../data/bible/dailyWords';
import type { BibleBook, ReadingPosition } from '../../../data/bible/types';
import {
  loadCompletedChapters,
  loadReadingHistory,
  computeBibleProgress,
  getPreferredTradition,
  PROGRESS_CHANGE_EVENT,
  HISTORY_CHANGE_EVENT,
  type CompletedChaptersMap,
  type ReadingHistoryEntry,
} from '../../../lib/progress/bibleProgress';
import {
  cancelActiveSpeech,
  speakDailyVerse,
} from '../../../lib/audio/speakVerse';
import styles from './today.module.css';

interface WeekDayState {
  key: 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
  checked: boolean;
}

const CLEAN_WEEK_DAYS: WeekDayState[] = [
  { key: 'mon', checked: false },
  { key: 'tue', checked: false },
  { key: 'wed', checked: false },
  { key: 'thu', checked: false },
  { key: 'fri', checked: false },
  { key: 'sat', checked: false },
  { key: 'sun', checked: false },
];

const JS_DAY_TO_KEY: Array<WeekDayState['key']> = [
  'sun',
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
];

function formatLocalYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function TodayPage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';

  const tToday = useTranslations('today');
  const tContinue = useTranslations('continueReading');
  const tTodayReading = useTranslations('todaysReading');
  const tProgress = useTranslations('readingProgress');
  const tDiscover = useTranslations('discover');
  const tNav = useTranslations('nav');
  const tStudyPages = useTranslations('studyPages');

  // 1. Dynamic Daily Word & Date (updated cleanly on client to avoid hydration drift)
  const [todayDate, setTodayDate] = useState<Date>(
    () => new Date('2026-11-27T12:00:00Z'),
  );
  const [preferredEditionId, setPreferredEditionId] = useState<
    string | undefined
  >(undefined);

  // 2. Persistent Real Reading Position
  const [lastPosition, setLastPosition] = useState<ReadingPosition | null>(
    null,
  );
  const [isLoaded, setIsLoaded] = useState(false);

  // 3. Clean Interactive Weekly Progress (Zero pre-checked dummy days)
  const [weekDays, setWeekDays] = useState<WeekDayState[]>(CLEAN_WEEK_DAYS);

  // 4. Today's Reflection Completion (calendar-day scoped)
  const [todayCompleted, setTodayCompleted] = useState<boolean>(false);

  // 5. Real Passive R&D Adaptive Focus Day Count (no premature prompt)
  const [rhythmDaysCount, setRhythmDaysCount] = useState<number>(0);

  // 6. Real Overall Bible Completion Progress & Local Reading History
  const [completedChapters, setCompletedChapters] =
    useState<CompletedChaptersMap>({});
  const [recentHistory, setRecentHistory] = useState<ReadingHistoryEntry[]>([]);
  const [tradition, setTradition] = useState<
    'protestant' | 'catholic' | 'orthodox'
  >('protestant');

  // 7. Daily Verse Context Toggle & Voice Readout State
  const [contextExpanded, setContextExpanded] = useState<boolean>(true);
  const [isSpeakingDaily, setIsSpeakingDaily] = useState<boolean>(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      cancelActiveSpeech();
    };
  }, []);

  // Load real client date, edition preferences, and reading activity on mount
  useEffect(() => {
    const now = new Date();
    setTodayDate(now);
    const todayStr = formatLocalYmd(now);

    try {
      // Onboarding / Reader primary edition
      const storedPrefs = localStorage.getItem('understand_bible_reader_prefs');
      if (storedPrefs) {
        const parsedPrefs = JSON.parse(storedPrefs);
        if (parsedPrefs?.primaryEditionId) {
          setPreferredEditionId(parsedPrefs.primaryEditionId);
        }
      } else {
        const storedOnb = localStorage.getItem(
          'understand_bible_user_onboarding',
        );
        if (storedOnb) {
          const parsedOnb = JSON.parse(storedOnb);
          if (parsedOnb?.primaryEditionId) {
            setPreferredEditionId(parsedOnb.primaryEditionId);
          }
        }
      }

      // Last reading position
      const storedPos = localStorage.getItem(
        'understand_bible_last_reading_pos',
      );
      if (storedPos) {
        const parsed = JSON.parse(storedPos) as ReadingPosition;
        if (parsed.bookId && parsed.chapterNumber) {
          setLastPosition(parsed);
        }
      }

      // Weekly days log (starts completely clean at 0/7 if not saved yet)
      const storedDays = localStorage.getItem('understand_bible_week_days');
      if (storedDays) {
        const parsedDays = JSON.parse(storedDays) as WeekDayState[];
        if (Array.isArray(parsedDays) && parsedDays.length === 7) {
          setWeekDays(parsedDays);
        }
      }

      // Today completed status (scoped to actual calendar date)
      const storedCompletedDate = localStorage.getItem(
        'understand_bible_today_completed_date',
      );
      if (storedCompletedDate === todayStr) {
        setTodayCompleted(true);
      }

      // Passive 7-day R&D telemetry day count
      const storedRhythm = localStorage.getItem(
        'understand_bible_adaptive_focus_rhythm',
      );
      if (storedRhythm) {
        const parsedRhythm = JSON.parse(storedRhythm);
        if (Array.isArray(parsedRhythm?.daysLogged)) {
          setRhythmDaysCount(parsedRhythm.daysLogged.length);
        }
      }

      // Bible Completion Progress & Recent History
      setCompletedChapters(loadCompletedChapters());
      setRecentHistory(loadReadingHistory().slice(0, 4));
      setTradition(getPreferredTradition());
    } catch {
      // Ignore storage errors
    } finally {
      setIsLoaded(true);
    }

    const syncProgressAndHistory = () => {
      setCompletedChapters(loadCompletedChapters());
      setRecentHistory(loadReadingHistory().slice(0, 4));
      setTradition(getPreferredTradition());
    };
    window.addEventListener(PROGRESS_CHANGE_EVENT, syncProgressAndHistory);
    window.addEventListener(HISTORY_CHANGE_EVENT, syncProgressAndHistory);
    return () => {
      window.removeEventListener(PROGRESS_CHANGE_EVENT, syncProgressAndHistory);
      window.removeEventListener(HISTORY_CHANGE_EVENT, syncProgressAndHistory);
    };
  }, []);

  // Resolve today's rotating Word & Verbatim Scripture quote
  const dailyWord = useMemo(
    () => getDailyWord(todayDate, locale, preferredEditionId),
    [todayDate, locale, preferredEditionId],
  );

  // Localized readable date chip for Daily Word header
  const formattedShortDate = useMemo(() => {
    try {
      const localeMap: Record<string, string> = {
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
      const intlLocale = localeMap[locale] || 'en-US';
      return new Intl.DateTimeFormat(intlLocale, {
        month: 'short',
        day: 'numeric',
      }).format(todayDate);
    } catch {
      return '';
    }
  }, [todayDate, locale]);

  // Real Book details
  const lastBook: BibleBook | null = useMemo(() => {
    if (!lastPosition) return null;
    return getBook(lastPosition.bookId);
  }, [lastPosition]);

  // Real progress calculation
  const progressPercent = useMemo(() => {
    if (!lastPosition || !lastBook || lastBook.chaptersCount === 0) return 0;
    return Math.min(
      100,
      Math.max(
        5,
        Math.round((lastPosition.chapterNumber / lastBook.chaptersCount) * 100),
      ),
    );
  }, [lastPosition, lastBook]);

  // Toggle Weekday Log
  const handleToggleDay = useCallback((dayKey: string) => {
    setWeekDays((prev) => {
      const updated = prev.map((d) =>
        d.key === dayKey ? { ...d, checked: !d.checked } : d,
      );
      try {
        localStorage.setItem(
          'understand_bible_week_days',
          JSON.stringify(updated),
        );
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }, []);

  // Toggle Today's Reading Complete (syncs with actual today weekday, never hardcoded 'mon')
  const handleToggleToday = useCallback(() => {
    const now = new Date();
    const todayStr = formatLocalYmd(now);
    const todayKey = JS_DAY_TO_KEY[now.getDay()] ?? 'mon';

    setTodayCompleted((prev) => {
      const next = !prev;
      try {
        if (next) {
          localStorage.setItem(
            'understand_bible_today_completed_date',
            todayStr,
          );
        } else {
          localStorage.removeItem('understand_bible_today_completed_date');
        }
      } catch {
        // Ignore storage errors
      }

      setWeekDays((days) => {
        const updated = days.map((d) =>
          d.key === todayKey ? { ...d, checked: next } : d,
        );
        try {
          localStorage.setItem(
            'understand_bible_week_days',
            JSON.stringify(updated),
          );
        } catch {
          // Ignore storage errors
        }
        return updated;
      });

      return next;
    });
  }, []);

  // Weekly Stats Calculations + Overall Bible Completion
  const activeDaysCount = useMemo(
    () => weekDays.filter((d) => d.checked).length,
    [weekDays],
  );
  const weekRatio = `${activeDaysCount} / 7 ${tToday('daysRatioSuffix')}`;
  const bibleProgress = useMemo(
    () => computeBibleProgress(completedChapters, tradition),
    [completedChapters, tradition],
  );

  const wordHeaderLabel = tToday('wordForToday');

  const handleToggleDailyVoice = useCallback(
    (includeContext: boolean, overrideEnglishPd?: boolean) => {
      if (isSpeakingDaily && !overrideEnglishPd) {
        cancelActiveSpeech();
        setIsSpeakingDaily(false);
        return;
      }
      setAudioNotice(null);
      const targetWord = overrideEnglishPd
        ? getDailyWord(todayDate, 'en', 'eng-web')
        : dailyWord;
      const contextSummary = includeContext
        ? `${targetWord.context.historicalSetting} ${targetWord.context.passageContext} ${targetWord.context.keyThemeNote}`
        : undefined;

      speakDailyVerse({
        editionId: targetWord.editionId,
        editionLanguage: targetWord.editionLanguage,
        wordLabel: targetWord.word,
        bookName: targetWord.bookName,
        chapterNumber: targetWord.chapterNumber,
        verseNumber: targetWord.verseNumber,
        verseText: targetWord.verseText,
        ...(contextSummary ? { contextText: contextSummary } : {}),
        onStart: () => setIsSpeakingDaily(true),
        onEnd: () => setIsSpeakingDaily(false),
        onBlocked: (reason) => {
          setIsSpeakingDaily(false);
          setAudioNotice(reason);
        },
      });
    },
    [dailyWord, isSpeakingDaily, todayDate],
  );

  return (
    <div className={styles.dashboardContainer}>
      <div className={styles.mainGrid}>
        {/* ============================================================
            LEFT MAIN COLUMN
            ============================================================ */}
        <div className={styles.leftColumn}>
          {/* 1. DYNAMIC DAILY WORD HERO BANNER CARD */}
          <div className={styles.heroCard}>
            {/* Mountain sunrise & open Bible artwork feathered directly via CSS mask */}
            <div className={styles.heroArtwork} aria-hidden="true">
              <Image
                src="/images/hero_landscape_pure.png"
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 650px"
                className={styles.heroImg}
                priority
              />
            </div>

            {/* Dynamic Daily Word + Verbatim Scripture Content */}
            <div className={styles.heroContent}>
              <div className={styles.dailyWordBar}>
                <span className={styles.dailyWordBadge}>
                  {wordHeaderLabel} · {dailyWord.word}
                </span>
                {formattedShortDate && (
                  <span className={styles.dailyDateChip}>
                    {formattedShortDate}
                  </span>
                )}
              </div>

              <blockquote className={styles.quoteText}>
                {dailyWord.verseText}
              </blockquote>

              <p className={styles.dailyReflection}>
                {dailyWord.reflectionFocus}
              </p>

              <div className={styles.quoteRefRow}>
                <span className={styles.quoteDash} aria-hidden="true" />
                <cite className={styles.quoteRef}>
                  {dailyWord.reference} · {dailyWord.editionCode}
                </cite>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                }}
              >
                <Link
                  href={`/read?book=${dailyWord.bookId}&chapter=${dailyWord.chapterNumber}&verse=${dailyWord.verseNumber}&edition=${dailyWord.editionId}`}
                  locale={locale}
                  className={styles.heroButton}
                  title={`${tToday('openWordPrefix')} ${dailyWord.reference}`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                  </svg>
                  <span>
                    {tToday('readPrefix')} {dailyWord.reference}
                  </span>
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </Link>
                <Link
                  href="/wallpapers"
                  locale={locale}
                  className={styles.dailyWordBadge}
                  style={{ textDecoration: 'none', padding: '8px 14px' }}
                  title={tToday('makeWallpaper')}
                >
                  🖼 {tToday('makeWallpaper')}
                </Link>
                <button
                  type="button"
                  className={`${styles.voiceBtn} ${isSpeakingDaily ? styles.voiceBtnActive : ''}`}
                  onClick={() => handleToggleDailyVoice(false)}
                  aria-label={
                    isSpeakingDaily
                      ? 'Stop daily verse voice'
                      : `Listen to ${dailyWord.reference}`
                  }
                  data-testid="daily-verse-voice-btn"
                >
                  {isSpeakingDaily ? '⏹ Stop' : '🔊 Listen'}
                </button>
              </div>

              {audioNotice && (
                <div className={styles.audioNoticeInline} role="status">
                  <span>{audioNotice}</span>
                  <button
                    type="button"
                    className={styles.voiceBtn}
                    onClick={() => handleToggleDailyVoice(false, true)}
                  >
                    Listen in English (WEB PD)
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 1B. CONTEXT OF THE DAILY VERSE */}
          <section
            className={styles.contextCard}
            aria-label="Context of the daily verse"
            data-testid="daily-verse-context-card"
          >
            <div className={styles.contextHeader}>
              <h2 className={styles.contextHeading}>
                <span aria-hidden="true">📜</span>
                <span>
                  Context of {dailyWord.reference} ({dailyWord.word})
                </span>
              </h2>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className={styles.voiceBtn}
                  onClick={() => handleToggleDailyVoice(true)}
                  title="Read book name, chapter, verse, Scripture text, and context aloud"
                >
                  🔊 Read with Context
                </button>
                <button
                  type="button"
                  className={styles.voiceBtn}
                  onClick={() => setContextExpanded((prev) => !prev)}
                  aria-expanded={contextExpanded}
                >
                  {contextExpanded ? 'Hide Context ▴' : 'Show Context ▾'}
                </button>
              </div>
            </div>

            {contextExpanded && (
              <>
                <div className={styles.contextGrid}>
                  <div className={styles.contextBlock}>
                    <span className={styles.contextLabel}>
                      Historical Setting
                    </span>
                    <p className={styles.contextText}>
                      {dailyWord.context.historicalSetting}
                    </p>
                  </div>
                  <div className={styles.contextBlock}>
                    <span className={styles.contextLabel}>Passage Context</span>
                    <p className={styles.contextText}>
                      {dailyWord.context.passageContext}
                    </p>
                  </div>
                  <div className={styles.contextBlock}>
                    <span className={styles.contextLabel}>Key Insight</span>
                    <p className={styles.contextText}>
                      {dailyWord.context.keyThemeNote}
                    </p>
                  </div>
                </div>

                <div className={styles.contextFooter}>
                  <div className={styles.crossRefList}>
                    <span className={styles.contextLabel}>
                      Related Passages:
                    </span>
                    {dailyWord.context.crossRefs.map((ref) => (
                      <Link
                        key={ref.label}
                        href={`/read?book=${ref.bookId}&chapter=${ref.chapter}&verse=${ref.verse}&edition=${dailyWord.editionId}`}
                        locale={locale}
                        className={styles.crossRefChip}
                      >
                        {ref.label} ↗
                      </Link>
                    ))}
                  </div>
                  <span
                    style={{
                      fontSize: '11px',
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    Study context (editorial note — Scripture quote above is
                    verbatim {dailyWord.editionCode})
                  </span>
                </div>
              </>
            )}
          </section>

          {/* 2. CONTINUE READING SECTION */}
          <div>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                </svg>
                <span>{tContinue('title')}</span>
              </h2>
              <Link
                href="/read/books"
                locale={locale}
                className={styles.viewAllLink}
                title={tToday('browseBooks')}
              >
                <span>{tToday('browseBooks')}</span>
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>

            {isLoaded && lastPosition && lastBook ? (
              <div className={styles.continueCard}>
                <div className={styles.continueThumb}>
                  <Image
                    src="/images/boat_galilee.png"
                    alt={lastBook.names[locale] || lastBook.names.en}
                    fill
                    sizes="120px"
                    style={{ objectFit: 'cover' }}
                  />
                </div>

                <div className={styles.continueInfo}>
                  <div className={styles.continueBook}>
                    {lastBook.names[locale] || lastBook.names.en}
                  </div>
                  <div className={styles.continueChapter}>
                    {tToday('chapterLabel')} {lastPosition.chapterNumber}{' '}
                    {tToday('ofWord')} {lastBook.chaptersCount} ·{' '}
                    {tToday('verseWord')} {lastPosition.verseNumber}
                  </div>
                  <div className={styles.progressRow}>
                    <div className={styles.progressBarTrack}>
                      <div
                        className={styles.progressBarFill}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <span className={styles.progressPercent}>
                      {progressPercent}%
                    </span>
                  </div>
                </div>

                <Link
                  href={`/read?book=${lastPosition.bookId}&chapter=${lastPosition.chapterNumber}&verse=${lastPosition.verseNumber}`}
                  locale={locale}
                  className={styles.continueButton}
                >
                  <span>{tContinue('continue')}</span>
                  <svg
                    viewBox="0 0 24 24"
                    width="15"
                    height="15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </Link>
              </div>
            ) : (
              <div className={styles.emptyContinueCard}>
                <div className={styles.emptyContinueContent}>
                  <div className={styles.emptyContinueIcon}>
                    <svg
                      viewBox="0 0 24 24"
                      width="24"
                      height="24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                    </svg>
                  </div>
                  <div>
                    <div className={styles.emptyContinueTitle}>
                      {tToday('noReadingTitle')}
                    </div>
                    <div className={styles.emptyContinueDesc}>
                      {tToday('noReadingDesc')}
                    </div>
                  </div>
                </div>
                <Link
                  href={`/read?book=GEN&chapter=1&verse=1&edition=${dailyWord.editionId}`}
                  locale={locale}
                  className={styles.continueButton}
                >
                  <span>{tToday('beginGen1')}</span>
                  <svg
                    viewBox="0 0 24 24"
                    width="15"
                    height="15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </Link>
              </div>
            )}

            {/* Quick Local History Chips */}
            {recentHistory.length > 0 && (
              <div
                style={{
                  marginTop: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <span className={styles.dailyDateChip}>
                  {tToday('recentHistory')}
                </span>
                {recentHistory.map((item) => {
                  const b = getBook(item.bookId, tradition);
                  return (
                    <Link
                      key={item.id}
                      href={`/read?book=${item.bookId}&chapter=${item.chapterNumber}&verse=${item.verseNumber}`}
                      locale={locale}
                      className={styles.dailyWordBadge}
                      style={{ textDecoration: 'none' }}
                    >
                      {b.names[locale] || b.names.en} {item.chapterNumber}:
                      {item.verseNumber}
                      {item.completed ? ' ✓' : ''}
                    </Link>
                  );
                })}
                <Link
                  href="/history"
                  locale={locale}
                  className={styles.viewAllLink}
                >
                  {tToday('fullHistory')}
                </Link>
              </div>
            )}
          </div>

          {/* 3. DISCOVER SECTION */}
          <div>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
                </svg>
                <span>{tDiscover('title')}</span>
              </h2>
              <Link
                href="/explore"
                locale={locale}
                className={styles.viewAllLink}
              >
                <span>{tDiscover('exploreAll')}</span>
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>

            <div className={styles.discoverGrid}>
              <Link
                href="/vamsavali"
                locale={locale}
                className={styles.discoverCard}
              >
                <div className={styles.discoverThumb}>
                  <Image
                    src="/images/people_bible.png"
                    alt={tDiscover('peopleTitle')}
                    fill
                    sizes="(max-width: 640px) 100vw, 220px"
                    style={{ objectFit: 'cover' }}
                  />
                </div>
                <div className={styles.discoverBody}>
                  <div className={styles.discoverTitleRow}>
                    <h3 className={styles.discoverCardTitle}>
                      {tDiscover('peopleTitle')}
                    </h3>
                    <svg
                      viewBox="0 0 24 24"
                      width="15"
                      height="15"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className={styles.discoverArrow}
                      aria-hidden="true"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                  <p className={styles.discoverCardDesc}>
                    {tDiscover('peopleDesc')}
                  </p>
                </div>
              </Link>

              <Link
                href="/geography"
                locale={locale}
                className={styles.discoverCard}
              >
                <div className={styles.discoverThumb}>
                  <Image
                    src="/images/places_geography.png"
                    alt={tDiscover('placesTitle')}
                    fill
                    sizes="(max-width: 640px) 100vw, 220px"
                    style={{ objectFit: 'cover' }}
                  />
                </div>
                <div className={styles.discoverBody}>
                  <div className={styles.discoverTitleRow}>
                    <h3 className={styles.discoverCardTitle}>
                      {tDiscover('placesTitle')}
                    </h3>
                    <svg
                      viewBox="0 0 24 24"
                      width="15"
                      height="15"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className={styles.discoverArrow}
                      aria-hidden="true"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                  <p className={styles.discoverCardDesc}>
                    {tDiscover('placesDesc')}
                  </p>
                </div>
              </Link>

              <Link
                href="/timeline"
                locale={locale}
                className={styles.discoverCard}
              >
                <div className={styles.discoverThumb}>
                  <Image
                    src="/images/themes_topics.png"
                    alt={tDiscover('themesTitle')}
                    fill
                    sizes="(max-width: 640px) 100vw, 220px"
                    style={{ objectFit: 'cover' }}
                  />
                </div>
                <div className={styles.discoverBody}>
                  <div className={styles.discoverTitleRow}>
                    <h3 className={styles.discoverCardTitle}>
                      {tToday('timelinesCultureTitle')}
                    </h3>
                    <svg
                      viewBox="0 0 24 24"
                      width="15"
                      height="15"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className={styles.discoverArrow}
                      aria-hidden="true"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                  <p className={styles.discoverCardDesc}>
                    {tToday('timelinesCultureDesc')}
                  </p>
                </div>
              </Link>
            </div>

            {/* Quick Customizable Study & App Widgets Strip */}
            <div
              style={{
                marginTop: '14px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                alignItems: 'center',
              }}
            >
              <Link
                href="/concordance"
                locale={locale}
                className={styles.dailyWordBadge}
                style={{ textDecoration: 'none' }}
              >
                🔎 {tNav('concordance')}
              </Link>
              <Link
                href="/commentaries"
                locale={locale}
                className={styles.dailyWordBadge}
                style={{ textDecoration: 'none' }}
              >
                📚 {tNav('commentaries')}
              </Link>
              <Link
                href="/perspectives"
                locale={locale}
                className={styles.dailyWordBadge}
                style={{ textDecoration: 'none' }}
              >
                ⚖️ {tNav('perspectives')}
              </Link>
              <Link
                href="/library"
                locale={locale}
                className={styles.dailyWordBadge}
                style={{ textDecoration: 'none' }}
              >
                🏛 {tNav('library')} (1,590)
              </Link>
              <Link
                href="/qa"
                locale={locale}
                className={styles.dailyWordBadge}
                style={{ textDecoration: 'none' }}
              >
                ❓ {tNav('qa')}
              </Link>
              <Link
                href="/videos"
                locale={locale}
                className={styles.dailyWordBadge}
                style={{ textDecoration: 'none' }}
              >
                🎬 {tNav('videos')}
              </Link>
              <Link
                href="/videos#trusted-resources"
                locale={locale}
                className={styles.dailyWordBadge}
                style={{ textDecoration: 'none' }}
              >
                🤝 Trusted Resources
              </Link>
              <Link
                href="/widget"
                locale={locale}
                className={styles.dailyWordBadge}
                style={{ textDecoration: 'none' }}
              >
                🧩 {tStudyPages('widgetTitle')}
              </Link>
            </div>
          </div>
        </div>

        {/* ============================================================
            RIGHT COLUMN (CLEAN, REAL-STATE CARDS — NO DUMMY DATA)
            ============================================================ */}
        <div className={styles.rightColumn}>
          {/* CARD 1: TODAY'S FOCUS & OPEN READING (Zero preset Day 12 constraints) */}
          <div className={styles.readingCard}>
            <div className={styles.readingCardHeaderImg} aria-hidden="true">
              <Image
                src="/images/reading_mountain_clean.png"
                alt=""
                fill
                sizes="150px"
                style={{ objectFit: 'contain', objectPosition: 'top right' }}
              />
            </div>

            <div className={styles.readingCardContent}>
              <div className={styles.readingHeaderRow}>
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="#8B7038"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                  <path d="m9 16 2 2 4-4" />
                </svg>
                <span className={styles.readingCardHeading}>
                  {tTodayReading('title')}
                </span>
              </div>

              <div
                className={styles.readingCardTop}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span className={styles.readingBadge}>
                  {todayCompleted
                    ? tToday('readTodayDone')
                    : tToday('unforcedWord')}
                </span>
                <button
                  type="button"
                  className={`${styles.markCompleteBtn} ${todayCompleted ? styles.markCompleteBtnActive : ''}`}
                  onClick={handleToggleToday}
                  aria-label={tToday('markDoneBtn')}
                >
                  {todayCompleted ? tToday('doneBtn') : tToday('markDoneBtn')}
                </button>
              </div>

              <h3 className={styles.planTitle}>
                {dailyWord.word} · {dailyWord.reference}
              </h3>

              <div className={styles.readingDetailsList}>
                <div className={styles.readingDetailItem}>
                  <Link
                    href={`/read?book=${dailyWord.bookId}&chapter=${dailyWord.chapterNumber}&verse=${dailyWord.verseNumber}&edition=${dailyWord.editionId}`}
                    locale={locale}
                    className={styles.readingDetailPassageLink}
                    title={`${tToday('openWordPrefix')} ${dailyWord.reference}`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                    </svg>
                    <span>
                      {dailyWord.bookName} {dailyWord.chapterNumber}:
                      {dailyWord.verseNumber} ({dailyWord.editionCode})
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        color: '#C5A15A',
                        fontWeight: 700,
                      }}
                    >
                      ↗
                    </span>
                  </Link>
                </div>

                <div className={styles.readingDetailItem}>
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <span>
                    {rhythmDaysCount >= 6
                      ? tToday('rhythmReady')
                      : rhythmDaysCount > 0
                        ? `${tToday('rhythmLearningPrefix')} ${rhythmDaysCount} / 6)`
                        : tToday('readNaturalPace')}
                  </span>
                </div>

                <div className={styles.readingDetailItem}>
                  <Link
                    href="/plans"
                    locale={locale}
                    className={styles.readingDetailPassageLink}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                    <span>{tToday('optionalPlans')}</span>
                  </Link>
                </div>
              </div>

              <Link
                href={`/read?book=${dailyWord.bookId}&chapter=${dailyWord.chapterNumber}&verse=${dailyWord.verseNumber}&edition=${dailyWord.editionId}`}
                locale={locale}
                className={styles.startReadingBtn}
              >
                <span>
                  {todayCompleted
                    ? tToday('rereadWord')
                    : `${tToday('openWordPrefix')} ${dailyWord.reference}`}
                </span>
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>
          </div>

          {/* CARD 2: REAL READING PROGRESS (Clean 0 / 7 baseline) */}
          <div className={styles.progressCard}>
            <div className={styles.progressHeaderRow}>
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="#C5A15A"
                strokeWidth="2"
                aria-hidden="true"
              >
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
              </svg>
              <h3 className={styles.progressCardTitle}>{tProgress('title')}</h3>
            </div>
            <p className={styles.progressSubtitle}>
              {activeDaysCount === 0
                ? tToday('noDaysLogged')
                : `${activeDaysCount} ${activeDaysCount === 1 ? tToday('daySingular') : tToday('daysPlural')}`}
            </p>

            {/* Days Circle Strip — Interactive */}
            <div className={styles.weekDaysRow}>
              {weekDays.map((day) => (
                <div key={day.key} className={styles.dayCol}>
                  <button
                    type="button"
                    className={`${styles.dayCircle} ${day.checked ? styles.dayCircleChecked : styles.dayCircleEmpty}`}
                    onClick={() => handleToggleDay(day.key)}
                    aria-label={`Toggle reading for ${day.key}`}
                    title={`Click to toggle reading log for ${day.key}`}
                  >
                    {day.checked && (
                      <svg
                        viewBox="0 0 24 24"
                        width="12"
                        height="12"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                  <span className={styles.dayLabel}>
                    {tProgress(`days.${day.key}`)}
                  </span>
                </div>
              ))}
            </div>

            {/* Real Stats */}
            <div className={styles.progressStatRow}>
              <div className={styles.statLeft}>
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                </svg>
                <span>{tProgress('thisWeek')}</span>
              </div>
              <div className={styles.statRight}>{weekRatio}</div>
            </div>

            <div className={styles.progressStatRow}>
              <div className={styles.statLeft}>
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
                <span>{tToday('bibleCompleted')}</span>
              </div>
              <div className={styles.statRight}>
                {bibleProgress.percentLabel} ({bibleProgress.completedChapters}{' '}
                / {bibleProgress.totalChapters})
              </div>
            </div>

            <div
              className={styles.progressBarTrack}
              style={{ marginTop: 'var(--space-2)' }}
            >
              <div
                className={styles.progressBarFill}
                style={{ width: `${bibleProgress.percent}%` }}
              />
            </div>

            <div
              className={styles.progressStatRow}
              style={{ marginTop: 'var(--space-3)', marginBottom: 0 }}
            >
              <Link
                href="/history"
                locale={locale}
                className={styles.viewAllLink}
              >
                {tToday('readingHistoryLink')}
              </Link>
              <Link
                href="/read/books"
                locale={locale}
                className={styles.viewAllLink}
              >
                {bibleProgress.completedBooks} / {bibleProgress.totalBooks}{' '}
                {tToday('booksUnit')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
