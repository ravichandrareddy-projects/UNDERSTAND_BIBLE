'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { BIBLE_BOOKS, getBook } from '../../../data/bible/books';
import { getEdition } from '../../../data/bible/editions';
import type { Bookmark } from '../../../data/bible/types';
import { getPreferredTradition } from '../../../lib/progress/bibleProgress';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import { EmptyState } from '../../../components/ui/EmptyState';
import styles from '../../../components/pages/pages.module.css';

const BOOKMARKS_STORAGE_KEY = 'understand_bible_bookmarks';

type BookmarkSortOrder = 'recent' | 'canonical' | 'oldest';

export default function BookmarksPage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const tNav = useTranslations('nav');

  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [sortOrder, setSortOrder] = useState<BookmarkSortOrder>('canonical');
  const [query, setQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [verseSnippets, setVerseSnippets] = useState<Record<string, string>>(
    {},
  );
  const [tradition, setTradition] = useState<
    'protestant' | 'catholic' | 'orthodox'
  >('protestant');

  useEffect(() => {
    setTradition(getPreferredTradition());
    try {
      const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setBookmarks(parsed as Bookmark[]);
        }
      }
    } catch {
      setBookmarks([]);
    }
  }, []);

  // Hydrate verbatim verse previews cleanly from public verified JSON chapters
  useEffect(() => {
    if (bookmarks.length === 0) return;
    let cancelled = false;
    const uniquePairs = new Map<
      string,
      { editionId: string; bookId: string }
    >();
    for (const bm of bookmarks) {
      uniquePairs.set(`${bm.editionId}|${bm.bookId}`, {
        editionId: bm.editionId,
        bookId: bm.bookId,
      });
    }

    (async () => {
      const nextSnippets: Record<string, string> = {};
      await Promise.all(
        Array.from(uniquePairs.values()).map(async ({ editionId, bookId }) => {
          try {
            const res = await fetch(`/bibles/${editionId}/${bookId}.json`);
            if (!res.ok) return;
            const data = (await res.json()) as {
              chapters?: Record<
                string,
                Array<{ verseNumber: number; text: string }>
              >;
            };
            if (!data.chapters) return;
            for (const bm of bookmarks) {
              if (bm.editionId === editionId && bm.bookId === bookId) {
                const ch = data.chapters[String(bm.chapterNumber)];
                const match = ch?.find((v) => v.verseNumber === bm.verseNumber);
                if (match?.text) {
                  nextSnippets[bm.id] = match.text;
                }
              }
            }
          } catch {
            // Keep clean reference view even if offline/unavailable
          }
        }),
      );
      if (!cancelled && Object.keys(nextSnippets).length > 0) {
        setVerseSnippets((prev) => ({ ...prev, ...nextSnippets }));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [bookmarks]);

  const orderedBookmarks = useMemo(() => {
    const bookIndexMap = new Map(BIBLE_BOOKS.map((b, i) => [b.id, i]));
    const q = query.trim().toLowerCase();

    const filtered = bookmarks.filter((bm) => {
      if (!q) return true;
      const b = getBook(bm.bookId, tradition);
      const bookLabel = `${b.names.en} ${b.names[locale] || ''}`.toLowerCase();
      const note = (bm.note || '').toLowerCase();
      return (
        bookLabel.includes(q) ||
        `${bm.chapterNumber}:${bm.verseNumber}`.includes(q) ||
        note.includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortOrder === 'recent') {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }
      if (sortOrder === 'oldest') {
        return (
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      }
      const bIdxA = bookIndexMap.get(a.bookId) ?? 999;
      const bIdxB = bookIndexMap.get(b.bookId) ?? 999;
      if (bIdxA !== bIdxB) return bIdxA - bIdxB;
      if (a.chapterNumber !== b.chapterNumber) {
        return a.chapterNumber - b.chapterNumber;
      }
      return a.verseNumber - b.verseNumber;
    });
  }, [bookmarks, sortOrder, query, tradition, locale]);

  const handleRemoveBookmark = (id: string) => {
    setBookmarks((prev) => {
      const updated = prev.filter((b) => b.id !== id);
      try {
        localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage error
      }
      return updated;
    });
  };

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setBookmarks([]);
    setConfirmClear(false);
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify([]));
    } catch {
      // Ignore storage error
    }
  };

  return (
    <>
      <PageHeader
        title={tNav('bookmarks')}
        subtitle="Your saved verses arranged in exact canonical or reading order."
      />
      <PageContent>
        {bookmarks.length === 0 ? (
          <div className={styles.featurePanel} data-testid="bookmarks-empty">
            <EmptyState
              icon="🔖"
              title="No Bookmarks Yet"
              description="Tap any verse while reading Scripture and select Bookmark to save it here in order."
              action={
                <Link
                  href="/read?book=GEN&chapter=1&verse=1"
                  locale={locale}
                  className={styles.themeBtn}
                  style={{ textDecoration: 'none', display: 'inline-block' }}
                >
                  Open Bible Reader →
                </Link>
              }
            />
          </div>
        ) : (
          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
          >
            {/* Toolbar: Order & Search */}
            <div
              className={styles.featurePanel}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  alignItems: 'center',
                }}
              >
                <span className={styles.featureMeta}>Order:</span>
                {(
                  [
                    { id: 'canonical', label: 'Canonical Bible Order' },
                    { id: 'recent', label: 'Newest First' },
                    { id: 'oldest', label: 'First Saved First' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`${styles.tab} ${sortOrder === opt.id ? styles.tabActive : ''}`}
                    onClick={() => setSortOrder(opt.id)}
                    data-testid={`bookmarks-sort-${opt.id}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <input
                  type="search"
                  className={styles.searchInput}
                  style={{ maxWidth: '240px', paddingInlineStart: '14px' }}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter saved bookmarks..."
                  aria-label="Filter saved bookmarks"
                />
                <button
                  type="button"
                  className={styles.themeBtn}
                  onClick={handleClearAll}
                >
                  {confirmClear ? 'Confirm Clear All?' : 'Clear All'}
                </button>
              </div>
            </div>

            {/* Ordered Bookmarks List */}
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
              data-testid="bookmarks-ordered-list"
            >
              {orderedBookmarks.map((bm, index) => {
                const book = getBook(bm.bookId, tradition);
                const bookTitle = book.names[locale] || book.names.en;
                const edition = getEdition(bm.editionId);
                const snippet = verseSnippets[bm.id];

                return (
                  <div
                    key={bm.id}
                    className={styles.featurePanel}
                    data-testid={`bookmark-card-${bm.bookId}-${bm.chapterNumber}-${bm.verseNumber}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '14px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ flex: '1 1 320px', minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          flexWrap: 'wrap',
                          marginBottom: '6px',
                        }}
                      >
                        <span className={styles.featureBadge}>
                          #{index + 1}
                        </span>
                        <strong style={{ fontSize: '16px' }}>
                          {bookTitle} {bm.chapterNumber}:{bm.verseNumber}
                        </strong>
                        <span className={styles.featureMeta}>
                          {edition.code} ·{' '}
                          {new Date(bm.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {snippet && (
                        <p
                          style={{
                            fontFamily: 'var(--font-serif)',
                            fontSize: '15px',
                            lineHeight: 1.55,
                            margin: '4px 0 6px',
                          }}
                        >
                          &ldquo;{snippet}&rdquo;
                        </p>
                      )}
                      {bm.note && (
                        <p className={styles.featurePanelDesc}>
                          Note: {bm.note}
                        </p>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                      <Link
                        href={`/read?book=${bm.bookId}&chapter=${bm.chapterNumber}&verse=${bm.verseNumber}`}
                        locale={locale}
                        className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                        style={{ textDecoration: 'none' }}
                      >
                        Open Verse ↗
                      </Link>
                      <button
                        type="button"
                        className={styles.themeBtn}
                        onClick={() => handleRemoveBookmark(bm.id)}
                        aria-label={`Remove bookmark ${bookTitle} ${bm.chapterNumber}:${bm.verseNumber}`}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </PageContent>
    </>
  );
}
