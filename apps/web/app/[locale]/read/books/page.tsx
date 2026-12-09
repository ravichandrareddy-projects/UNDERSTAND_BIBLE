'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../../i18n/navigation';
import type { Locale } from '../../../../i18n/config';
import { PageHeader } from '../../../../components/layout/PageHeader';
import { PageContent } from '../../../../components/layout/PageContent';
import { getBooksForTradition } from '../../../../data/bible/books';
import {
  loadCompletedChapters,
  computeBibleProgress,
  getPreferredTradition,
  PROGRESS_CHANGE_EVENT,
  type CompletedChaptersMap,
} from '../../../../lib/progress/bibleProgress';
import styles from '../../../../components/pages/pages.module.css';

export default function BookPickerPage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const t = useTranslations('bookPicker');

  const [query, setQuery] = useState('');
  const [testament, setTestament] = useState<'all' | 'OT' | 'NT'>('all');
  const [completedMap, setCompletedMap] = useState<CompletedChaptersMap>({});
  const [tradition, setTradition] = useState<
    'protestant' | 'catholic' | 'orthodox'
  >('protestant');

  useEffect(() => {
    const sync = () => {
      setCompletedMap(loadCompletedChapters());
      setTradition(getPreferredTradition());
    };
    sync();
    window.addEventListener(PROGRESS_CHANGE_EVENT, sync);
    return () => window.removeEventListener(PROGRESS_CHANGE_EVENT, sync);
  }, []);

  const traditionBooks = useMemo(
    () => getBooksForTradition(tradition),
    [tradition],
  );

  const bibleProgress = useMemo(
    () => computeBibleProgress(completedMap, tradition),
    [completedMap, tradition],
  );

  const filteredBooks = useMemo(() => {
    let list = traditionBooks;
    if (testament !== 'all') {
      list = list.filter((b) => b.testament === testament);
    }
    if (!query.trim()) return list;

    const q = query.toLowerCase().trim();
    return list.filter((b) => {
      if (b.id.toLowerCase().includes(q)) return true;
      if (b.names[locale]?.toLowerCase().includes(q)) return true;
      if (b.names.en.toLowerCase().includes(q)) return true;
      if (b.abbreviations[locale]?.some((a) => a.toLowerCase().includes(q)))
        return true;
      return false;
    });
  }, [traditionBooks, testament, query, locale]);

  return (
    <>
      <PageHeader title={t('title')} />
      <PageContent>
        {/* Bible Completion Summary Card */}
        <section
          className={styles.featurePanel}
          style={{ marginBottom: '20px' }}
          aria-label="Overall Bible completion progress"
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap',
              marginBottom: '8px',
            }}
          >
            <div>
              <h2 className={styles.featurePanelTitle} style={{ margin: 0 }}>
                Bible Reading Progress · {bibleProgress.percentLabel}
              </h2>
              <p
                className={styles.featurePanelDesc}
                style={{ marginBlockStart: '4px', marginBlockEnd: 0 }}
              >
                {bibleProgress.completedChapters} /{' '}
                {bibleProgress.totalChapters} chapters ·{' '}
                {bibleProgress.completedBooks} / {bibleProgress.totalBooks}{' '}
                books finished
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className={styles.featureBadge}>
                OT: {bibleProgress.otCompleted}/{bibleProgress.otTotal} (
                {bibleProgress.otPercent}%)
              </span>
              <span className={styles.featureBadge}>
                NT: {bibleProgress.ntCompleted}/{bibleProgress.ntTotal} (
                {bibleProgress.ntPercent}%)
              </span>
            </div>
          </div>

          <div
            style={{
              height: '8px',
              borderRadius: '9999px',
              backgroundColor: 'var(--color-border-subtle)',
              overflow: 'hidden',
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
        </section>

        {/* Search & Filters */}
        <div
          style={{
            marginBottom: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div className={styles.searchBox}>
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="#8B7038"
              strokeWidth="2"
              className={styles.searchIcon}
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              className={styles.searchInput}
              placeholder={t('searchPlaceholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={t('searchPlaceholder')}
            />
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className={`${styles.tab} ${testament === 'all' ? styles.tabActive : ''}`}
              onClick={() => setTestament('all')}
            >
              {locale === 'te'
                ? `అన్నీ (${traditionBooks.length})`
                : locale === 'ar'
                  ? `الكل (${traditionBooks.length})`
                  : `All Books (${traditionBooks.length})`}
            </button>
            <button
              type="button"
              className={`${styles.tab} ${testament === 'OT' ? styles.tabActive : ''}`}
              onClick={() => setTestament('OT')}
            >
              {t('otTab')}
            </button>
            <button
              type="button"
              className={`${styles.tab} ${testament === 'NT' ? styles.tabActive : ''}`}
              onClick={() => setTestament('NT')}
            >
              {t('ntTab')}
            </button>
          </div>
        </div>

        {/* Books Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '12px',
          }}
        >
          {filteredBooks.map((book) => {
            const bookStats = bibleProgress.perBook[book.id] ?? {
              completed: 0,
              total: book.chaptersCount,
              percent: 0,
            };
            return (
              <Link
                key={book.id}
                href={`/read?book=${book.id}&chapter=1&verse=1`}
                locale={locale}
                className={styles.bookCardLink}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '16px',
                      fontWeight: 700,
                    }}
                  >
                    {book.names[locale] || book.names.en}
                  </span>
                  <span className={styles.bookCardBadge}>{book.testament}</span>
                </div>
                <div className={styles.bookCardMeta}>
                  {bookStats.completed} / {book.chaptersCount}{' '}
                  {locale === 'te'
                    ? 'అధ్యాయములు'
                    : locale === 'ar'
                      ? 'أصحاح'
                      : 'chapters'}{' '}
                  · {bookStats.percent}%
                </div>
                <div
                  style={{
                    height: '4px',
                    borderRadius: '9999px',
                    backgroundColor: 'var(--color-border-subtle)',
                    overflow: 'hidden',
                    marginTop: '6px',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${bookStats.percent}%`,
                      backgroundColor: 'var(--color-accent)',
                      borderRadius: '9999px',
                    }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </PageContent>
    </>
  );
}
