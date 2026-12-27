'use client';

import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { useReader } from '../../lib/reader/useReader';
import { BookPicker } from './BookPicker';
import { EditionPicker } from './EditionPicker';
import { ReaderSettingsModal } from './ReaderSettingsModal';
import { VoiceNavigator } from './VoiceNavigator';
import { VerseActionBar } from './VerseActionBar';
import { BibleOpeningLoader } from './BibleOpeningLoader';
import {
  calculateAnimationDirection,
  type AnimationPlan,
} from '../../lib/animation/animationDirection';
import { ContextualStudyPanel } from './ContextualStudyPanel';
import { useSwipeGesture } from '../../lib/reader/useSwipeGesture';
import { useAdaptiveFocus } from '../../lib/reader/useAdaptiveFocus';
import { AdaptiveFocusSuggestionModal } from './AdaptiveFocusSuggestionModal';
import { UnderstandDrawer } from './UnderstandDrawer';
import { BibleAudioBar } from './BibleAudioBar';
import { CrossReferenceSheet } from './CrossReferenceSheet';
import { WordStudySheet } from './WordStudySheet';
import { getCrossRefsForChapter } from '../../data/study/concordanceAndRefs';
import { VOICE_NAVIGATE_EVENT } from '../../lib/audio/voicePrefs';
import { useRouter } from '../../i18n/navigation';
import { useTranslations } from 'next-intl';
import { formatTraditionLabel } from '../../data/bible/editions';
import type { HighlightColor, VerseContent } from '../../data/bible/types';
import type { Locale } from '../../i18n/config';
import styles from './BibleReader.module.css';

interface BibleReaderProps {
  locale?: Locale;
}

