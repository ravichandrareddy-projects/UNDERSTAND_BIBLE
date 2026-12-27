import { getEditionAudioRights } from './bibleAudioPolicy';

export type ReferenceAnnouncementMode =
  | 'full' // "John, chapter 3, verse 16." before every verse
  | 'chapter-then-verse' // "John, chapter 3, verse 16." on first verse, "Verse 17." after
  | 'none'; // Read verse text only

const SPEECH_LANG_MAP: Record<string, string> = {
  en: 'en-US',
  ar: 'ar-SA',
  te: 'te-IN',
  hi: 'hi-IN',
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

export function resolveSpeechLang(languageCode: string): string {
  const lower = languageCode.toLowerCase();
  return SPEECH_LANG_MAP[lower] || lower || 'en-US';
}

export function formatSpokenReference(params: {
  bookName: string;
  chapterNumber: number;
  verseNumber: number;
  mode?: ReferenceAnnouncementMode;
  isFirstUtterance?: boolean;
}): string {
  const mode = params.mode ?? 'full';
  if (mode === 'none') return '';
  if (mode === 'chapter-then-verse' && !params.isFirstUtterance) {
    return `Verse ${params.verseNumber}.`;
  }
  return `${params.bookName}, chapter ${params.chapterNumber}, verse ${params.verseNumber}.`;
}

export function buildVerseSpeechText(params: {
  bookName: string;
  chapterNumber: number;
  verseNumber: number;
  verseText: string;
  mode?: ReferenceAnnouncementMode;
  isFirstUtterance?: boolean;
  prefix?: string;
}): string {
  const parts: string[] = [];
  if (params.prefix?.trim()) {
    parts.push(params.prefix.trim());
  }
  const refText = formatSpokenReference({
    bookName: params.bookName,
    chapterNumber: params.chapterNumber,
    verseNumber: params.verseNumber,
    mode: params.mode ?? 'full',
    isFirstUtterance: params.isFirstUtterance ?? true,
  });
  if (refText) {
    parts.push(refText);
  }
  if (params.verseText.trim()) {
    parts.push(params.verseText.trim());
  }
  return parts.join(' ');
}

export function cancelActiveSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakDailyVerse(params: {
  editionId: string;
  editionLanguage: string;
  wordLabel: string;
  bookName: string;
  chapterNumber: number;
  verseNumber: number;
  verseText: string;
  contextText?: string;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onBlocked?: (reason: string) => void;
}): boolean {
  const rights = getEditionAudioRights(params.editionId);
  if (!rights.canSynthesizeSpeech) {
    params.onBlocked?.(rights.notice);
    return false;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    params.onBlocked?.(
      'Voice playback is not supported in this browser. Try Chrome, Edge, or Safari.',
    );
    return false;
  }

  cancelActiveSpeech();

  const segments: string[] = [];
  segments.push(`Word for today: ${params.wordLabel}.`);
  segments.push(
    formatSpokenReference({
      bookName: params.bookName,
      chapterNumber: params.chapterNumber,
      verseNumber: params.verseNumber,
      mode: 'full',
      isFirstUtterance: true,
    }),
  );
  segments.push(params.verseText.trim());
  if (params.contextText?.trim()) {
    segments.push(`Context. ${params.contextText.trim()}`);
  }

  const langTag = resolveSpeechLang(params.editionLanguage);
  const rate = Math.min(1.8, Math.max(0.7, params.rate ?? 0.94));
  let idx = 0;

  const speakNext = () => {
    if (idx >= segments.length) {
      params.onEnd?.();
      return;
    }
    const text = segments[idx++];
    if (!text) {
      speakNext();
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = langTag;
    utter.rate = rate;
    utter.pitch = 0.96;

    const voices = window.speechSynthesis.getVoices();
    const matched = voices.find((v) =>
      v.lang.toLowerCase().startsWith(params.editionLanguage.toLowerCase()),
    );
    if (matched) {
      utter.voice = matched;
      utter.lang = matched.lang;
    }

    utter.onend = () => {
      window.setTimeout(speakNext, idx === 2 ? 220 : 140);
    };
    utter.onerror = () => {
      params.onEnd?.();
    };
    window.speechSynthesis.speak(utter);
  };

  params.onStart?.();
  speakNext();
  return true;
}
