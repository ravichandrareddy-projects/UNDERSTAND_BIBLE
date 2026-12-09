'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { Link } from '../../../i18n/navigation';
import { locales, localeNames } from '../../../i18n/config';
import type { Locale } from '../../../i18n/config';
import { getEdition } from '../../../data/bible/editions';
import type { PageAnimationStyle } from '../../../data/bible/types';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import {
  applyPaletteWithTransition,
  applyThemeWithTransition,
  type AppThemeMode,
} from '../../../lib/theme/themeTransition';
import styles from '../../../components/pages/pages.module.css';

export default function SettingsPage() {
  const t = useTranslations('settings');
  const tStudyUi = useTranslations('studyUi');
  const tNav = useTranslations('nav');
  const tStudyPages = useTranslations('studyPages');
  const params = useParams();
  const router = useRouter();
  const currentLocale = (params?.locale as Locale) ?? 'en';

  const [activeTheme, setActiveTheme] = useState<AppThemeMode>('light');
  const [activePalette, setActivePalette] = useState<'sacred' | 'heritage'>(
    'sacred',
  );
  const [traditionLabel, setTraditionLabel] = useState<string>(
    'Protestant (66 books)',
  );
  const [primaryEditionLabel, setPrimaryEditionLabel] = useState<string>(
    'World English Bible (WEB)',
  );
  const [fontFamily, setFontFamily] = useState<'serif' | 'sans'>('serif');
  const [pageAnimStyle, setPageAnimStyle] =
    useState<PageAnimationStyle>('3d-turn');

  useEffect(() => {
    const syncState = () => {
      try {
        const savedTheme =
          localStorage.getItem('understand_bible_ui_theme') ||
          document.documentElement.getAttribute('data-theme');
        if (
          savedTheme === 'light' ||
          savedTheme === 'glass' ||
          savedTheme === 'dark' ||
          savedTheme === 'sepia'
        ) {
          setActiveTheme(savedTheme);
          document.documentElement.setAttribute('data-theme', savedTheme);
        }

        const savedPalette = localStorage.getItem(
          'understand_bible_ui_palette',
        );
        if (savedPalette === 'sacred' || savedPalette === 'heritage') {
          setActivePalette(savedPalette);
          document.documentElement.setAttribute('data-palette', savedPalette);
        }

        const onbRaw = localStorage.getItem('understand_bible_user_onboarding');
        if (onbRaw) {
          const onb = JSON.parse(onbRaw);
          if (onb.tradition) {
            const cap =
              onb.tradition.charAt(0).toUpperCase() + onb.tradition.slice(1);
            const count =
              onb.tradition === 'catholic' ? '73 books' : '66 books';
            setTraditionLabel(`${cap} (${count})`);
          }
          if (onb.primaryEditionId) {
            const ed = getEdition(onb.primaryEditionId);
            setPrimaryEditionLabel(`${ed.name} (${ed.code})`);
          }
        }

        const prefsRaw = localStorage.getItem('understand_bible_reader_prefs');
        if (prefsRaw) {
          const prefs = JSON.parse(prefsRaw);
          if (prefs.fontFamily === 'sans' || prefs.fontFamily === 'serif') {
            setFontFamily(prefs.fontFamily);
          }
          if (prefs.pageAnimationStyle) {
            setPageAnimStyle(prefs.pageAnimationStyle);
          }
        }
      } catch {
        // Ignore storage errors
      }
    };

    syncState();
    window.addEventListener('ub-theme-change', syncState);
    return () => window.removeEventListener('ub-theme-change', syncState);
  }, []);

  const handleThemeChange = (theme: AppThemeMode) => {
    setActiveTheme(theme);
    applyThemeWithTransition(theme);
  };

  const handlePaletteChange = (palette: 'sacred' | 'heritage') => {
    setActivePalette(palette);
    applyPaletteWithTransition(palette);
  };

  const handleFontChange = (font: 'serif' | 'sans') => {
    setFontFamily(font);
    try {
      const existing = localStorage.getItem('understand_bible_reader_prefs');
      const parsed = existing ? JSON.parse(existing) : {};
      localStorage.setItem(
        'understand_bible_reader_prefs',
        JSON.stringify({ ...parsed, fontFamily: font }),
      );
    } catch {
      // Ignore
    }
  };

  const handleAnimationChange = (style: PageAnimationStyle) => {
    setPageAnimStyle(style);
    try {
      const existing = localStorage.getItem('understand_bible_reader_prefs');
      const parsed = existing ? JSON.parse(existing) : {};
      localStorage.setItem(
        'understand_bible_reader_prefs',
        JSON.stringify({ ...parsed, pageAnimationStyle: style }),
      );
    } catch {
      // Ignore
    }
  };

  const handleResetAll = () => {
    try {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith('understand_bible_')) {
          localStorage.removeItem(k);
        }
      });
    } catch {
      // Ignore
    }
    document.documentElement.setAttribute('data-theme', 'light');
    document.documentElement.setAttribute('data-palette', 'sacred');
    router.push(`/${currentLocale}/onboarding`);
  };

  return (
    <>
      <PageHeader title={t('title')} />
      <PageContent>
        <div style={{ maxWidth: '34rem' }}>
          {/* Language Selection */}
          <div className={styles.settingGroup}>
            <div className={styles.settingLabel}>{t('language')}</div>
            <div
              style={{
                display: 'flex',
                gap: 'var(--space-2)',
                marginBlockStart: 'var(--space-2)',
                flexWrap: 'wrap',
              }}
            >
              {locales.map((loc) => (
                <Link
                  key={loc}
                  href="/settings"
                  locale={loc}
                  style={{ textDecoration: 'none' }}
                >
                  <div
                    className={`${styles.themeBtn} ${loc === currentLocale ? styles.themeBtnActive : ''}`}
                  >
                    {localeNames[loc]}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Color Palette Switcher */}
          <div className={styles.settingGroup}>
            <div className={styles.settingLabel}>
              {tStudyUi('colorPaletteLabel')}
            </div>
            <p
              style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-text-secondary)',
                marginBlockEnd: 'var(--space-2)',
              }}
            >
              {tStudyUi('colorPaletteDesc')}
            </p>
            <div className={styles.themeButtons}>
              <button
                type="button"
                className={`${styles.themeBtn} ${activePalette === 'sacred' ? styles.themeBtnActive : ''}`}
                onClick={() => handlePaletteChange('sacred')}
              >
                {tStudyUi('sacredLabel')}
              </button>
              <button
                type="button"
                className={`${styles.themeBtn} ${activePalette === 'heritage' ? styles.themeBtnActive : ''}`}
                onClick={() => handlePaletteChange('heritage')}
              >
                {tStudyUi('heritageLabel')}
              </button>
            </div>
          </div>

          {/* Theme Mode (Default Light / 2nd Signature Liquid Glass / Dark / Sepia) */}
          <div className={styles.settingGroup}>
            <div className={styles.settingLabel}>{t('theme')}</div>
            <div className={styles.themeButtons} style={{ flexWrap: 'wrap' }}>
              {(['light', 'glass', 'dark', 'sepia'] as const).map((theme) => (
                <button
                  type="button"
                  key={theme}
                  className={`${styles.themeBtn} ${activeTheme === theme ? styles.themeBtnActive : ''}`}
                  onClick={() => handleThemeChange(theme)}
                >
                  {theme === 'glass' ? `✦ ${t(theme)}` : t(theme)}
                </button>
              ))}
            </div>
          </div>

          {/* Font Selection */}
          <div className={styles.settingGroup}>
            <div className={styles.settingLabel}>{t('font')}</div>
            <div className={styles.themeButtons}>
              <button
                type="button"
                className={`${styles.themeBtn} ${fontFamily === 'serif' ? styles.themeBtnActive : ''}`}
                onClick={() => handleFontChange('serif')}
              >
                {t('serif')}
              </button>
              <button
                type="button"
                className={`${styles.themeBtn} ${fontFamily === 'sans' ? styles.themeBtnActive : ''}`}
                onClick={() => handleFontChange('sans')}
              >
                {t('sansSerif')}
              </button>
            </div>
          </div>

          {/* Page Loading & Transition Animation Style */}
          <div className={styles.settingGroup}>
            <div className={styles.settingLabel}>
              Page Loading Animation Style
            </div>
            <div className={styles.themeButtons} style={{ flexWrap: 'wrap' }}>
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
                  className={`${styles.themeBtn} ${pageAnimStyle === anim.id ? styles.themeBtnActive : ''}`}
                  onClick={() => handleAnimationChange(anim.id)}
                >
                  {anim.label}
                </button>
              ))}
            </div>
          </div>

          {/* Wallpapers & Desktop/Mobile Widget Quick Links */}
          <div className={styles.settingGroup}>
            <div className={styles.settingLabel}>
              Desktop (Tauri) &amp; Mobile Studio Tools
            </div>
            <div
              style={{
                display: 'flex',
                gap: 'var(--space-2)',
                marginBlockStart: 'var(--space-2)',
                flexWrap: 'wrap',
              }}
            >
              <Link
                href="/wallpapers"
                locale={currentLocale}
                style={{ textDecoration: 'none' }}
              >
                <div className={styles.themeBtn}>🖼 {tNav('wallpapers')}</div>
              </Link>
              <Link
                href="/widget"
                locale={currentLocale}
                style={{ textDecoration: 'none' }}
              >
                <div className={styles.themeBtn}>
                  🧩 {tStudyPages('widgetTitle')}
                </div>
              </Link>
              <Link
                href="/library"
                locale={currentLocale}
                style={{ textDecoration: 'none' }}
              >
                <div className={styles.themeBtn}>🏛 {tNav('library')}</div>
              </Link>
            </div>
          </div>

          {/* Tradition & Primary Edition from Onboarding */}
          <div className={styles.settingGroup}>
            <div className={styles.settingLabel}>{t('tradition')}</div>
            <div className={styles.settingValue}>{traditionLabel}</div>
          </div>

          <div className={styles.settingGroup}>
            <div className={styles.settingLabel}>Primary Translation</div>
            <div className={styles.settingValue}>{primaryEditionLabel}</div>
          </div>

          {/* Onboarding Setup & Reset */}
          <div className={styles.settingGroup}>
            <div className={styles.settingLabel}>Setup &amp; Profile</div>
            <p
              style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-text-secondary)',
                marginBlockEnd: 'var(--space-3)',
              }}
            >
              Re-visit the liquid glass onboarding wizard or clear local reading
              state to preview the fresh new-user experience.
            </p>
            <div
              style={{
                display: 'flex',
                gap: 'var(--space-3)',
                flexWrap: 'wrap',
              }}
            >
              <Link
                href="/onboarding"
                locale={currentLocale}
                style={{ textDecoration: 'none' }}
              >
                <div className={`${styles.themeBtn} ${styles.themeBtnActive}`}>
                  Re-run Setup Wizard →
                </div>
              </Link>
              <button
                type="button"
                className={styles.themeBtn}
                onClick={handleResetAll}
              >
                Reset New-User State
              </button>
            </div>
          </div>
        </div>
      </PageContent>
    </>
  );
}
