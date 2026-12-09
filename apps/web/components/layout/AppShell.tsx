'use client';

import { useEffect, type ReactNode } from 'react';
import type { Locale } from '../../i18n/config';
import { usePathname } from '../../i18n/navigation';
import { BottomNav } from './BottomNav';
import { DesktopNav } from './DesktopNav';
import { TopBar } from './TopBar';
import styles from './AppShell.module.css';

interface AppShellProps {
  locale: Locale;
  children: ReactNode;
}

export function AppShell({ locale, children }: AppShellProps) {
  const pathname = usePathname();

  // Restore user-selected theme and palette cleanly across routes
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('understand_bible_ui_theme');
      const savedPalette = localStorage.getItem('understand_bible_ui_palette');
      if (
        savedTheme === 'light' ||
        savedTheme === 'glass' ||
        savedTheme === 'dark' ||
        savedTheme === 'sepia'
      ) {
        document.documentElement.setAttribute('data-theme', savedTheme);
        window.dispatchEvent(new Event('ub-theme-change'));
      }
      if (savedPalette === 'sacred' || savedPalette === 'heritage') {
        document.documentElement.setAttribute('data-palette', savedPalette);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Keep onboarding, welcome, and initial entrypoint redirect screens cleanly immersive
  const isImmersiveRoute =
    pathname === '/' ||
    pathname.startsWith('/onboarding') ||
    pathname.startsWith('/welcome');

  if (isImmersiveRoute) {
    return (
      <main
        id="main-content"
        style={{ minHeight: '100dvh', width: '100%' }}
        role="main"
      >
        {children}
      </main>
    );
  }

  return (
    <div className={styles.shell}>
      {/* Ambient volumetric smoke fades softly in/out between Normal and Liquid Glass themes */}
      <div className={styles.glassSmokeBackdrop} aria-hidden="true">
        <div className={styles.smokePlumeEmerald} data-smoke-plume="true" />
        <div className={styles.smokePlumeGold} data-smoke-plume="true" />
        <div className={styles.smokePlumeWhite} data-smoke-plume="true" />
        <div className={styles.smokeRibbonMist} data-smoke-plume="true" />
      </div>
      <DesktopNav locale={locale} />
      <div className={styles.main}>
        <TopBar locale={locale} />
        <main id="main-content" style={{ flex: 1 }} role="main">
          {children}
        </main>
      </div>
      <BottomNav locale={locale} />
    </div>
  );
}
