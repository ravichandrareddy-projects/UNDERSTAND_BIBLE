'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import type { Locale } from '../../../i18n/config';
import { DAILY_WORDS, getDailyWord } from '../../../data/bible/dailyWords';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import {
  detectRuntimePlatform,
  setOsWallpaperViaTauri,
} from '../../../lib/platform/tauriBridge';
import styles from '../../../components/pages/pages.module.css';

type WallpaperPresetId =
  'mobile-lock' | 'android-tall' | 'desktop-hd' | 'desktop-4k';
type WallpaperBgStyle =
  | 'liquid-glass-emerald'
  | 'sacred-ivory'
  | 'galilee-sunrise'
  | 'judean-stone'
  | 'midnight-stars'
  | 'obsidian-gold';

const SIZE_PRESETS: Record<
  WallpaperPresetId,
  { label: string; w: number; h: number; safeTopFraction: number }
> = {
  'mobile-lock': {
    label: 'Mobile Lock Screen (1179×2556 · Clock Safe Zone)',
    w: 1179,
    h: 2556,
    safeTopFraction: 0.28,
  },
  'android-tall': {
    label: 'Android Full Screen (1080×2400)',
    w: 1080,
    h: 2400,
    safeTopFraction: 0.22,
  },
  'desktop-hd': {
    label: 'Desktop HD (1920×1080)',
    w: 1920,
    h: 1080,
    safeTopFraction: 0.12,
  },
  'desktop-4k': {
    label: 'Desktop 4K UHD (3840×2160)',
    w: 3840,
    h: 2160,
    safeTopFraction: 0.12,
  },
};

const BG_THEMES: Record<
  WallpaperBgStyle,
  {
    label: string;
    gradStart: string;
    gradMid: string;
    gradEnd: string;
    glowColor: string;
    textColor: string;
    accentColor: string;
    cardFill: string;
    cardBorder: string;
  }
> = {
  'liquid-glass-emerald': {
    label: 'Liquid Glass Sanctuary',
    gradStart: '#06130e',
    gradMid: '#12382b',
    gradEnd: '#040907',
    glowColor: 'rgba(212, 175, 96, 0.28)',
    textColor: '#ffffff',
    accentColor: '#f4d898',
    cardFill: 'rgba(255, 255, 255, 0.1)',
    cardBorder: 'rgba(255, 255, 255, 0.34)',
  },
  'sacred-ivory': {
    label: 'Sacred Ivory & Olive Gold',
    gradStart: '#faf6eb',
    gradMid: '#efe9d8',
    gradEnd: '#e3dbc5',
    glowColor: 'rgba(197, 161, 90, 0.2)',
    textColor: '#183d32',
    accentColor: '#8b7038',
    cardFill: 'rgba(255, 255, 255, 0.72)',
    cardBorder: 'rgba(197, 161, 90, 0.55)',
  },
  'galilee-sunrise': {
    label: 'Sea of Galilee Sunrise',
    gradStart: '#1f3644',
    gradMid: '#48605b',
    gradEnd: '#c59b63',
    glowColor: 'rgba(255, 224, 162, 0.3)',
    textColor: '#ffffff',
    accentColor: '#ffe0a3',
    cardFill: 'rgba(14, 24, 28, 0.38)',
    cardBorder: 'rgba(255, 240, 200, 0.42)',
  },
  'judean-stone': {
    label: 'Judean Limestone & Amber',
    gradStart: '#3d3027',
    gradMid: '#685342',
    gradEnd: '#2b2019',
    glowColor: 'rgba(229, 193, 120, 0.26)',
    textColor: '#faf0dd',
    accentColor: '#f4d898',
    cardFill: 'rgba(255, 245, 225, 0.1)',
    cardBorder: 'rgba(244, 212, 140, 0.45)',
  },
  'midnight-stars': {
    label: 'Midnight Psalms Starlight',
    gradStart: '#0b1021',
    gradMid: '#18243f',
    gradEnd: '#070a14',
    glowColor: 'rgba(155, 194, 255, 0.2)',
    textColor: '#f4f7ff',
    accentColor: '#e5c178',
    cardFill: 'rgba(255, 255, 255, 0.08)',
    cardBorder: 'rgba(255, 255, 255, 0.25)',
  },
  'obsidian-gold': {
    label: 'Minimalist Obsidian Gold',
    gradStart: '#0d0d0d',
    gradMid: '#181818',
    gradEnd: '#050505',
    glowColor: 'rgba(212, 175, 96, 0.22)',
    textColor: '#f7f4ea',
    accentColor: '#d4af37',
    cardFill: 'rgba(255, 255, 255, 0.05)',
    cardBorder: 'rgba(212, 175, 55, 0.45)',
  },
};

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(' ');
  let line = '';
  let y = startY;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), centerX, y);
      line = words[i] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), centerX, y);
  return y + lineHeight;
}

