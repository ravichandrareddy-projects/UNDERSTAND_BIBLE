'use client';

import type { Locale } from '../../i18n/config';
import {
  DAILY_WORDS,
  getDailyWord,
  type ResolvedDailyWord,
} from '../../data/bible/dailyWords';
import { setOsWallpaperViaTauri } from '../platform/tauriBridge';

export type WallpaperPresetId =
  'desktop-hd' | 'desktop-4k' | 'mobile-lock' | 'android-tall';

export type WallpaperBgStyle =
  | 'liquid-glass-emerald'
  | 'sacred-ivory'
  | 'galilee-sunrise'
  | 'judean-stone'
  | 'midnight-stars'
  | 'obsidian-gold';

export type BackdropMode = 'scenery' | 'gradient';

export interface SceneryScene {
  id: string;
  label: string;
  src: string;
}

export interface DailyWallpaperPrefs {
  enabled: boolean;
  presetId: 'desktop-hd' | 'desktop-4k';
  backdropMode: BackdropMode;
  sceneryId: string;
  bgStyle: WallpaperBgStyle;
  lastAppliedDate?: string | undefined;
  lastAppliedAt?: string | undefined;
  lastAppliedRef?: string | undefined;
  lastAppliedWord?: string | undefined;
  lastError?: string | undefined;
}

export const DAILY_WALLPAPER_PREFS_KEY =
  'understand_bible_daily_wallpaper_prefs_v1';
export const DAILY_WALLPAPER_EVENT = 'ub-daily-wallpaper-change';

export const DEFAULT_DAILY_WALLPAPER_PREFS: DailyWallpaperPrefs = {
  enabled: true,
  presetId: 'desktop-hd',
  backdropMode: 'scenery',
  sceneryId: 'auto',
  bgStyle: 'liquid-glass-emerald',
};

export const SCENERY_SCENES: SceneryScene[] = [
  {
    id: '01-eagle-peaks',
    label: 'Eagle Peaks',
    src: '/wallpapers/scenery/01-eagle-peaks.jpg',
  },
  {
    id: '02-deer-forest',
    label: 'Still Waters Deer',
    src: '/wallpapers/scenery/02-deer-forest.jpg',
  },
  {
    id: '03-doves-olive',
    label: 'White Doves',
    src: '/wallpapers/scenery/03-doves-olive.jpg',
  },
  {
    id: '04-lion-savannah',
    label: 'Lion Savannah',
    src: '/wallpapers/scenery/04-lion-savannah.jpg',
  },
  {
    id: '05-sparrows-dawn',
    label: 'Sparrows Dawn',
    src: '/wallpapers/scenery/05-sparrows-dawn.jpg',
  },
  {
    id: '06-gazelle-cliffs',
    label: 'Sunlit Gazelle',
    src: '/wallpapers/scenery/06-gazelle-cliffs.jpg',
  },
  {
    id: '07-swans-lake',
    label: 'Mirror Swans',
    src: '/wallpapers/scenery/07-swans-lake.jpg',
  },
  {
    id: '08-monarch-meadow',
    label: 'Meadow Dew',
    src: '/wallpapers/scenery/08-monarch-meadow.jpg',
  },
  {
    id: '09-dolphins-sea',
    label: 'Clear Surf Dolphins',
    src: '/wallpapers/scenery/09-dolphins-sea.jpg',
  },
  {
    id: '10-galilee-boat',
    label: 'Galilee Boat',
    src: '/wallpapers/scenery/10-galilee-boat.jpg',
  },
  {
    id: '11-mountain-stream',
    label: 'Mountain Stream',
    src: '/wallpapers/scenery/11-mountain-stream.jpg',
  },
  {
    id: '12-sage-hills',
    label: 'Pasture Hills',
    src: '/wallpapers/scenery/12-sage-hills.jpg',
  },
  {
    id: '13-wheat-harvest',
    label: 'Golden Harvest',
    src: '/wallpapers/scenery/13-wheat-harvest.jpg',
  },
  {
    id: '14-almond-blossoms',
    label: 'Almond Blossoms',
    src: '/wallpapers/scenery/14-almond-blossoms.jpg',
  },
  {
    id: '15-harbor-skyline',
    label: 'Harbor Horizon',
    src: '/wallpapers/scenery/15-harbor-skyline.jpg',
  },
];

