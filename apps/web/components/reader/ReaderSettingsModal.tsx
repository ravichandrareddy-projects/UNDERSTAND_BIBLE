'use client';

import { useEffect, useState } from 'react';
import { Link } from '../../i18n/navigation';
import type { ReaderPreferences } from '../../data/bible/types';
import { applyThemeWithTransition } from '../../lib/theme/themeTransition';
import styles from './ReaderSettingsModal.module.css';

export interface ReaderSettingsToolActions {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  isCurrentChapterCompleted: boolean;
  onToggleCompleted: () => void;
  isParallel: boolean;
  onToggleParallel: () => void;
  isAudioOpen: boolean;
  onToggleAudio: () => void;
  crossRefCount: number;
  onOpenRefs: () => void;
  onOpenWordStudy: () => void;
  isAutoScrolling: boolean;
  onToggleAutoScroll: () => void;
  onOpenContext: () => void;
  vamsavaliLabel: string;
  onOpenVamsavali: () => void;
  focusEnabled: boolean;
  focusWpm: number;
  onToggleFocus: () => void;
  onOpenVoiceNav: () => void;
}

interface ReaderSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: ReaderPreferences;
  onUpdate: (partial: Partial<ReaderPreferences>) => void;
  tools?: ReaderSettingsToolActions;
}

