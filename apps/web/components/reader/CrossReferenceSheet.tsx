'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CROSS_REFERENCE_ATTRIBUTION,
  getCrossRefsForChapter,
} from '../../data/study/concordanceAndRefs';
import { getChapterContent } from '../../data/bible/fixtures';
import styles from './StudySheet.module.css';

interface CrossReferenceSheetProps {
  isOpen: boolean;
  onClose: () => void;
  bookId: string;
  bookName: string;
  chapterNumber: number;
  selectedVerseNumber: number | null;
  editionId: string;
  onNavigateToRef: (bookId: string, chapter: number, verse: number) => void;
}

export function CrossReferenceSheet({
  isOpen,
  onClose,
  bookId,
  bookName,
  chapterNumber,
  selectedVerseNumber,
  editionId,
  onNavigateToRef,
}: CrossReferenceSheetProps) {
  const chapterRefs = useMemo(
    () => getCrossRefsForChapter(bookId, chapterNumber),
    [bookId, chapterNumber],
  );

  const focusedSets = useMemo(() => {
    if (!selectedVerseNumber) return chapterRefs;
    const exact = chapterRefs.filter(
      (s) => s.fromVerse === selectedVerseNumber,
    );
    return exact.length > 0 ? exact : chapterRefs;
  }, [chapterRefs, selectedVerseNumber]);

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
      className={styles.overlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Cross References for ${bookName} ${chapterNumber}`}
    >
      <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <span className={styles.supertag}>Cross-References</span>
            <h2 className={styles.title}>
              {bookName} {chapterNumber}
              {selectedVerseNumber ? `:${selectedVerseNumber}` : ''}
            </h2>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close cross references"
          >
            ✕
          </button>
        </div>

        <div className={styles.body}>
          {focusedSets.length === 0 ? (
            <div className={styles.card}>
              <div className={styles.badge}>Chapter Cross-References</div>
              <p style={{ fontSize: '13px', lineHeight: 1.55 }}>
                Explore connected Scripture links in Genesis 1, Exodus 14, Psalm
                23, Isaiah 53, Matthew 1, John 1 &amp; 3, Romans 8, or 1
                Corinthians 13 — or browse full word connections inside the
                Concordance tab.
              </p>
            </div>
          ) : (
            focusedSets.map((set) => (
              <div
                key={set.fromVerse}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div className={styles.supertag}>
                  From Verse {set.fromVerse}
                </div>
                {set.links.map((link) => {
                  const previewChapter = getChapterContent(
                    link.targetBookId,
                    link.targetChapter,
                    editionId,
                  );
                  const previewVerse = previewChapter.verses.find(
                    (v) => v.verseNumber === link.targetVerse,
                  );

                  return (
                    <div
                      key={`${set.fromVerse}_${link.targetRef}`}
                      className={styles.card}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <strong>{link.targetRef}</strong>
                        <span className={styles.badge}>{link.category}</span>
                      </div>
                      <p
                        style={{
                          fontSize: '12px',
                          color: 'var(--color-text-secondary)',
                        }}
                      >
                        {link.note}
                      </p>
                      {previewVerse &&
                        !previewVerse.text.startsWith(
                          '[Pilot Study Preview]',
                        ) && (
                          <blockquote className={styles.verseQuote}>
                            “{previewVerse.text}”
                          </blockquote>
                        )}
                      <button
                        type="button"
                        className={styles.actionBtn}
                        onClick={() => {
                          onNavigateToRef(
                            link.targetBookId,
                            link.targetChapter,
                            link.targetVerse,
                          );
                          onClose();
                        }}
                      >
                        Jump to {link.targetRef} →
                      </button>
                    </div>
                  );
                })}
              </div>
            ))
          )}

          <p className={styles.attribNote}>{CROSS_REFERENCE_ATTRIBUTION}</p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
