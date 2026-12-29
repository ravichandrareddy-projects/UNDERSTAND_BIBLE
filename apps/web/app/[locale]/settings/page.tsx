'use client';

import { useState, useEffect } from 'react';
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
  UI_PALETTE_CATALOG,
  UI_THEME_CATALOG,
  type AppThemeMode,
} from '../../../lib/theme/themeTransition';
import {
  DEFAULT_VOICE_PREFS,
  loadVoicePrefs,
  requestMicPermissionOnce,
  saveVoicePrefs,
  VOICE_PREFS_CHANGE_EVENT,
  type VoiceMicMode,
  type VoicePrefs,
} from '../../../lib/audio/voicePrefs';
import { isTauriNative } from '../../../lib/platform/tauriBridge';
import styles from '../../../components/pages/pages.module.css';

type SettingsSectionId =
  | 'language'
  | 'palette'
  | 'theme'
  | 'reading'
  | 'voice'
  | 'desktop'
  | 'profile';

const SETTINGS_SECTIONS: Array<{
  id: SettingsSectionId;
  icon: string;
  label: string;
  summary: string;
}> = [
  {
    id: 'language',
    icon: '🌐',
    label: 'Language',
    summary: 'Interface language (20 locales)',
  },
  {
    id: 'palette',
    icon: '🎨',
    label: 'Color Palette',
    summary: 'Sacred & Elegant or Heritage',
  },
  {
    id: 'theme',
    icon: '✨',
    label: 'Theme',
    summary: 'Daylight paper & evening glass',
  },
  {
    id: 'reading',
    icon: 'Aa',
    label: 'Font & Animation',
    summary: 'Scripture font & page turns',
  },
  {
    id: 'voice',
    icon: '🎙',
    label: 'Voice Navigation',
    summary: '1-time mic setup & auto-listen',
  },
  {
    id: 'desktop',
    icon: '💻',
    label: 'Desktop & Tools',
    summary: 'Windows app, wallpapers & widget',
  },
  {
    id: 'profile',
    icon: '📖',
    label: 'Bible & Setup',
    summary: 'Tradition, edition & reset',
  },
];