export function ReaderSettingsModal({
  isOpen,
  onClose,
  preferences,
  onUpdate,
  tools,
}: ReaderSettingsModalProps) {
  const [activeTheme, setActiveTheme] = useState<'light' | 'dark' | 'glass'>(
    'light',
  );

  useEffect(() => {
    const syncTheme = () => {
      const current = document.documentElement.getAttribute('data-theme');
      if (current === 'dark' || current === 'glass') {
        setActiveTheme(current);
      } else {
        setActiveTheme('light');
      }
    };
    syncTheme();
    window.addEventListener('ub-theme-change', syncTheme);
    return () => window.removeEventListener('ub-theme-change', syncTheme);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSelectTheme = (nextTheme: 'light' | 'dark' | 'glass') => {
    setActiveTheme(nextTheme);
    try {
      localStorage.setItem('understand_bible_ui_theme', nextTheme);
    } catch {
      // Ignore storage errors
    }
    applyThemeWithTransition(nextTheme);
  };

  if (!isOpen) return null;

  return (
    <div
      className={styles.overlay}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 id="settings-title" className={styles.title}>
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="#C5A15A"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span>Reader Settings &amp; Study Tools</span>
          </h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close settings"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className={styles.body}>
          {tools && (
            <div className={styles.settingGroup}>
              <div className={styles.labelRow}>
                <span>Study Tools &amp; Reading Mode</span>
                <button
                  type="button"
                  className={`${styles.inlinePillBtn} ${tools.isFullscreen ? styles.inlinePillBtnActive : ''}`}
                  onClick={() => {
                    tools.onToggleFullscreen();
                    onClose();
                  }}
                >
                  {tools.isFullscreen ? '✕ Exit Full Screen' : '⛶ Full Screen'}
                </button>
              </div>
              <div className={styles.toolsGrid}>
                <button
                  type="button"
                  className={`${styles.toolGridBtn} ${tools.isCurrentChapterCompleted ? styles.toolGridBtnActive : ''}`}
                  onClick={() => {
                    tools.onToggleCompleted();
                    onClose();
                  }}
                >
                  <span>
                    {tools.isCurrentChapterCompleted
                      ? '✓ Completed'
                      : '○ Complete'}
                  </span>
                </button>
                <button
                  type="button"
                  className={`${styles.toolGridBtn} ${tools.isParallel ? styles.toolGridBtnActive : ''}`}
                  onClick={() => {
                    tools.onToggleParallel();
                    onClose();
                  }}
                >
                  <span>Parallel View</span>
                </button>
                <button
                  type="button"
                  className={`${styles.toolGridBtn} ${tools.isAudioOpen ? styles.toolGridBtnActive : ''}`}
                  onClick={() => {
                    tools.onToggleAudio();
                    onClose();
                  }}
                >
                  <span>Audio Bible</span>
                </button>
                <button
                  type="button"
                  className={styles.toolGridBtn}
                  onClick={() => {
                    onClose();
                    tools.onOpenRefs();
                  }}
                >
                  <span>
                    Refs{tools.crossRefCount ? ` (${tools.crossRefCount})` : ''}
                  </span>
                </button>
                <button
                  type="button"
                  className={styles.toolGridBtn}
                  onClick={() => {
                    onClose();
                    tools.onOpenWordStudy();
                  }}
                >
                  <span>Word Study</span>
                </button>
                <button
                  type="button"
                  className={`${styles.toolGridBtn} ${tools.isAutoScrolling ? styles.toolGridBtnActive : ''}`}
                  onClick={() => {
                    tools.onToggleAutoScroll();
                    onClose();
                  }}
                >
                  <span>
                    {tools.isAutoScrolling ? 'Pause Scroll' : 'Auto-Scroll'}
                  </span>
                </button>
                <button
                  type="button"
                  className={styles.toolGridBtn}
                  onClick={() => {
                    onClose();
                    tools.onOpenContext();
                  }}
                >
                  <span>Context (9D)</span>
                </button>
                <button
                  type="button"
                  data-testid="reader-vamsavali-btn"
                  className={styles.toolGridBtn}
                  onClick={() => {
                    onClose();
                    tools.onOpenVamsavali();
                  }}
                >
                  <span>{tools.vamsavaliLabel}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.toolGridBtn} ${tools.focusEnabled ? styles.toolGridBtnActive : ''}`}
                  onClick={() => {
                    onClose();
                    tools.onToggleFocus();
                  }}
                >
                  <span>
                    {tools.focusEnabled
                      ? `Focus (${tools.focusWpm} WPM)`
                      : 'Adaptive Focus'}
                  </span>
                </button>
                <button
                  type="button"
                  className={styles.toolGridBtn}
                  onClick={() => {
                    onClose();
                    tools.onOpenVoiceNav();
                  }}
                >
                  <span>Voice Nav</span>
                </button>
              </div>
            </div>
          )}

          {/* Theme Switcher */}
          <div className={styles.settingGroup}>
            <div className={styles.labelRow}>
              <span>Theme</span>
              <span className={styles.valueTag}>{activeTheme}</span>
            </div>
            <div className={styles.buttonRow}>
              {(
                [
                  { id: 'light', label: 'Normal' },
                  { id: 'dark', label: 'Dark' },
                  { id: 'glass', label: 'Liquid Glass' },
                ] as const
              ).map((themeOpt) => (
                <button
                  key={themeOpt.id}
                  type="button"
                  className={`${styles.optionBtn} ${activeTheme === themeOpt.id ? styles.optionBtnActive : ''}`}
                  onClick={() => handleSelectTheme(themeOpt.id)}
                >
                  {themeOpt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 1. Font Size / Zoom */}
          <div className={styles.settingGroup}>
            <div className={styles.labelRow}>
              <span>Scripture Font Size</span>
              <span className={styles.valueTag}>{preferences.fontSize}px</span>
            </div>
            <div className={styles.sliderRow}>
              <button
                type="button"
                className={styles.sliderBtn}
                onClick={() =>
                  onUpdate({ fontSize: Math.max(14, preferences.fontSize - 2) })
                }
                aria-label="Decrease font size"
              >
                A-
              </button>
              <input
                type="range"
                min="14"
                max="28"
                step="1"
                value={preferences.fontSize}
                onChange={(e) => onUpdate({ fontSize: Number(e.target.value) })}
                className={styles.slider}
                aria-label="Font size slider"
              />
              <button
                type="button"
                className={styles.sliderBtn}
                onClick={() =>
                  onUpdate({ fontSize: Math.min(28, preferences.fontSize + 2) })
                }
                aria-label="Increase font size"
              >
                A+
              </button>
            </div>
          </div>

          {/* 2. Line Spacing */}
          <div className={styles.settingGroup}>
            <div className={styles.labelRow}>
              <span>Line Spacing</span>
              <span className={styles.valueTag}>{preferences.lineSpacing}</span>
            </div>
            <div className={styles.buttonRow}>
              {[
                { label: 'Compact (1.5)', value: 1.5 },
                { label: 'Normal (1.8)', value: 1.8 },
                { label: 'Relaxed (2.2)', value: 2.2 },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`${styles.optionBtn} ${preferences.lineSpacing === item.value ? styles.optionBtnActive : ''}`}
                  onClick={() => onUpdate({ lineSpacing: item.value })}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Typography Family */}
          <div className={styles.settingGroup}>
            <div className={styles.labelRow}>
              <span>Scripture Typeface</span>
            </div>
            <div className={styles.buttonRow}>
              <button
                type="button"
                className={`${styles.optionBtn} ${preferences.fontFamily === 'serif' ? styles.optionBtnActive : ''}`}
                style={{ fontFamily: 'var(--font-serif)', fontSize: '15px' }}
                onClick={() => onUpdate({ fontFamily: 'serif' })}
              >
                Serif (Noto / Garamond)
              </button>
              <button
                type="button"
                className={`${styles.optionBtn} ${preferences.fontFamily === 'sans' ? styles.optionBtnActive : ''}`}
                style={{ fontFamily: 'var(--font-sans)', fontSize: '14px' }}
                onClick={() => onUpdate({ fontFamily: 'sans' })}
              >
                Sans-Serif (Clean)
              </button>
            </div>
          </div>

          {/* 4. Verse Numbers Style */}
          <div className={styles.settingGroup}>
            <div className={styles.labelRow}>
              <span>Verse Numbers</span>
            </div>
            <div className={styles.buttonRow}>
              {(['superscript', 'inline', 'hidden'] as const).map((style) => (
                <button
                  key={style}
                  type="button"
                  className={`${styles.optionBtn} ${preferences.verseNumbers === style ? styles.optionBtnActive : ''}`}
                  onClick={() => onUpdate({ verseNumbers: style })}
                >
                  {style.charAt(0).toUpperCase() + style.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* 5. Verses per Reading Batch */}
          <div className={styles.settingGroup}>
            <div className={styles.labelRow}>
              <span>Verses per Batch</span>
              <span className={styles.valueTag}>
                {preferences.batchSize === 999
                  ? 'All Chapter'
                  : `${preferences.batchSize || 3} verses`}
              </span>
            </div>
            <div className={styles.buttonRow}>
              {[
                { label: '3 (Default)', value: 3 },
                { label: '5 Verses', value: 5 },
                { label: '10 Verses', value: 10 },
                { label: 'All Chapter', value: 999 },
              ].map((batch) => (
                <button
                  key={batch.value}
                  type="button"
                  className={`${styles.optionBtn} ${(preferences.batchSize || 3) === batch.value ? styles.optionBtnActive : ''}`}
                  onClick={() => onUpdate({ batchSize: batch.value })}
                >
                  {batch.label}
                </button>
              ))}
            </div>
          </div>

          {/* 5. Parallel Synced Scrolling */}
          <div className={styles.toggleRow}>
            <div>
              <div className={styles.toggleLabel}>Link Parallel Scrolling</div>
              <div className={styles.toggleDesc}>
                Keep both translation columns synchronized while scrolling
              </div>
            </div>
            <input
              type="checkbox"
              checked={preferences.linkScrolling}
              onChange={(e) => onUpdate({ linkScrolling: e.target.checked })}
              style={{
                width: '18px',
                height: '18px',
                accentColor: '#183D32',
                cursor: 'pointer',
              }}
            />
          </div>

          {/* 6. Page Loading Animation Style */}
          <div className={styles.settingGroup}>
            <div className={styles.labelRow}>
              <span>Page Loading Animation</span>
              <span className={styles.valueTag}>
                {preferences.pageAnimationStyle || '3d-turn'}
              </span>
            </div>
            <div className={styles.buttonRow} style={{ flexWrap: 'wrap' }}>
              {(
                [
                  { id: '3d-turn', label: '3D Book Turn' },
                  { id: 'liquid-glass', label: 'Liquid Shimmer' },
                  { id: 'calm', label: 'Calm Fade' },
                  { id: 'instant', label: 'Instant' },
                ] as const
              ).map((anim) => (
                <button
                  key={anim.id}
                  type="button"
                  className={`${styles.optionBtn} ${(preferences.pageAnimationStyle || '3d-turn') === anim.id ? styles.optionBtnActive : ''}`}
                  onClick={() => onUpdate({ pageAnimationStyle: anim.id })}
                >
                  {anim.label}
                </button>
              ))}
            </div>
          </div>

          {/* 7. Hands-Free Auto-Scroll Speed */}
          <div className={styles.settingGroup}>
            <div className={styles.labelRow}>
              <span>Auto-Scroll Teleprompter Speed</span>
              <span className={styles.valueTag}>
                {preferences.autoScrollWpm || 160} WPM
              </span>
            </div>
            <div className={styles.buttonRow}>
              {[
                { label: 'Slow (100)', value: 100 },
                { label: 'Calm (160)', value: 160 },
                { label: 'Brisk (230)', value: 230 },
              ].map((sp) => (
                <button
                  key={sp.value}
                  type="button"
                  className={`${styles.optionBtn} ${(preferences.autoScrollWpm || 160) === sp.value ? styles.optionBtnActive : ''}`}
                  onClick={() => onUpdate({ autoScrollWpm: sp.value })}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.footerLinks}>
            <Link
              href="/settings"
              className={styles.fullSettingsLink}
              onClick={onClose}
            >
              Open Full App Settings →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