export default function WallpapersPage() {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const tStudy = useTranslations('studyPages');

  const [presetId, setPresetId] = useState<WallpaperPresetId>('mobile-lock');
  const [bgStyle, setBgStyle] = useState<WallpaperBgStyle>(
    'liquid-glass-emerald',
  );
  const [selectedDayOffset, setSelectedDayOffset] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [platform, setPlatform] = useState<
    'web' | 'tauri-desktop' | 'tauri-mobile'
  >('web');
  const [canvasPainted, setCanvasPainted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setPlatform(detectRuntimePlatform());
    if (document.documentElement.getAttribute('data-theme') !== 'glass') {
      setBgStyle('sacred-ivory');
    }
  }, []);

  const resolvedWord = useMemo(() => {
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() + selectedDayOffset);
    return getDailyWord(baseDate, locale);
  }, [selectedDayOffset, locale]);

  // Render Wallpaper Canvas Preview Cleanly
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const preset = SIZE_PRESETS[presetId];
    const theme = BG_THEMES[bgStyle];

    // Render crisp preview scale (scaled proportionally for speed)
    const scale = preset.w > 2000 ? 0.4 : 0.65;
    canvas.width = Math.round(preset.w * scale);
    canvas.height = Math.round(preset.h * scale);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, theme.gradStart);
    grad.addColorStop(0.55, theme.gradMid);
    grad.addColorStop(1, theme.gradEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle Radial Liquid Gold Glow
    const rad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.45,
      w * 0.05,
      w * 0.5,
      h * 0.45,
      w * 0.65,
    );
    rad.addColorStop(0, theme.glowColor);
    rad.addColorStop(1, 'transparent');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);

    // Frosted Glass Container
    const isPortrait = h > w;
    const cardW = isPortrait ? w * 0.84 : w * 0.68;
    const cardH = isPortrait ? h * 0.48 : h * 0.6;
    const cardX = (w - cardW) / 2;
    const cardY = isPortrait ? h * preset.safeTopFraction : (h - cardH) / 2;

    ctx.save();
    ctx.fillStyle = theme.cardFill;
    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = Math.max(2, w * 0.002);
    const radius = Math.round(w * 0.028);
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, radius);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Header Badge Text
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accentColor;
    const tagFontSize = Math.round(Math.min(w, h) * 0.025);
    ctx.font = `700 ${tagFontSize}px sans-serif`;
    ctx.fillText(
      `WORD OF THE DAY · ${resolvedWord.word.toUpperCase()}`,
      w / 2,
      cardY + cardH * 0.15,
    );

    // Main Verbatim Verse Text
    ctx.fillStyle = theme.textColor;
    const quoteSize = Math.round(Math.min(w, h) * (isPortrait ? 0.045 : 0.04));
    ctx.font = `italic 600 ${quoteSize}px Georgia, serif`;
    const nextY = drawWrappedText(
      ctx,
      `“${resolvedWord.verseText}”`,
      w / 2,
      cardY + cardH * 0.34,
      cardW * 0.84,
      quoteSize * 1.42,
    );

    // Scripture Reference & Edition Attribution
    ctx.fillStyle = theme.accentColor;
    ctx.font = `700 ${Math.round(quoteSize * 0.65)}px sans-serif`;
    ctx.fillText(
      `${resolvedWord.reference} · ${resolvedWord.editionCode}`,
      w / 2,
      Math.min(cardY + cardH * 0.84, nextY + quoteSize * 0.5),
    );

    ctx.fillStyle = theme.textColor;
    ctx.globalAlpha = 0.68;
    ctx.font = `500 ${Math.round(tagFontSize * 0.78)}px sans-serif`;
    ctx.fillText(
      `Understand Bible · ${resolvedWord.editionName} (${resolvedWord.licenseLabel})`,
      w / 2,
      h - Math.max(24, h * 0.035),
    );
    ctx.globalAlpha = 1;
    setCanvasPainted(true);
  }, [presetId, bgStyle, resolvedWord]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `understand-bible-${resolvedWord.id}-${presetId}.png`;
    a.click();
    setStatusMessage(
      'High-res PNG downloaded cleanly — set as Lock Screen or Desktop background!',
    );
  };

  const handleApplyDesktopWallpaper = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const result = await setOsWallpaperViaTauri(
      dataUrl,
      `understand-bible-${resolvedWord.id}-${presetId}.png`,
    );
    if (!result.applied) {
      handleDownloadPng();
    } else {
      setStatusMessage(result.message);
    }
  };

  return (
    <>
      <PageHeader
        title={tStudy('wallpapersTitle')}
        subtitle={tStudy('wallpapersSubtitle')}
      />
      <PageContent>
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
                1. Word &amp; Verse Selection
              </h3>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '6px',
                  marginTop: '8px',
                }}
              >
                {DAILY_WORDS.slice(0, 10).map((dw, idx) => (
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
                {(Object.keys(SIZE_PRESETS) as WallpaperPresetId[]).map(
                  (pid) => (
                    <button
                      key={pid}
                      type="button"
                      className={`${styles.themeBtn} ${presetId === pid ? styles.themeBtnActive : ''}`}
                      style={{ textAlign: 'left' }}
                      onClick={() => setPresetId(pid)}
                    >
                      {SIZE_PRESETS[pid].label}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className={styles.featurePanel}>
              <h3 className={styles.featurePanelTitle}>
                3. Visual Backdrop Theme
              </h3>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginTop: '8px',
                }}
              >
                {(Object.keys(BG_THEMES) as WallpaperBgStyle[]).map((bgKey) => (
                  <button
                    key={bgKey}
                    type="button"
                    className={`${styles.themeBtn} ${bgStyle === bgKey ? styles.themeBtnActive : ''}`}
                    onClick={() => setBgStyle(bgKey)}
                  >
                    {BG_THEMES[bgKey].label}
                  </button>
                ))}
              </div>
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
                {SIZE_PRESETS[presetId].w}×{SIZE_PRESETS[presetId].h}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  position: 'relative',
                  aspectRatio: `${SIZE_PRESETS[presetId].w} / ${SIZE_PRESETS[presetId].h}`,
                  width:
                    SIZE_PRESETS[presetId].w > SIZE_PRESETS[presetId].h
                      ? '100%'
                      : '260px',
                  maxWidth: '100%',
                  maxHeight: '540px',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-lg)',
                  background: `linear-gradient(155deg, ${BG_THEMES[bgStyle].gradStart} 0%, ${BG_THEMES[bgStyle].gradMid} 55%, ${BG_THEMES[bgStyle].gradEnd} 100%)`,
                }}
              >
                {/* Immediate SSR/pre-hydration fallback preview while canvas paints */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: '20px',
                    textAlign: 'center',
                    color: BG_THEMES[bgStyle].textColor,
                  }}
                >
                  <div
                    style={{
                      width: '86%',
                      padding: '18px 14px',
                      borderRadius: '14px',
                      background: BG_THEMES[bgStyle].cardFill,
                      border: `1.5px solid ${BG_THEMES[bgStyle].cardBorder}`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        color: BG_THEMES[bgStyle].accentColor,
                        marginBottom: '10px',
                      }}
                    >
                      WORD OF THE DAY · {resolvedWord.word.toUpperCase()}
                    </div>
                    <div
                      style={{
                        fontFamily: 'Georgia, serif',
                        fontStyle: 'italic',
                        fontSize: '14px',
                        lineHeight: 1.45,
                      }}
                    >
                      “{resolvedWord.verseText}”
                    </div>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: BG_THEMES[bgStyle].accentColor,
                        marginTop: '10px',
                      }}
                    >
                      {resolvedWord.reference} · {resolvedWord.editionCode}
                    </div>
                  </div>
                </div>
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
          </div>
        </div>
      </PageContent>
    </>
  );
}
