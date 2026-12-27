'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type {
  BibleBook,
  BibleEdition,
  ChapterContent,
  Highlight,
  HighlightColor,
  Bookmark,
  ReaderPreferences,
  ReadingPosition,
  VerseContent,
} from '../../data/bible/types';
import { BIBLE_BOOKS, getBook } from '../../data/bible/books';
import { getLocaleDefaultEditionId } from '../../data/bible/dailyWords';
import type { Locale } from '../../i18n/config';
import {
  BIBLE_EDITIONS,
  DEFAULT_PRIMARY_EDITION,
  DEFAULT_PARALLEL_EDITION,
  getEdition,
} from '../../data/bible/editions';
import { getChapterContent } from '../../data/bible/fixtures';

interface CompactBookPayload {
  book: string;
  edition: string;
  chapters: Record<string, Array<{ v: number; t: string; l?: string }>>;
}

const BOOK_SCRIPTURE_CACHE = new Map<
  string,
  Record<string, VerseContent[]> | null
>();
const DEUTEROCANON_IDS = new Set([
  'TOB',
  'JDT',
  'WIS',
  'SIR',
  'BAR',
  '1MA',
  '2MA',
]);

async function fetchFullBookChapters(
  editionId: string,
  bookId: string,
): Promise<Record<string, VerseContent[]> | null> {
  const canonicalId = getEdition(editionId).id;
  const upperBook = bookId.toUpperCase();
  const cacheKey = `${canonicalId}:${upperBook}`;
  if (BOOK_SCRIPTURE_CACHE.has(cacheKey)) {
    return BOOK_SCRIPTURE_CACHE.get(cacheKey) ?? null;
  }

  try {
    const res = await fetch(`/bibles/${canonicalId}/${upperBook}.json`);
    if (!res.ok) {
      BOOK_SCRIPTURE_CACHE.set(cacheKey, null);
      return null;
    }
    const raw = (await res.json()) as CompactBookPayload;
    const mapped: Record<string, VerseContent[]> = {};
    for (const [chKey, items] of Object.entries(raw.chapters ?? {})) {
      mapped[chKey] = items.map((item) => ({
        verseNumber: item.v,
        text: item.t,
        ...(item.l ? { label: item.l } : {}),
      }));
    }
    BOOK_SCRIPTURE_CACHE.set(cacheKey, mapped);
    return mapped;
  } catch {
    BOOK_SCRIPTURE_CACHE.set(cacheKey, null);
    return null;
  }
}
import {
  loadCompletedChapters,
  markChapterCompleted,
  toggleChapterCompleted,
  isChapterCompleted as checkChapterCompleted,
  recordReadingHistory,
  PROGRESS_CHANGE_EVENT,
  type CompletedChaptersMap,
} from '../progress/bibleProgress';

const STORAGE_KEYS = {
  LAST_POSITION: 'understand_bible_last_reading_pos',
  BOOKMARKS: 'understand_bible_bookmarks',
  HIGHLIGHTS: 'understand_bible_highlights',
  PREFERENCES: 'understand_bible_reader_prefs',
};

const DEFAULT_PREFERENCES: ReaderPreferences = {
  fontSize: 18,
  lineSpacing: 1.8,
  fontFamily: 'serif',
  verseNumbers: 'superscript',
  linkScrolling: true,
  batchSize: 3,
  showWholeChapter: false,
  pageAnimationStyle: '3d-turn',
  autoScrollWpm: 160,
};

