'use client';

import { useEffect, useState } from 'react';
import styles from './StartupSplash.module.css';

// Resets automatically on every browser refresh, Tauri desktop close/reopen, and mobile cold launch,
// while staying true across fast client-side <Link> navigation within the same session.
let hasPlayedRuntimeBootSplash = false;

export function StartupSplash() {
  const [phase, setPhase] = useState<'visible' | 'fading' | 'done'>(() =>
    hasPlayedRuntimeBootSplash ? 'done' : 'visible',
  );

  useEffect(() => {
    if (hasPlayedRuntimeBootSplash || phase === 'done') {
      return;
    }

    const reducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const holdMs = reducedMotion ? 160 : 900;
    const exitMs = reducedMotion ? 120 : 380;

    const fadeTimer = window.setTimeout(() => {
      hasPlayedRuntimeBootSplash = true;
      setPhase('fading');
    }, holdMs);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, holdMs + exitMs);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      className={`${styles.overlay} ${phase === 'fading' ? styles.fadingOut : ''}`}
      role="status"
      aria-label="Opening Understand Bible"
      data-testid="startup-splash"
      onClick={() => {
        hasPlayedRuntimeBootSplash = true;
        setPhase('done');
      }}
    >
      <div className={styles.glowAura} aria-hidden="true" />
      <div className={styles.centerCard}>
        <div className={styles.emblemRing}>
          <svg
            className={styles.emblemSvg}
            viewBox="0 0 64 52"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M32 9C25 4 12 4 4 7V43C12 40 25 40 32 45C39 40 52 40 60 43V7C52 4 39 4 32 9Z"
              stroke="#E5C178"
              strokeWidth="2.8"
              strokeLinejoin="round"
              fill="rgba(24, 61, 50, 0.35)"
            />
            <path d="M32 9V45" stroke="#E5C178" strokeWidth="2.6" />
            <path
              d="M19 16V29M13.5 20.5H24.5"
              stroke="#F7F4EA"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className={styles.brandWordmark}>UNDERSTAND BIBLE</div>
        <div className={styles.versionTag}>
          Holy Scripture · Living Understanding
        </div>
        <div className={styles.loadingTrack} aria-hidden="true">
          <div className={styles.loadingBar} />
        </div>
      </div>
    </div>
  );
}
