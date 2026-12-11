'use client';

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import { Tabs } from '../../../components/ui/Tabs';
import {
  TIMELINE_CLARITY_ERAS,
  TIMELINE_FLOWCHART_ELEMENTS,
} from '../../../data/study/timelinesCurated';
import { HISTORICAL_BACKDROPS } from '../../../data/study/cultureHistoryQaVideos';
import studyData from '../../../data/study/peopleAndTimelines.generated.json';
import styles from '../../../components/pages/pages.module.css';
import flowStyles from './timeline.module.css';

export default function TimelinePage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const tStudy = useTranslations('studyPages');

  const [selectedEraId, setSelectedEraId] = useState<string>('exodus');
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null,
  );
  const [showJonesHypotheses, setShowJonesHypotheses] = useState(false);
  const [eventQuery, setEventQuery] = useState('');

  const activeEra = useMemo(
    () =>
      TIMELINE_CLARITY_ERAS.find((e) => e.id === selectedEraId) ??
      TIMELINE_CLARITY_ERAS[0]!,
    [selectedEraId],
  );
  const activeElements = useMemo(
    () => TIMELINE_FLOWCHART_ELEMENTS[activeEra.id] ?? [],
    [activeEra.id],
  );
  const activeElement = useMemo(
    () =>
      activeElements.find((el) => el.id === selectedElementId) ??
      activeElements[0] ??
      null,
    [activeElements, selectedElementId],
  );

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
      <div className={styles.featurePanel} data-testid="timeline-flowchart">
        <h3 className={styles.featurePanelTitle}>
          Interactive Biblical Chronology Flowchart
        </h3>
        <p className={styles.featurePanelDesc}>
          Click any era node in the flowchart to inspect its historical elements
          and direct Scripture references. Click any Bible reference pill to
          jump straight to that chapter and verse.
        </p>

        {/* Horizontal Connected Flowchart Chain */}
        <div
          className={flowStyles.flowchartScroll}
          role="region"
          aria-label="Chronology Flowchart"
        >
          {TIMELINE_CLARITY_ERAS.map((era, idx) => {
            const isSelected = activeEra.id === era.id;
            return (
              <div key={era.id} className={flowStyles.flowStepWrap}>
                <button
                  type="button"
                  data-testid={`timeline-flow-node-${era.id}`}
                  className={`${flowStyles.flowNodeBtn} ${isSelected ? flowStyles.flowNodeBtnActive : ''}`}
                  onClick={() => {
                    setSelectedEraId(era.id);
                    const nextElements =
                      TIMELINE_FLOWCHART_ELEMENTS[era.id] ?? [];
                    setSelectedElementId(nextElements[0]?.id ?? null);
                  }}
                >
                  <span className={flowStyles.flowNodeOrder}>
                    Stage {era.order}
                    {era.datesDiffer ? ' · ⚖ Dates Differ' : ''}
                    {era.isUndated ? ' · Undated' : ''}
                  </span>
                  <span className={flowStyles.flowNodeTitle}>{era.title}</span>
                  <span className={flowStyles.flowNodeSpan}>
                    {era.defaultSpan}
                  </span>
                </button>
                {idx < TIMELINE_CLARITY_ERAS.length - 1 && (
                  <span className={flowStyles.flowArrow} aria-hidden="true">
                    →
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Selected Era Elements Chain & Clickable Bible Reference Inspector */}
        <div
          className={styles.featureCard}
          style={{ marginTop: '10px', padding: '16px' }}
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
                STAGE {activeEra.order} · {activeEra.dominantEmpire}
              </span>
              <h4
                className={styles.featureCardTitle}
                style={{ fontSize: '18px', marginTop: '2px' }}
              >
                {activeEra.title}
              </h4>
            </div>
            <span className={styles.featureBadge}>{activeEra.defaultSpan}</span>
          </div>

          <p className={styles.featureDesc} style={{ marginTop: '6px' }}>
            {activeEra.summary}
          </p>

          {activeEra.alternativeDatesSummary && (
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
              {activeEra.alternativeDatesSummary}
            </div>
          )}

          {/* Clickable Flowchart Elements inside this Stage */}
          <div style={{ marginTop: '14px' }}>
            <div className={styles.featureMeta}>
              FLOWCHART ELEMENTS (CLICK AN ELEMENT TO SEE &amp; OPEN ITS BIBLE
              REFERENCE):
            </div>
            <div className={flowStyles.elementFlowGrid}>
              {activeElements.map((el, elIdx) => {
                const isActiveEl = activeElement?.id === el.id;
                return (
                  <div
                    key={el.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <button
                      type="button"
                      data-testid={`timeline-element-${el.id}`}
                      className={`${flowStyles.elementNodeBtn} ${isActiveEl ? flowStyles.elementNodeBtnActive : ''}`}
                      onClick={() => setSelectedElementId(el.id)}
                    >
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          color: 'var(--color-accent)',
                        }}
                      >
                        Step {elIdx + 1} · {el.referenceLabel}
                      </span>
                      <span style={{ fontWeight: 700, fontSize: '13.5px' }}>
                        {el.label}
                      </span>
                    </button>
                    {elIdx < activeElements.length - 1 && (
                      <span className={flowStyles.flowArrow} aria-hidden="true">
                        →
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Element Reference Redirect Box */}
          {activeElement && (
            <div
              className={flowStyles.referenceInspector}
              data-testid="timeline-element-inspector"
            >
              <div style={{ fontWeight: 700, fontSize: '15px' }}>
                {activeElement.label} —{' '}
                <span style={{ color: 'var(--color-accent)' }}>
                  {activeElement.referenceLabel}
                </span>
              </div>
              <p
                style={{
                  fontSize: '13.5px',
                  lineHeight: 1.55,
                  marginTop: '4px',
                }}
              >
                {activeElement.detail}
              </p>
              <Link
                href={`/read?book=${activeElement.bookId}&chapter=${activeElement.chapter}&verse=${activeElement.verse}`}
                locale={locale}
                className={flowStyles.referenceRedirectLink}
                data-testid="timeline-reference-jump"
              >
                <span>📖 Open {activeElement.referenceLabel} in Bible</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          )}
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