export const WALLPAPER_SIZE_PRESETS: Record<
  WallpaperPresetId,
  { label: string; w: number; h: number; safeTopFraction: number }
> = {
  'desktop-hd': {
    label: 'Desktop HD (1920×1080 · Right-Side Safe Column)',
    w: 1920,
    h: 1080,
    safeTopFraction: 0.12,
  },
  'desktop-4k': {
    label: 'Desktop 4K UHD (3840×2160 · Right-Side Safe Column)',
    w: 3840,
    h: 2160,
    safeTopFraction: 0.12,
  },
  'mobile-lock': {
    label: 'Mobile Lock Screen (1179×2556 · Clock Safe Zone)',
    w: 1179,
    h: 2556,
    safeTopFraction: 0.34,
  },
  'android-tall': {
    label: 'Android Full Screen (1080×2400)',
    w: 1080,
    h: 2400,
    safeTopFraction: 0.3,
  },
};

export const WALLPAPER_BG_THEMES: Record<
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

export function getLocalYmd(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function cleanQuoteText(verseText: string): string {
  return verseText.replace(/^[\s"“”]+|[\s"“”]+$/g, '').trim();
}

export function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function drawSceneryCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const targetRatio = w / Math.max(1, h);
  if (imgRatio > targetRatio) {
    const drawW = h * imgRatio;
    ctx.drawImage(img, (w - drawW) / 2, 0, drawW, h);
    return;
  }
  const drawH = w / imgRatio;
  ctx.drawImage(img, 0, (h - drawH) / 2, w, drawH);
}

