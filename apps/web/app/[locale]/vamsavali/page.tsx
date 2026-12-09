'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import { Tabs } from '../../../components/ui/Tabs';
import studyData from '../../../data/study/peopleAndTimelines.generated.json';
import {
  getTeluguPersonName,
  getTeluguPersonSummary,
} from '../../../data/study/peopleTelugu';
import {
  MATTHEW_1_ACCOUNT,
  LUKE_3_ACCOUNT,
  ROYAL_SYNCHRONISMS,
} from '../../../data/study/timelinesCurated';
import styles from '../../../components/pages/pages.module.css';
import vamsaStyles from './vamsavali.module.css';
import { cleanStudyText } from '../../../lib/text/cleanStudyText';

const VAMSAVALI_PERSON_STORAGE_KEY = 'ub_vamsavali_selected_person_v1';
const VAMSAVALI_ISOLATION_STORAGE_KEY = 'ub_vamsavali_only_selected_v1';

type StudyPerson = (typeof studyData.people)[number];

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

function resolvePersonByQueryOrId(raw: string | null): StudyPerson | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const byId = studyData.people.find((p) => p.id === trimmed);
  if (byId) return byId;
  const lower = trimmed.toLowerCase();
  return (
    studyData.people.find((p) => p.name.toLowerCase() === lower) ??
    studyData.people.find((p) => p.name.toLowerCase().startsWith(lower)) ??
    null
  );
}

const CONFIDENCE_LABELS = [
  {
    key: 'stated',
    label: 'Stated Directly',
    style: 'Solid line — verse states directly',
  },
  {
    key: 'stated_elsewhere',
    label: 'Stated Elsewhere',
    style: 'Solid + cross-book citation',
  },
  {
    key: 'inferred',
    label: 'Inferred',
    style: 'Dashed — deduced without direct verse',
  },
  {
    key: 'disputed',
    label: 'Views Differ / Disputed',
    style: 'Amber dotted — scholarly views vary',
  },
  {
    key: 'tradition',
    label: 'Extra-Biblical Tradition',
    style: 'Grey — shown only when enabled',
  },
];

