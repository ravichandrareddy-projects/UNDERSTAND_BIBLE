'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CONCORDANCE_ATTRIBUTION,
  STRONGS_LEXICON,
  findLexiconEntriesForWord,
} from '../../data/study/concordanceAndRefs';
import { searchVerifiedScriptureVerses } from '../../data/bible/fixtures';
import styles from './StudySheet.module.css';

interface WordStudySheetProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string | undefined;
  verseText?: string | undefined;
  editionId: string;
  onNavigateToVerse: (bookId: string, chapter: number, verse: number) => void;
}

export function WordStudySheet({
  isOpen,
  onClose,
  initialQuery = 'light',
  verseText,
  editionId,
  onNavigateToVerse,
}: WordStudySheetProps) {
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    if (initialQuery) setQuery(initialQuery);
  }, [initialQuery]);

  const verseKeyWords = useMemo(() => {
    if (!verseText)
      return ['light', 'love', 'spirit', 'word', 'shepherd', 'grace'];
    const rawWords = verseText
      .replace(/[^a-zA-Z\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4);
    const unique: string[] = [];
    for (const w of rawWords) {
      const low = w.toLowerCase();
      if (!unique.includes(low)) unique.push(low);
      if (unique.length >= 12) break;
    }
    return unique;
  }, [verseText]);

  const lexiconMatches = useMemo(() => {
    const found = findLexiconEntriesForWord(query);
    return found.length > 0 ? found : STRONGS_LEXICON.slice(0, 4);
  }, [query]);

  const concordanceHits = useMemo(
    () => searchVerifiedScriptureVerses(query, editionId, 12),
    [query, editionId],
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

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      className={styles.overlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Bible Concordance & Word Study"
    >
      <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <span className={styles.supertag}>
              Concordance &amp; Original Roots
            </span>
            <h2 className={styles.title}>
              Word Study: “{query || 'Select word'}”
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
            aria-label="Close word study"
          >
            ✕
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.card}>
            <span className={styles.supertag}>
              Tap Word from Verse or Search
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search word or Strong's ID (e.g. light, love, G3056)"
              style={{
                padding: '8px 12px',
                borderRadius: '10px',
                border: '1px solid var(--color-border)',
                background: 'var(--color-bg-elevated)',
                color: 'var(--color-text)',
                fontSize: '13px',
              }}
            />
            <div className={styles.wordChips}>
              {verseKeyWords.map((w) => (
                <button
                  key={w}
                  type="button"
                  className={`${styles.wordChip} ${query.toLowerCase() === w ? styles.wordChipActive : ''}`}
                  onClick={() => setQuery(w)}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          {lexiconMatches.map((entry) => (
            <div key={entry.strongsId} className={styles.card}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <strong
                  style={{ fontSize: '17px', fontFamily: 'var(--font-serif)' }}
                >
                  {entry.originalWord} · {entry.transliteration}
                </strong>
                <span className={styles.badge}>
                  {entry.language} · {entry.strongsId}
                </span>
              </div>
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--color-text-secondary)',
                }}
              >
                {entry.partOfSpeech} · Used ~{entry.usageCount} times in
                Scripture
              </div>
              <div style={{ fontSize: '13px', fontWeight: 600 }}>
                Gloss: {entry.gloss}
              </div>
              <p style={{ fontSize: '12.5px', lineHeight: 1.55 }}>
                {entry.definition}
              </p>
              <div className={styles.wordChips}>
                {entry.sampleRefs.map((sr) => (
                  <button
                    key={sr.ref}
                    type="button"
                    className={styles.wordChip}
                    onClick={() => {
                      onNavigateToVerse(sr.bookId, sr.chapter, sr.verse);
                      onClose();
                    }}
                  >
                    Open {sr.ref} ↗
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className={styles.card}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span className={styles.supertag}>
                Exact Occurrences Across Open Text ({concordanceHits.length})
              </span>
            </div>
            {concordanceHits.length === 0 ? (
              <p
                style={{
                  fontSize: '12px',
                  color: 'var(--color-text-secondary)',
                }}
              >
                Try searching words like “light”, “shepherd”, “love”, “spirit”,
                “beginning”, or “faith”.
              </p>
            ) : (
              concordanceHits.map((hit) => (
                <div
                  key={`${hit.bookId}_${hit.chapterNumber}_${hit.verseNumber}`}
                  style={{
                    borderTop: '1px solid var(--color-border-subtle)',
                    paddingTop: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  <button
                    type="button"
                    className={styles.wordChip}
                    style={{ alignSelf: 'flex-start' }}
                    onClick={() => {
                      onNavigateToVerse(
                        hit.bookId,
                        hit.chapterNumber,
                        hit.verseNumber,
                      );
                      onClose();
                    }}
                  >
                    {hit.bookName} {hit.chapterNumber}:{hit.verseNumber} (
                    {hit.editionCode}) ↗
                  </button>
                  <span style={{ fontSize: '12.5px', lineHeight: 1.5 }}>
                    {hit.text}
                  </span>
                </div>
              ))
            )}
          </div>

          <p className={styles.attribNote}>{CONCORDANCE_ATTRIBUTION}</p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