export function useReader(
  initialBookId = 'JHN',
  initialChapter = 3,
  initialVerse = 1,
  locale: Locale = 'en',
) {
  const localeDefaultEdition = getLocaleDefaultEditionId(locale);

  // Navigation State
  const [bookId, setBookId] = useState<string>(initialBookId);
  const [chapterNumber, setChapterNumber] = useState<number>(initialChapter);
  const [targetVerseNumber, setTargetVerseNumber] =
    useState<number>(initialVerse);
  const [activeVerseNumber, setActiveVerseNumber] =
    useState<number>(initialVerse);

  // Editions & Parallel state
  const [primaryEditionId, setPrimaryEditionId] = useState<string>(
    localeDefaultEdition || DEFAULT_PRIMARY_EDITION,
  );
  const [isParallel, setIsParallel] = useState<boolean>(false);
  const [parallelEditionId, setParallelEditionId] = useState<string>(
    DEFAULT_PARALLEL_EDITION,
  );

  // Verses Batching state (default 3 verses, user-adjustable)
  const [loadedVersesCount, setLoadedVersesCount] = useState<number>(3);

  // Reader Preferences
  const [preferences, setPreferences] =
    useState<ReaderPreferences>(DEFAULT_PREFERENCES);

  // User Annotations & Bible Completion Progress
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [completedChapters, setCompletedChapters] =
    useState<CompletedChaptersMap>({});
  const hasHydratedRef = useRef(false);

  // Dialog / Modal Visibility States
  const [isBookPickerOpen, setIsBookPickerOpen] = useState(false);
  const [isEditionPickerOpen, setIsEditionPickerOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isVoiceNavOpen, setIsVoiceNavOpen] = useState(false);

  // Active selected verse for Action Bar
  const [selectedVerseNumber, setSelectedVerseNumber] = useState<number | null>(
    null,
  );

  // Current Book & Chapter Content
  const currentBook: BibleBook = useMemo(
    () => getBook(bookId, preferences.tradition || 'protestant'),
    [bookId, preferences.tradition],
  );
  const primaryEdition: BibleEdition = useMemo(
    () => getEdition(primaryEditionId),
    [primaryEditionId],
  );
  const parallelEdition: BibleEdition = useMemo(
    () => getEdition(parallelEditionId),
    [parallelEditionId],
  );

  const [primaryLoadedVerses, setPrimaryLoadedVerses] = useState<{
    key: string;
    verses: VerseContent[];
  } | null>(null);
  const [parallelLoadedVerses, setParallelLoadedVerses] = useState<{
    key: string;
    verses: VerseContent[];
  } | null>(null);

  // Load full verified verbatim chapters asynchronously for primary edition
  useEffect(() => {
    let cancelled = false;
    const ed = getEdition(primaryEditionId);
    const upperBook = bookId.toUpperCase();
    const isDc = DEUTEROCANON_IDS.has(upperBook);
    if (isDc && ed.tradition !== 'catholic') {
      setPrimaryLoadedVerses(null);
      return;
    }
    const reqKey = `${ed.id}:${upperBook}:${chapterNumber}`;
    fetchFullBookChapters(ed.id, upperBook).then((chapters) => {
      if (cancelled || !chapters) return;
      const list = chapters[String(chapterNumber)];
      if (list && list.length > 0) {
        setPrimaryLoadedVerses({ key: reqKey, verses: list });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [bookId, chapterNumber, primaryEditionId]);

  // Load full verified verbatim chapters asynchronously for parallel edition when enabled
  useEffect(() => {
    if (!isParallel) return;
    let cancelled = false;
    const ed = getEdition(parallelEditionId);
    const upperBook = bookId.toUpperCase();
    const isDc = DEUTEROCANON_IDS.has(upperBook);
    if (isDc && ed.tradition !== 'catholic') {
      setParallelLoadedVerses(null);
      return;
    }
    const reqKey = `${ed.id}:${upperBook}:${chapterNumber}`;
    fetchFullBookChapters(ed.id, upperBook).then((chapters) => {
      if (cancelled || !chapters) return;
      const list = chapters[String(chapterNumber)];
      if (list && list.length > 0) {
        setParallelLoadedVerses({ key: reqKey, verses: list });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isParallel, bookId, chapterNumber, parallelEditionId]);

  const primaryChapterContent: ChapterContent = useMemo(() => {
    const base = getChapterContent(bookId, chapterNumber, primaryEditionId);
    const expectedKey = `${primaryEdition.id}:${bookId.toUpperCase()}:${chapterNumber}`;
    if (
      primaryLoadedVerses &&
      primaryLoadedVerses.key === expectedKey &&
      primaryLoadedVerses.verses.length > 0 &&
      !base.unavailableReason
    ) {
      return {
        ...base,
        verses: primaryLoadedVerses.verses,
        totalVerses: primaryLoadedVerses.verses.length,
      };
    }
    return base;
  }, [
    bookId,
    chapterNumber,
    primaryEditionId,
    primaryEdition.id,
    primaryLoadedVerses,
  ]);

  const parallelChapterContent: ChapterContent = useMemo(() => {
    const base = getChapterContent(bookId, chapterNumber, parallelEditionId);
    const expectedKey = `${parallelEdition.id}:${bookId.toUpperCase()}:${chapterNumber}`;
    if (
      parallelLoadedVerses &&
      parallelLoadedVerses.key === expectedKey &&
      parallelLoadedVerses.verses.length > 0 &&
      !base.unavailableReason
    ) {
      return {
        ...base,
        verses: parallelLoadedVerses.verses,
        totalVerses: parallelLoadedVerses.verses.length,
      };
    }
    return base;
  }, [
    bookId,
    chapterNumber,
    parallelEditionId,
    parallelEdition.id,
    parallelLoadedVerses,
  ]);

  // Reading Progress percentage (0 - 100)
  const readingProgress = useMemo(() => {
    if (!primaryChapterContent.totalVerses) return 0;
    return Math.min(
      100,
      Math.round((activeVerseNumber / primaryChapterContent.totalVerses) * 100),
    );
  }, [activeVerseNumber, primaryChapterContent.totalVerses]);

  // Load saved state & explicit URL deep-link params on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      // 1. Restore preferences (including onboarding primary/secondary edition)
      const savedPrefs = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
      let parsedPrefs: Partial<ReaderPreferences> = {};
      if (savedPrefs) {
        parsedPrefs = JSON.parse(savedPrefs) as Partial<ReaderPreferences>;
        setPreferences((prev) => ({ ...prev, ...parsedPrefs }));
        if (parsedPrefs.primaryEditionId) {
          const storedEd = getEdition(parsedPrefs.primaryEditionId);
          const matchesLocale =
            storedEd.language === locale ||
            (!['en', 'te', 'hi', 'ar'].includes(locale) &&
              storedEd.language === 'en');
          setPrimaryEditionId(
            matchesLocale ? storedEd.id : localeDefaultEdition,
          );
        } else {
          setPrimaryEditionId(localeDefaultEdition);
        }
        if (parsedPrefs.secondaryEditionId) {
          setParallelEditionId(parsedPrefs.secondaryEditionId);
        }
      } else {
        setPrimaryEditionId(localeDefaultEdition);
      }

      // 2. Restore bookmarks
      const savedBookmarks = localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
      if (savedBookmarks) {
        setBookmarks(JSON.parse(savedBookmarks));
      }

      // 3. Restore highlights & completed chapters
      const savedHighlights = localStorage.getItem(STORAGE_KEYS.HIGHLIGHTS);
      if (savedHighlights) {
        setHighlights(JSON.parse(savedHighlights));
      }
      setCompletedChapters(loadCompletedChapters());

      // 4. Honor explicit URL query parameters first (?book=GEN&chapter=1&verse=1)
      const urlParams = new URLSearchParams(window.location.search);
      const urlBook = urlParams.get('book');
      const urlChapter = Number(urlParams.get('chapter'));
      const urlVerse = Number(urlParams.get('verse'));
      const urlEdition = urlParams.get('edition');

      if (urlEdition) {
        setPrimaryEditionId(urlEdition);
      }

      if (urlBook) {
        const isDcBook = [
          'TOB',
          'JDT',
          'WIS',
          'SIR',
          'BAR',
          '1MA',
          '2MA',
        ].includes(urlBook.toUpperCase());
        const resolvedBook = getBook(
          urlBook,
          isDcBook ? 'catholic' : parsedPrefs.tradition || 'protestant',
        );
        const validChapter =
          Number.isFinite(urlChapter) &&
          urlChapter >= 1 &&
          urlChapter <= resolvedBook.chaptersCount
            ? urlChapter
            : 1;
        const validVerse =
          Number.isFinite(urlVerse) && urlVerse >= 1 ? urlVerse : 1;
        setBookId(resolvedBook.id);
        setChapterNumber(validChapter);
        setTargetVerseNumber(validVerse);
        setActiveVerseNumber(validVerse);
        const batchSize =
          parsedPrefs.batchSize || DEFAULT_PREFERENCES.batchSize;
        setLoadedVersesCount(
          Math.max(batchSize, Math.ceil(validVerse / batchSize) * batchSize),
        );
      } else {
        // Otherwise restore last reading position
        const savedPosition = localStorage.getItem(STORAGE_KEYS.LAST_POSITION);
        if (savedPosition) {
          const pos: ReadingPosition = JSON.parse(savedPosition);
          if (pos.bookId && pos.chapterNumber) {
            setBookId(pos.bookId);
            setChapterNumber(pos.chapterNumber);
            setTargetVerseNumber(pos.verseNumber || 1);
            setActiveVerseNumber(pos.verseNumber || 1);
            if (pos.editionId && !parsedPrefs.primaryEditionId) {
              const posEd = getEdition(pos.editionId);
              if (posEd.language === locale) {
                setPrimaryEditionId(pos.editionId);
              }
            }
          }
        }
      }
    } catch {
      // Ignore localStorage parse errors
    } finally {
      hasHydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    const syncCompleted = () => setCompletedChapters(loadCompletedChapters());
    window.addEventListener(PROGRESS_CHANGE_EVENT, syncCompleted);
    return () =>
      window.removeEventListener(PROGRESS_CHANGE_EVENT, syncCompleted);
  }, []);

  // Automatically record reading history locally whenever active passage updates after mount
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    recordReadingHistory({
      bookId,
      chapterNumber,
      verseNumber: activeVerseNumber,
      editionId: primaryEditionId,
      editionCode: primaryEdition.code,
    });
  }, [
    bookId,
    chapterNumber,
    activeVerseNumber,
    primaryEditionId,
    primaryEdition.code,
  ]);

  // Save reading position (debounced & on unmount/visibility change)
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const persistCurrentPosition = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      const pos: ReadingPosition = {
        bookId,
        chapterNumber,
        verseNumber: activeVerseNumber,
        editionId: primaryEditionId,
        scrollPercentage: readingProgress,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEYS.LAST_POSITION, JSON.stringify(pos));
    } catch {
      // Ignore
    }
  }, [
    bookId,
    chapterNumber,
    activeVerseNumber,
    primaryEditionId,
    readingProgress,
  ]);

  useEffect(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(persistCurrentPosition, 1000);
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [persistCurrentPosition]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        persistCurrentPosition();
      }
    };
    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', persistCurrentPosition);
    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', persistCurrentPosition);
    };
  }, [persistCurrentPosition]);

  // Reset batching when changing chapter or book
  // Keep enough verses visible to show targetVerseNumber when switching chapters/books
  useEffect(() => {
    const size = preferences.batchSize || 3;
    const needed = Math.max(size, Math.ceil(targetVerseNumber / size) * size);
    setLoadedVersesCount(needed);
    setSelectedVerseNumber(null);
  }, [bookId, chapterNumber, targetVerseNumber, preferences.batchSize]);

  // Navigation Handlers
  const navigateTo = useCallback(
    (newBookId: string, newChapter: number, newVerse = 1) => {
      setBookId(newBookId);
      setChapterNumber(newChapter);
      setTargetVerseNumber(newVerse);
      setActiveVerseNumber(newVerse);
      const size = preferences.batchSize || 3;
      setLoadedVersesCount(Math.max(size, Math.ceil(newVerse / size) * size));
      setIsBookPickerOpen(false);
    },
    [preferences.batchSize],
  );

  const nextChapter = useCallback(() => {
    if (chapterNumber < currentBook.chaptersCount) {
      navigateTo(bookId, chapterNumber + 1, 1);
    } else {
      // Go to next book
      const bookIndex = BIBLE_BOOKS.findIndex((b) => b.id === currentBook.id);
      if (bookIndex < BIBLE_BOOKS.length - 1) {
        const nextBook = BIBLE_BOOKS[bookIndex + 1];
        if (nextBook) {
          navigateTo(nextBook.id, 1, 1);
        }
      }
    }
  }, [chapterNumber, currentBook, bookId, navigateTo]);

  const prevChapter = useCallback(() => {
    if (chapterNumber > 1) {
      navigateTo(bookId, chapterNumber - 1, 1);
    } else {
      // Go to previous book last chapter
      const bookIndex = BIBLE_BOOKS.findIndex((b) => b.id === currentBook.id);
      if (bookIndex > 0) {
        const prevBook = BIBLE_BOOKS[bookIndex - 1];
        if (prevBook) {
          navigateTo(prevBook.id, prevBook.chaptersCount, 1);
        }
      }
    }
  }, [chapterNumber, currentBook, bookId, navigateTo]);

  const isCurrentChapterCompleted = useMemo(
    () => checkChapterCompleted(completedChapters, bookId, chapterNumber),
    [completedChapters, bookId, chapterNumber],
  );

  const toggleCurrentChapterCompleted = useCallback(() => {
    const result = toggleChapterCompleted(
      bookId,
      chapterNumber,
      primaryEditionId,
    );
    setCompletedChapters(result.map);
    return result.completed;
  }, [bookId, chapterNumber, primaryEditionId]);

  const completeCurrentChapterAndAdvance = useCallback(() => {
    const updated = markChapterCompleted(
      bookId,
      chapterNumber,
      primaryEditionId,
    );
    setCompletedChapters(updated);
    nextChapter();
  }, [bookId, chapterNumber, primaryEditionId, nextChapter]);

  // Batching Handler: reveal next batch of verses smoothly with remainder handling
  const loadMoreVerses = useCallback(() => {
    setLoadedVersesCount((prev) => {
      const total = primaryChapterContent.totalVerses;
      if (prev >= total) return prev;
      const step = preferences.batchSize || 3;
      const next = prev + step;
      // Remainder handling: if remaining verses are <= step, load all remaining seamlessly
      if (total - next <= Math.ceil(step / 2)) {
        return total;
      }
      return Math.min(next, total);
    });
  }, [primaryChapterContent.totalVerses, preferences.batchSize]);

  // Highlights & Bookmarks
  const addHighlight = useCallback(
    (vNum: number, color: HighlightColor) => {
      setHighlights((prev) => {
        const filtered = prev.filter(
          (h) =>
            !(
              h.bookId === bookId &&
              h.chapterNumber === chapterNumber &&
              h.verseNumber === vNum
            ),
        );
        const updated = [
          ...filtered,
          {
            id: `${bookId}_${chapterNumber}_${vNum}_${Date.now()}`,
            bookId,
            chapterNumber,
            verseNumber: vNum,
            color,
            editionId: primaryEditionId,
            createdAt: new Date().toISOString(),
          },
        ];
        try {
          localStorage.setItem(
            STORAGE_KEYS.HIGHLIGHTS,
            JSON.stringify(updated),
          );
        } catch {
          // Ignore storage quota/disabled errors
        }
        return updated;
      });
      setSelectedVerseNumber(null);
    },
    [bookId, chapterNumber, primaryEditionId],
  );

  const removeHighlight = useCallback(
    (vNum: number) => {
      setHighlights((prev) => {
        const updated = prev.filter(
          (h) =>
            !(
              h.bookId === bookId &&
              h.chapterNumber === chapterNumber &&
              h.verseNumber === vNum
            ),
        );
        try {
          localStorage.setItem(
            STORAGE_KEYS.HIGHLIGHTS,
            JSON.stringify(updated),
          );
        } catch {
          // Ignore storage quota/disabled errors
        }
        return updated;
      });
      setSelectedVerseNumber(null);
    },
    [bookId, chapterNumber],
  );

  const toggleBookmark = useCallback(
    (vNum: number, note?: string) => {
      setBookmarks((prev) => {
        const existing = prev.find(
          (b) =>
            b.bookId === bookId &&
            b.chapterNumber === chapterNumber &&
            b.verseNumber === vNum,
        );
        let updated: Bookmark[];
        if (existing) {
          updated = prev.filter((b) => b.id !== existing.id);
        } else {
          updated = [
            ...prev,
            {
              id: `${bookId}_${chapterNumber}_${vNum}_${Date.now()}`,
              bookId,
              chapterNumber,
              verseNumber: vNum,
              editionId: primaryEditionId,
              note,
              createdAt: new Date().toISOString(),
            },
          ];
        }
        try {
          localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(updated));
        } catch {
          // Ignore storage quota/disabled errors
        }
        return updated;
      });
    },
    [bookId, chapterNumber, primaryEditionId],
  );

  const updatePreferences = useCallback(
    (partial: Partial<ReaderPreferences>) => {
      setPreferences((prev) => {
        const updated = { ...prev, ...partial };
        try {
          localStorage.setItem(
            STORAGE_KEYS.PREFERENCES,
            JSON.stringify(updated),
          );
        } catch {
          // Ignore storage quota/disabled errors
        }
        return updated;
      });
    },
    [],
  );

  return {
    // Current scripture location
    bookId,
    chapterNumber,
    targetVerseNumber,
    activeVerseNumber,
    setActiveVerseNumber,
    currentBook,
    primaryChapterContent,
    parallelChapterContent,

    // Editions
    allEditions: BIBLE_EDITIONS,
    primaryEdition,
    parallelEdition,
    primaryEditionId,
    setPrimaryEditionId,
    parallelEditionId,
    setParallelEditionId,
    isParallel,
    setIsParallel,
    toggleParallel: () => setIsParallel((p) => !p),

    // 4-verse Batching
    loadedVersesCount,
    loadMoreVerses,
    hasMoreVerses: loadedVersesCount < primaryChapterContent.totalVerses,

    // Preferences & Zoom
    preferences,
    updatePreferences,

    // Annotations
    bookmarks,
    highlights,
    addHighlight,
    removeHighlight,
    toggleBookmark,
    selectedVerseNumber,
    setSelectedVerseNumber,

    // Progress & Navigation
    readingProgress,
    completedChapters,
    isCurrentChapterCompleted,
    toggleCurrentChapterCompleted,
    completeCurrentChapterAndAdvance,
    navigateTo,
    nextChapter,
    prevChapter,

    // Modals
    isBookPickerOpen,
    setIsBookPickerOpen,
    isEditionPickerOpen,
    setIsEditionPickerOpen,
    isSettingsOpen,
    setIsSettingsOpen,
    isVoiceNavOpen,
    setIsVoiceNavOpen,
  };
}
