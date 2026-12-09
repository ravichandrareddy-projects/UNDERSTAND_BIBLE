'use client';

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import {
  CONCORDANCE_ATTRIBUTION,
  STRONGS_LEXICON,
  findLexiconEntriesForWord,
} from '../../../data/study/concordanceAndRefs';
import { searchVerifiedScriptureVerses } from '../../../data/bible/fixtures';
import { getApprovedEditions } from '../../../data/bible/editions';
import styles from '../../../components/pages/pages.module.css';

const SUGGESTED_WORDS = [
  'light',
  'love',
  'shepherd',
  'spirit',
  'grace',
  'faith',
  'word',
  'beginning',
  'peace',
  'kingdom',
];

export default function ConcordancePage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const tStudy = useTranslations('studyPages');

  const [query, setQuery] = useState('light');
  const [editionId, setEditionId] = useState('eng-web');
  const approvedEditions = useMemo(() => getApprovedEditions(), []);

  const strongsMatches = useMemo(() => {
    if (!query.trim()) return STRONGS_LEXICON;
    const found = findLexiconEntriesForWord(query);
    return found.length > 0 ? found : STRONGS_LEXICON.slice(0, 4);
  }, [query]);

  const verseHits = useMemo(
    () => searchVerifiedScriptureVerses(query, editionId, 40),
    [query, editionId],
  );

  return (
    <>
      <PageHeader
        title={tStudy('concordanceTitle')}
        subtitle={tStudy('concordanceSubtitle')}
      />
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
            <input
              type="search"
              className={styles.searchInput}
              style={{ maxWidth: '340px', paddingInlineStart: '16px' }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search word or Strong's ID (e.g. light, G3056, H2617)"
              aria-label="Search Bible Concordance"
            />
            <select
              value={editionId}
              onChange={(e) => setEditionId(e.target.value)}
              className={styles.themeBtn}
              aria-label="Select translation for concordance occurrences"
            >
              {approvedEditions.map((ed) => (
                <option key={ed.id} value={ed.id}>
                  {ed.name} ({ed.code})
                </option>
              ))}
            </select>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '6px',
              marginTop: '12px',
            }}
          >
            {SUGGESTED_WORDS.map((w) => (
              <button
                key={w}
                type="button"
                className={`${styles.tab} ${query.toLowerCase() === w ? styles.tabActive : ''}`}
                onClick={() => setQuery(w)}
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        {/* Original Language Lexicon Entries */}
        <h3 className={styles.featurePanelTitle}>
          Original Hebrew &amp; Greek Root Entries
        </h3>
        <div
          className={`${styles.grid} ${styles.grid2}`}
          style={{ marginBottom: '24px' }}
        >
          {strongsMatches.map((entry) => (
            <div key={entry.strongsId} className={styles.featureCard}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span
                  className={styles.featureCardTitle}
                  style={{ fontSize: '18px' }}
                >
                  {entry.originalWord} · {entry.transliteration}
                </span>
                <span className={styles.featureBadge}>
                  {entry.language} · {entry.strongsId}
                </span>
              </div>
              <div className={styles.featureMeta}>
                {entry.partOfSpeech} · Used ~{entry.usageCount}× in Scripture
              </div>
              <div
                style={{
                  marginTop: '6px',
                  fontSize: '13.5px',
                  fontWeight: 600,
                }}
              >
                Gloss: {entry.gloss}
              </div>
              <p className={styles.featureDesc}>{entry.definition}</p>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginTop: '10px',
                }}
              >
                {entry.sampleRefs.map((sr) => (
                  <Link
                    key={sr.ref}
                    href={`/read?book=${sr.bookId}&chapter=${sr.chapter}&verse=${sr.verse}&edition=${editionId}`}
                    locale={locale}
                    className={styles.featureLink}
                  >
                    Read {sr.ref} ↗
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Verbatim Occurrences */}
        <div className={styles.featurePanel}>
          <h3 className={styles.featurePanelTitle}>
            Occurrences for “{query}” ({verseHits.length} matched verses in open
            chapters)
          </h3>
          {verseHits.length === 0 ? (
            <p className={styles.featurePanelDesc}>
              No direct word match in the currently bundled 37 pilot chapters —
              try another keyword like “light”, “love”, “spirit”, or “God”.
            </p>
          ) : (
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              {verseHits.map((hit) => (
                <div
                  key={`${hit.bookId}_${hit.chapterNumber}_${hit.verseNumber}`}
                  className={styles.featureCard}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <Link
                      href={`/read?book=${hit.bookId}&chapter=${hit.chapterNumber}&verse=${hit.verseNumber}&edition=${editionId}`}
                      locale={locale}
                      className={styles.featureLink}
                    >
                      {hit.bookName} {hit.chapterNumber}:{hit.verseNumber} (
                      {hit.editionCode}) ↗
                    </Link>
                    <span className={styles.featureBadge}>
                      {hit.editionCode}
                    </span>
                  </div>
                  <p
                    className={styles.featureDesc}
                    style={{ fontSize: '14px', lineHeight: 1.55 }}
                  >
                    {hit.text}
                  </p>
                </div>
              ))}
            </div>
          )}
          <p
            style={{
              marginTop: '14px',
              fontSize: '11.5px',
              color: 'var(--color-text-muted)',
            }}
          >
            {CONCORDANCE_ATTRIBUTION}
          </p>
        </div>
      </PageContent>
    </>
  );
}
