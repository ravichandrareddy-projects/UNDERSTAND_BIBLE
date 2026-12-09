'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import type { Locale } from '../../i18n/config';

const STORAGE_KEY_ONBOARDING = 'understand_bible_user_onboarding';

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
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(ellipse 80% 60% at 50% 40%, #0f2a20 0%, #070d0b 55%, #030504 100%)',
        color: '#c5a15a',
        fontFamily: 'var(--font-serif)',
        fontSize: '1.15rem',
        letterSpacing: '0.12em',
      }}
    >
      UNDERSTAND BIBLE
    </div>
  );
}
