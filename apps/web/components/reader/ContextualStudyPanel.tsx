'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '../../i18n/navigation';
import type { Locale } from '../../i18n/config';
import { useSwipeGesture } from '../../lib/reader/useSwipeGesture';
import {
  BIBLICAL_CULTURE,
  HISTORICAL_BACKDROPS,
} from '../../data/study/cultureHistoryQaVideos';
import geographyJson from '../../data/study/geography.generated.json';
import styles from './ContextualStudyPanel.module.css';

export interface ContextualStudyData {
  bookId: string;
  bookName: string;
  chapterNumber: number;
  speaker: string;
  audience: string;
  peopleMentioned: string[];
  actionSummary: string;
  locationName: string;
  modernLocation: string;
  historicalPeriod: string;
  timelineDate: string;
  geographicalContext: string;
  genealogyConnections: string;
  relatedPassages: Array<{ ref: string; note: string }>;
}

const CONTEXTUAL_FIXTURES: Record<string, Partial<ContextualStudyData>> = {
  JHN_3: {
    speaker: 'Jesus the Messiah (vv. 3–21); John the Baptist (vv. 27–36)',
    audience:
      'Nicodemus (Pharisee & member of the Jewish Sanhedrin); John’s disciples',
    peopleMentioned: [
      'Nicodemus',
      'Jesus',
      'John the Baptist',
      'Moses',
      'The Son of Man',
    ],
    actionSummary:
      'Nicodemus arrives by night seeking understanding. Jesus reveals the necessity of being born again of water and Spirit. John the Baptist rejoices as the Bridegroom’s friend.',
    locationName:
      'Jerusalem (at night) & Judean Countryside near Aenon by Salim',
    modernLocation: 'Old City Jerusalem & Ein Fara / Wadi Fara Valley',
    historicalPeriod:
      'Second Temple Period · Early Judean Ministry of Jesus (c. 27–28 AD)',
    timelineDate: 'Passover Season, 28 AD under Roman Governor Pontius Pilate',
    geographicalContext:
      'Transition from the Temple Mount in Jerusalem to the springs of Aenon near Salim, where abundant waters permitted baptism.',
    genealogyConnections:
      'Jesus identified as the Son of Man descending from heaven; fulfilling the Davidic covenant and the seed of Abraham promised to bring salvation to all nations.',
    relatedPassages: [
      {
        ref: 'Numbers 21:4–9',
        note: 'Moses lifting the bronze serpent in the wilderness',
      },
      {
        ref: 'Ezekiel 36:25–27',
        note: 'Prophecy of clean water, new heart, and the Spirit',
      },
      {
        ref: 'John 7:50–52',
        note: 'Nicodemus defending Jesus before the council',
      },
    ],
  },
  GEN_1: {
    speaker: 'God (Elohim) speaking creation into existence by His divine Word',
    audience: 'The cosmos / all creation',
    peopleMentioned: [
      'God (Elohim)',
      'The Spirit of God (Ruach Elohim)',
      'Man & Woman (v. 26–27)',
    ],
    actionSummary:
      'The six days of creation: forming the cosmos from darkness and deep waters, culminating in humanity created in God’s image and likeness.',
    locationName: 'The Primordial Heavens and Earth',
    modernLocation: 'Global cosmos (Undated origin)',
    historicalPeriod: 'Primeval History (Undated Creation Origin)',
    timelineDate: 'Undated — Creation origin',
    geographicalContext:
      'The primeval earth prior to the geographic designations of Eden, the Euphrates, and post-flood regions.',
    genealogyConnections:
      'Root of all human genealogy; Adam as the first patriarch whose line traces through Seth to Noah (Gen 5) and ultimately to Christ (Luke 3:38).',
    relatedPassages: [
      { ref: 'Psalm 104:1–30', note: 'Poetic celebration of creation order' },
      { ref: 'John 1:1–3', note: 'The Word who was in the beginning with God' },
      {
        ref: 'Colossians 1:16',
        note: 'All things created through Him and for Him',
      },
    ],
  },
  MAT_1: {
    speaker:
      'Matthew (Levi) the Apostle recording the royal register of the Messiah',
    audience: 'Jewish believers and seekers of the promised King',
    peopleMentioned: [
      'Jesus Christ',
      'David',
      'Abraham',
      'Tamar',
      'Rahab',
      'Ruth',
      'Mary',
      'Joseph',
    ],
    actionSummary:
      'The generations from Abraham through King David to the exile in Babylon and the birth of Jesus the Messiah.',
    locationName: 'Bethlehem of Judea & Nazareth of Galilee',
    modernLocation: 'Beit Lahm & En-Nasira',
    historicalPeriod: 'Roman Era · Closing Reign of Herod the Great',
    timelineDate: 'c. 6–4 BC',
    geographicalContext:
      'Royal city of David (Bethlehem Ephrathah) as the prophesied birthplace (Micah 5:2).',
    genealogyConnections:
      'Direct royal lineage of King Solomon, Zerubbabel, and the legal fatherhood of Joseph (Matt 1:1–17). Preserved distinctly from Luke 3.',
    relatedPassages: [
      { ref: 'Ruth 4:18–22', note: 'Genealogy of Perez to David' },
      { ref: '2 Samuel 7:12–16', note: 'Everlasting throne covenant of David' },
      { ref: 'Luke 3:23–38', note: 'Ancestral line traced back to Adam' },
    ],
  },
};

