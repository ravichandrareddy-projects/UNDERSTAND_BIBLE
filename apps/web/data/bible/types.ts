export type CanonSection =
  | 'law'
  | 'history'
  | 'wisdom'
  | 'major_prophets'
  | 'minor_prophets'
  | 'gospels'
  | 'acts'
  | 'epistles'
  | 'revelation';

export type Testament = 'OT' | 'NT';

export interface BibleBook {
  id: string; // e.g. 'GEN', 'JHN', 'PSA'
  slug: string; // e.g. 'genesis', 'john', 'psalms'
  testament: Testament;
  section: CanonSection;
  chaptersCount: number;
  names: Partial<Record<string, string>> & {
    en: string;
    te: string;
    ar: string;
  };
  abbreviations: Partial<Record<string, string[]>> & {
    en: string[];
    te: string[];
    ar: string[];
  };
}

export type BibleTradition = 'protestant' | 'catholic' | 'orthodox';

export interface BibleEdition {
  id: string; // e.g. 'eng-web', 'eng-bsb', 'eng-dra', 'tel-irv', 'hin-irv', 'ara-svd'
  name: string;
  code: string;
  language: string; // ISO 639-1 code ('en', 'te', 'hi', 'ar', etc.)
  languageName: string;
  direction: 'ltr' | 'rtl';
  tradition: BibleTradition;
  booksCount: number;
  year?: number;
  license: 'public_domain' | 'cc_by_sa' | 'pilot_licensed' | 'pending_review';
  licenseLabel: string;
  copyright: string;
  available: boolean; // Flag if rights are confirmed and approved for user
  rightsNote?: string;
}

export interface VerseContent {
  verseNumber: number;
  text: string;
  heading?: string | undefined;
  hasFootnote?: boolean | undefined;
  footnoteText?: string | undefined;
}

export interface ChapterContent {
  bookId: string;
  bookName: string;
  chapterNumber: number;
  editionId: string;
  verses: VerseContent[];
  totalVerses: number;
  unavailableReason?: string | undefined;
}

export interface ReadingPosition {
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
  editionId: string;
  scrollPercentage: number;
  updatedAt: string;
}

export type HighlightColor = 'gold' | 'mint' | 'coral' | 'sky' | 'lavender';

export interface Highlight {
  id: string;
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
  color: HighlightColor;
  editionId: string;
  createdAt: string;
}

export interface Bookmark {
  id: string;
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
  editionId: string;
  note?: string | undefined;
  createdAt: string;
}

export type PageAnimationStyle =
  '3d-turn' | 'liquid-glass' | 'calm' | 'instant';

export interface ReaderPreferences {
  fontSize: number; // in pixels, default 18
  lineSpacing: number; // e.g. 1.8
  fontFamily: 'serif' | 'sans';
  verseNumbers: 'superscript' | 'inline' | 'hidden';
  linkScrolling: boolean;
  batchSize: number; // default 5 verses per batch, adjustable
  showWholeChapter?: boolean;
  pageAnimationStyle?: PageAnimationStyle;
  autoScrollWpm?: number;
  primaryEditionId?: string;
  secondaryEditionId?: string;
  tradition?: BibleTradition;
  interfaceLanguage?: string;
  adaptiveFocusEnabled?: boolean;
}