export function drawRightColumnSceneryOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  word: ResolvedDailyWord,
) {
  const isPortrait = h > w;

  if (!isPortrait) {
    // Soft warm ivory gradient over right column while leaving left desktop icon column & center subject untouched
    const fade = ctx.createLinearGradient(w * 0.48, 0, w, 0);
    fade.addColorStop(0, 'rgba(253, 250, 242, 0)');
    fade.addColorStop(0.28, 'rgba(253, 250, 242, 0.72)');
    fade.addColorStop(0.54, 'rgba(253, 250, 242, 0.94)');
    fade.addColorStop(1, 'rgba(253, 250, 242, 0.98)');
    ctx.fillStyle = fade;
    ctx.fillRect(Math.round(w * 0.46), 0, Math.round(w * 0.54), h);

    const colX = w * 0.648;
    const colW = w * 0.298;

    const cleanVerse = cleanQuoteText(word.verseText);
    const quoted = `“${cleanVerse}”`;

    let quoteSize = Math.round(h * 0.036);
    ctx.font = `italic 500 ${quoteSize}px Georgia, serif`;
    let lines = wrapTextLines(ctx, quoted, colW);
    while (lines.length > 7 && quoteSize > Math.round(h * 0.024)) {
      quoteSize = Math.round(quoteSize * 0.92);
      ctx.font = `italic 500 ${quoteSize}px Georgia, serif`;
      lines = wrapTextLines(ctx, quoted, colW);
    }

    const lineHeight = quoteSize * 1.44;
    const pillH = Math.round(h * 0.036);
    const refH = Math.round(h * 0.032);
    const totalH =
      pillH + h * 0.026 + lines.length * lineHeight + h * 0.026 + refH;
    const startY = Math.max(h * 0.16, (h - totalH) / 2);

    // Category pill
    ctx.save();
    ctx.textAlign = 'left';
    const tagSize = Math.round(h * 0.0155);
    ctx.font = `700 ${tagSize}px sans-serif`;
    const tagText = `TODAY'S WORD  ·  ${word.word.toUpperCase()}`;
    const pillW = ctx.measureText(tagText).width + tagSize * 2.1;
    ctx.fillStyle = 'rgba(255, 253, 246, 0.9)';
    ctx.strokeStyle = '#c5a15a';
    ctx.lineWidth = Math.max(1.5, h * 0.0016);
    ctx.beginPath();
    ctx.roundRect(colX, startY, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#7a5b22';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagText, colX + tagSize * 1.05, startY + pillH / 2);
    ctx.restore();

    // Verse text
    let y = startY + pillH + h * 0.036;
    ctx.fillStyle = '#132920';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `italic 500 ${quoteSize}px Georgia, serif`;
    for (const ln of lines) {
      ctx.fillText(ln, colX, y);
      y += lineHeight;
    }

    // Citation
    ctx.fillStyle = '#7a5b22';
    ctx.font = `700 ${Math.round(h * 0.021)}px sans-serif`;
    ctx.fillText(
      `— ${word.reference}  ·  ${word.editionCode}`,
      colX,
      y + h * 0.018,
    );

    // Bottom-right subtle mark
    ctx.save();
    ctx.textAlign = 'right';
    ctx.fillStyle = '#2d473d';
    ctx.globalAlpha = 0.78;
    ctx.font = `700 ${Math.round(h * 0.0175)}px sans-serif`;
    ctx.fillText('Understand Bible', w - w * 0.045, h - h * 0.048);
    ctx.restore();
    return;
  }

  // Portrait lock-screen scenery card positioned cleanly below OS lock clock
  const cardW = w * 0.86;
  const cardX = (w - cardW) / 2;
  const cleanVerse = cleanQuoteText(word.verseText);
  const quoted = `“${cleanVerse}”`;

  let quoteSize = Math.round(w * 0.043);
  ctx.font = `italic 500 ${quoteSize}px Georgia, serif`;
  let lines = wrapTextLines(ctx, quoted, cardW * 0.84);
  while (lines.length > 8 && quoteSize > Math.round(w * 0.028)) {
    quoteSize = Math.round(quoteSize * 0.92);
    ctx.font = `italic 500 ${quoteSize}px Georgia, serif`;
    lines = wrapTextLines(ctx, quoted, cardW * 0.84);
  }

  const lineHeight = quoteSize * 1.44;
  const paddingY = h * 0.04;
  const pillH = Math.round(w * 0.056);
  const cardH =
    paddingY * 2 + pillH + h * 0.02 + lines.length * lineHeight + h * 0.045;
  const cardY = Math.min(h - cardH - h * 0.08, h * 0.36);

  ctx.save();
  ctx.fillStyle = 'rgba(253, 250, 242, 0.9)';
  ctx.strokeStyle = 'rgba(197, 161, 90, 0.65)';
  ctx.lineWidth = Math.max(2, w * 0.0022);
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, Math.round(w * 0.032));
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#7a5b22';
  ctx.font = `700 ${Math.round(w * 0.024)}px sans-serif`;
  ctx.fillText(
    `TODAY'S WORD  ·  ${word.word.toUpperCase()}`,
    w / 2,
    cardY + paddingY,
  );

  let y = cardY + paddingY + pillH * 0.95 + h * 0.014;
  ctx.fillStyle = '#132920';
  ctx.font = `italic 500 ${quoteSize}px Georgia, serif`;
  for (const ln of lines) {
    ctx.fillText(ln, w / 2, y);
    y += lineHeight;
  }

  ctx.fillStyle = '#7a5b22';
  ctx.font = `700 ${Math.round(w * 0.027)}px sans-serif`;
  ctx.fillText(
    `— ${word.reference}  ·  ${word.editionCode}`,
    w / 2,
    y + h * 0.014,
  );

  ctx.save();
  ctx.fillStyle = 'rgba(255, 253, 246, 0.9)';
  ctx.font = `700 ${Math.round(w * 0.024)}px sans-serif`;
  ctx.fillText('Understand Bible', w / 2, h - h * 0.045);
  ctx.restore();
}

