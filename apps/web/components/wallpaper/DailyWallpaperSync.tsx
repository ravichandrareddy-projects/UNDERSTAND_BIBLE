'use client';

import { useEffect } from 'react';
import type { Locale } from '../../i18n/config';
import { isTauriNative } from '../../lib/platform/tauriBridge';
import {
  applyDailyWallpaperNow,
  DAILY_WALLPAPER_EVENT,
  getLocalYmd,
  loadDailyWallpaperPrefs,
} from '../../lib/wallpaper/dailyWallpaperEngine';

const CHECK_INTERVAL_MS = 15 * 60 * 1000;

interface DailyWallpaperSyncProps {
  locale: Locale;
}

/**
 * Headless background sync for Tauri Desktop.
 * Automatically renders and applies Today's Word wallpaper on startup,
 * window focus, settings toggle, and every 15 minutes on midnight rollover.
 */
export function DailyWallpaperSync({ locale }: DailyWallpaperSyncProps) {
  useEffect(() => {
    if (!isTauriNative()) return;

    const maybeSync = () => {
      const prefs = loadDailyWallpaperPrefs();
      if (!prefs.enabled) return;
      if (prefs.lastAppliedDate === getLocalYmd()) return;
      void applyDailyWallpaperNow(locale);
    };

    const startupTimer = window.setTimeout(maybeSync, 750);
    const intervalId = window.setInterval(maybeSync, CHECK_INTERVAL_MS);
    window.addEventListener('focus', maybeSync);
    window.addEventListener(DAILY_WALLPAPER_EVENT, maybeSync);

    return () => {
      window.clearTimeout(startupTimer);
      window.clearInterval(intervalId);
      window.removeEventListener('focus', maybeSync);
      window.removeEventListener(DAILY_WALLPAPER_EVENT, maybeSync);
    };
  }, [locale]);

  return null;
}
