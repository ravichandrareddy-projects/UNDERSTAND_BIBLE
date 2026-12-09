'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type KeyboardEvent,
} from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import studyData from '../../../data/study/peopleAndTimelines.generated.json';
import {
  getTeluguPersonName,
  getTeluguPersonSummary,
} from '../../../data/study/peopleTelugu';
import styles from '../../../components/pages/pages.module.css';
import { cleanStudyText } from '../../../lib/text/cleanStudyText';

const PEOPLE_FOCUS_STORAGE_KEY = 'ub_people_focused_person_v1';
const VAMSAVALI_PERSON_STORAGE_KEY = 'ub_vamsavali_selected_person_v1';

type StudyPerson = (typeof studyData.people)[number];
type RelatedPersonRef = { id: string; name: string };

function readSessionStorage(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function setSessionStorage(key: string, value: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (value === null) {
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
}

function formatApproxMentionYear(year?: number): string | null {
  if (typeof year !== 'number' || Number.isNaN(year) || year === 0) return null;
  return year < 0 ? `~${Math.abs(year)} BC` : `~AD ${year}`;
}

export default function PeoplePage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const tStudy = useTranslations('studyPages');
  const tStudyUi = useTranslations('studyUi');

  const [query, setQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState<'all' | 'Male' | 'Female'>(
    'all',
  );
  const [focusedPersonId, setFocusedPersonId] = useState<string | null>(null);

  const indexedPersonIds = useMemo(
    () => new Set(studyData.people.map((p) => p.id)),
    [],
  );

  const syncFocusedFromSession = useCallback(() => {
    const savedId = readSessionStorage(PEOPLE_FOCUS_STORAGE_KEY);
    if (savedId && indexedPersonIds.has(savedId)) {
      setFocusedPersonId(savedId);
    } else {
      if (savedId) {
        setSessionStorage(PEOPLE_FOCUS_STORAGE_KEY, null);
      }
      setFocusedPersonId(null);
    }
  }, [indexedPersonIds]);

  useEffect(() => {
    syncFocusedFromSession();
    window.addEventListener('pageshow', syncFocusedFromSession);
    return () => window.removeEventListener('pageshow', syncFocusedFromSession);
  }, [syncFocusedFromSession]);

  const handleFocusPerson = useCallback((personId: string) => {
    setFocusedPersonId(personId);
    setSessionStorage(PEOPLE_FOCUS_STORAGE_KEY, personId);
  }, []);

  const handleClearFocus = useCallback(() => {
    setFocusedPersonId(null);
    setQuery('');
    setGenderFilter('all');
    setSessionStorage(PEOPLE_FOCUS_STORAGE_KEY, null);
  }, []);

  const focusedPerson = useMemo<StudyPerson | null>(
    () =>
      focusedPersonId
        ? (studyData.people.find((p) => p.id === focusedPersonId) ?? null)
        : null,
    [focusedPersonId],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return studyData.people.filter((p) => {
      if (genderFilter !== 'all' && p.gender !== genderFilter) return false;
      if (q) {
        const teName = getTeluguPersonName(p.name).toLowerCase();
        const teSum =
          locale === 'te'
            ? getTeluguPersonSummary(
                p.name,
                p.verseCount,
                p.parents.map((x) => x.name),
                p.summary,
              ).toLowerCase()
            : '';
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.summary.toLowerCase().includes(q) &&
          !teName.includes(q) &&
          !teSum.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [query, genderFilter, locale]);

  const formatPerson = useCallback(
    (person: StudyPerson) => {
      const displayName =
        locale === 'te' ? getTeluguPersonName(person.name) : person.name;
      const displayGender =
        person.gender === 'Female' ? tStudyUi('female') : tStudyUi('male');
      const displayParents =
        person.parents
          .map((x) => (locale === 'te' ? getTeluguPersonName(x.name) : x.name))
          .join(', ') || tStudyUi('unstated');
      const displaySummary =
        locale === 'te'
          ? cleanStudyText(
              getTeluguPersonSummary(
                person.name,
                person.verseCount,
                person.parents.map((x) => x.name),
                person.summary,
              ),
            )
          : cleanStudyText(person.summary);

      return { displayName, displayGender, displayParents, displaySummary };
    },
    [locale, tStudyUi],
  );

  const renderRelativeChips = (items: RelatedPersonRef[]) => (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '6px',
        marginTop: '6px',
      }}
    >
      {items.map((rel) => {
        const relName =
          locale === 'te' ? getTeluguPersonName(rel.name) : rel.name;
        if (indexedPersonIds.has(rel.id)) {
          return (
            <button
              key={rel.id}
              type="button"
              className={styles.tab}
              style={{
                padding: '4px 10px',
                fontSize: '12px',
                minHeight: '28px',
              }}
              onClick={() => handleFocusPerson(rel.id)}
            >
              {relName}
            </button>
          );
        }
        return (
          <span key={rel.id} className={styles.featureBadge}>
            {relName}
          </span>
        );
      })}
    </div>
  );

  const handleCardKeyDown = (
    e: KeyboardEvent<HTMLElement>,
    personId: string,
  ) => {
    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      handleFocusPerson(personId);
    }
  };

  const focusedDetails = focusedPerson ? formatPerson(focusedPerson) : null;
  const geographyHref = focusedPerson
    ? `/geography?person=${encodeURIComponent(focusedPerson.id)}`
    : '/geography';

  return (
    <>
      <PageHeader
        title={tStudy('peopleTitle')}
        subtitle={tStudy('peopleSubtitle')}
      />
      <PageContent>
        {focusedPerson && focusedDetails ? (
          <section
            className={styles.featurePanel}
            aria-label={focusedDetails.displayName}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                marginBottom: '16px',
              }}
            >
              <span className={styles.accentBadge}>
                {locale === 'te'
                  ? 'ఎంచుకున్న వ్యక్తి · సెషన్ ఫోకస్'
                  : 'Focused Person · Saved for This Session'}
              </span>
              <button
                type="button"
                className={`${styles.tab} ${styles.tabActive}`}
                onClick={handleClearFocus}
              >
                {locale === 'te' ? 'అందరు వ్యక్తులను చూపు' : 'Show All People'}
              </button>
            </div>

            <div
              className={`${styles.featureCard} ${styles.featureCardActive}`}
              style={{
                cursor: 'default',
                transform: 'none',
                padding: 'var(--space-5)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <h2
                  className={styles.featurePanelTitle}
                  style={{
                    marginBlockEnd: 0,
                    fontSize: 'var(--text-2xl)',
                  }}
                >
                  {focusedDetails.displayName}
                </h2>
                <span className={styles.featureBadge}>
                  {focusedPerson.verseCount} {tStudyUi('versesUnit')}
                </span>
              </div>

              <div className={styles.featureMeta} style={{ marginTop: '8px' }}>
                {focusedDetails.displayGender} · {tStudyUi('parentsLabel')}:{' '}
                {focusedDetails.displayParents}
                {formatApproxMentionYear(focusedPerson.minYear)
                  ? ` · ${
                      locale === 'te' ? 'అంచనా కాలం' : 'Earliest mention est.'
                    }: ${formatApproxMentionYear(focusedPerson.minYear)}`
                  : ''}
              </div>

              {focusedDetails.displaySummary && (
                <p
                  className={styles.featureDesc}
                  style={{
                    fontSize: '14.5px',
                    lineHeight: 1.65,
                    marginTop: '12px',
                  }}
                >
                  {focusedDetails.displaySummary}
                </p>
              )}

              {(focusedPerson.parents.length > 0 ||
                focusedPerson.partners.length > 0 ||
                focusedPerson.children.length > 0 ||
                focusedPerson.siblings.length > 0) && (
                <div
                  className={`${styles.grid} ${styles.grid2}`}
                  style={{ marginTop: '16px' }}
                >
                  {focusedPerson.parents.length > 0 && (
                    <div>
                      <div className={styles.featureMeta}>
                        {tStudyUi('parentsLabel')}
                      </div>
                      {renderRelativeChips(focusedPerson.parents)}
                    </div>
                  )}
                  {focusedPerson.partners.length > 0 && (
                    <div>
                      <div className={styles.featureMeta}>
                        {locale === 'te'
                          ? 'జీవిత భాగస్వాములు'
                          : 'Spouses / Partners'}
                      </div>
                      {renderRelativeChips(focusedPerson.partners)}
                    </div>
                  )}
                  {focusedPerson.siblings.length > 0 && (
                    <div>
                      <div className={styles.featureMeta}>
                        {locale === 'te' ? 'తోబుట్టువులు' : 'Siblings'}
                      </div>
                      {renderRelativeChips(focusedPerson.siblings)}
                    </div>
                  )}
                  {focusedPerson.children.length > 0 && (
                    <div>
                      <div className={styles.featureMeta}>
                        {locale === 'te' ? 'సంతానం' : 'Children'}
                      </div>
                      {renderRelativeChips(focusedPerson.children)}
                    </div>
                  )}
                </div>
              )}

              <div
                style={{
                  marginTop: '18px',
                  paddingTop: '14px',
                  borderTop: '1px solid var(--color-border-subtle)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '16px',
                }}
              >
                <Link
                  href={`/vamsavali?person=${encodeURIComponent(focusedPerson.id)}`}
                  locale={locale}
                  className={styles.featureLink}
                  onClick={() =>
                    setSessionStorage(
                      VAMSAVALI_PERSON_STORAGE_KEY,
                      focusedPerson.id,
                    )
                  }
                >
                  {tStudyUi('exploreVamsavali')}
                </Link>
                <Link
                  href={geographyHref}
                  locale={locale}
                  className={styles.featureLink}
                >
                  {locale === 'te'
                    ? 'బైబిల్ మ్యాప్ & వచనాలు చూడండి ↗'
                    : 'View Biblical Map & Verses ↗'}
                </Link>
              </div>
            </div>

            <p
              style={{
                marginTop: '12px',
                marginBottom: 0,
                fontSize: '12px',
                color: 'var(--color-text-muted)',
              }}
            >
              {locale === 'te'
                ? `ఈ సెషన్‌లో ${focusedDetails.displayName} మాత్రమే చూపబడుతున్నారు. యాప్ మూసి మళ్ళీ తెరిచినప్పుడు అందరు వ్యక్తులు తిరిగి కనిపిస్తారు.`
                : `Showing only ${focusedDetails.displayName} while this session remains open. Close and reopen the app to restore the full list, or click “Show All People”.`}
            </p>
          </section>
        ) : (
          <>
            <div
              className={styles.featurePanel}
              style={{ marginBottom: '20px' }}
            >
              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                }}
              >
                <input
                  type="search"
                  className={styles.searchInput}
                  style={{ flex: '1 1 320px', maxWidth: '440px' }}
                  placeholder={tStudyUi('searchPeoplePlaceholder')}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label={tStudyUi('searchPeoplePlaceholder')}
                />
                {(['all', 'Male', 'Female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`${styles.tab} ${genderFilter === g ? styles.tabActive : ''}`}
                    onClick={() => setGenderFilter(g)}
                  >
                    {g === 'all'
                      ? tStudyUi('allPeople')
                      : g === 'Male'
                        ? tStudyUi('male')
                        : tStudyUi('female')}
                  </button>
                ))}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className={styles.placeholderBox}>
                {locale === 'te'
                  ? 'సరిపోలిన బైబిల్ వ్యక్తులు కనుగొనబడలేదు.'
                  : 'No matching biblical people found.'}
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
                  gap: 'var(--space-3)',
                }}
              >
                {filtered.slice(0, 60).map((person) => {
                  const {
                    displayName,
                    displayGender,
                    displayParents,
                    displaySummary,
                  } = formatPerson(person);

                  return (
                    <article
                      key={person.id}
                      className={styles.featureCard}
                      tabIndex={0}
                      onClick={() => handleFocusPerson(person.id)}
                      onKeyDown={(e) => handleCardKeyDown(e, person.id)}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <span className={styles.featureCardTitle}>
                          {displayName}
                        </span>
                        <span className={styles.featureBadge}>
                          {person.verseCount} {tStudyUi('versesUnit')}
                        </span>
                      </div>
                      <div className={styles.featureMeta}>
                        {displayGender} · {tStudyUi('parentsLabel')}:{' '}
                        {displayParents}
                      </div>
                      {displaySummary && (
                        <p className={styles.featureDesc}>{displaySummary}</p>
                      )}
                      <div
                        style={{
                          marginTop: '12px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '8px',
                        }}
                      >
                        <button
                          type="button"
                          className={styles.tab}
                          style={{
                            padding: '4px 12px',
                            fontSize: '12px',
                            minHeight: '30px',
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFocusPerson(person.id);
                          }}
                        >
                          {locale === 'te' ? 'ప్రత్యేకంగా చూడు' : 'Focus'}
                        </button>
                        <Link
                          href={`/vamsavali?person=${encodeURIComponent(person.id)}`}
                          locale={locale}
                          className={styles.featureLink}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSessionStorage(
                              VAMSAVALI_PERSON_STORAGE_KEY,
                              person.id,
                            );
                          }}
                        >
                          {tStudyUi('exploreVamsavali')}
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        <p
          style={{
            marginTop: '16px',
            fontSize: '11.5px',
            color: 'var(--color-text-muted)',
          }}
        >
          {locale === 'en'
            ? studyData.attribution
            : tStudyUi('attributionNote')}
        </p>
      </PageContent>
    </>
  );
}
