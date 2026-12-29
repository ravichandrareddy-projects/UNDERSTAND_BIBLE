'use client';

import { useEffect, useState, type ReactNode } from 'react';
import type { Locale } from '../../i18n/config';
import { usePathname } from '../../i18n/navigation';
import { BottomNav } from './BottomNav';
import { DesktopNav } from './DesktopNav';
import { TopBar } from './TopBar';
import { StartupSplash } from './StartupSplash';
import { FloatingVoiceFab } from '../reader/FloatingVoiceFab';
import { DailyWallpaperSync } from '../wallpaper/DailyWallpaperSync';
import styles from './AppShell.module.css';

interface AppShellProps {
  locale: Locale;
  children: ReactNode;
}

export function AppShell({ locale, children }: AppShellProps) {
  const pathname = usePathname();
  const [isReaderFullscreen, setIsReaderFullscreen] = useState(false);

  // Restore user-selected theme and palette cleanly across routes
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('understand_bible_ui_theme');
      const savedPalette = localStorage.getItem('understand_bible_ui_palette');
      if (
        savedTheme === 'light' ||
        savedTheme === 'glass' ||
        savedTheme === 'dark' ||
        savedTheme === 'sepia' ||
        savedTheme === 'royal' ||
        savedTheme === 'dawn' ||
        savedTheme === 'candlelight' ||
        savedTheme === 'velvet'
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

  // Omit daily greeting TopBar while reading Scripture across web, mobile, and desktop
  const isReaderRoute = pathname === '/read' || pathname.startsWith('/read/');

  useEffect(() => {
    if (!isReaderRoute) {
      setIsReaderFullscreen(false);
      document.documentElement.removeAttribute('data-reader-fullscreen');
      return;
    }
    const syncFullscreen = () => {
      setIsReaderFullscreen(
        document.documentElement.getAttribute('data-reader-fullscreen') ===
          'true',
      );
    };
    syncFullscreen();
    window.addEventListener('ub-reader-fullscreen', syncFullscreen);
    return () => {
      window.removeEventListener('ub-reader-fullscreen', syncFullscreen);
    };
  }, [isReaderRoute]);

  const hideNavigation = isReaderRoute && isReaderFullscreen;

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
      <StartupSplash />
      <DailyWallpaperSync locale={locale} />
      {/* Ambient volumetric smoke fades softly in/out between Normal and Liquid Glass themes */}
      <div className={styles.glassSmokeBackdrop} aria-hidden="true">
        <div className={styles.smokePlumeEmerald} data-smoke-plume="true" />
        <div className={styles.smokePlumeGold} data-smoke-plume="true" />
        <div className={styles.smokePlumeWhite} data-smoke-plume="true" />
        <div className={styles.smokeRibbonMist} data-smoke-plume="true" />
      </div>
      {!hideNavigation && <DesktopNav locale={locale} />}
      <div
        className={`${styles.main} ${hideNavigation ? styles.mainFullscreen : ''}`}
      >
        {!isReaderRoute && <TopBar locale={locale} />}
        <main id="main-content" style={{ flex: 1 }} role="main">
          {children}
        </main>
      </div>
      {!hideNavigation && <BottomNav locale={locale} />}
      <FloatingVoiceFab aboveUnderstandDock={isReaderRoute} />
    </div>
  );
}
