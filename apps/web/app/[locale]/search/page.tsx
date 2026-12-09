'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import { searchVerifiedScriptureVerses } from '../../../data/bible/fixtures';
import { getApprovedEditions } from '../../../data/bible/editions';
import { searchBooks } from '../../../data/bible/books';
import studyData from '../../../data/study/peopleAndTimelines.generated.json';
import { getTeluguPersonName } from '../../../data/study/peopleTelugu';
import geographyData from '../../../data/study/geography.generated.json';
import styles from '../../../components/pages/pages.module.css';

export default function SearchPage() {
  const t = useTranslations('search');
  const tStudyUi = useTranslations('studyUi');
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';

  const [query, setQuery] = useState('');
  const [editionId, setEditionId] = useState(
    locale === 'te' ? 'tel-irv' : locale === 'ar' ? 'arb-svd' : 'eng-web',
  );
  const editions = useMemo(() => getApprovedEditions(), []);

  const bookHits = useMemo(() => {
    if (!query.trim()) return [];
    return searchBooks(query, locale, 'catholic').slice(0, 6);
  }, [query, locale]);

  const verseHits = useMemo(
    () => searchVerifiedScriptureVerses(query, editionId, 30),
    [query, editionId],
  );

  const peopleHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return studyData.people
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          getTeluguPersonName(p.name).toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [query]);

  const placeHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return geographyData.places
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.modernName.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [query]);

  const hasAny =
    bookHits.length > 0 ||
    verseHits.length > 0 ||
    peopleHits.length > 0 ||
    placeHits.length > 0;

  return (
    <>
      <PageHeader title={t('title')} subtitle={tStudyUi('searchSubtitle')} />
      <PageContent>
        <div className={styles.featurePanel} style={{ marginBottom: '20px' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              alignItems: 'center',
            }}
          >
            <div
              className={styles.searchBox}
              style={{ flex: 1, minWidth: '250px' }}
            >
              <span className={styles.searchIcon} aria-hidden="true">
                🔍
              </span>
              <input
                type="search"
                className={styles.searchInput}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('placeholder')}
                aria-label={t('placeholder')}
              />
            </div>
            <select
              value={editionId}
              onChange={(e) => setEditionId(e.target.value)}
              className={styles.themeBtn}
              aria-label="Edition filter"
            >
              {editions.map((ed) => (
                <option key={ed.id} value={ed.id}>
                  {ed.code} — {ed.name}
                </option>
              ))}
            </select>
          </div>
          <p className={styles.searchHint}>{tStudyUi('searchTryHint')}</p>
        </div>

        {!query.trim() ? (
          <EmptyState
            icon="🔍"
            title={tStudyUi('searchEmptyTitle')}
            description={tStudyUi('searchEmptyDesc')}
          />
        ) : !hasAny ? (
          <EmptyState
            icon="🔍"
            title={t('noResults').split('.')[0] ?? ''}
            description={t('noResults')}
          />
        ) : (
          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
          >
            {bookHits.length > 0 && (
              <div className={styles.featurePanel}>
                <h3 className={styles.featurePanelTitle}>
                  {tStudyUi('matchedBooks')}
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {bookHits.map((b) => (
                    <Link
                      key={b.id}
                      href={`/read?book=${b.id}&chapter=1&verse=1&edition=${b.id === 'TOB' ? 'eng-dra' : editionId}`}
                      locale={locale}
                      className={styles.bookCardLink}
                    >
                      <strong>{b.names[locale] || b.names.en}</strong>
                      <span className={styles.bookCardMeta}>
                        {b.chaptersCount}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {(peopleHits.length > 0 || placeHits.length > 0) && (
              <div className={`${styles.grid} ${styles.grid2}`}>
                {peopleHits.length > 0 && (
                  <div className={styles.featurePanel}>
                    <h3 className={styles.featurePanelTitle}>
                      {tStudyUi('matchedPeople')}
                    </h3>
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      {peopleHits.map((p) => (
                        <Link
                          key={p.id}
                          href="/vamsavali"
                          locale={locale}
                          className={styles.featureLink}
                        >
                          👤{' '}
                          {locale === 'te'
                            ? getTeluguPersonName(p.name)
                            : p.name}{' '}
                          ({p.verseCount}) →
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                {placeHits.length > 0 && (
                  <div className={styles.featurePanel}>
                    <h3 className={styles.featurePanelTitle}>
                      {tStudyUi('matchedPlaces')}
                    </h3>
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      {placeHits.map((pl) => (
                        <Link
                          key={pl.id}
                          href="/geography"
                          locale={locale}
                          className={styles.featureLink}
                        >
                          🗺 {pl.name} ({pl.modernName}) →
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {verseHits.length > 0 && (
              <div className={styles.featurePanel}>
                <h3 className={styles.featurePanelTitle}>
                  {tStudyUi('matchedVerses')} ({verseHits.length})
                </h3>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  {verseHits.map((v) => (
                    <div
                      key={`${v.bookId}_${v.chapterNumber}_${v.verseNumber}`}
                      className={styles.featureCard}
                    >
                      <Link
                        href={`/read?book=${v.bookId}&chapter=${v.chapterNumber}&verse=${v.verseNumber}&edition=${editionId}`}
                        locale={locale}
                        className={styles.featureLink}
                      >
                        {v.bookName} {v.chapterNumber}:{v.verseNumber} (
                        {v.editionCode}) ↗
                      </Link>
                      <p
                        className={styles.featureDesc}
                        style={{ fontSize: '14px' }}
                      >
                        {v.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </PageContent>
    </>
  );
}