export function drawGradientWallpaper(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  safeTopFraction: number,
  bgStyle: WallpaperBgStyle,
  word: ResolvedDailyWord,
) {
  const theme = WALLPAPER_BG_THEMES[bgStyle];
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, theme.gradStart);
  grad.addColorStop(0.55, theme.gradMid);
  grad.addColorStop(1, theme.gradEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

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

  const isPortrait = h > w;
  const cardW = isPortrait ? w * 0.84 : w * 0.68;
  const cardH = isPortrait ? h * 0.48 : h * 0.6;
  const cardX = (w - cardW) / 2;
  const cardY = isPortrait ? h * safeTopFraction : (h - cardH) / 2;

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

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = theme.accentColor;
  const tagFontSize = Math.round(Math.min(w, h) * 0.025);
  ctx.font = `700 ${tagFontSize}px sans-serif`;
  ctx.fillText(
    `TODAY'S WORD · ${word.word.toUpperCase()}`,
    w / 2,
    cardY + cardH * 0.13,
  );

  ctx.fillStyle = theme.textColor;
  const quoteSize = Math.round(Math.min(w, h) * (isPortrait ? 0.045 : 0.038));
  ctx.font = `italic 600 ${quoteSize}px Georgia, serif`;
  const cleanVerse = cleanQuoteText(word.verseText);
  const lines = wrapTextLines(ctx, `“${cleanVerse}”`, cardW * 0.84);
  let y = cardY + cardH * 0.3;
  for (const ln of lines) {
    ctx.fillText(ln, w / 2, y);
    y += quoteSize * 1.42;
  }

  ctx.fillStyle = theme.accentColor;
  ctx.font = `700 ${Math.round(quoteSize * 0.65)}px sans-serif`;
  ctx.fillText(
    `— ${word.reference} · ${word.editionCode}`,
    w / 2,
    Math.min(cardY + cardH * 0.84, y + quoteSize * 0.4),
  );

  ctx.fillStyle = theme.textColor;
  ctx.globalAlpha = 0.68;
  ctx.font = `500 ${Math.round(tagFontSize * 0.78)}px sans-serif`;
  ctx.fillText(
    `Understand Bible · ${word.editionName} (${word.licenseLabel})`,
    w / 2,
    h - Math.max(24, h * 0.045),
  );
  ctx.globalAlpha = 1;
}

export function resolveSceneForWord(
  wordId: string,
  sceneryId: string,
): SceneryScene {
  const fallbackScene: SceneryScene = SCENERY_SCENES[0] ?? {
    id: '01-eagle-peaks',
    label: 'Eagle Peaks',
    src: '/wallpapers/scenery/01-eagle-peaks.jpg',
  };
  if (sceneryId !== 'auto') {
    return SCENERY_SCENES.find((s) => s.id === sceneryId) ?? fallbackScene;
  }
  const wordIdx = Math.max(
    0,
    DAILY_WORDS.findIndex((dw) => dw.id === wordId),
  );
  return SCENERY_SCENES[wordIdx % SCENERY_SCENES.length] ?? fallbackScene;
}

export function loadDailyWallpaperPrefs(): DailyWallpaperPrefs {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_DAILY_WALLPAPER_PREFS };
  }
  try {
    const raw = localStorage.getItem(DAILY_WALLPAPER_PREFS_KEY);
    if (!raw) return { ...DEFAULT_DAILY_WALLPAPER_PREFS };
    const parsed = JSON.parse(raw) as Partial<DailyWallpaperPrefs>;
    const presetId =
      parsed.presetId === 'desktop-4k' ? 'desktop-4k' : 'desktop-hd';
    const backdropMode =
      parsed.backdropMode === 'gradient' ? 'gradient' : 'scenery';
    const bgStyle =
      parsed.bgStyle && parsed.bgStyle in WALLPAPER_BG_THEMES
        ? parsed.bgStyle
        : DEFAULT_DAILY_WALLPAPER_PREFS.bgStyle;
    const sceneryId =
      typeof parsed.sceneryId === 'string' && parsed.sceneryId.length > 0
        ? parsed.sceneryId
        : 'auto';
    const next: DailyWallpaperPrefs = {
      enabled:
        typeof parsed.enabled === 'boolean'
          ? parsed.enabled
          : DEFAULT_DAILY_WALLPAPER_PREFS.enabled,
      presetId,
      backdropMode,
      sceneryId,
      bgStyle,
    };
    if (typeof parsed.lastAppliedDate === 'string') {
      next.lastAppliedDate = parsed.lastAppliedDate;
    }
    if (typeof parsed.lastAppliedAt === 'string') {
      next.lastAppliedAt = parsed.lastAppliedAt;
    }
    if (typeof parsed.lastAppliedRef === 'string') {
      next.lastAppliedRef = parsed.lastAppliedRef;
    }
    if (typeof parsed.lastAppliedWord === 'string') {
      next.lastAppliedWord = parsed.lastAppliedWord;
    }
    if (typeof parsed.lastError === 'string') {
      next.lastError = parsed.lastError;
    }
    return next;
  } catch {
    return { ...DEFAULT_DAILY_WALLPAPER_PREFS };
  }
}

