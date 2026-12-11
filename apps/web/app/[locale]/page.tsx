'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import type { Locale } from '../../i18n/config';

const STORAGE_KEY_ONBOARDING = 'understand_bible_user_onboarding';
const STORAGE_KEY_PREFS = 'understand_bible_reader_prefs';

export default function LocaleRoot() {
  const router = useRouter();
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';

  useEffect(() => {
    let hasOnboarded = false;
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ONBOARDING);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.primaryEditionId === 'string') {
          hasOnboarded = true;
        }
      }
      if (!hasOnboarded) {
        const prefs = localStorage.getItem(STORAGE_KEY_PREFS);
        if (prefs) {
          const parsedPrefs = JSON.parse(prefs);
          if (parsedPrefs && typeof parsedPrefs.primaryEditionId === 'string') {
            hasOnboarded = true;
          }
        }
      }
      if (!hasOnboarded && document.cookie.includes('ub_onboarded=1')) {
        hasOnboarded = true;
      }
    } catch {
      hasOnboarded = false;
    }

    if (hasOnboarded) {
      router.replace(`/${locale}/today`);
    } else {
      router.replace(`/${locale}/onboarding`);
    }
  }, [locale, router]);

  return (
    <div
      aria-busy="true"
      aria-label="Preparing Understand Bible"
      style={{
        minHeight: '100dvh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        background:
          'radial-gradient(ellipse 80% 60% at 50% 40%, #133429 0%, #070d0b 55%, #030504 100%)',
        color: '#f4d898',
        fontFamily: 'var(--font-serif)',
        fontSize: '1.25rem',
        fontWeight: 700,
        letterSpacing: '0.16em',
      }}
    >
      <div>UNDERSTAND BIBLE</div>
    </div>
  );
}
