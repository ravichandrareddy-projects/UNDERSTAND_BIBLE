'use client';

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import { Tabs } from '../../../components/ui/Tabs';
import { TIMELINE_CLARITY_ERAS } from '../../../data/study/timelinesCurated';
import { HISTORICAL_BACKDROPS } from '../../../data/study/cultureHistoryQaVideos';
import studyData from '../../../data/study/peopleAndTimelines.generated.json';
import styles from '../../../components/pages/pages.module.css';

export default function TimelinePage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const tStudy = useTranslations('studyPages');

  const [expandedAltId, setExpandedAltId] = useState<string | null>('exodus');
  const [showJonesHypotheses, setShowJonesHypotheses] = useState(false);
  const [eventQuery, setEventQuery] = useState('');

  const filteredEvents = useMemo(() => {
    const q = eventQuery.trim().toLowerCase();
    return studyData.events.filter((e) =>
      !q ? true : e.title.toLowerCase().includes(q),
    );
  }, [eventQuery]);

  const timelineSpineContent = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)',
      }}
    >
      <div className={styles.featurePanel}>
        <h3 className={styles.featurePanelTitle}>
          Biblical Chronology Spine — Clarity &amp; Honest Uncertainty
        </h3>
        <p className={styles.featurePanelDesc}>
          We never pretend one scholarly guess is absolute scripture fact.
          Undated eras remain undated, and disputed events show leading
          alternatives side-by-side.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {TIMELINE_CLARITY_ERAS.map((era) => {
            const isAltOpen = expandedAltId === era.id;
            return (
              <div
                key={era.id}
                className={`${styles.featureCard} ${isAltOpen ? styles.featureCardActive : ''}`}
                onClick={() => setExpandedAltId(isAltOpen ? null : era.id)}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <div>
                    <span className={styles.featureMeta}>
                      ERA {era.order} · {era.dominantEmpire}
                    </span>
                    <div
                      className={styles.featureCardTitle}
                      style={{ fontSize: '16px' }}
                    >
                      {era.title}
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      gap: '6px',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span className={styles.featureBadge}>
                      {era.defaultSpan}
                    </span>
                    {era.datesDiffer && (
                      <span
                        className={styles.featureBadge}
                        style={{ borderColor: '#d46b08' }}
                      >
                        ⚖ Dates Differ
                      </span>
                    )}
                    {era.isUndated && (
                      <span className={styles.featureBadge}>
                        Undated Origin
                      </span>
                    )}
                  </div>
                </div>

                <p className={styles.featureDesc}>{era.summary}</p>

                {era.alternativeDatesSummary && isAltOpen && (
                  <div
                    style={{
                      marginTop: '10px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: 'rgba(197, 161, 90, 0.14)',
                      border: '1px solid rgba(197, 161, 90, 0.4)',
                      fontSize: '12.5px',
                      lineHeight: 1.55,
                    }}
                  >
                    <strong>Why Scholars &amp; Chronologists Differ:</strong>{' '}
                    {era.alternativeDatesSummary}
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginTop: '10px',
                  }}
                >
                  {era.keyChapters.map((ch) => (
                    <Link
                      key={ch.label}
                      href={`/read?book=${ch.bookId}&chapter=${ch.chapter}&verse=1`}
                      locale={locale}
                      className={styles.featureLink}
                      onClick={(e) => e.stopPropagation()}
                    >
                      Open {ch.label} ↗
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Theographic Event Index */}
      <div className={styles.featurePanel}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            marginBottom: '12px',
          }}
        >
          <div>
            <h3 className={styles.featurePanelTitle} style={{ margin: 0 }}>
              180 Canonical Events ({studyData.totalSourceEvents} Total in
              Source)
            </h3>
            <p
              className={styles.featurePanelDesc}
              style={{ margin: '4px 0 0' }}
            >
              Events linked from Theographic (CC BY-SA 4.0). Chronological year
              estimates follow Floyd Nolen Jones unless toggled off.
            </p>
          </div>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12.5px',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={showJonesHypotheses}
              onChange={(e) => setShowJonesHypotheses(e.target.checked)}
            />
            <span>Show Jones hypothesis dates</span>
          </label>
        </div>

        <input
          type="search"
          className={styles.searchInput}
          style={{
            maxWidth: '320px',
            paddingInlineStart: '16px',
            marginBottom: '12px',
          }}
          placeholder="Search timeline events (Flood, Sinai, Pentecost...)"
          value={eventQuery}
          onChange={(e) => setEventQuery(e.target.value)}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: 'var(--space-3)',
          }}
        >
          {filteredEvents.slice(0, 36).map((ev) => (
            <div key={ev.id} className={styles.featureCard}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '6px',
                }}
              >
                <span className={styles.featureBadge}>Event #{ev.eventId}</span>
                {showJonesHypotheses && ev.jonesYear && (
                  <span className={styles.featureMeta}>
                    Est. {ev.jonesYear} (Jones)
                  </span>
                )}
              </div>
              <div
                className={styles.featureCardTitle}
                style={{ marginTop: '6px' }}
              >
                {ev.title}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const historicalBackdropsContent = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)',
      }}
    >
      {HISTORICAL_BACKDROPS.map((item) => (
        <div key={item.id} className={styles.featurePanel}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <h3 className={styles.featurePanelTitle}>{item.empireOrPeriod}</h3>
            <span className={styles.featureBadge}>{item.approxSpan}</span>
          </div>
          <div className={styles.featureMeta}>{item.rulerOrKeyFigures}</div>
          <p style={{ marginTop: '8px', fontSize: '13.5px', lineHeight: 1.6 }}>
            <strong>Scripture Context:</strong> {item.scriptureContext}
          </p>
          <p style={{ marginTop: '8px', fontSize: '13.5px', lineHeight: 1.6 }}>
            <strong>Archaeological Witnesses:</strong>{' '}
            {item.archaeologicalWitness}
          </p>
          <p
            style={{
              marginTop: '8px',
              fontSize: '12.5px',
              fontStyle: 'italic',
              color: 'var(--color-text-secondary)',
            }}
          >
            {item.scholarlyNote}
          </p>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <PageHeader
        title={tStudy('timelineTitle')}
        subtitle={tStudy('timelineSubtitle')}
      />
      <PageContent>
        <Tabs
          tabs={[
            {
              id: 'timeline',
              label: 'Chronological Spine & Events',
              content: timelineSpineContent,
            },
            {
              id: 'history',
              label: 'Empires & Archaeology',
              content: historicalBackdropsContent,
            },
          ]}
        />
      </PageContent>
    </>
  );
}
