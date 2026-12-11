'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '../../i18n/navigation';
import { locales, localeNames } from '../../i18n/config';
import type { Locale } from '../../i18n/config';
import {
  applyThemeWithTransition,
  UI_THEME_CATALOG,
  type AppThemeMode,
} from '../../lib/theme/themeTransition';
import styles from './TopBar.module.css';

const INTL_LOCALE_MAP: Record<Locale, string> = {
  en: 'en-US',
  te: 'te-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  ur: 'ur-PK',
  ar: 'ar-EG',
  es: 'es-ES',
  pt: 'pt-BR',
  fr: 'fr-FR',
  de: 'de-DE',
  ru: 'ru-RU',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  id: 'id-ID',
  sw: 'sw-KE',
};

function computeTimeGreeting(
  hour: number,
  tHeader: ReturnType<typeof useTranslations>,
): string {
  if (hour < 12) return tHeader('morningGreeting');
  if (hour < 17) return tHeader('afternoonGreeting');
  return tHeader('eveningGreeting');
}

export function TopBar({ locale }: { locale: Locale }) {
  const tHeader = useTranslations('header');
  const pathname = usePathname();
  const [langOpen, setLangOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);
  const [clientNow, setClientNow] = useState<Date | null>(null);
  const [activeTheme, setActiveTheme] = useState<AppThemeMode>('light');

  useEffect(() => {
    setClientNow(new Date());

    const syncThemeAttr = () => {
      try {
        const attr =
          document.documentElement.getAttribute('data-theme') ||
          localStorage.getItem('understand_bible_ui_theme') ||
          'light';
        const match = UI_THEME_CATALOG.find((t) => t.id === attr);
        setActiveTheme(match ? match.id : 'light');
      } catch {
        setActiveTheme('light');
      }
    };
    syncThemeAttr();

    window.addEventListener('ub-theme-change', syncThemeAttr);
    return () => window.removeEventListener('ub-theme-change', syncThemeAttr);
  }, []);

  const currentThemeDef =
    UI_THEME_CATALOG.find((t) => t.id === activeTheme) ?? UI_THEME_CATALOG[0]!;
  const isGlassActive = currentThemeDef.isGlassSurface;

  const handleSelectTheme = (mode: AppThemeMode) => {
    setActiveTheme(mode);
    applyThemeWithTransition(mode);
    setThemeOpen(false);
  };

  const greetingText = useMemo(() => {
    if (!clientNow) return tHeader('greeting');
    return computeTimeGreeting(clientNow.getHours(), tHeader);
  }, [clientNow, tHeader]);

  const dateText = useMemo(() => {
    if (!clientNow) return '';
    try {
      const intlLocale = INTL_LOCALE_MAP[locale] || 'en-US';
      return new Intl.DateTimeFormat(intlLocale, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(clientNow);
    } catch {
      return clientNow.toDateString();
    }
  }, [clientNow, locale]);

  return (
    <header className={styles.topBar}>
      <div className={styles.leftSection}>
        {/* Hand-drawn Golden Olive Branch vector */}
        <div className={styles.oliveBranch} aria-hidden="true">
          <svg
            width="34"
            height="42"
            viewBox="0 0 34 42"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M16 40C16 30 14 14 28 4"
              stroke="#C5A15A"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M15 30C10 27 4 28 2 33C7 35 13 34 15 30Z"
              fill="#C5A15A"
              opacity="0.9"
            />
            <path
              d="M16 22C21 19 27 21 29 26C24 27 18 26 16 22Z"
              fill="#C5A15A"
              opacity="0.9"
            />
            <path
              d="M14 13C9 10 4 11 2 16C7 18 13 17 14 13Z"
              fill="#C5A15A"
              opacity="0.9"
            />
            <path
              d="M20 7C24 4 30 5 32 10C27 11 22 10 20 7Z"
              fill="#C5A15A"
              opacity="0.9"
            />
          </svg>
        </div>

        <div>
          <h1 className={styles.greetingTitle}>{greetingText}</h1>
          <p className={styles.greetingDate}>{dateText || '\u00A0'}</p>
        </div>
      </div>

      <div className={styles.rightSection}>
        {/* Theme Selector Popover (Royal Sanctuary, Liquid Glass, Candlelight, Velvet, Dawn, Ivory) */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className={`${styles.themeToggleButton} ${isGlassActive ? styles.themeToggleGlassActive : ''}`}
            onClick={() => {
              setThemeOpen(!themeOpen);
              setLangOpen(false);
              setNotifOpen(false);
            }}
            aria-expanded={themeOpen}
            aria-label="Choose visual theme"
            data-testid="topbar-theme-btn"
          >
            <span aria-hidden="true">{isGlassActive ? '✦' : '◐'}</span>
            <span>{currentThemeDef.label}</span>
          </button>

          {themeOpen && (
            <div className={styles.themeDropdown} role="menu">
              {UI_THEME_CATALOG.map((themeDef) => (
                <button
                  key={themeDef.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={activeTheme === themeDef.id}
                  className={`${styles.themeOptionBtn} ${activeTheme === themeDef.id ? styles.themeOptionBtnActive : ''}`}
                  onClick={() => handleSelectTheme(themeDef.id)}
                  data-testid={`topbar-theme-opt-${themeDef.id}`}
                >
                  <span
                    className={styles.themeSwatch}
                    style={{
                      background: `linear-gradient(135deg, ${themeDef.swatchBg} 55%, ${themeDef.swatchAccent} 100%)`,
                    }}
                    aria-hidden="true"
                  />
                  <span className={styles.themeOptionText}>
                    <span className={styles.themeOptionName}>
                      {themeDef.label}
                    </span>
                    <span className={styles.themeOptionDesc}>
                      {themeDef.tagline}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Language selector dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className={styles.langButton}
            onClick={() => {
              setLangOpen(!langOpen);
              setNotifOpen(false);
            }}
            aria-expanded={langOpen}
            aria-label="Select language"
          >
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            <span>{localeNames[locale]}</span>
            <svg
              viewBox="0 0 24 24"
              width="12"
              height="12"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {langOpen && (
            <div className={styles.langDropdown}>
              {locales.map((loc) => (
                <Link
                  key={loc}
                  href={pathname}
                  locale={loc}
                  className={`${styles.langItem} ${loc === locale ? styles.langItemActive : ''}`}
                  onClick={() => setLangOpen(false)}
                >
                  {localeNames[loc]}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => {
              setNotifOpen(!notifOpen);
              setLangOpen(false);
            }}
            aria-expanded={notifOpen}
            aria-label="Notifications"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            {hasUnread && <span className={styles.notifDot} />}
          </button>

          {notifOpen && (
            <div className={styles.notifDropdown}>
              <div className={styles.notifHeader}>
                <span className={styles.notifTitle}>
                  {tHeader('notifications')}
                </span>
                {hasUnread && (
                  <button
                    type="button"
                    className={styles.notifClearBtn}
                    onClick={() => setHasUnread(false)}
                  >
                    {tHeader('markAllRead')}
                  </button>
                )}
              </div>

              <div className={styles.notifItem}>
                <div className={styles.notifItemTitle}>
                  <span style={{ color: '#C5A15A' }}>✦</span>{' '}
                  {tHeader('wordUpdatedTitle')}
                </div>
                <div className={styles.notifItemDesc}>
                  {tHeader('wordUpdatedDesc')}
                </div>
                <Link
                  href="/read?book=GEN&chapter=1&verse=1"
                  locale={locale}
                  className={styles.notifActionLink}
                  onClick={() => setNotifOpen(false)}
                >
                  {tHeader('openReader')}
                </Link>
              </div>

              <div className={styles.notifItem}>
                <div className={styles.notifItemTitle}>
                  <span style={{ color: '#8B7038' }}>✓</span>{' '}
                  {tHeader('sampleEditionsTitle')}
                </div>
                <div className={styles.notifItemDesc}>
                  {tHeader('sampleEditionsDesc')}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Profile Account Avatar */}
        <Link
          href="/profile"
          locale={locale}
          style={{
            textDecoration: 'none',
            display: 'inline-flex',
            borderRadius: '9999px',
          }}
          data-testid="topbar-profile-link"
        >
          <div
            className={styles.avatarButton}
            aria-label="User Profile and Account"
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M20 21a8 8 0 0 0-16 0" />
            </svg>
          </div>
        </Link>
      </div>
    </header>
  );
}