export default function SettingsPage() {
  const params = useParams();
  const router = useRouter();
  const currentLocale = (params?.locale as Locale) ?? 'en';

  const [activeSection, setActiveSection] =
    useState<SettingsSectionId>('language');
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
  const [voicePrefs, setVoicePrefs] = useState<VoicePrefs>(DEFAULT_VOICE_PREFS);
  const [micStatusMsg, setMicStatusMsg] = useState<string | null>(null);
  const [runningInTauri, setRunningInTauri] = useState(
    process.env.NEXT_PUBLIC_IS_TAURI === '1',
  );

  useEffect(() => {
    setRunningInTauri(
      process.env.NEXT_PUBLIC_IS_TAURI === '1' || isTauriNative(),
    );
  }, []);

  useEffect(() => {
    const syncVoice = () => setVoicePrefs(loadVoicePrefs());
    syncVoice();
    window.addEventListener(VOICE_PREFS_CHANGE_EVENT, syncVoice);
    return () =>
      window.removeEventListener(VOICE_PREFS_CHANGE_EVENT, syncVoice);
  }, []);

  useEffect(() => {
    const syncState = () => {
      try {
        const savedTheme =
          localStorage.getItem('understand_bible_ui_theme') ||
          document.documentElement.getAttribute('data-theme');
        if (UI_THEME_CATALOG.some((item) => item.id === savedTheme)) {
          setActiveTheme(savedTheme as AppThemeMode);
          document.documentElement.setAttribute(
            'data-theme',
            savedTheme as AppThemeMode,
          );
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

  const currentMeta =
    SETTINGS_SECTIONS.find((s) => s.id === activeSection) ??
    SETTINGS_SECTIONS[0]!;

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Select a category on the left to adjust one section cleanly."
      />
      <PageContent>
        <div className={styles.settingsSplitLayout}>
          {/* Left Side Headings Navigation */}
          <nav
            aria-label="Settings categories"
            className={styles.settingsSidebar}
            data-testid="settings-side-headings"
          >
            {SETTINGS_SECTIONS.map((sec) => {
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSection(sec.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`${styles.settingsSideBtn} ${isActive ? styles.settingsSideBtnActive : ''}`}
                  data-testid={`settings-tab-${sec.id}`}
                >
                  <span className={styles.settingsSideIcon} aria-hidden="true">
                    {sec.icon}
                  </span>
                  <span className={styles.settingsSideText}>
                    <span className={styles.settingsSideTitle}>
                      {sec.label}
                    </span>
                    <span className={styles.settingsSideSummary}>
                      {sec.summary}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right Single Active Section Panel */}
          <section
            className={styles.featurePanel}
            aria-label={currentMeta.label}
            style={{ padding: 'var(--space-6)' }}
          >
            <h2
              className={styles.featurePanelTitle}
              style={{ fontSize: 'var(--text-xl)', marginBottom: '4px' }}
            >
              {currentMeta.icon} {currentMeta.label}
            </h2>
            <p className={styles.featurePanelDesc}>{currentMeta.summary}</p>

            {/* 1. LANGUAGE */}
            {activeSection === 'language' && (
              <div
                style={{
                  display: 'flex',
                  gap: 'var(--space-2)',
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
            )}

            {/* 2. COLOR PALETTE */}
            {activeSection === 'palette' && (
              <>
                <p
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-secondary)',
                    marginBlockEnd: 'var(--space-2)',
                  }}
                >
                  Choose your overall interface warmth &amp; accent heritage.
                  Applies across paper modes and adds subtle accent tints to
                  glass themes.
                </p>
                <div className={styles.paletteGrid}>
                  {UI_PALETTE_CATALOG.map((pal) => {
                    const isActive = activePalette === pal.id;
                    return (
                      <button
                        type="button"
                        key={pal.id}
                        aria-pressed={isActive}
                        className={`${styles.paletteCard} ${isActive ? styles.paletteCardActive : ''}`}
                        onClick={() => handlePaletteChange(pal.id)}
                      >
                        <div className={styles.themeCardTitleRow}>
                          <span className={styles.themeCardName}>
                            {pal.label}
                          </span>
                          {isActive && (
                            <span className={styles.featureBadge}>
                              ✓ Active
                            </span>
                          )}
                        </div>
                        <div className={styles.swatchRow} aria-hidden="true">
                          {pal.swatches.map((hex) => (
                            <span
                              key={hex}
                              className={styles.swatchDot}
                              style={{ backgroundColor: hex }}
                              title={hex}
                            />
                          ))}
                        </div>
                        <span className={styles.themeCardTagline}>
                          {pal.tagline}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* 3. THEME */}
            {activeSection === 'theme' && (
              <>
                <div className={styles.themeGroupLabel}>
                  Daylight &amp; Paper
                </div>
                <div className={styles.themeSwatchGrid}>
                  {UI_THEME_CATALOG.filter(
                    (t) => t.category === 'daylight',
                  ).map((themeDef) => {
                    const isActive = activeTheme === themeDef.id;
                    return (
                      <button
                        type="button"
                        key={themeDef.id}
                        aria-pressed={isActive}
                        className={`${styles.themeSwatchCard} ${isActive ? styles.themeSwatchCardActive : ''}`}
                        onClick={() => handleThemeChange(themeDef.id)}
                      >
                        <div
                          className={styles.themePreviewBar}
                          style={{
                            backgroundColor: themeDef.swatchBg,
                            color: themeDef.swatchText,
                            borderColor: themeDef.swatchAccent,
                          }}
                        >
                          <span>Aa · John 1:5</span>
                          <span
                            className={styles.swatchDot}
                            style={{
                              width: '14px',
                              height: '14px',
                              backgroundColor: themeDef.swatchAccent,
                            }}
                          />
                        </div>
                        <div className={styles.themeCardTitleRow}>
                          <span className={styles.themeCardName}>
                            {themeDef.label}
                          </span>
                          <span className={styles.featureBadge}>
                            {isActive ? '✓' : themeDef.contrastNote}
                          </span>
                        </div>
                        <span className={styles.themeCardTagline}>
                          {themeDef.tagline}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className={styles.themeGroupLabel}>
                  Evening &amp; Glass
                </div>
                <div className={styles.themeSwatchGrid}>
                  {UI_THEME_CATALOG.filter((t) => t.category === 'evening').map(
                    (themeDef) => {
                      const isActive = activeTheme === themeDef.id;
                      return (
                        <button
                          type="button"
                          key={themeDef.id}
                          aria-pressed={isActive}
                          className={`${styles.themeSwatchCard} ${isActive ? styles.themeSwatchCardActive : ''}`}
                          onClick={() => handleThemeChange(themeDef.id)}
                        >
                          <div
                            className={styles.themePreviewBar}
                            style={{
                              backgroundColor: themeDef.swatchSurface,
                              color: themeDef.swatchText,
                              borderColor: themeDef.swatchAccent,
                            }}
                          >
                            <span>
                              {themeDef.isGlassSurface ? '✦ ' : ''}Aa · John 1:5
                            </span>
                            <span
                              className={styles.swatchDot}
                              style={{
                                width: '14px',
                                height: '14px',
                                backgroundColor: themeDef.swatchAccent,
                              }}
                            />
                          </div>
                          <div className={styles.themeCardTitleRow}>
                            <span className={styles.themeCardName}>
                              {themeDef.label}
                            </span>
                            <span className={styles.featureBadge}>
                              {isActive ? '✓' : themeDef.contrastNote}
                            </span>
                          </div>
                          <span className={styles.themeCardTagline}>
                            {themeDef.tagline}
                          </span>
                        </button>
                      );
                    },
                  )}
                </div>
              </>
            )}

            {/* 4. FONT & ANIMATION */}
            {activeSection === 'reading' && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-5)',
                }}
              >
                <div>
                  <div className={styles.settingLabel}>Scripture Font</div>
                  <div className={styles.themeButtons}>
                    <button
                      type="button"
                      className={`${styles.themeBtn} ${fontFamily === 'serif' ? styles.themeBtnActive : ''}`}
                      onClick={() => handleFontChange('serif')}
                    >
                      Serif
                    </button>
                    <button
                      type="button"
                      className={`${styles.themeBtn} ${fontFamily === 'sans' ? styles.themeBtnActive : ''}`}
                      onClick={() => handleFontChange('sans')}
                    >
                      Sans Serif
                    </button>
                  </div>
                </div>

                <div>
                  <div className={styles.settingLabel}>
                    Page Loading Animation Style
                  </div>
                  <div
                    className={styles.themeButtons}
                    style={{ flexWrap: 'wrap' }}
                  >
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
              </div>
            )}

            {/* 5. VOICE NAVIGATION */}
            {activeSection === 'voice' && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-3)',
                }}
              >
                <p
                  style={{
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-text-secondary)',
                    margin: 0,
                  }}
                >
                  Set once and Understand Bible remembers your choice until you
                  change it here. Works with &ldquo;John 316&rdquo;, &ldquo;John
                  4:4&rdquo;, &ldquo;Psalm 231&rdquo;, and spoken numbers.
                </p>
                <div
                  className={styles.themeButtons}
                  style={{ flexWrap: 'wrap' }}
                >
                  {(
                    [
                      { id: 'tap', label: 'Tap to Speak' },
                      {
                        id: 'always',
                        label: 'Always Listening (Hands-Free)',
                      },
                      { id: 'off', label: 'Off' },
                    ] as Array<{ id: VoiceMicMode; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`${styles.themeBtn} ${voicePrefs.mode === opt.id ? styles.themeBtnActive : ''}`}
                      onClick={async () => {
                        if (opt.id !== 'off' && !voicePrefs.permissionGranted) {
                          const res = await requestMicPermissionOnce();
                          setMicStatusMsg(res.message);
                          if (!res.granted) return;
                        }
                        const updated = saveVoicePrefs({ mode: opt.id });
                        setVoicePrefs(updated);
                        if (opt.id === 'always') {
                          setMicStatusMsg(
                            'Always Listening enabled — say a verse anytime until you turn it off here.',
                          );
                        } else if (opt.id === 'off') {
                          setMicStatusMsg('Voice navigation turned off.');
                        } else {
                          setMicStatusMsg('Tap-to-Speak mode saved.');
                        }
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={styles.themeBtn}
                    onClick={async () => {
                      const res = await requestMicPermissionOnce();
                      setMicStatusMsg(res.message);
                      setVoicePrefs(loadVoicePrefs());
                    }}
                  >
                    {voicePrefs.permissionGranted
                      ? '✓ Mic Saved (Test)'
                      : 'Enable Microphone (1-Time)'}
                  </button>
                </div>
                {micStatusMsg && (
                  <div className={styles.statusNotice} role="status">
                    {micStatusMsg}
                  </div>
                )}
              </div>
            )}

            {/* 6. DESKTOP & TOOLS */}
            {activeSection === 'desktop' && (
              <div
                style={{
                  display: 'flex',
                  gap: 'var(--space-2)',
                  flexWrap: 'wrap',
                }}
              >
                {!runningInTauri && (
                  <Link
                    href="/download"
                    locale={currentLocale}
                    style={{ textDecoration: 'none' }}
                  >
                    <div
                      className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                    >
                      💻 Download Windows App (.exe)
                    </div>
                  </Link>
                )}
                <Link
                  href="/wallpapers"
                  locale={currentLocale}
                  style={{ textDecoration: 'none' }}
                >
                  <div className={styles.themeBtn}>🖼 Daily Wallpapers</div>
                </Link>
                <Link
                  href="/widget"
                  locale={currentLocale}
                  style={{ textDecoration: 'none' }}
                >
                  <div className={styles.themeBtn}>🧩 Daily Verse Widget</div>
                </Link>
                <Link
                  href="/library"
                  locale={currentLocale}
                  style={{ textDecoration: 'none' }}
                >
                  <div className={styles.themeBtn}>🏛 Licensed Library</div>
                </Link>
              </div>
            )}

            {/* 7. BIBLE & SETUP */}
            {activeSection === 'profile' && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-4)',
                }}
              >
                <div>
                  <div className={styles.settingLabel}>Tradition</div>
                  <div className={styles.settingValue}>{traditionLabel}</div>
                </div>
                <div>
                  <div className={styles.settingLabel}>Primary Translation</div>
                  <div className={styles.settingValue}>
                    {primaryEditionLabel}
                  </div>
                </div>
                <div>
                  <div className={styles.settingLabel}>Setup &amp; Reset</div>
                  <p
                    style={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--color-text-secondary)',
                      marginBlockEnd: 'var(--space-3)',
                    }}
                  >
                    Re-visit the onboarding wizard or clear local reading state
                    to preview the fresh new-user experience.
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      gap: 'var(--space-3)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <Link
                      href="/onboarding?rerun=1"
                      locale={currentLocale}
                      style={{ textDecoration: 'none' }}
                    >
                      <div
                        className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                      >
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
            )}
          </section>
        </div>
      </PageContent>
    </>
  );
}
