'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  getCommentariesForChapter,
  getInterpretationsForChapter,
  getTeachingOutlineForChapter,
  SCRIPTURE_INTERPRETATIONS,
} from '../../data/study/commentariesAndPerspectives';
import { getVideosForChapter } from '../../data/study/cultureHistoryQaVideos';
import { Link } from '../../i18n/navigation';
import type { Locale } from '../../i18n/config';
import styles from './UnderstandDrawer.module.css';

export interface UnderstandDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bookId?: string | undefined;
  bookName: string;
  chapterNumber: number;
  editionCode?: string | undefined;
  locale?: string | undefined;
}

type DrawerTab =
  | 'quick'
  | 'detailed'
  | 'commentaries'
  | 'interpretations'
  | 'teaching'
  | 'videos';

export function UnderstandDrawer(props: UnderstandDrawerProps) {
  const {
    isOpen,
    onClose,
    bookId = 'JHN',
    bookName,
    chapterNumber,
    editionCode = 'WEB',
  } = props;
  const locale = (props.locale as Locale) || 'en';
  const [activeTab, setActiveTab] = useState<DrawerTab>('quick');
  const [copiedHandout, setCopiedHandout] = useState(false);

  const commentaries = useMemo(
    () => getCommentariesForChapter(bookId, chapterNumber),
    [bookId, chapterNumber],
  );
  const interpretations = useMemo(() => {
    const exact = getInterpretationsForChapter(bookId, chapterNumber);
    return exact.length > 0 ? exact : SCRIPTURE_INTERPRETATIONS.slice(0, 2);
  }, [bookId, chapterNumber]);
  const teaching = useMemo(
    () => getTeachingOutlineForChapter(bookId, chapterNumber, bookName),
    [bookId, chapterNumber, bookName],
  );
  const videos = useMemo(() => getVideosForChapter(bookId), [bookId]);

  const handleCopyTeachingMarkdown = async () => {
    const lines = [
      `# ${teaching.title} (${bookName} ${chapterNumber})`,
      '',
      `**Big Idea:** ${teaching.bigIdea}`,
      '',
      '## Teaching Movements',
      ...teaching.movements.map(
        (m) => `- **${m.heading}** (${m.verseRef}): ${m.teachingNote}`,
      ),
      '',
      `**Historical & Textual Caution:** ${teaching.historicalCaution}`,
      '',
      '## Group Discussion Questions',
      ...teaching.discussionQuestions.map((q, idx) => `${idx + 1}. ${q}`),
      '',
      `**Prayer Focus:** ${teaching.prayerFocus}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedHandout(true);
      setTimeout(() => setCopiedHandout(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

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

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      className={styles.drawerBackdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Understand ${bookName} Chapter ${chapterNumber}`}
      data-testid="understand-drawer"
    >
      <div
        className={styles.drawer}
        onClick={(e) => e.stopPropagation()}
        data-book-id={bookId}
      >
        <div className={styles.drawerHeader}>
          <div className={styles.headerTitleArea}>
            <span className={styles.headerSupertag}>
              Chapter UNDERSTAND Experience ({editionCode})
            </span>
            <h2 className={styles.headerTitle}>
              {bookName} {chapterNumber}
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
            aria-label="Close assistant"
          >
            ✕
          </button>
        </div>

        <div className={styles.rereadCallout}>
          <strong>Reflective Reading Principle:</strong> If a passage feels
          difficult, take a quiet moment to slowly re-read the chapter once more
          in its broader context before turning to analysis.
        </div>

        {/* Multi-Perspective Study Tabs */}
        <div className={styles.tabsRow} role="tablist">
          {(
            [
              { id: 'quick', label: 'Quick Summary' },
              { id: 'detailed', label: 'Detailed' },
              { id: 'commentaries', label: 'Commentaries' },
              { id: 'interpretations', label: 'Interpretations' },
              { id: 'teaching', label: 'Teaching Points' },
              { id: 'videos', label: 'Videos' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              className={`${styles.tabBtn} ${activeTab === t.id ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab(t.id)}
              role="tab"
              aria-selected={activeTab === t.id}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className={styles.drawerContent}>
          {activeTab === 'quick' && (
            <>
              <div className={styles.devBadge}>
                Verified Theological &amp; Teaching Study Fixtures
              </div>
              <div className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionIcon} aria-hidden="true">
                    💡
                  </span>
                  <h3 className={styles.sectionHeading}>
                    Key Chapter Takeaways
                  </h3>
                </div>
                <ul className={styles.bulletList}>
                  {teaching.movements.map((m) => (
                    <li key={m.heading}>
                      <strong>{m.heading}:</strong> {m.teachingNote}
                      <span className={styles.citationAnchor}>
                        {m.verseRef}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {activeTab === 'detailed' && (
            <>
              <div className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionIcon} aria-hidden="true">
                    📜
                  </span>
                  <h3 className={styles.sectionHeading}>Chapter Big Idea</h3>
                </div>
                <p style={{ fontSize: 'var(--text-xs)', lineHeight: 1.6 }}>
                  {teaching.bigIdea}
                </p>
              </div>
              <div className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <span className={styles.sectionIcon} aria-hidden="true">
                    🏛
                  </span>
                  <h3 className={styles.sectionHeading}>
                    Interpretation Guardrail
                  </h3>
                </div>
                <p style={{ fontSize: 'var(--text-xs)', lineHeight: 1.6 }}>
                  {teaching.historicalCaution}
                </p>
              </div>
            </>
          )}

          {activeTab === 'commentaries' && (
            <>
              <div className={styles.devBadge}>
                Historic Public-Domain Commentaries (Strictly Attributed)
              </div>
              {commentaries.map((c) => (
                <div key={c.id} className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <span className={styles.sectionIcon} aria-hidden="true">
                      📚
                    </span>
                    <h3 className={styles.sectionHeading}>{c.author}</h3>
                  </div>
                  <div
                    style={{
                      fontSize: '11px',
                      color: 'var(--color-accent)',
                      fontWeight: 700,
                      marginBottom: '6px',
                    }}
                  >
                    {c.workTitle} · {c.tradition} · {c.verseRange}
                  </div>
                  <p style={{ fontSize: 'var(--text-xs)', lineHeight: 1.6 }}>
                    “{c.excerpt}”
                  </p>
                  <div
                    style={{
                      marginTop: '8px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                    }}
                  >
                    Takeaway: {c.takeaway}
                  </div>
                </div>
              ))}
              <Link
                href="/commentaries"
                locale={locale}
                className={styles.citationAnchor}
              >
                Browse Full Commentary Library ↗
              </Link>
            </>
          )}

          {activeTab === 'interpretations' && (
            <>
              <div className={styles.devBadge}>
                Views Differ — Multi-Tradition Comparison of 1 Scripture
              </div>
              {interpretations.map((item) => (
                <div key={item.id} className={styles.sectionCard}>
                  <div className={styles.sectionHeader}>
                    <span className={styles.sectionIcon} aria-hidden="true">
                      ⚖️
                    </span>
                    <h3 className={styles.sectionHeading}>{item.passageRef}</h3>
                  </div>
                  <p
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      marginBottom: '6px',
                    }}
                  >
                    {item.question}
                  </p>
                  <p
                    style={{
                      fontSize: '11.5px',
                      opacity: 0.9,
                      marginBottom: '10px',
                    }}
                  >
                    <strong>Shared Agreement:</strong>{' '}
                    {item.sharedCoreAgreement}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    {item.views.map((v) => (
                      <div
                        key={v.tradition}
                        style={{
                          borderLeft: '3px solid var(--color-accent)',
                          paddingLeft: '8px',
                          fontSize: '11.5px',
                          lineHeight: 1.5,
                        }}
                      >
                        <strong>{v.tradition}:</strong> {v.summary}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <Link
                href="/perspectives"
                locale={locale}
                className={styles.citationAnchor}
              >
                Open Full Multi-Interpretations Explorer ↗
              </Link>
            </>
          )}

          {activeTab === 'teaching' && (
            <>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={styles.actionPill}
                  onClick={handleCopyTeachingMarkdown}
                >
                  {copiedHandout
                    ? '✓ Copied Study Handout'
                    : '📋 Copy Teacher Outline'}
                </button>
                <button
                  type="button"
                  className={styles.actionPill}
                  onClick={() => window.print()}
                >
                  🖨 Print Study Sheet
                </button>
              </div>
              <div className={styles.sectionCard}>
                <h3 className={styles.sectionHeading}>{teaching.title}</h3>
                <p
                  style={{
                    fontSize: '12px',
                    marginTop: '6px',
                    lineHeight: 1.55,
                  }}
                >
                  <strong>Core Thesis:</strong> {teaching.bigIdea}
                </p>
              </div>
              <div className={styles.sectionCard}>
                <h3 className={styles.sectionHeading}>Small-Group Questions</h3>
                <ul className={styles.bulletList} style={{ marginTop: '6px' }}>
                  {teaching.discussionQuestions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>
              <div className={styles.sectionCard}>
                <h3 className={styles.sectionHeading}>Prayer Focus</h3>
                <p style={{ fontSize: '12px', marginTop: '4px' }}>
                  {teaching.prayerFocus}
                </p>
              </div>
            </>
          )}

          {activeTab === 'videos' && (
            <>
              <div className={styles.devBadge}>
                Curated Bible Study Videos (Editorial Directory)
              </div>
              {videos.map((vid) => (
                <div key={vid.id} className={styles.sectionCard}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <strong style={{ fontSize: '12.5px' }}>{vid.title}</strong>
                    <span className={styles.citationAnchor}>
                      {vid.languageLabel}
                    </span>
                  </div>
                  <div
                    style={{ fontSize: '11px', opacity: 0.8, marginTop: '4px' }}
                  >
                    {vid.channelName} · {vid.style} · {vid.durationLabel}
                  </div>
                  <p
                    style={{
                      fontSize: '11.5px',
                      marginTop: '6px',
                      lineHeight: 1.5,
                    }}
                  >
                    {vid.summary}
                  </p>
                  <div style={{ marginTop: '8px' }}>
                    <a
                      href={vid.externalSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.actionPill}
                      style={{ textDecoration: 'none' }}
                    >
                      ▶ Watch Bible Study Video ↗
                    </a>
                  </div>
                </div>
              ))}
              <Link
                href="/videos"
                locale={locale}
                className={styles.citationAnchor}
              >
                Open Full Curated Video Directory ↗
              </Link>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