export interface ContextualStudyPanelProps {
  isOpen: boolean;
  onClose: () => void;
  bookId: string;
  bookName: string;
  chapterNumber: number;
  verseNumber?: number | undefined;
  locale?: string | undefined;
}

export function ContextualStudyPanel(props: ContextualStudyPanelProps) {
  const { isOpen, onClose, bookId, bookName, chapterNumber, verseNumber } =
    props;
  const locale = (props.locale as Locale) || 'en';
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const [panelTab, setPanelTab] = useState<'context' | 'culture' | 'history'>(
    'context',
  );
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useSwipeGesture(drawerRef, {
    onSwipeLeft: onClose,
    enabled: isOpen,
    minDistance: 45,
  });

  const studyData: ContextualStudyData = useMemo(() => {
    const key = `${bookId}_${chapterNumber}`;
    const fixture = CONTEXTUAL_FIXTURES[key];

    if (fixture) {
      return {
        bookId,
        bookName,
        chapterNumber,
        speaker: fixture.speaker || 'Narrator / Biblical Author',
        audience: fixture.audience || 'The covenant community',
        peopleMentioned: fixture.peopleMentioned || [],
        actionSummary: fixture.actionSummary || 'Scripture narrative',
        locationName: fixture.locationName || 'Holy Land',
        modernLocation: fixture.modernLocation || 'Near East',
        historicalPeriod: fixture.historicalPeriod || 'Biblical Era',
        timelineDate: fixture.timelineDate || 'Historical context',
        geographicalContext: fixture.geographicalContext || 'Regional setting',
        genealogyConnections:
          fixture.genealogyConnections || 'Biblical family lines',
        relatedPassages: fixture.relatedPassages || [],
      };
    }

    return {
      bookId,
      bookName,
      chapterNumber,
      speaker: `Author of ${bookName}`,
      audience: 'Readers of Scripture',
      peopleMentioned: [`Figures of ${bookName}`],
      actionSummary: `Historical and covenant context recorded in ${bookName} chapter ${chapterNumber}.`,
      locationName: 'Ancient Israel & Biblical World',
      modernLocation: 'Levant & Eastern Mediterranean',
      historicalPeriod: 'Biblical Chronology',
      timelineDate: 'Refer to Timeline Clarity view for chronological range',
      geographicalContext: `Geographical locations associated with ${bookName}.`,
      genealogyConnections:
        'Biblical lineages recorded faithfully across distinct accounts.',
      relatedPassages: [
        { ref: `${bookName} 1`, note: 'Contextual opening of this book' },
        { ref: 'Psalm 119:105', note: 'Your word is a lamp to my feet' },
      ],
    };
  }, [bookId, bookName, chapterNumber]);

  const chapterPlaces = useMemo(() => {
    return geographyJson.places
      .filter((p) =>
        p.verses.some((v) =>
          v.usx.toUpperCase().startsWith(bookId.toUpperCase()),
        ),
      )
      .slice(0, 4);
  }, [bookId]);

  const cultureItems = useMemo(() => {
    const matched = BIBLICAL_CULTURE.filter((c) =>
      c.keyRefs.some((r) => r.bookId === bookId),
    );
    return matched.length > 0 ? matched : BIBLICAL_CULTURE.slice(0, 3);
  }, [bookId]);

  const historyItems = useMemo(() => {
    const matched = HISTORICAL_BACKDROPS.filter((h) =>
      h.relatedBooks.includes(bookId),
    );
    return matched.length > 0 ? matched : HISTORICAL_BACKDROPS.slice(0, 2);
  }, [bookId]);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      className={styles.drawerBackdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Study Context: ${bookName} Chapter ${chapterNumber}`}
      data-testid="contextual-study-panel"
    >
      <div
        ref={drawerRef}
        className={styles.drawer}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={styles.drawerHeader}>
          <div className={styles.headerTitleArea}>
            <span className={styles.headerSupertag}>
              Contextual Study Panel
            </span>
            <h2 className={styles.headerTitle}>
              {bookName} {chapterNumber}
              {verseNumber ? `:${verseNumber}` : ''}
            </h2>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close study panel"
          >
            ✕
          </button>
        </div>

        {/* Sub-Tabs: Overview | Culture | Historical Background */}
        <div className={styles.tabsStrip} role="tablist">
          <button
            type="button"
            className={`${styles.panelTab} ${panelTab === 'context' ? styles.panelTabActive : ''}`}
            onClick={() => setPanelTab('context')}
            role="tab"
            aria-selected={panelTab === 'context'}
          >
            📖 9 Dimensions
          </button>
          <button
            type="button"
            className={`${styles.panelTab} ${panelTab === 'culture' ? styles.panelTabActive : ''}`}
            onClick={() => setPanelTab('culture')}
            role="tab"
            aria-selected={panelTab === 'culture'}
          >
            🏺 Culture
          </button>
          <button
            type="button"
            className={`${styles.panelTab} ${panelTab === 'history' ? styles.panelTabActive : ''}`}
            onClick={() => setPanelTab('history')}
            role="tab"
            aria-selected={panelTab === 'history'}
          >
            🏛 History
          </button>
        </div>

        {/* Content Area */}
        <div className={styles.drawerContent}>
          {panelTab === 'context' && (
            <>
              <div className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionIcon} aria-hidden="true">
                    🗣
                  </span>
                  <h3 className={styles.sectionHeading}>
                    Speaker &amp; Audience
                  </h3>
                </div>
                <div className={styles.sectionBody}>
                  <div className={styles.keyValueRow}>
                    <span className={styles.keyLabel}>Who is Speaking?</span>
                    <span className={styles.valueText}>
                      {studyData.speaker}
                    </span>
                  </div>
                  <div className={styles.keyValueRow}>
                    <span className={styles.keyLabel}>To Whom?</span>
                    <span className={styles.valueText}>
                      {studyData.audience}
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionIcon} aria-hidden="true">
                    👥
                  </span>
                  <h3 className={styles.sectionHeading}>People Mentioned</h3>
                </div>
                <div className={styles.sectionBody}>
                  <div className={styles.tagList}>
                    {studyData.peopleMentioned.map((person) => (
                      <span key={person} className={styles.tagPill}>
                        {person}
                      </span>
                    ))}
                  </div>
                  <div style={{ marginTop: '8px' }}>
                    <Link
                      href="/people"
                      locale={locale}
                      className={styles.scripturePill}
                    >
                      Explore People Directory ↗
                    </Link>
                  </div>
                </div>
              </div>

              <div className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionIcon} aria-hidden="true">
                    📜
                  </span>
                  <h3
                    className={styles.sectionHeading}
                    aria-label="What is happening"
                  >
                    What is Happening?
                  </h3>
                </div>
                <p className={styles.sectionBody}>{studyData.actionSummary}</p>
              </div>

              <div className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionIcon} aria-hidden="true">
                    🗺
                  </span>
                  <h3 className={styles.sectionHeading}>
                    Where is it Happening?
                  </h3>
                </div>
                <div className={styles.sectionBody}>
                  <div className={styles.keyValueRow}>
                    <span className={styles.keyLabel}>Biblical Location</span>
                    <span className={styles.valueText}>
                      {studyData.locationName}
                    </span>
                  </div>
                  <div className={styles.keyValueRow}>
                    <span className={styles.keyLabel}>
                      Modern Geographical Area
                    </span>
                    <span className={styles.valueText}>
                      {studyData.modernLocation}
                    </span>
                  </div>
                  <p style={{ marginTop: '8px' }}>
                    {studyData.geographicalContext}
                  </p>
                  {chapterPlaces.length > 0 && (
                    <div
                      className={styles.tagList}
                      style={{ marginTop: '8px' }}
                    >
                      {chapterPlaces.map((pl) => (
                        <Link
                          key={pl.id}
                          href="/geography"
                          locale={locale}
                          className={styles.scripturePill}
                        >
                          {pl.name} ({pl.lat}°, {pl.lon}°)
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionIcon} aria-hidden="true">
                    ⏳
                  </span>
                  <h3 className={styles.sectionHeading}>
                    Historical Period &amp; Timeline
                  </h3>
                </div>
                <div className={styles.sectionBody}>
                  <div className={styles.keyValueRow}>
                    <span className={styles.keyLabel}>Historical Era</span>
                    <span className={styles.valueText}>
                      {studyData.historicalPeriod}
                    </span>
                  </div>
                  <div className={styles.keyValueRow}>
                    <span className={styles.keyLabel}>
                      Approximate Chronology
                    </span>
                    <span className={styles.valueText}>
                      {studyData.timelineDate}
                    </span>
                  </div>
                  <Link
                    href="/timeline"
                    locale={locale}
                    className={styles.scripturePill}
                  >
                    Open Timeline Clarity ↗
                  </Link>
                </div>
              </div>

              <div className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionIcon} aria-hidden="true">
                    🌳
                  </span>
                  <h3 className={styles.sectionHeading}>
                    Genealogy Connections (వంశావళి)
                  </h3>
                </div>
                <p className={styles.sectionBody}>
                  {studyData.genealogyConnections}
                </p>
                <div style={{ marginTop: '8px' }}>
                  <Link
                    href="/vamsavali"
                    locale={locale}
                    className={styles.scripturePill}
                  >
                    Open Genealogy Explorer ↗
                  </Link>
                </div>
              </div>

              <div className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionIcon} aria-hidden="true">
                    📖
                  </span>
                  <h3 className={styles.sectionHeading}>
                    Related Chapters &amp; Passages
                  </h3>
                </div>
                <div
                  className={styles.sectionBody}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  {studyData.relatedPassages.map((item) => (
                    <div
                      key={item.ref}
                      style={{ display: 'flex', flexDirection: 'column' }}
                    >
                      <span className={styles.scripturePill}>
                        <span>{item.ref}</span>
                        <span>↗</span>
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          color: 'var(--color-text-secondary)',
                          marginTop: '2px',
                        }}
                      >
                        {item.note}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {panelTab === 'culture' && (
            <>
              {cultureItems.map((c) => (
                <div key={c.id} className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <span className={styles.sectionIcon} aria-hidden="true">
                      🏺
                    </span>
                    <h3 className={styles.sectionHeading}>{c.title}</h3>
                  </div>
                  <div className={styles.keyLabel}>
                    {c.era} · {c.category}
                  </div>
                  <p className={styles.sectionBody}>{c.summary}</p>
                  <p
                    className={styles.sectionBody}
                    style={{ marginTop: '6px' }}
                  >
                    <strong>Why it illuminates the text:</strong>{' '}
                    {c.whyItMattersInReading}
                  </p>
                  <div className={styles.tagList}>
                    {c.keyRefs.map((r) => (
                      <span key={r.ref} className={styles.tagPill}>
                        {r.ref}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              <Link
                href="/culture"
                locale={locale}
                className={styles.scripturePill}
              >
                Browse Full Culture &amp; Customs Hub ↗
              </Link>
            </>
          )}

          {panelTab === 'history' && (
            <>
              {historyItems.map((h) => (
                <div key={h.id} className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <span className={styles.sectionIcon} aria-hidden="true">
                      🏛
                    </span>
                    <h3 className={styles.sectionHeading}>
                      {h.empireOrPeriod}
                    </h3>
                  </div>
                  <div className={styles.keyLabel}>{h.approxSpan}</div>
                  <p className={styles.sectionBody}>
                    <strong>Key Figures:</strong> {h.rulerOrKeyFigures}
                  </p>
                  <p
                    className={styles.sectionBody}
                    style={{ marginTop: '6px' }}
                  >
                    <strong>Archaeological Witness:</strong>{' '}
                    {h.archaeologicalWitness}
                  </p>
                  <p
                    className={styles.sectionBody}
                    style={{ marginTop: '6px' }}
                  >
                    {h.scriptureContext}
                  </p>
                  <p
                    className={styles.sectionBody}
                    style={{
                      marginTop: '6px',
                      opacity: 0.85,
                      fontStyle: 'italic',
                    }}
                  >
                    {h.scholarlyNote}
                  </p>
                </div>
              ))}
              <Link
                href="/timeline"
                locale={locale}
                className={styles.scripturePill}
              >
                Open Timeline &amp; Historical Clarity ↗
              </Link>
            </>
          )}
        </div>

        <div className={styles.swipeHint}>
          Swipe left ◂ or tap ✕ to return to Scripture reading
        </div>
      </div>
    </div>,
    document.body,
  );
}