export function BibleReader({ locale = 'en' }: BibleReaderProps) {
  const router = useRouter();
  const tNav = useTranslations('nav');
  const {
    bookId,
    chapterNumber,
    activeVerseNumber,
    setActiveVerseNumber,
    currentBook,
    primaryChapterContent,
    parallelChapterContent,
    primaryEdition,
    parallelEdition,
    primaryEditionId,
    setPrimaryEditionId,
    parallelEditionId,
    setParallelEditionId,
    isParallel,
    toggleParallel,
    loadedVersesCount,
    loadMoreVerses,
    hasMoreVerses,
    preferences,
    updatePreferences,
    bookmarks,
    highlights,
    addHighlight,
    removeHighlight,
    toggleBookmark,
    selectedVerseNumber,
    setSelectedVerseNumber,
    readingProgress,
    isCurrentChapterCompleted,
    completeCurrentChapterAndAdvance,
    navigateTo,
    nextChapter,
    prevChapter,
    isBookPickerOpen,
    setIsBookPickerOpen,
    isEditionPickerOpen,
    setIsEditionPickerOpen,
    isSettingsOpen,
    setIsSettingsOpen,
    isVoiceNavOpen,
    setIsVoiceNavOpen,
  } = useReader('JHN', 3, 1, locale);

  const [pickingParallelEdition, setPickingParallelEdition] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Phase 2 State: Study Drawer, Understand AI Drawer, 3D Bible Animation
  const [isStudyPanelOpen, setIsStudyPanelOpen] = useState(false);
  const [isUnderstandOpen, setIsUnderstandOpen] = useState(false);
  const [isAudioOpen, setIsAudioOpen] = useState(false);

  // Allow global floating Headphone button to toggle Audio Bible or open via ?audio=1
  useEffect(() => {
    const onToggle = () => setIsAudioOpen((v) => !v);
    window.addEventListener('ub-toggle-audio-bible', onToggle);
    try {
      const qs = new URLSearchParams(window.location.search);
      if (qs.get('audio') === '1') {
        setIsAudioOpen(true);
      }
    } catch {
      // Ignore query parse errors
    }
    return () => {
      window.removeEventListener('ub-toggle-audio-bible', onToggle);
    };
  }, []);
  const [isRefsOpen, setIsRefsOpen] = useState(false);
  const [refsFocusVerse, setRefsFocusVerse] = useState<number | null>(null);
  const [isWordStudyOpen, setIsWordStudyOpen] = useState(false);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [isReaderFullscreen, setIsReaderFullscreen] = useState(false);
  const [activeCompareSide, setActiveCompareSide] = useState<
    'primary' | 'parallel' | null
  >(null);
  const [selectedCompareWord, setSelectedCompareWord] = useState<string | null>(
    null,
  );
  const seenVersesRef = useRef<Set<number>>(new Set());
  const [seenVersesCount, setSeenVersesCount] = useState(0);
  const [seenFinalVerse, setSeenFinalVerse] = useState(false);
  const [readingDwellSeconds, setReadingDwellSeconds] = useState(0);

  // Reset strict reading verification whenever passage changes
  useEffect(() => {
    seenVersesRef.current = new Set();
    setSeenVersesCount(0);
    setSeenFinalVerse(false);
    setReadingDwellSeconds(0);
  }, [bookId, chapterNumber]);

  // Active reading dwell timer (ticks only while tab is visible)
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setReadingDwellSeconds((prev) => prev + 1);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [bookId, chapterNumber]);
  const [pendingScrollVerse, setPendingScrollVerse] = useState<number | null>(
    null,
  );

  // Sync full-screen reading state cleanly with AppShell
  useEffect(() => {
    document.documentElement.setAttribute(
      'data-reader-fullscreen',
      isReaderFullscreen ? 'true' : 'false',
    );
    window.dispatchEvent(new Event('ub-reader-fullscreen'));

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isReaderFullscreen && !isSettingsOpen) {
        setIsReaderFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isReaderFullscreen, isSettingsOpen]);

  useEffect(() => {
    return () => {
      document.documentElement.removeAttribute('data-reader-fullscreen');
      window.dispatchEvent(new Event('ub-reader-fullscreen'));
    };
  }, []);
  const [isOpeningAnimationActive, setIsOpeningAnimationActive] =
    useState(false);
  const [animationPlan, setAnimationPlan] = useState<AnimationPlan>(() =>
    calculateAnimationDirection({
      toBookId: bookId,
      toChapter: chapterNumber,
      tradition: preferences.tradition,
    }),
  );

  const prevLocationRef = useRef<{
    bookId: string;
    chapterNumber: number;
    verseNumber: number;
  }>({
    bookId,
    chapterNumber,
    verseNumber: activeVerseNumber,
  });

  // Mobile Swipe Gesture: Left-to-right swipe opens Contextual Study Panel
  const openBookVamsavali = useCallback(() => {
    router.push(`/vamsavali?book=${bookId}&chapter=${chapterNumber}`);
  }, [router, bookId, chapterNumber]);

  const swipeHandlers = useSwipeGesture({
    onSwipeRight: () => setIsStudyPanelOpen(true),
    onSwipeLeft: () => {
      if (isStudyPanelOpen) {
        setIsStudyPanelOpen(false);
      } else {
        openBookVamsavali();
      }
    },
    minSwipeDistance: 50,
    maxPerpendicularDistance: 70,
  });

  // Phase 2 R&D: Adaptive Reading Focus UI (Client-side rhythm & consent)
  const {
    state: focusState,
    recordScrollProgress,
    onVerseDwell,
    enableFocus,
    disableFocus,
    dismissSuggestion,
    triggerSuggestionModal,
    closeSuggestionModal,
  } = useAdaptiveFocus({
    totalVerses: primaryChapterContent.totalVerses,
    verseBatchSize: preferences.batchSize || 3,
  });

  // Check URL params for animation triggering on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (
        params.get('animation') === '1' ||
        params.get('openWithAnimation') === 'true'
      ) {
        setIsOpeningAnimationActive(true);
      }
    }
  }, []);

  // Track dwell time when active verse changes
  useEffect(() => {
    onVerseDwell(activeVerseNumber);
  }, [activeVerseNumber, onVerseDwell]);

  // Gentle passive scroll tracking for reading rhythm estimation
  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY;
      const windowHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight > windowHeight) {
        const scrollPct = scrollPos / (docHeight - windowHeight);
        const estVerse = Math.max(
          1,
          Math.min(
            primaryChapterContent.totalVerses,
            Math.ceil(scrollPct * primaryChapterContent.totalVerses),
          ),
        );
        recordScrollProgress(estVerse);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [primaryChapterContent.totalVerses, recordScrollProgress]);

  // Teleprompter Auto-Scroll Engine (pauses cleanly on manual wheel or touch)
  useEffect(() => {
    if (!isAutoScrolling) return;

    const wpm = preferences.autoScrollWpm || 160;
    const pxPerSec = Math.max(16, Math.round(wpm * 0.22));
    let lastTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      window.scrollBy(0, pxPerSec * dt);

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      if (atBottom) {
        setIsAutoScrolling(false);
        return;
      }
      rafId = window.requestAnimationFrame(step);
    };

    const stopOnManualInput = () => setIsAutoScrolling(false);
    window.addEventListener('wheel', stopOnManualInput, { passive: true });
    window.addEventListener('touchstart', stopOnManualInput, { passive: true });
    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', stopOnManualInput);
      window.removeEventListener('touchstart', stopOnManualInput);
    };
  }, [isAutoScrolling, preferences.autoScrollWpm]);

  // Animated Navigation Helper with Dynamic Canonical Pacing
  const navigateWithAnimation = useCallback(
    (targetBookId: string, targetChapter: number, targetVerse = 1) => {
      const plan = calculateAnimationDirection({
        fromBookId: prevLocationRef.current.bookId,
        fromChapter: prevLocationRef.current.chapterNumber,
        toBookId: targetBookId,
        toChapter: targetChapter,
        tradition: preferences.tradition,
      });
      setAnimationPlan(plan);
      setIsOpeningAnimationActive(true);
      prevLocationRef.current = {
        bookId: targetBookId,
        chapterNumber: targetChapter,
        verseNumber: targetVerse,
      };
      navigateTo(targetBookId, targetChapter, targetVerse);
    },
    [navigateTo, preferences.tradition],
  );

  // Auto-dismiss toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Listen for live voice-jump commands dispatched from the global floating Mic FAB
  useEffect(() => {
    const onVoiceNavigate = (ev: Event) => {
      const detail = (
        ev as CustomEvent<{
          bookId?: string;
          bookName?: string;
          chapter?: number;
          verse?: number;
        }>
      ).detail;
      if (!detail?.bookId || !detail.chapter) return;
      const targetV = detail.verse && detail.verse > 0 ? detail.verse : 1;
      navigateWithAnimation(detail.bookId, detail.chapter, targetV);
      setPendingScrollVerse(targetV);
      setSelectedVerseNumber(targetV);
      setToastMessage(
        `Opened ${detail.bookName || detail.bookId} ${detail.chapter}:${targetV}`,
      );
    };
    window.addEventListener(VOICE_NAVIGATE_EVENT, onVoiceNavigate);
    return () => {
      window.removeEventListener(VOICE_NAVIGATE_EVENT, onVoiceNavigate);
    };
  }, [navigateWithAnimation, setSelectedVerseNumber]);

  // Keyboard navigation: ← prev chapter, → next chapter, J/K verse navigate
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is inside an input or modal
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        isBookPickerOpen ||
        isEditionPickerOpen ||
        isSettingsOpen ||
        isVoiceNavOpen
      ) {
        return;
      }

      if (e.key === 'ArrowRight' && !e.altKey && !e.ctrlKey) {
        if (locale === 'ar') prevChapter();
        else nextChapter();
      } else if (e.key === 'ArrowLeft' && !e.altKey && !e.ctrlKey) {
        if (locale === 'ar') nextChapter();
        else prevChapter();
      } else if (e.key === 'j' || e.key === 'J') {
        setActiveVerseNumber((prev) =>
          Math.min(prev + 1, primaryChapterContent.totalVerses),
        );
      } else if (e.key === 'k' || e.key === 'K') {
        setActiveVerseNumber((prev) => Math.max(prev - 1, 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    nextChapter,
    prevChapter,
    setActiveVerseNumber,
    primaryChapterContent.totalVerses,
    isBookPickerOpen,
    isEditionPickerOpen,
    isSettingsOpen,
    isVoiceNavOpen,
    locale,
  ]);

  // IntersectionObserver for 4-verse smooth streaming continuation
  useEffect(() => {
    if (!sentinelRef.current || !hasMoreVerses) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreVerses();
        }
      },
      { rootMargin: '200px' },
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [loadMoreVerses, hasMoreVerses, loadedVersesCount]);

  // Selected verse details for Action Bar
  const selectedVerseObj = useMemo(() => {
    if (selectedVerseNumber === null) return null;
    return (
      primaryChapterContent.verses.find(
        (v) => v.verseNumber === selectedVerseNumber,
      ) || null
    );
  }, [selectedVerseNumber, primaryChapterContent.verses]);

  const isSelectedVerseBookmarked = useMemo(() => {
    if (!selectedVerseNumber) return false;
    return bookmarks.some(
      (b) =>
        b.bookId === bookId &&
        b.chapterNumber === chapterNumber &&
        b.verseNumber === selectedVerseNumber,
    );
  }, [bookmarks, bookId, chapterNumber, selectedVerseNumber]);

  const selectedVerseHighlight = useMemo(() => {
    if (!selectedVerseNumber) return undefined;
    const h = highlights.find(
      (h) =>
        h.bookId === bookId &&
        h.chapterNumber === chapterNumber &&
        h.verseNumber === selectedVerseNumber,
    );
    return h?.color;
  }, [highlights, bookId, chapterNumber, selectedVerseNumber]);

  // Cross-references for current chapter
  const chapterCrossRefs = useMemo(
    () => getCrossRefsForChapter(bookId, chapterNumber),
    [bookId, chapterNumber],
  );

  // Visible verses based on 4-verse batching or Whole-Chapter override
  const effectiveLoadedCount =
    preferences.batchSize === 999 || preferences.showWholeChapter
      ? primaryChapterContent.verses.length
      : loadedVersesCount;

  const visiblePrimaryVerses = useMemo(() => {
    return primaryChapterContent.verses.slice(0, effectiveLoadedCount);
  }, [primaryChapterContent.verses, effectiveLoadedCount]);

  const visibleParallelVerses = useMemo(() => {
    return parallelChapterContent.verses.slice(0, effectiveLoadedCount);
  }, [parallelChapterContent.verses, effectiveLoadedCount]);

  // Strict scroll monitoring: track every verse entering viewport before allowing "Done"
  useEffect(() => {
    const total = primaryChapterContent.totalVerses;
    if (total <= 0) return;

    const elements = Array.from(
      document.querySelectorAll<HTMLElement>('[data-strict-verse]'),
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let updated = false;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const vNum = Number(entry.target.getAttribute('data-strict-verse'));
          if (Number.isFinite(vNum) && !seenVersesRef.current.has(vNum)) {
            seenVersesRef.current.add(vNum);
            updated = true;
          }
        }
        if (updated) {
          setSeenVersesCount(seenVersesRef.current.size);
          if (seenVersesRef.current.has(total)) {
            setSeenFinalVerse(true);
          }
        }
      },
      { threshold: 0.2 },
    );

    for (const el of elements) {
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, [
    bookId,
    chapterNumber,
    visiblePrimaryVerses.length,
    isParallel,
    primaryChapterContent.totalVerses,
  ]);

  const totalChapterVerses = primaryChapterContent.totalVerses;
  const allBatchesLoaded =
    !hasMoreVerses ||
    Boolean(preferences.showWholeChapter) ||
    preferences.batchSize === 999;
  const minRequiredDwellSeconds = Math.min(
    45,
    Math.max(6, Math.round(totalChapterVerses * 0.85)),
  );
  const requiredSeenVerses = Math.max(1, Math.ceil(totalChapterVerses * 0.85));
  const hasScrolledThroughChapter =
    allBatchesLoaded && seenVersesCount >= requiredSeenVerses && seenFinalVerse;
  const hasMetReadingDwell = readingDwellSeconds >= minRequiredDwellSeconds;
  const canMarkChapterDone = hasScrolledThroughChapter && hasMetReadingDwell;

  useEffect(() => {
    if (pendingScrollVerse === null) return;
    const targetEl = document.getElementById(`verse-${pendingScrollVerse}`);
    if (!targetEl) return;
    const rafId = window.requestAnimationFrame(() => {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setPendingScrollVerse(null);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pendingScrollVerse, visiblePrimaryVerses.length]);

  // Typography styles from preferences
  const dynamicTextStyle = useMemo(() => {
    return {
      fontSize: `${preferences.fontSize}px`,
      lineHeight: preferences.lineSpacing,
      fontFamily:
        preferences.fontFamily === 'serif'
          ? 'var(--font-serif)'
          : 'var(--font-sans)',
    };
  }, [preferences]);

  return (
    <div className={styles.readerContainer} {...swipeHandlers}>
      {/* ============================================================
          1. STICKY READER TOOLBAR
          ============================================================ */}
      <div
        className={styles.toolbar}
        role="toolbar"
        aria-label="Bible reader controls"
      >
        <div className={styles.toolbarLeft}>
          {/* Location Chip */}
          <button
            type="button"
            className={styles.locationChip}
            onClick={() => setIsBookPickerOpen(true)}
            aria-label="Select book, chapter and verse"
          >
            <span>
              {currentBook.names[locale] || currentBook.names.en}{' '}
              {chapterNumber}
            </span>
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {/* Primary Edition Chip */}
          <button
            type="button"
            className={styles.editionChip}
            onClick={() => {
              setPickingParallelEdition(false);
              setIsEditionPickerOpen(true);
            }}
            title="Change primary Bible translation"
            aria-label={`Current translation: ${primaryEdition.name}`}
          >
            <span>{primaryEdition.code}</span>
            <svg
              viewBox="0 0 24 24"
              width="12"
              height="12"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {/* If parallel is active, show comparison edition selector */}
          {isParallel && (
            <button
              type="button"
              className={styles.editionChip}
              onClick={() => {
                setPickingParallelEdition(true);
                setIsEditionPickerOpen(true);
              }}
              title="Change parallel Bible translation"
              aria-label={`Parallel translation: ${parallelEdition.name}`}
            >
              <span>vs {parallelEdition.code}</span>
              <svg
                viewBox="0 0 24 24"
                width="12"
                height="12"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          )}
        </div>

        <div className={styles.toolbarRight}>
          {/* Direct One-Click Translation Comparison Button Outside Settings */}
          <button
            type="button"
            data-testid="reader-compare-btn"
            className={`${styles.toolButton} ${isParallel ? styles.toolButtonActive : ''}`}
            onClick={() => toggleParallel()}
            aria-pressed={isParallel}
            aria-label={
              isParallel
                ? 'Exit side-by-side translation comparison'
                : 'Compare Bible translations side by side'
            }
            title="Compare two Bible translations side by side"
          >
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M8 7h12m0 0-4-4m4 4-4 4m-8 6H4m0 0 4 4m-4-4 4-4" />
            </svg>
            <span>{isParallel ? 'Comparing' : 'Compare'}</span>
          </button>

          <button
            type="button"
            className={`${styles.toolButton} ${isReaderFullscreen ? styles.toolButtonActive : ''}`}
            onClick={() => setIsReaderFullscreen((v) => !v)}
            aria-pressed={isReaderFullscreen}
            aria-label={
              isReaderFullscreen
                ? 'Exit full screen reading'
                : 'Read in full screen'
            }
            title={
              isReaderFullscreen
                ? 'Exit full screen reading (Esc)'
                : 'Expand scripture to full screen'
            }
          >
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              {isReaderFullscreen ? (
                <>
                  <path d="M8 3v3a2 2 0 0 1-2 2H3" />
                  <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
                  <path d="M3 16h3a2 2 0 0 1 2 2v3" />
                  <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
                </>
              ) : (
                <>
                  <path d="M15 3h6v6" />
                  <path d="M9 21H3v-6" />
                  <path d="M21 3l-7 7" />
                  <path d="M3 21l7-7" />
                </>
              )}
            </svg>
            <span>{isReaderFullscreen ? 'Exit' : 'Full Screen'}</span>
          </button>

          {/* Unified Top-Right Settings & Study Tools Button */}
          <button
            type="button"
            data-testid="reader-settings-btn"
            className={styles.toolButton}
            onClick={() => setIsSettingsOpen(true)}
            aria-label="Open reader settings and study tools"
            title="Reader Settings, Font, Theme, Audio, Context & Vamsavali"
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
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span>Settings</span>
          </button>
        </div>

        {/* Slim Reading Progress Bar at Toolbar Edge */}
        <div className={styles.progressBarTrack} aria-hidden="true">
          <div
            className={styles.progressBarFill}
            style={{ width: `${readingProgress}%` }}
          />
        </div>
      </div>

      {/* Docked Multi-Voice Audio Bible Player */}
      <BibleAudioBar
        isOpen={isAudioOpen}
        onClose={() => setIsAudioOpen(false)}
        editionId={primaryEdition.id}
        editionName={primaryEdition.name}
        editionCode={primaryEdition.code}
        editionLanguage={primaryEdition.language}
        bookName={currentBook.names[locale] || currentBook.names.en}
        chapterNumber={chapterNumber}
        verses={primaryChapterContent.verses}
        activeVerseNumber={activeVerseNumber}
        onActiveVerseChange={(vNum) => {
          setActiveVerseNumber(vNum);
          setSelectedVerseNumber(vNum);
        }}
        onSwitchToAudioReadyEdition={() => setPrimaryEditionId('eng-bsb')}
      />

      {/* ============================================================
          2. READING SURFACE
          ============================================================ */}
      <article
        className={`${styles.readingSurface} ${isParallel ? styles.readingSurfaceParallel : ''}`}
        aria-label="Scripture text surface"
      >
        {/* Chapter Title Header */}
        <header className={styles.chapterHeader}>
          <h1 className={styles.chapterTitle}>
            {currentBook.names[locale] || currentBook.names.en} {chapterNumber}
          </h1>
          <div className={styles.chapterSubtitle}>
            {primaryEdition.name} ({primaryEdition.code}) ·{' '}
            {primaryChapterContent.totalVerses} Verses
          </div>
          {primaryChapterContent.verses.length > 0 && (
            <div className={styles.verseJumpRow}>
              <label
                htmlFor="verse-scrubber"
                style={{ fontSize: '12px', fontWeight: 600 }}
              >
                Jump to Verse:
              </label>
              <select
                id="verse-scrubber"
                className={styles.verseJumpSelect}
                value={activeVerseNumber}
                onChange={(e) => {
                  const targetV = Number(e.target.value);
                  setActiveVerseNumber(targetV);
                  setSelectedVerseNumber(targetV);
                  if (targetV > effectiveLoadedCount) {
                    updatePreferences({ showWholeChapter: true });
                  }
                  setPendingScrollVerse(targetV);
                }}
              >
                {primaryChapterContent.verses.map((v) => (
                  <option key={v.verseNumber} value={v.verseNumber}>
                    Verse {v.verseNumber}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className={styles.toolButton}
                style={{ padding: '4px 10px', fontSize: '11.5px' }}
                onClick={() =>
                  updatePreferences({
                    showWholeChapter: !preferences.showWholeChapter,
                  })
                }
              >
                {preferences.showWholeChapter || preferences.batchSize === 999
                  ? '✓ Whole Chapter Loaded'
                  : 'Show All Verses'}
              </button>
            </div>
          )}
        </header>

        {primaryChapterContent.unavailableReason && (
          <div className={styles.unavailableCard}>
            <div style={{ fontWeight: 700, fontSize: '15px' }}>
              Canon Coverage Notice ({primaryEdition.code})
            </div>
            <p style={{ maxWidth: '420px', fontSize: '13px', opacity: 0.9 }}>
              {primaryChapterContent.unavailableReason}
            </p>
            <button
              type="button"
              className={styles.nextChapterBtn}
              onClick={() => setPrimaryEditionId('eng-dra')}
            >
              Read Native Book in Douay-Rheims (DRA) →
            </button>
          </div>
        )}

        {/* ------------------------------------------------------------
            SINGLE TRANSLATION VIEW
            ------------------------------------------------------------ */}
        {!isParallel && (
          <div>
            {visiblePrimaryVerses.map((verse: VerseContent) => {
              const isSelected = selectedVerseNumber === verse.verseNumber;
              const isAdaptiveFocused =
                focusState.enabled &&
                focusState.focusedVerse === verse.verseNumber;
              const isBookmarked = bookmarks.some(
                (b) =>
                  b.bookId === bookId &&
                  b.chapterNumber === chapterNumber &&
                  b.verseNumber === verse.verseNumber,
              );
              const highlight = highlights.find(
                (h) =>
                  h.bookId === bookId &&
                  h.chapterNumber === chapterNumber &&
                  h.verseNumber === verse.verseNumber,
              );
              const verseRefs = chapterCrossRefs.find(
                (r) => r.fromVerse === verse.verseNumber,
              );

              return (
                <div key={verse.verseNumber}>
                  {verse.heading && (
                    <h3 className={styles.sectionHeading}>{verse.heading}</h3>
                  )}
                  <div
                    id={`verse-${verse.verseNumber}`}
                    data-strict-verse={verse.verseNumber}
                    className={`${styles.verseBlock} ${isSelected ? styles.verseBlockSelected : ''} ${isAdaptiveFocused ? styles.verseFocusActive : ''}`}
                    data-focus={isAdaptiveFocused ? 'active' : undefined}
                    onClick={() => {
                      setSelectedVerseNumber(verse.verseNumber);
                      setActiveVerseNumber(verse.verseNumber);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setSelectedVerseNumber(verse.verseNumber);
                        setActiveVerseNumber(verse.verseNumber);
                      }
                    }}
                    aria-label={`Verse ${verse.verseNumber}: ${verse.text}`}
                  >
                    {preferences.verseNumbers === 'superscript' && (
                      <sup className={styles.verseSuperscript}>
                        {verse.verseNumber}
                      </sup>
                    )}
                    {preferences.verseNumbers === 'inline' && (
                      <span className={styles.verseInlineNumber}>
                        {verse.verseNumber}.
                      </span>
                    )}

                    <span
                      className={`${styles.verseText} ${highlight ? styles[`highlight_${highlight.color}`] : ''}`}
                      style={dynamicTextStyle}
                    >
                      {verse.text}
                    </span>

                    {verseRefs && verseRefs.links.length > 0 && (
                      <button
                        type="button"
                        className={styles.refPillBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          setRefsFocusVerse(verse.verseNumber);
                          setIsRefsOpen(true);
                        }}
                        title="Open connected cross-references"
                      >
                        🔗 {verseRefs.links.length}
                      </button>
                    )}

                    {isBookmarked && (
                      <span
                        className={styles.bookmarkRibbon}
                        title="Bookmarked verse"
                      >
                        🔖
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ------------------------------------------------------------
            PARALLEL TRANSLATION VIEW (Side-by-side desktop, stacked mobile)
            ------------------------------------------------------------ */}
        {isParallel && (
          <>
            {selectedVerseNumber && (
              <div
                className={styles.compareLinkBar}
                role="status"
                data-testid="parallel-compare-banner"
              >
                <span className={styles.compareLinkText}>
                  Linked Comparison:{' '}
                  <strong>
                    {currentBook.names[locale] || currentBook.names.en}{' '}
                    {chapterNumber}:{selectedVerseNumber}
                  </strong>{' '}
                  ({primaryEdition.code} ↔ {parallelEdition.code})
                  {selectedCompareWord && (
                    <>
                      {' · '}Word:{' '}
                      <strong className={styles.compareWordPill}>
                        &ldquo;{selectedCompareWord}&rdquo;
                      </strong>
                    </>
                  )}
                </span>
                <div className={styles.compareLinkActions}>
                  {selectedCompareWord && (
                    <button
                      type="button"
                      className={styles.compareLinkActionBtn}
                      onClick={() => setIsWordStudyOpen(true)}
                    >
                      Word Study
                    </button>
                  )}
                  <button
                    type="button"
                    className={styles.compareLinkActionBtn}
                    onClick={() => {
                      setSelectedVerseNumber(null);
                      setActiveCompareSide(null);
                      setSelectedCompareWord(null);
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            <div className={styles.parallelDesktopGrid}>
              {/* Left Column: Primary Edition */}
              <div className={styles.parallelColumn}>
                <div className={styles.parallelColHeader}>
                  <span className={styles.colEditionTitle}>
                    {primaryEdition.name} ({primaryEdition.code})
                  </span>
                  <span
                    style={{
                      fontSize: '12px',
                      color: '#8b7038',
                      fontWeight: 700,
                    }}
                  >
                    {formatTraditionLabel(primaryEdition.tradition)}
                  </span>
                </div>
                {visiblePrimaryVerses.map((v) => {
                  const isVerseActive = selectedVerseNumber === v.verseNumber;
                  const isPrimarySource =
                    isVerseActive && activeCompareSide !== 'parallel';
                  const isLinkedCompanion =
                    isVerseActive && activeCompareSide === 'parallel';
                  const isAdaptiveFocused =
                    focusState.enabled &&
                    focusState.focusedVerse === v.verseNumber;

                  const handleSelectPrimary = (word?: string) => {
                    setSelectedVerseNumber(v.verseNumber);
                    setActiveVerseNumber(v.verseNumber);
                    setActiveCompareSide('primary');
                    setSelectedCompareWord((prev) =>
                      word
                        ? prev === word && isVerseActive
                          ? null
                          : word
                        : null,
                    );
                    requestAnimationFrame(() => {
                      document
                        .getElementById(`compare-parallel-${v.verseNumber}`)
                        ?.scrollIntoView({
                          block: 'nearest',
                          behavior: 'smooth',
                        });
                    });
                  };

                  return (
                    <div
                      key={`p1_${v.verseNumber}`}
                      id={`compare-primary-${v.verseNumber}`}
                      data-strict-verse={v.verseNumber}
                      data-compare-side="primary"
                      data-verse-number={v.verseNumber}
                      data-linked={isLinkedCompanion ? 'true' : undefined}
                      className={`${styles.verseBlock} ${isPrimarySource ? styles.verseBlockSelected : ''} ${isLinkedCompanion ? styles.verseBlockLinked : ''} ${isAdaptiveFocused ? styles.verseFocusActive : ''}`}
                      data-focus={isAdaptiveFocused ? 'active' : undefined}
                      onClick={() => handleSelectPrimary()}
                      style={dynamicTextStyle}
                    >
                      {preferences.verseNumbers !== 'hidden' && (
                        <sup className={styles.verseSuperscript}>
                          {v.verseNumber}
                        </sup>
                      )}
                      {isLinkedCompanion && (
                        <span className={styles.linkedVerseTag}>
                          Linked · v.{v.verseNumber}
                        </span>
                      )}
                      <span>
                        {v.text.split(/(\s+)/).map((tok, tokIdx) => {
                          if (!tok.trim()) return tok;
                          const clean = tok
                            .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
                            .toLowerCase();
                          const isWordMatch =
                            Boolean(clean) &&
                            isVerseActive &&
                            selectedCompareWord === clean;
                          return (
                            <span
                              key={`${v.verseNumber}_p1_${tokIdx}`}
                              className={`${styles.compareToken} ${isWordMatch ? (isPrimarySource ? styles.compareWordActive : styles.compareWordLinked) : ''}`}
                              onClick={(e) => {
                                if (!clean) return;
                                e.stopPropagation();
                                handleSelectPrimary(clean);
                              }}
                            >
                              {tok}
                            </span>
                          );
                        })}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Right Column: Comparison Edition */}
              <div className={styles.parallelColumn}>
                <div className={styles.parallelColHeader}>
                  <span className={styles.colEditionTitle}>
                    {parallelEdition.name} ({parallelEdition.code})
                  </span>
                  <span
                    style={{
                      fontSize: '12px',
                      color: '#8b7038',
                      fontWeight: 700,
                    }}
                  >
                    {formatTraditionLabel(parallelEdition.tradition)}
                  </span>
                </div>
                {visibleParallelVerses.map((v) => {
                  const isVerseActive = selectedVerseNumber === v.verseNumber;
                  const isParallelSource =
                    isVerseActive && activeCompareSide === 'parallel';
                  const isLinkedCompanion =
                    isVerseActive && activeCompareSide !== 'parallel';
                  const isAdaptiveFocused =
                    focusState.enabled &&
                    focusState.focusedVerse === v.verseNumber;

                  const handleSelectParallel = (word?: string) => {
                    setSelectedVerseNumber(v.verseNumber);
                    setActiveVerseNumber(v.verseNumber);
                    setActiveCompareSide('parallel');
                    setSelectedCompareWord((prev) =>
                      word
                        ? prev === word && isVerseActive
                          ? null
                          : word
                        : null,
                    );
                    requestAnimationFrame(() => {
                      document
                        .getElementById(`compare-primary-${v.verseNumber}`)
                        ?.scrollIntoView({
                          block: 'nearest',
                          behavior: 'smooth',
                        });
                    });
                  };

                  return (
                    <div
                      key={`p2_${v.verseNumber}`}
                      id={`compare-parallel-${v.verseNumber}`}
                      data-compare-side="parallel"
                      data-verse-number={v.verseNumber}
                      data-linked={isLinkedCompanion ? 'true' : undefined}
                      className={`${styles.verseBlock} ${isParallelSource ? styles.verseBlockSelected : ''} ${isLinkedCompanion ? styles.verseBlockLinked : ''} ${isAdaptiveFocused ? styles.verseFocusActive : ''}`}
                      data-focus={isAdaptiveFocused ? 'active' : undefined}
                      onClick={() => handleSelectParallel()}
                      style={dynamicTextStyle}
                    >
                      {preferences.verseNumbers !== 'hidden' && (
                        <sup className={styles.verseSuperscript}>
                          {v.verseNumber}
                        </sup>
                      )}
                      {isLinkedCompanion && (
                        <span className={styles.linkedVerseTag}>
                          Linked · v.{v.verseNumber}
                        </span>
                      )}
                      <span>
                        {v.text.split(/(\s+)/).map((tok, tokIdx) => {
                          if (!tok.trim()) return tok;
                          const clean = tok
                            .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
                            .toLowerCase();
                          const isWordMatch =
                            Boolean(clean) &&
                            isVerseActive &&
                            selectedCompareWord === clean;
                          return (
                            <span
                              key={`${v.verseNumber}_p2_${tokIdx}`}
                              className={`${styles.compareToken} ${isWordMatch ? (isParallelSource ? styles.compareWordActive : styles.compareWordLinked) : ''}`}
                              onClick={(e) => {
                                if (!clean) return;
                                e.stopPropagation();
                                handleSelectParallel(clean);
                              }}
                            >
                              {tok}
                            </span>
                          );
                        })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* ============================================================
            3. 4-VERSE BATCHING CONTROLS & SENTINEL
            ============================================================ */}
        {hasMoreVerses &&
          !(preferences.showWholeChapter || preferences.batchSize === 999) && (
            <div className={styles.batchContainer}>
              <div className={styles.batchStatus}>
                Showing verses 1–{loadedVersesCount} of{' '}
                {primaryChapterContent.totalVerses}
              </div>
              <button
                type="button"
                className={styles.loadMoreBtn}
                onClick={loadMoreVerses}
                aria-label={`Load next ${preferences.batchSize || 3} verses`}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
                <span>
                  Load Next Verses ({loadedVersesCount + 1}–
                  {Math.min(
                    loadedVersesCount + (preferences.batchSize || 3),
                    primaryChapterContent.totalVerses,
                  )}
                  )
                </span>
              </button>
              {/* Smooth IntersectionObserver sentinel */}
              <div ref={sentinelRef} style={{ height: '1px' }} />
            </div>
          )}

        {/* Strict End-of-Chapter Reading Verification & Continuation Card */}
        {allBatchesLoaded && primaryChapterContent.verses.length > 0 && (
          <div
            className={styles.nextChapterCard}
            data-testid="chapter-done-card"
          >
            <div
              style={{ fontSize: '13px', color: '#8B7038', fontWeight: 700 }}
            >
              {isCurrentChapterCompleted
                ? `✓ Chapter ${chapterNumber} Verified Completed`
                : `End of Chapter ${chapterNumber}`}
            </div>
            <div className={styles.nextChapterTitle}>
              {isCurrentChapterCompleted
                ? `Continue to ${currentBook.names[locale] || currentBook.names.en} ${chapterNumber + 1}?`
                : canMarkChapterDone
                  ? `Finished reading ${currentBook.names[locale] || currentBook.names.en} ${chapterNumber}?`
                  : `Read through ${currentBook.names[locale] || currentBook.names.en} ${chapterNumber} to mark Done`}
            </div>

            {!isCurrentChapterCompleted && (
              <div className={styles.strictVerifyStatus}>
                <span>
                  Verses viewed: {Math.min(seenVersesCount, totalChapterVerses)}
                  /{totalChapterVerses}
                </span>
                <span>·</span>
                <span>
                  Reading pace:{' '}
                  {Math.min(readingDwellSeconds, minRequiredDwellSeconds)}s /{' '}
                  {minRequiredDwellSeconds}s
                </span>
              </div>
            )}

            <div className={styles.strictCardActions}>
              {isCurrentChapterCompleted ? (
                <button
                  type="button"
                  className={styles.nextChapterBtn}
                  onClick={nextChapter}
                  aria-label="Advance to next chapter"
                >
                  <span>Next Chapter →</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    data-testid={
                      canMarkChapterDone
                        ? 'reader-strict-done-btn'
                        : 'reader-strict-done-locked'
                    }
                    className={`${styles.nextChapterBtn} ${!canMarkChapterDone ? styles.strictNextBtnLocked : ''}`}
                    disabled={!canMarkChapterDone}
                    onClick={() => {
                      if (!canMarkChapterDone) return;
                      completeCurrentChapterAndAdvance();
                    }}
                    aria-label="Mark chapter read and advance to next chapter"
                  >
                    <span>
                      {canMarkChapterDone
                        ? '✓ Done · Complete & Next Chapter →'
                        : '🔒 Done (Scroll All Verses & Read Steadily)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={styles.skipChapterBtn}
                    onClick={nextChapter}
                    aria-label="Go to next chapter without marking complete"
                  >
                    <span>Next Chapter (Skip Done) →</span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Edition Attribution & Licensing Credit */}
        <footer className={styles.creditLine}>
          <div>
            <strong>{primaryEdition.name}</strong> ·{' '}
            {primaryEdition.licenseLabel} · {primaryEdition.copyright}
          </div>
          {isParallel && (
            <div style={{ marginTop: '4px' }}>
              <strong>{parallelEdition.name}</strong> ·{' '}
              {parallelEdition.licenseLabel} · {parallelEdition.copyright}
            </div>
          )}
        </footer>
      </article>

      {/* ============================================================
          4. BOTTOM CHAPTER NAVIGATION & UNDERSTAND DOCK
          ============================================================ */}
      <div className={styles.floatingDock}>
        <div
          className={styles.bottomNavBar}
          role="navigation"
          aria-label="Chapter navigation"
        >
          <button
            type="button"
            className={styles.navArrowBtn}
            onClick={prevChapter}
            aria-label="Go to previous chapter"
          >
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span>Prev</span>
          </button>

          <div className={styles.navCenterLabel}>
            {currentBook.names[locale] || currentBook.names.en} {chapterNumber}
          </div>

          <button
            type="button"
            className={styles.navArrowBtn}
            onClick={nextChapter}
            aria-label="Go to next chapter"
          >
            <span>Next</span>
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          className={styles.floatingUnderstandBtn}
          onClick={() => setIsUnderstandOpen(true)}
          aria-label="Open Understand AI Chapter Assistant"
          title="Understand: Chapter context, themes & people"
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
            <path d="M9 18h6" />
            <path d="M10 22h4" />
            <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
          </svg>
          <span>UNDERSTAND</span>
        </button>
      </div>

      {/* ============================================================
          5. FLOATING VERSE ACTION BAR (When verse selected)
          ============================================================ */}
      {selectedVerseObj && (
        <VerseActionBar
          bookName={currentBook.names[locale] || currentBook.names.en}
          chapterNumber={chapterNumber}
          verseNumber={selectedVerseObj.verseNumber}
          verseText={selectedVerseObj.text}
          editionCode={primaryEdition.code}
          isBookmarked={isSelectedVerseBookmarked}
          currentHighlightColor={selectedVerseHighlight}
          onHighlight={(color: HighlightColor) =>
            addHighlight(selectedVerseObj.verseNumber, color)
          }
          onRemoveHighlight={() =>
            removeHighlight(selectedVerseObj.verseNumber)
          }
          onToggleBookmark={() => toggleBookmark(selectedVerseObj.verseNumber)}
          onClose={() => setSelectedVerseNumber(null)}
        />
      )}

      {/* ============================================================
          6. MODALS, DRAWERS & 3D LOADER
          ============================================================ */}
      <BookPicker
        isOpen={isBookPickerOpen}
        onClose={() => setIsBookPickerOpen(false)}
        currentBookId={bookId}
        currentChapter={chapterNumber}
        currentVerse={activeVerseNumber}
        onSelect={(bId, ch, v) => navigateWithAnimation(bId, ch, v || 1)}
        locale={locale}
      />

      <EditionPicker
        isOpen={isEditionPickerOpen}
        onClose={() => setIsEditionPickerOpen(false)}
        selectedEditionId={
          pickingParallelEdition ? parallelEditionId : primaryEditionId
        }
        onSelect={(edId) => {
          if (pickingParallelEdition) setParallelEditionId(edId);
          else setPrimaryEditionId(edId);
        }}
        title={
          pickingParallelEdition
            ? 'Select Parallel Translation'
            : 'Select Primary Translation'
        }
      />

      <ReaderSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        preferences={preferences}
        onUpdate={updatePreferences}
        tools={{
          isFullscreen: isReaderFullscreen,
          onToggleFullscreen: () => setIsReaderFullscreen((v) => !v),
          isParallel,
          onToggleParallel: toggleParallel,
          isAudioOpen,
          onToggleAudio: () => setIsAudioOpen((v) => !v),
          crossRefCount: chapterCrossRefs.length,
          onOpenRefs: () => {
            setRefsFocusVerse(selectedVerseNumber);
            setIsRefsOpen(true);
          },
          onOpenWordStudy: () => setIsWordStudyOpen(true),
          isAutoScrolling,
          onToggleAutoScroll: () => setIsAutoScrolling((v) => !v),
          onOpenContext: () => setIsStudyPanelOpen(true),
          vamsavaliLabel: tNav('vamsavali'),
          onOpenVamsavali: openBookVamsavali,
          focusEnabled: focusState.enabled,
          focusWpm: focusState.estimatedWpm,
          onToggleFocus: () => {
            if (focusState.enabled) disableFocus();
            else triggerSuggestionModal();
          },
          onOpenVoiceNav: () => setIsVoiceNavOpen(true),
        }}
      />

      <VoiceNavigator
        isOpen={isVoiceNavOpen}
        onClose={() => setIsVoiceNavOpen(false)}
        onNavigate={(bId, ch, v) => navigateWithAnimation(bId, ch, v || 1)}
        onNextChapter={nextChapter}
        onPrevChapter={prevChapter}
      />

      {/* Phase 2: Contextual Study Drawer (9 Dimensions + Mobile Left-to-Right Swipe) */}
      <ContextualStudyPanel
        isOpen={isStudyPanelOpen}
        onClose={() => setIsStudyPanelOpen(false)}
        bookId={bookId}
        bookName={currentBook.names[locale] || currentBook.names.en}
        chapterNumber={chapterNumber}
        verseNumber={selectedVerseNumber || activeVerseNumber}
        locale={locale}
      />

      {/* Phase 2: Floating UNDERSTAND AI Chapter Assistant Drawer */}
      <UnderstandDrawer
        isOpen={isUnderstandOpen}
        onClose={() => setIsUnderstandOpen(false)}
        bookId={bookId}
        bookName={currentBook.names[locale] || currentBook.names.en}
        chapterNumber={chapterNumber}
        editionCode={primaryEdition.code}
        locale={locale}
      />

      <CrossReferenceSheet
        isOpen={isRefsOpen}
        onClose={() => setIsRefsOpen(false)}
        bookId={bookId}
        bookName={currentBook.names[locale] || currentBook.names.en}
        chapterNumber={chapterNumber}
        selectedVerseNumber={refsFocusVerse}
        editionId={primaryEditionId}
        onNavigateToRef={(bId, ch, v) => navigateWithAnimation(bId, ch, v)}
      />

      <WordStudySheet
        isOpen={isWordStudyOpen}
        onClose={() => setIsWordStudyOpen(false)}
        verseText={selectedVerseObj?.text}
        editionId={primaryEditionId}
        onNavigateToVerse={(bId, ch, v) => navigateWithAnimation(bId, ch, v)}
      />

      {/* Phase 2: Adaptive Focus Ethical Consent Suggestion Modal (7th Day or Opt-in) */}
      <AdaptiveFocusSuggestionModal
        isOpen={focusState.showSuggestionModal}
        onClose={closeSuggestionModal}
        onAccept={enableFocus}
        onDecline={dismissSuggestion}
        streakDays={focusState.streakDays}
        estimatedWpm={focusState.estimatedWpm}
      />

      {/* Phase 2: 3D Bible-Opening Animated Loader with Dynamic Realistic Pacing */}
      <BibleOpeningLoader
        isOpen={isOpeningAnimationActive}
        destination={{
          editionName: primaryEdition.name,
          bookName: currentBook.names[locale] || currentBook.names.en,
          chapterNumber,
          verseNumber: activeVerseNumber,
        }}
        direction={animationPlan.direction}
        durationMs={animationPlan.targetDurationMs}
        revealDelayMs={animationPlan.revealDelayMs}
        leafCount={animationPlan.leafCount}
        labelDirection={animationPlan.labelDirection}
        animationStyle={preferences.pageAnimationStyle || '3d-turn'}
        onComplete={() => setIsOpeningAnimationActive(false)}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            bottom: '84px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 90,
            backgroundColor: '#183d32',
            color: '#f7f4ea',
            border: '1px solid #c5a15a',
            padding: '8px 16px',
            borderRadius: '9999px',
            fontSize: '13px',
            fontWeight: 600,
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
          }}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