export function saveDailyWallpaperPrefs(
  patch: Partial<DailyWallpaperPrefs>,
): DailyWallpaperPrefs {
  const current = loadDailyWallpaperPrefs();
  const next: DailyWallpaperPrefs = { ...current, ...patch };
  if (patch.lastError === undefined && 'lastError' in patch) {
    delete next.lastError;
  }
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(DAILY_WALLPAPER_PREFS_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(DAILY_WALLPAPER_EVENT));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
  return next;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Unable to load scenery: ${src}`));
    img.src = src;
  });
}

export async function renderDailyWallpaperPng(params: {
  word: ResolvedDailyWord;
  presetId: 'desktop-hd' | 'desktop-4k';
  backdropMode: BackdropMode;
  sceneryId: string;
  bgStyle: WallpaperBgStyle;
}): Promise<string> {
  const preset = WALLPAPER_SIZE_PRESETS[params.presetId];
  const canvas = document.createElement('canvas');
  canvas.width = preset.w;
  canvas.height = preset.h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to initialize canvas for daily wallpaper.');
  }

  if (params.backdropMode === 'scenery') {
    const scene = resolveSceneForWord(params.word.id, params.sceneryId);
    try {
      const img = await loadImage(scene.src);
      drawSceneryCover(ctx, img, preset.w, preset.h);
      drawRightColumnSceneryOverlay(ctx, preset.w, preset.h, params.word);
      return canvas.toDataURL('image/png');
    } catch {
      // Fall back cleanly to gradient theme so daily auto-wallpaper never fails blank
    }
  }

  drawGradientWallpaper(
    ctx,
    preset.w,
    preset.h,
    preset.safeTopFraction,
    params.bgStyle,
    params.word,
  );
  return canvas.toDataURL('image/png');
}

let inFlightApply = false;

export async function applyDailyWallpaperNow(
  locale: Locale,
  options?: {
    force?: boolean;
    overridePrefs?: Partial<DailyWallpaperPrefs> | undefined;
  },
): Promise<{
  applied: boolean;
  skipped?: boolean | undefined;
  message: string;
  prefs: DailyWallpaperPrefs;
}> {
  const prefs = {
    ...loadDailyWallpaperPrefs(),
    ...(options?.overridePrefs ?? {}),
  };
  const todayYmd = getLocalYmd();

  if (
    !options?.force &&
    (!prefs.enabled || prefs.lastAppliedDate === todayYmd)
  ) {
    return {
      applied: false,
      skipped: true,
      message: !prefs.enabled
        ? 'Daily live wallpaper is turned off.'
        : `Today's wallpaper (${todayYmd}) is already applied.`,
      prefs,
    };
  }

  if (inFlightApply) {
    return {
      applied: false,
      skipped: true,
      message: 'Applying wallpaper already in progress...',
      prefs,
    };
  }

  inFlightApply = true;
  try {
    const word = getDailyWord(new Date(), locale);
    const pngDataUrl = await renderDailyWallpaperPng({
      word,
      presetId: prefs.presetId,
      backdropMode: prefs.backdropMode,
      sceneryId: prefs.sceneryId,
      bgStyle: prefs.bgStyle,
    });

    // Include a fresh suffix on forced updates so Windows immediately reloads the file
    const filename = options?.force
      ? `understand-bible-daily-${todayYmd}-${Date.now()}.png`
      : `understand-bible-daily-${todayYmd}.png`;

    const result = await setOsWallpaperViaTauri(pngDataUrl, filename);
    if (!result.applied) {
      const updated = saveDailyWallpaperPrefs({
        lastError: result.message,
      });
      return { applied: false, message: result.message, prefs: updated };
    }

    const updated = saveDailyWallpaperPrefs({
      lastAppliedDate: todayYmd,
      lastAppliedAt: new Date().toISOString(),
      lastAppliedRef: word.reference,
      lastAppliedWord: word.word,
      lastError: undefined,
    });
    return {
      applied: true,
      message: `Desktop wallpaper updated: ${word.word} (${word.reference}).`,
      prefs: updated,
    };
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : 'Unable to apply daily wallpaper.';
    const updated = saveDailyWallpaperPrefs({ lastError: msg });
    return { applied: false, message: msg, prefs: updated };
  } finally {
    inFlightApply = false;
  }
}
