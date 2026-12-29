'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '../../../i18n/navigation';
import type { Locale } from '../../../i18n/config';
import { DAILY_WORDS, getDailyWord } from '../../../data/bible/dailyWords';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import {
  detectRuntimePlatform,
  setOsWallpaperViaTauri,
} from '../../../lib/platform/tauriBridge';
import {
  cleanQuoteText,
  DAILY_WALLPAPER_EVENT,
  DEFAULT_DAILY_WALLPAPER_PREFS,
  drawGradientWallpaper,
  drawRightColumnSceneryOverlay,
  drawSceneryCover,
  getLocalYmd,
  loadDailyWallpaperPrefs,
  resolveSceneForWord,
  saveDailyWallpaperPrefs,
  SCENERY_SCENES,
  WALLPAPER_BG_THEMES,
  WALLPAPER_SIZE_PRESETS,
  type BackdropMode,
  type DailyWallpaperPrefs,
  type SceneryScene,
  type WallpaperBgStyle,
  type WallpaperPresetId,
} from '../../../lib/wallpaper/dailyWallpaperEngine';
import styles from '../../../components/pages/pages.module.css';

export { SCENERY_SCENES };
export type { SceneryScene };

export default function WallpapersPage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const tStudy = useTranslations('studyPages');

  const [presetId, setPresetId] = useState<WallpaperPresetId>('desktop-hd');
  const [backdropMode, setBackdropMode] = useState<BackdropMode>('scenery');
  const [sceneryId, setSceneryId] = useState<string>('auto');
  const [bgStyle, setBgStyle] = useState<WallpaperBgStyle>(
    'liquid-glass-emerald',
  );
  const [selectedDayOffset, setSelectedDayOffset] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [platform, setPlatform] = useState<
    'web' | 'tauri-desktop' | 'tauri-mobile'
  >('web');
  const [autoPrefs, setAutoPrefs] = useState<DailyWallpaperPrefs>(
    DEFAULT_DAILY_WALLPAPER_PREFS,
  );
  const [canvasPainted, setCanvasPainted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setPlatform(detectRuntimePlatform());
    const prefs = loadDailyWallpaperPrefs();
    setAutoPrefs(prefs);
    setBackdropMode(prefs.backdropMode);
    setSceneryId(prefs.sceneryId);
    setBgStyle(prefs.bgStyle);
    if (
      document.documentElement.getAttribute('data-theme') !== 'glass' &&
      prefs.bgStyle === 'liquid-glass-emerald'
    ) {
      setBgStyle('sacred-ivory');
    }
    const syncPrefs = () => setAutoPrefs(loadDailyWallpaperPrefs());
    window.addEventListener(DAILY_WALLPAPER_EVENT, syncPrefs);
    return () => window.removeEventListener(DAILY_WALLPAPER_EVENT, syncPrefs);
  }, []);

  const resolvedWord = useMemo(() => {
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() + selectedDayOffset);
    return getDailyWord(baseDate, locale);
  }, [selectedDayOffset, locale]);

  const activeScene: SceneryScene = useMemo(
    () => resolveSceneForWord(resolvedWord.id, sceneryId),
    [sceneryId, resolvedWord.id],
  );

  // Render crisp full-res canvas (1920x1080 direct on Desktop HD for instant high-res apply/download)
  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const preset = WALLPAPER_SIZE_PRESETS[presetId];
    const scale = preset.w > 2200 ? 0.5 : preset.h > 2000 ? 0.55 : 1;
    canvas.width = Math.round(preset.w * scale);
    canvas.height = Math.round(preset.h * scale);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    if (backdropMode === 'scenery') {
      const img = new Image();
      img.onload = () => {
        if (cancelled) return;
        ctx.clearRect(0, 0, w, h);
        drawSceneryCover(ctx, img, w, h);
        drawRightColumnSceneryOverlay(ctx, w, h, resolvedWord);
        setCanvasPainted(true);
      };
      img.onerror = () => {
        if (cancelled) return;
        drawGradientWallpaper(
          ctx,
          w,
          h,
          preset.safeTopFraction,
          bgStyle,
          resolvedWord,
        );
        setCanvasPainted(true);
      };
      img.src = activeScene.src;
      return () => {
        cancelled = true;
      };
    }

    drawGradientWallpaper(
      ctx,
      w,
      h,
      preset.safeTopFraction,
      bgStyle,
      resolvedWord,
    );
    setCanvasPainted(true);
    return () => {
      cancelled = true;
    };
  }, [presetId, backdropMode, activeScene.src, bgStyle, resolvedWord]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const quoteHint = cleanQuoteText(resolvedWord.word).slice(0, 20);
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `understand-bible-${resolvedWord.id}-${backdropMode === 'scenery' ? activeScene.id : bgStyle}-${presetId}.png`;
    a.click();
    setStatusMessage(
      `Crisp wallpaper PNG downloaded (${quoteHint}) — ready for Desktop or Lock Screen!`,
    );
  };

  const handleApplyDesktopWallpaper = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const todayYmd = getLocalYmd();
    const result = await setOsWallpaperViaTauri(
      dataUrl,
      `understand-bible-${resolvedWord.id}-${presetId}-${Date.now()}.png`,
    );
    if (!result.applied) {
      handleDownloadPng();
    } else {
      if (selectedDayOffset === 0) {
        saveDailyWallpaperPrefs({
          backdropMode,
          sceneryId,
          bgStyle,
          ...(presetId === 'desktop-hd' || presetId === 'desktop-4k'
            ? { presetId }
            : {}),
          lastAppliedDate: todayYmd,
          lastAppliedAt: new Date().toISOString(),
          lastAppliedRef: resolvedWord.reference,
          lastAppliedWord: resolvedWord.word,
          lastError: undefined,
        });
      }
      setStatusMessage(result.message);
    }
  };

  const handleToggleAutoDaily = () => {
    const next = saveDailyWallpaperPrefs({ enabled: !autoPrefs.enabled });
    setAutoPrefs(next);
    setStatusMessage(
      next.enabled
        ? 'Automatic Daily Live Wallpaper turned ON — updates every day in Settings → Daily Wallpaper.'
        : 'Automatic Daily Live Wallpaper paused.',
    );
  };

  return (
    <>
      <PageHeader
        title={tStudy('wallpapersTitle')}
        subtitle={tStudy('wallpapersSubtitle')}
      />
      <PageContent>
        {/* Synced Daily Live Wallpaper Automation Banner */}
        <div
          className={styles.featurePanel}
          style={{
            marginBottom: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <strong style={{ fontSize: 'var(--text-sm)' }}>
              🖼 Daily Live Wallpaper:{' '}
              {autoPrefs.enabled ? 'Auto-Update ON' : 'Manual Only'}
            </strong>
            <p
              style={{
                margin: '2px 0 0',
                fontSize: 'var(--text-xs)',
                color: 'var(--color-text-secondary)',
              }}
            >
              {platform === 'tauri-desktop'
                ? autoPrefs.lastAppliedDate === getLocalYmd()
                  ? `Applied today (${autoPrefs.lastAppliedDate}) · ${autoPrefs.lastAppliedRef ?? ''}`
                  : "Updates your Windows desktop wallpaper automatically with Today's Word."
                : 'Customize here or manage automatic daily desktop rotation in Settings → Daily Wallpaper (Desktop App).'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`${styles.themeBtn} ${autoPrefs.enabled ? styles.themeBtnActive : ''}`}
              onClick={handleToggleAutoDaily}
            >
              {autoPrefs.enabled ? '● Auto Daily: ON' : '○ Auto Daily: OFF'}
            </button>
            <Link
              href="/settings"
              locale={locale}
              style={{ textDecoration: 'none' }}
            >
              <div className={styles.themeBtn}>Manage in Settings →</div>
            </Link>
          </div>
        </div>

        <div
          className={`${styles.grid} ${styles.grid2}`}
          style={{ alignItems: 'start' }}
        >
          {/* Controls Column */}
          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
          >
            <div className={styles.featurePanel}>
              <h3 className={styles.featurePanelTitle}>
                1. God&apos;s Today&apos;s Word
              </h3>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '6px',
                  marginTop: '8px',
                }}
              >
                {DAILY_WORDS.slice(0, 15).map((dw, idx) => (
                  <button
                    key={dw.id}
                    type="button"
                    className={`${styles.tab} ${resolvedWord.id === dw.id ? styles.tabActive : ''}`}
                    onClick={() => setSelectedDayOffset(idx)}
                  >
                    {dw.word.en}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.featurePanel}>
              <h3 className={styles.featurePanelTitle}>
                2. Screen Aspect &amp; Platform Size
              </h3>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  marginTop: '8px',
                }}
              >
                {(
                  Object.keys(WALLPAPER_SIZE_PRESETS) as WallpaperPresetId[]
                ).map((pid) => (
                  <button
                    key={pid}
                    type="button"
                    className={`${styles.themeBtn} ${presetId === pid ? styles.themeBtnActive : ''}`}
                    style={{ textAlign: 'left' }}
                    onClick={() => setPresetId(pid)}
                  >
                    {WALLPAPER_SIZE_PRESETS[pid].label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.featurePanel}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <h3 className={styles.featurePanelTitle} style={{ margin: 0 }}>
                  3. Curated Scenery &amp; Backdrop
                </h3>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    className={`${styles.tab} ${backdropMode === 'scenery' ? styles.tabActive : ''}`}
                    onClick={() => setBackdropMode('scenery')}
                  >
                    Scenery Pack (15)
                  </button>
                  <button
                    type="button"
                    className={`${styles.tab} ${backdropMode === 'gradient' ? styles.tabActive : ''}`}
                    onClick={() => setBackdropMode('gradient')}
                  >
                    Gradient Themes
                  </button>
                </div>
              </div>

              {backdropMode === 'scenery' ? (
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px',
                    marginTop: '10px',
                  }}
                >
                  <button
                    type="button"
                    className={`${styles.themeBtn} ${sceneryId === 'auto' ? styles.themeBtnActive : ''}`}
                    onClick={() => setSceneryId('auto')}
                  >
                    Auto Daily Rotation
                  </button>
                  {SCENERY_SCENES.map((scene) => (
                    <button
                      key={scene.id}
                      type="button"
                      className={`${styles.themeBtn} ${sceneryId === scene.id ? styles.themeBtnActive : ''}`}
                      onClick={() => setSceneryId(scene.id)}
                    >
                      {scene.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginTop: '10px',
                  }}
                >
                  {(Object.keys(WALLPAPER_BG_THEMES) as WallpaperBgStyle[]).map(
                    (bgKey) => (
                      <button
                        key={bgKey}
                        type="button"
                        className={`${styles.themeBtn} ${bgStyle === bgKey ? styles.themeBtnActive : ''}`}
                        onClick={() => setBgStyle(bgKey)}
                      >
                        {WALLPAPER_BG_THEMES[bgKey].label}
                      </button>
                    ),
                  )}
                </div>
              )}
            </div>

            <div className={styles.featurePanel}>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`${styles.themeBtn} ${styles.themeBtnActive}`}
                  onClick={handleDownloadPng}
                >
                  ⬇ Download Wallpaper PNG
                </button>
                <button
                  type="button"
                  className={styles.themeBtn}
                  onClick={handleApplyDesktopWallpaper}
                >
                  {platform === 'tauri-desktop'
                    ? '🖥 Apply as Desktop Wallpaper'
                    : '📱 Save / Apply via OS'}
                </button>
              </div>
              {statusMessage && (
                <p
                  style={{
                    marginTop: '10px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                  }}
                >
                  {statusMessage}
                </p>
              )}
            </div>
          </div>

          {/* Live Canvas Preview Column */}
          <div className={styles.featurePanel} style={{ textAlign: 'center' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
              }}
            >
              <h3 className={styles.featurePanelTitle} style={{ margin: 0 }}>
                Live Preview
              </h3>
              <span className={styles.featureBadge}>
                {WALLPAPER_SIZE_PRESETS[presetId].w}×
                {WALLPAPER_SIZE_PRESETS[presetId].h}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  position: 'relative',
                  aspectRatio: `${WALLPAPER_SIZE_PRESETS[presetId].w} / ${WALLPAPER_SIZE_PRESETS[presetId].h}`,
                  width:
                    WALLPAPER_SIZE_PRESETS[presetId].w >
                    WALLPAPER_SIZE_PRESETS[presetId].h
                      ? '100%'
                      : '260px',
                  maxWidth: '100%',
                  maxHeight: '540px',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-lg)',
                  background: `linear-gradient(155deg, ${WALLPAPER_BG_THEMES[bgStyle].gradStart} 0%, ${WALLPAPER_BG_THEMES[bgStyle].gradMid} 55%, ${WALLPAPER_BG_THEMES[bgStyle].gradEnd} 100%)`,
                }}
              >
                <canvas
                  ref={canvasRef}
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    width: '100%',
                    height: '100%',
                    display: 'block',
                    opacity: canvasPainted ? 1 : 0,
                    transition: 'opacity 0.2s ease',
                  }}
                />
              </div>
            </div>
            <p
              style={{
                marginTop: '10px',
                fontSize: '12px',
                color: 'var(--color-text-muted)',
                textAlign: 'left',
              }}
            >
              Desktop layout places Today&apos;s Word along the right light veil
              so your desktop icons stay clear on the left and scenery fills the
              center.
            </p>
          </div>
        </div>
      </PageContent>
    </>
  );
}
