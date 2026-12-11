'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Link, usePathname, useRouter } from '../../i18n/navigation';
import type { Locale } from '../../i18n/config';
import enMessages from '../../messages/en.json';
import styles from './DesktopNav.module.css';

type NavKey = keyof typeof enMessages.nav;

const DISCOVER_PREFIXES = [
  '/explore',
  '/vamsavali',
  '/geography',
  '/timeline',
  '/people',
  '/culture',
  '/concordance',
  '/commentaries',
  '/perspectives',
  '/qa',
  '/library',
  '/videos',
  '/wallpapers',
  '/search',
];

export function DesktopNav({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const router = useRouter();

  const renderDualLabel = (key: NavKey) => {
    const enLabel = enMessages.nav[key];
    return <span className={styles.navLabel}>{enLabel}</span>;
  };

  const isHome = pathname === '/today' || pathname === '/';
  const isRead = pathname.startsWith('/read');
  const isExplore = pathname.startsWith('/explore');
  const isVamsavali = pathname.startsWith('/vamsavali');
  const isGeography = pathname.startsWith('/geography');
  const isDiscoverSection = DISCOVER_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  );
  const isPlans = pathname.startsWith('/plans');
  const isHistory = pathname.startsWith('/history');
  const isBookmarks = pathname.startsWith('/bookmarks');
  const isSettings = pathname.startsWith('/settings');

  const [discoverOpen, setDiscoverOpen] = useState<boolean>(isDiscoverSection);

  useEffect(() => {
    if (isDiscoverSection) {
      setDiscoverOpen(true);
    }
  }, [isDiscoverSection]);

  return (
    <nav
      className={styles.desktopNav}
      aria-label="Main navigation"
      role="navigation"
    >
      {/* Logo Header */}
      <Link href="/today" locale={locale} className={styles.logoArea}>
        <svg
          className={styles.bibleEmblem}
          viewBox="0 0 48 38"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Open Bible */}
          <path
            d="M24 7C19 3 9 3 3 5V32C9 30 19 30 24 34C29 30 39 30 45 32V5C39 3 29 3 24 7Z"
            stroke="#C5A15A"
            strokeWidth="2.2"
            fill="none"
          />
          <path d="M24 7V34" stroke="#C5A15A" strokeWidth="2.2" />
          {/* Cross on left page */}
          <path
            d="M14 11V21M10 14H18"
            stroke="#C5A15A"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>

        <div className={styles.logoTitle}>
          UNDERSTAND
          <br />
          BIBLE
        </div>

        {/* Gold flourish underline */}
        <svg
          className={styles.logoFlourish}
          viewBox="0 0 90 6"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2 3C25 6 65 6 88 3"
            stroke="#C5A15A"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </Link>

      {/* Nav List */}
      <div className={styles.navList}>
        {/* Home */}
        <Link
          href="/today"
          locale={locale}
          className={`${styles.navItem} ${isHome ? styles.navItemActive : ''}`}
          aria-current={isHome ? 'page' : undefined}
        >
          <span className={styles.navIcon} aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </span>
          {renderDualLabel('home')}
        </Link>

        {/* Read Bible */}
        <Link
          href="/read"
          locale={locale}
          className={`${styles.navItem} ${isRead ? styles.navItemActive : ''}`}
          aria-current={isRead ? 'page' : undefined}
        >
          <span className={styles.navIcon} aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </span>
          {renderDualLabel('read')}
        </Link>

        {/* Discover — Navigates to Explore & toggles clean Vamsavali/Geography submenu */}
        <div>
          <button
            type="button"
            className={`${styles.navItem} ${styles.navButton} ${isDiscoverSection ? styles.navItemActive : ''}`}
            onClick={() => {
              if (!isExplore) {
                setDiscoverOpen(true);
                router.push('/explore', { locale });
              } else {
                setDiscoverOpen((prev) => !prev);
              }
            }}
            aria-expanded={discoverOpen}
            aria-controls="desktop-discover-submenu"
          >
            <span className={styles.navIcon} aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
              </svg>
            </span>
            {renderDualLabel('discover')}
            <span
              className={`${styles.dropdownArrow} ${discoverOpen ? styles.dropdownArrowOpen : ''}`}
              aria-hidden="true"
            >
              ▾
            </span>
          </button>

          {discoverOpen && (
            <div id="desktop-discover-submenu" className={styles.subList}>
              <Link
                href="/explore"
                locale={locale}
                className={`${styles.subItem} ${isExplore ? styles.subItemActive : ''}`}
              >
                {renderDualLabel('explore')}
              </Link>
              <Link
                href="/vamsavali"
                locale={locale}
                className={`${styles.subItem} ${isVamsavali ? styles.subItemActive : ''}`}
              >
                {renderDualLabel('vamsavali')}
              </Link>
              <Link
                href="/geography"
                locale={locale}
                className={`${styles.subItem} ${isGeography ? styles.subItemActive : ''}`}
              >
                {renderDualLabel('geography')}
              </Link>
            </div>
          )}
        </div>

        {/* Reading History (Local Device & Mobile Storage) */}
        <Link
          href="/history"
          locale={locale}
          className={`${styles.navItem} ${isHistory ? styles.navItemActive : ''}`}
          aria-current={isHistory ? 'page' : undefined}
        >
          <span className={styles.navIcon} aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M12 7v5l4 2" />
            </svg>
          </span>
          {renderDualLabel('history')}
        </Link>

        {/* Reading Plans */}
        <Link
          href="/plans"
          locale={locale}
          className={`${styles.navItem} ${isPlans ? styles.navItemActive : ''}`}
          aria-current={isPlans ? 'page' : undefined}
        >
          <span className={styles.navIcon} aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </span>
          {renderDualLabel('plans')}
        </Link>

        {/* Bookmarks */}
        <Link
          href="/bookmarks"
          locale={locale}
          className={`${styles.navItem} ${isBookmarks ? styles.navItemActive : ''}`}
          aria-current={isBookmarks ? 'page' : undefined}
        >
          <span className={styles.navIcon} aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
            </svg>
          </span>
          {renderDualLabel('bookmarks')}
        </Link>

        {/* Settings */}
        <Link
          href="/settings"
          locale={locale}
          className={`${styles.navItem} ${isSettings ? styles.navItemActive : ''}`}
          aria-current={isSettings ? 'page' : undefined}
        >
          <span className={styles.navIcon} aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </span>
          {renderDualLabel('settings')}
        </Link>
      </div>

      {/* Bottom Olive Tree Silhouette Image from Mockup */}
      <div className={styles.sidebarFooter} aria-hidden="true">
        <Image
          src="/images/sidebar_tree.png"
          alt=""
          fill
          sizes="256px"
          style={{ objectFit: 'cover', objectPosition: 'center top' }}
          priority
        />
      </div>
    </nav>
  );
}