export default function VamsavaliPage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';

  const [personQuery, setPersonQuery] = useState('');
  const [showTraditions, setShowTraditions] = useState(false);
  const [isolateSelectedOnly, setIsolateSelectedOnly] = useState(false);
  const [unindexedNote, setUnindexedNote] = useState<string | null>(null);
  const hasCheckedUrlParamRef = useRef(false);

  const defaultFocal =
    studyData.people.find((p) => p.name === 'David') || studyData.people[0]!;
  const [selectedPersonId, setSelectedPersonId] = useState<string>(
    defaultFocal.id,
  );

  const indexedPersonIds = useMemo(
    () => new Set(studyData.people.map((p) => p.id)),
    [],
  );

  const syncFromSession = useCallback(() => {
    if (!hasCheckedUrlParamRef.current && typeof window !== 'undefined') {
      hasCheckedUrlParamRef.current = true;
      const urlParams = new URLSearchParams(window.location.search);
      const fromUrl = resolvePersonByQueryOrId(urlParams.get('person'));
      if (fromUrl) {
        setSelectedPersonId(fromUrl.id);
        setSessionStorage(VAMSAVALI_PERSON_STORAGE_KEY, fromUrl.id);
        const savedIso = readSessionStorage(VAMSAVALI_ISOLATION_STORAGE_KEY);
        setIsolateSelectedOnly(savedIso === 'true');
        return;
      }
    }

    const savedPersonId = readSessionStorage(VAMSAVALI_PERSON_STORAGE_KEY);
    if (savedPersonId && indexedPersonIds.has(savedPersonId)) {
      setSelectedPersonId(savedPersonId);
    } else if (savedPersonId) {
      setSessionStorage(VAMSAVALI_PERSON_STORAGE_KEY, null);
      setSelectedPersonId(defaultFocal.id);
    } else {
      setSelectedPersonId(defaultFocal.id);
    }

    const savedIsolation = readSessionStorage(VAMSAVALI_ISOLATION_STORAGE_KEY);
    setIsolateSelectedOnly(savedIsolation === 'true');
  }, [defaultFocal.id, indexedPersonIds]);

  useEffect(() => {
    syncFromSession();
    window.addEventListener('pageshow', syncFromSession);
    return () => window.removeEventListener('pageshow', syncFromSession);
  }, [syncFromSession]);

  const handleSelectPerson = useCallback(
    (personId: string, fallbackName?: string) => {
      if (!indexedPersonIds.has(personId)) {
        const displayRel =
          fallbackName && locale === 'te'
            ? getTeluguPersonName(fallbackName)
            : (fallbackName ?? personId);
        setUnindexedNote(
          locale === 'te'
            ? `${displayRel} సూచన ఈ వంశంలో నమోదు చేయబడింది; పూర్తి ప్రొఫైల్ మొదటి 180 వ్యక్తుల జాబితాలో లేదు.`
            : `${displayRel} is recorded in this lineage, outside the top-180 indexed explorer subset.`,
        );
        return;
      }
      setUnindexedNote(null);
      setSelectedPersonId(personId);
      setSessionStorage(VAMSAVALI_PERSON_STORAGE_KEY, personId);
      if (
        typeof window !== 'undefined' &&
        window.location.search.includes('person=')
      ) {
        try {
          const nextUrl = new URL(window.location.href);
          nextUrl.searchParams.delete('person');
          window.history.replaceState(
            null,
            '',
            `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`,
          );
        } catch {
          // Ignore history replace errors
        }
      }
    },
    [indexedPersonIds, locale],
  );

  const handleSetIsolateMode = useCallback((onlySelected: boolean) => {
    setIsolateSelectedOnly(onlySelected);
    setSessionStorage(
      VAMSAVALI_ISOLATION_STORAGE_KEY,
      onlySelected ? 'true' : null,
    );
  }, []);

  const focalPerson = useMemo(
    () =>
      studyData.people.find((p) => p.id === selectedPersonId) || defaultFocal,
    [selectedPersonId, defaultFocal],
  );

  const formatPersonName = useCallback(
    (englishName: string) =>
      locale === 'te' ? getTeluguPersonName(englishName) : englishName,
    [locale],
  );

  const searchablePeople = useMemo(() => {
    const q = personQuery.trim().toLowerCase();
    return studyData.people.filter((p) => {
      if (!q) return true;
      const teName = getTeluguPersonName(p.name).toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        teName.includes(q)
      );
    });
  }, [personQuery]);

  const displayedQuickPicks = useMemo(() => {
    if (isolateSelectedOnly) {
      return [focalPerson];
    }
    const base = searchablePeople.slice(0, 12);
    if (!personQuery.trim() && !base.some((p) => p.id === focalPerson.id)) {
      return [focalPerson, ...base.slice(0, 11)];
    }
    return base;
  }, [isolateSelectedOnly, focalPerson, searchablePeople, personQuery]);

  const focalDisplayName = formatPersonName(focalPerson.name);
  const focalDisplaySummary =
    locale === 'te'
      ? cleanStudyText(
          getTeluguPersonSummary(
            focalPerson.name,
            focalPerson.verseCount,
            focalPerson.parents.map((x) => x.name),
            focalPerson.summary,
          ),
        )
      : cleanStudyText(focalPerson.summary);
  const focalGeographyHref = `/geography?person=${encodeURIComponent(focalPerson.id)}`;

  const familyCanvasContent = (
    <div className={vamsaStyles.canvasStack}>
      {/* Search + Tradition Control + Single-Person Isolation Toggle */}
      <div className={styles.featurePanel}>
        <div className={vamsaStyles.controlsRow}>
          {!isolateSelectedOnly ? (
            <input
              type="search"
              className={`${styles.searchInput} ${vamsaStyles.searchControl}`}
              placeholder={
                locale === 'te'
                  ? 'వ్యక్తిని వెతకండి (దావీదు, అబ్రాహాము, మోషే...)'
                  : 'Find focal person (David, Abraham, Moses...)'
              }
              value={personQuery}
              onChange={(e) => setPersonQuery(e.target.value)}
              aria-label="Search genealogy figures"
            />
          ) : (
            <span className={styles.accentBadge}>
              {locale === 'te'
                ? `${focalDisplayName} సెషన్ ఫోకస్`
                : `Session Focus · Only ${focalDisplayName}`}
            </span>
          )}

          <label className={vamsaStyles.traditionToggle}>
            <input
              type="checkbox"
              checked={showTraditions}
              onChange={(e) => setShowTraditions(e.target.checked)}
            />
            <span>
              {locale === 'te'
                ? 'బైబిల్ వెలుపలి సంప్రదాయాలను చూపు'
                : 'Show Extra-Biblical Traditions (labeled clearly)'}
            </span>
          </label>
        </div>

        {/* Single-Person Isolation Toggle vs All Quick Picks */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '8px',
            marginTop: '12px',
          }}
          role="group"
          aria-label="Quick picks display mode"
        >
          <button
            type="button"
            aria-pressed={!isolateSelectedOnly}
            className={`${styles.tab} ${!isolateSelectedOnly ? styles.tabActive : ''}`}
            onClick={() => handleSetIsolateMode(false)}
          >
            {locale === 'te' ? 'అన్ని త్వరిత ఎంపికలు' : 'All Quick Picks'}
          </button>
          <button
            type="button"
            aria-pressed={isolateSelectedOnly}
            className={`${styles.tab} ${isolateSelectedOnly ? styles.tabActive : ''}`}
            onClick={() => handleSetIsolateMode(true)}
          >
            {locale === 'te'
              ? `${focalDisplayName} మాత్రమే`
              : `Only ${focalDisplayName}`}
          </button>
        </div>

        {/* Interactive Node Selector Grid */}
        <div className={vamsaStyles.personChipGrid}>
          {displayedQuickPicks.map((person) => {
            const chipLabel = formatPersonName(person.name);
            return (
              <button
                key={person.id}
                type="button"
                className={`${styles.tab} ${vamsaStyles.personChipBtn} ${focalPerson.id === person.id ? styles.tabActive : ''}`}
                onClick={() => handleSelectPerson(person.id, person.name)}
                title={chipLabel}
              >
                {chipLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Centered Generation Tree Stage */}
      <div className={styles.featurePanel}>
        <div className={styles.featurePanelTitle}>
          {locale === 'te'
            ? `వంశ వృక్ష అన్వేషణ: ${focalDisplayName}`
            : `Family Explorer: ${focalDisplayName}`}
        </div>
        <p className={styles.featurePanelDesc}>
          {locale === 'te'
            ? 'తరాల వారీగా చూడటానికి తల్లిదండ్రులు, భాగస్వాములు, తోబుట్టువులు లేదా సంతానం కార్డుపై క్లిక్ చేయండి.'
            : 'Click any parent, spouse, sibling, or child card to step across generations. Missing parents remain unmarked rather than guessed.'}
        </p>

        {unindexedNote && (
          <div
            role="status"
            style={{
              marginBottom: '12px',
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid var(--color-border)',
              fontSize: '12.5px',
              color: 'var(--color-text-secondary)',
            }}
          >
            {unindexedNote}
          </div>
        )}

        <div className={vamsaStyles.canvasStack}>
          {/* Generation Above: Parents */}
          <div className={vamsaStyles.tierBlock}>
            <div className={vamsaStyles.tierHeading}>
              PRECEDING GENERATION · PARENTS
            </div>
            {focalPerson.parents.length === 0 ? (
              <div className={vamsaStyles.emptyStateCenter}>
                <span className={styles.featureBadge}>
                  No parent recorded in TIPNR/Theographic dataset
                </span>
              </div>
            ) : (
              <div className={vamsaStyles.parentsGrid}>
                {focalPerson.parents.map((pr) => (
                  <button
                    key={pr.id}
                    type="button"
                    className={`${styles.featureCard} ${vamsaStyles.nodeCardBtn}`}
                    onClick={() => handleSelectPerson(pr.id, pr.name)}
                  >
                    <div className={styles.featureCardTitle}>
                      {formatPersonName(pr.name)} ↑
                    </div>
                    <div className={styles.featureMeta}>Stated parent edge</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Focal Person + Spouses & Siblings */}
          <div className={vamsaStyles.middleGrid}>
            <div
              className={`${styles.featureCard} ${vamsaStyles.relColumnCard}`}
            >
              <div className={styles.featureMeta}>SPOUSES / PARTNERS</div>
              {focalPerson.partners.length === 0 ? (
                <span style={{ fontSize: '12.5px', opacity: 0.78 }}>
                  None recorded
                </span>
              ) : (
                <div className={vamsaStyles.relChipGrid}>
                  {focalPerson.partners.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      className={`${styles.tab} ${vamsaStyles.relChipBtn}`}
                      onClick={() => handleSelectPerson(sp.id, sp.name)}
                      title={formatPersonName(sp.name)}
                    >
                      {formatPersonName(sp.name)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div
              className={`${styles.featureCard} ${styles.featureCardActive} ${vamsaStyles.focalCard}`}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <strong style={{ fontSize: '18px' }}>{focalDisplayName}</strong>
                <span className={styles.featureBadge}>
                  {focalPerson.verseCount} refs
                </span>
              </div>
              <div className={styles.featureMeta}>
                {focalPerson.gender}
                {focalPerson.minYear
                  ? ` · Active est. ${focalPerson.minYear}`
                  : ''}
              </div>
              {focalDisplaySummary && (
                <p className={styles.featureDesc}>{focalDisplaySummary}</p>
              )}
              {showTraditions && focalPerson.name === 'Jesus' && (
                <div
                  style={{
                    marginTop: '8px',
                    padding: '6px 8px',
                    borderRadius: '8px',
                    border: '1px dashed var(--color-border)',
                    fontSize: '11.5px',
                  }}
                >
                  [Tradition, not in the Bible] Joachim &amp; Anne named in
                  Protoevangelium of James as Mary’s parents.
                </div>
              )}
              <div style={{ marginTop: '10px' }}>
                <Link
                  href={focalGeographyHref}
                  locale={locale}
                  className={styles.featureLink}
                >
                  {locale === 'te'
                    ? 'బైబిల్ మ్యాప్ & వచనాలు చూడండి ↗'
                    : 'View Biblical Map & Verses ↗'}
                </Link>
              </div>
            </div>

            <div
              className={`${styles.featureCard} ${vamsaStyles.relColumnCard}`}
            >
              <div className={styles.featureMeta}>SIBLINGS</div>
              {focalPerson.siblings.length === 0 ? (
                <span style={{ fontSize: '12.5px', opacity: 0.78 }}>
                  None recorded
                </span>
              ) : (
                <div className={vamsaStyles.relChipGrid}>
                  {focalPerson.siblings.map((sb) => (
                    <button
                      key={sb.id}
                      type="button"
                      className={`${styles.tab} ${vamsaStyles.relChipBtn}`}
                      onClick={() => handleSelectPerson(sb.id, sb.name)}
                      title={formatPersonName(sb.name)}
                    >
                      {formatPersonName(sb.name)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Generation Below: Children */}
          <div className={vamsaStyles.tierBlock}>
            <div className={vamsaStyles.tierHeading}>
              NEXT GENERATION · OFFSPRING ({focalPerson.children.length})
            </div>
            {focalPerson.children.length === 0 ? (
              <div className={vamsaStyles.emptyStateCenter}>
                <span className={styles.featureBadge}>
                  No offspring recorded
                </span>
              </div>
            ) : (
              <div className={vamsaStyles.offspringGrid}>
                {focalPerson.children.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    className={`${styles.featureCard} ${vamsaStyles.nodeCardBtn}`}
                    onClick={() => handleSelectPerson(ch.id, ch.name)}
                  >
                    <div className={styles.featureCardTitle}>
                      {formatPersonName(ch.name)} ↓
                    </div>
                    <div className={styles.featureMeta}>
                      Explore descendants
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Confidence Legend */}
        <div className={vamsaStyles.legendRow}>
          {CONFIDENCE_LABELS.map((c) => (
            <span key={c.key} className={styles.featureBadge} title={c.style}>
              {c.label}
            </span>
          ))}
        </div>
        <p
          style={{
            marginTop: '10px',
            fontSize: '11.5px',
            color: 'var(--color-text-muted)',
          }}
        >
          {studyData.attribution}
        </p>
      </div>
    </div>
  );

  const gospelsDualContent = (
    <div className={styles.featurePanel}>
      <h3 className={styles.featurePanelTitle}>
        Matthew 1 &amp; Luke 3 Preserved Separately (Never Silently Harmonized)
      </h3>
      <p className={styles.featurePanelDesc}>
        Each Gospel preserves its authentic structural register and cited
        lineage. View both side by side below.
      </p>

      <div className={`${styles.grid} ${styles.grid2}`}>
        <div className={styles.featureCard}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px',
            }}
          >
            <strong className={styles.featureCardTitle}>
              Matthew 1 Account (Royal Throne Line)
            </strong>
            <Link
              href="/read?book=MAT&chapter=1&verse=1"
              locale={locale}
              className={styles.featureLink}
            >
              Read Matt 1 ↗
            </Link>
          </div>
          {MATTHEW_1_ACCOUNT.map((n) => (
            <div
              key={n.name}
              style={{
                padding: '8px 0',
                borderBottom: '1px solid var(--color-border-subtle)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <strong>{n.name}</strong>
                <span className={styles.featureBadge}>{n.verseRef}</span>
              </div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>{n.role}</div>
            </div>
          ))}
        </div>

        <div className={styles.featureCard}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px',
            }}
          >
            <strong className={styles.featureCardTitle}>
              Luke 3 Account (Nathan Branch to Adam)
            </strong>
            <Link
              href="/read?book=LUK&chapter=3&verse=23"
              locale={locale}
              className={styles.featureLink}
            >
              Read Luke 3 ↗
            </Link>
          </div>
          {LUKE_3_ACCOUNT.map((n) => (
            <div
              key={n.name}
              style={{
                padding: '8px 0',
                borderBottom: '1px solid var(--color-border-subtle)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <strong>{n.name}</strong>
                <span className={styles.featureBadge}>
                  {n.verseRef}{' '}
                  {n.confidence === 'disputed' ? '· Views Differ' : ''}
                </span>
              </div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>{n.role}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const royalLinesContent = (
    <div className={styles.featurePanel}>
      <h3 className={styles.featurePanelTitle}>
        Royal Synchronisms: House of David (Judah) &amp; Northern Israel Houses
      </h3>
      <p className={styles.featurePanelDesc}>
        Dynastic succession preserved distinct from biological fatherhood (e.g.,
        Jehu founder of House of Jehu succeeding House of Omri in 2 Kings 10).
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {ROYAL_SYNCHRONISMS.map((row) => (
          <div key={row.eraSpan} className={styles.featureCard}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '8px',
              }}
            >
              <span className={styles.featureBadge}>{row.eraSpan}</span>
              <Link
                href={`/read?book=${row.scriptureRef.bookId}&chapter=${row.scriptureRef.chapter}&verse=${row.scriptureRef.verse}`}
                locale={locale}
                className={styles.featureLink}
              >
                {row.scriptureRef.label} ↗
              </Link>
            </div>
            <div className={`${styles.grid} ${styles.grid2}`}>
              <div>
                <div className={styles.featureMeta}>
                  SOUTHERN KINGDOM (JUDAH)
                </div>
                <strong>{row.judahKing}</strong>
                <div style={{ fontSize: '12px', opacity: 0.85 }}>
                  {row.judahProphetOrNote}
                </div>
              </div>
              <div>
                <div className={styles.featureMeta}>
                  NORTHERN KINGDOM (ISRAEL)
                </div>
                <strong>{row.israelKing}</strong>
                <div style={{ fontSize: '12px', opacity: 0.85 }}>
                  {row.israelProphetOrNote}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <PageHeader
        title="Vamsavali (వంశావళి · Biblical Genealogy)"
        subtitle="Explore typed biblical relationships, separate Matthew 1 & Luke 3 lineages, and royal synchronisms."
      />
      <PageContent>
        <Tabs
          tabs={[
            {
              id: 'family',
              label: 'Family Explorer',
              content: familyCanvasContent,
            },
            {
              id: 'messianic',
              label: 'Matthew 1 vs Luke 3',
              content: gospelsDualContent,
            },
            {
              id: 'royal',
              label: 'Royal Synchronisms',
              content: royalLinesContent,
            },
          ]}
        />
      </PageContent>
    </>
  );
}
