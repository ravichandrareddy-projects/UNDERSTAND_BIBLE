/**
 * Design Tokens: Typography
 * Reusable across Web and React Native / Expo
 */
import type { Locale } from '../i18n/config';

export interface ScriptTypography {
  fontSerif: string;
  fontSans: string;
  baseFontSize: number;
  scriptureFontSize: number;
  scriptureLineHeight: number;
}

const LATIN_TYPOGRAPHY: ScriptTypography = {
  fontSerif: 'Noto Serif, Georgia, serif',
  fontSans: 'Noto Sans, Segoe UI, system-ui, sans-serif',
  baseFontSize: 16,
  scriptureFontSize: 18,
  scriptureLineHeight: 1.8,
};

export const scriptTypography: Record<Locale, ScriptTypography> = {
  en: LATIN_TYPOGRAPHY,
  es: LATIN_TYPOGRAPHY,
  pt: LATIN_TYPOGRAPHY,
  fr: LATIN_TYPOGRAPHY,
  de: LATIN_TYPOGRAPHY,
  id: LATIN_TYPOGRAPHY,
  sw: LATIN_TYPOGRAPHY,
  ru: {
    fontSerif: 'Noto Serif, Georgia, serif',
    fontSans: 'Noto Sans, system-ui, sans-serif',
    baseFontSize: 16,
    scriptureFontSize: 18,
    scriptureLineHeight: 1.82,
  },
  te: {
    fontSerif: 'Noto Serif Telugu, Noto Serif, serif',
    fontSans: 'Noto Sans Telugu, sans-serif',
    baseFontSize: 16,
    scriptureFontSize: 19,
    scriptureLineHeight: 1.85,
  },
  hi: {
    fontSerif: 'Noto Serif Devanagari, Noto Serif, serif',
    fontSans: 'Noto Sans Devanagari, sans-serif',
    baseFontSize: 16,
    scriptureFontSize: 19,
    scriptureLineHeight: 1.85,
  },
  mr: {
    fontSerif: 'Noto Serif Devanagari, Noto Serif, serif',
    fontSans: 'Noto Sans Devanagari, sans-serif',
    baseFontSize: 16,
    scriptureFontSize: 19,
    scriptureLineHeight: 1.85,
  },
  ta: {
    fontSerif: 'Noto Serif Tamil, Noto Serif, serif',
    fontSans: 'Noto Sans Tamil, sans-serif',
    baseFontSize: 16,
    scriptureFontSize: 19,
    scriptureLineHeight: 1.88,
  },
  kn: {
    fontSerif: 'Noto Serif Kannada, Noto Serif, serif',
    fontSans: 'Noto Sans Kannada, sans-serif',
    baseFontSize: 16,
    scriptureFontSize: 19,
    scriptureLineHeight: 1.85,
  },
  ml: {
    fontSerif: 'Noto Serif Malayalam, Noto Serif, serif',
    fontSans: 'Noto Sans Malayalam, sans-serif',
    baseFontSize: 16,
    scriptureFontSize: 19,
    scriptureLineHeight: 1.9,
  },
  bn: {
    fontSerif: 'Noto Serif Bengali, Noto Serif, serif',
    fontSans: 'Noto Sans Bengali, sans-serif',
    baseFontSize: 16,
    scriptureFontSize: 19,
    scriptureLineHeight: 1.85,
  },
  ar: {
    fontSerif: 'Noto Naskh Arabic, serif',
    fontSans: 'Noto Sans Arabic, sans-serif',
    baseFontSize: 16,
    scriptureFontSize: 20,
    scriptureLineHeight: 1.9,
  },
  ur: {
    fontSerif: 'Noto Nastaliq Urdu, Noto Naskh Arabic, serif',
    fontSans: 'Noto Naskh Arabic, Noto Sans Arabic, sans-serif',
    baseFontSize: 16,
    scriptureFontSize: 20,
    scriptureLineHeight: 2.0,
  },
  zh: {
    fontSerif: 'Noto Serif SC, PingFang SC, serif',
    fontSans: 'Noto Sans SC, Microsoft YaHei, sans-serif',
    baseFontSize: 16,
    scriptureFontSize: 18,
    scriptureLineHeight: 1.85,
  },
  ja: {
    fontSerif: 'Noto Serif JP, Yu Mincho, serif',
    fontSans: 'Noto Sans JP, Hiragino Sans, sans-serif',
    baseFontSize: 16,
    scriptureFontSize: 18,
    scriptureLineHeight: 1.88,
  },
  ko: {
    fontSerif: 'Noto Serif KR, Batang, serif',
    fontSans: 'Noto Sans KR, Malgun Gothic, sans-serif',
    baseFontSize: 16,
    scriptureFontSize: 18,
    scriptureLineHeight: 1.85,
  },
};

export function getScriptTypography(locale: string): ScriptTypography {
  return scriptTypography[locale as Locale] ?? LATIN_TYPOGRAPHY;
}
