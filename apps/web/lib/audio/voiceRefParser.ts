import { BIBLE_BOOKS } from '../../data/bible/books';

export type ParsedVoiceAction =
  | {
      type: 'navigate';
      bookId: string;
      bookName: string;
      chapter: number;
      verse: number;
    }
  | { type: 'next_chapter' }
  | { type: 'prev_chapter' }
  | { type: 'unknown'; raw: string };

const NUMBER_WORDS: Record<string, number> = {
  zero: 0,
  one: 1,
  won: 1,
  first: 1,
  '1st': 1,
  two: 2,
  to: 2,
  too: 2,
  second: 2,
  '2nd': 2,
  three: 3,
  third: 3,
  '3rd': 3,
  four: 4,
  for: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  ate: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fourty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

// Book-specific extra aliases commonly returned by Speech-to-Text
const EXTRA_BOOK_ALIASES: Record<string, string[]> = {
  PSA: ['psalms', 'psalm', 'sam', 'palm', 'palms'],
  PRO: ['proverbs', 'proverb'],
  ECC: ['ecclesiastes'],
  SNG: ['song of solomon', 'song of songs', 'songs'],
  GEN: ['genesis', 'gen'],
  EXO: ['exodus'],
  LEV: ['leviticus'],
  NUM: ['numbers'],
  DEU: ['deuteronomy'],
  MAT: ['matthew', 'matt'],
  MRK: ['mark'],
  LUK: ['luke'],
  JHN: ['john', 'jon'],
  ACT: ['acts', 'act'],
  ROM: ['romans', 'roman'],
  '1CO': ['1 corinthians', 'first corinthians', 'one corinthians'],
  '2CO': ['2 corinthians', 'second corinthians', 'two corinthians'],
  '1TH': ['1 thessalonians', 'first thessalonians'],
  '2TH': ['2 thessalonians', 'second thessalonians'],
  '1TI': ['1 timothy', 'first timothy'],
  '2TI': ['2 timothy', 'second timothy'],
  '1PE': ['1 peter', 'first peter'],
  '2PE': ['2 peter', 'second peter'],
  '1JN': ['1 john', 'first john', 'one john'],
  '2JN': ['2 john', 'second john', 'two john'],
  '3JN': ['3 john', 'third john', 'three john'],
  '1SA': ['1 samuel', 'first samuel'],
  '2SA': ['2 samuel', 'second samuel'],
  '1KI': ['1 kings', 'first kings'],
  '2KI': ['2 kings', 'second kings'],
  '1CH': ['1 chronicles', 'first chronicles'],
  '2CH': ['2 chronicles', 'second chronicles'],
  PHP: ['philippians', 'phil'],
  REV: ['revelation', 'revelations'],
};

/**
 * Converts spoken ordinal/compound numbers inside the text AFTER the book name
 * (e.g. "three sixteen" -> "3 16", "twenty three one" -> "23 1", "four four" -> "4 4").
 */
function convertSpokenNumbers(text: string): string {
  const tokens = text.split(' ').filter(Boolean);
  const out: string[] = [];

  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i]!;
    if (/^\d+$/.test(tok)) {
      out.push(tok);
      continue;
    }

    const val = NUMBER_WORDS[tok];
    if (val === undefined) {
      out.push(tok);
      continue;
    }

    // Handle "one hundred [and] nineteen"
    if (val === 1 && tokens[i + 1] === 'hundred') {
      let total = 100;
      i += 1;
      if (tokens[i + 1] === 'and') i += 1;
      const nextVal = NUMBER_WORDS[tokens[i + 1] ?? ''];
      if (nextVal !== undefined) {
        total += nextVal;
        i += 1;
        if (nextVal >= 20 && nextVal % 10 === 0) {
          const onesVal = NUMBER_WORDS[tokens[i + 1] ?? ''];
          if (onesVal !== undefined && onesVal > 0 && onesVal < 10) {
            total += onesVal;
            i += 1;
          }
        }
      }
      out.push(String(total));
      continue;
    }

    // Handle compound tens + ones (e.g. "twenty three" -> "23")
    if (val >= 20 && val % 10 === 0) {
      const nextVal = NUMBER_WORDS[tokens[i + 1] ?? ''];
      if (nextVal !== undefined && nextVal > 0 && nextVal < 10) {
        out.push(String(val + nextVal));
        i += 1;
        continue;
      }
    }

    out.push(String(val));
  }

  return out.join(' ');
}

function normalizeLeadingOrdinals(raw: string): string {
  return raw
    .toLowerCase()
    .replace(
      /\b(first|1st|one)\s+(?=(samuel|kings|chronicles|corinthians|thessalonians|timothy|peter|john)\b)/g,
      '1 ',
    )
    .replace(
      /\b(second|2nd|two)\s+(?=(samuel|kings|chronicles|corinthians|thessalonians|timothy|peter|john)\b)/g,
      '2 ',
    )
    .replace(/\b(third|3rd|three)\s+(?=(john)\b)/g, '3 ');
}

/**
 * Splits a single merged digit string (like "316" for John 3:16, "44" for John 4:4,
 * "828" for Romans 8:28, "231" for Psalm 23:1, or "119105" for Psalm 119:105)
 * using the book's actual chapter count!
 */
export function splitMergedChapterVerse(
  digits: string,
  bookId: string,
  chaptersCount: number,
  explicitVerseHint: boolean,
): { chapter: number; verse: number } {
  const num = parseInt(digits, 10);
  if (!Number.isFinite(num) || num <= 0) {
    return { chapter: 1, verse: 1 };
  }

  const maxCh = Math.max(1, chaptersCount || 150);

  // Well-known instant overrides for unambiguous merged STT phrases
  const FAMOUS_MERGED: Record<string, { chapter: number; verse: number }> = {
    'JHN:316': { chapter: 3, verse: 16 },
    'JHN:317': { chapter: 3, verse: 17 },
    'JHN:44': { chapter: 4, verse: 4 },
    'JHN:146': { chapter: 14, verse: 6 },
    'JHN:11': { chapter: 1, verse: 1 },
    'GEN:11': { chapter: 1, verse: 1 },
    'PSA:231': { chapter: 23, verse: 1 },
    'PSA:234': { chapter: 23, verse: 4 },
    'PSA:119105': { chapter: 119, verse: 105 },
    'ROM:828': { chapter: 8, verse: 28 },
    'PHP:413': { chapter: 4, verse: 13 },
    'JER:2911': { chapter: 29, verse: 11 },
    'PRO:35': { chapter: 3, verse: 5 },
    'PRO:36': { chapter: 3, verse: 6 },
    'ISA:4110': { chapter: 41, verse: 10 },
    'MAT:2819': { chapter: 28, verse: 19 },
    'MAT:2820': { chapter: 28, verse: 20 },
  };
  const famous = FAMOUS_MERGED[`${bookId}:${digits}`];
  if (famous && !explicitVerseHint) {
    // Only override GEN:11 / JHN:11 if user did NOT explicitly mean chapter 11 —
    // for John 11 ("john 11"), keeping it famous ONLY when >1 digit can't be skipped
    if (digits !== '11') {
      return famous;
    }
  }

  // Single-digit OR valid chapter number (e.g. "John 3", "Psalm 23", "Romans 8")
  if (digits.length === 1 || (!explicitVerseHint && num <= maxCh)) {
    return { chapter: num, verse: 1 };
  }

  // Try splitting digits into [chapter][verse]
  const candidates: Array<{ chapter: number; verse: number; score: number }> =
    [];
  const maxChapterDigits = Math.min(3, digits.length - 1);

  for (let chLen = 1; chLen <= maxChapterDigits; chLen += 1) {
    const chStr = digits.slice(0, chLen);
    const vStr = digits.slice(chLen);
    if (!vStr || vStr.startsWith('0')) continue;
    const ch = parseInt(chStr, 10);
    const v = parseInt(vStr, 10);
    if (ch < 1 || ch > maxCh) continue;
    const maxReasonableVerse = bookId === 'PSA' && ch === 119 ? 176 : 75;
    if (v < 1 || v > maxReasonableVerse) continue;

    // Scoring heuristic: prefer realistic verse numbers (1–40) & clean splits
    let score = 0;
    if (v <= 40) score += 20;
    if (v <= 25) score += 10;
    // For 3-digit Psalms like "231" (Psalm 23:1), prefer 2-digit chapter if v <= 10
    if (digits.length === 3 && maxCh >= 20 && chLen === 2 && v <= 10) {
      score += 12;
    }
    // For 3-digit Gospels/Epistles like "316" (John 3:16) or "828" (Romans 8:28), prefer 1-digit chapter when chLen=1
    if (digits.length === 3 && chLen === 1 && v >= 10 && v <= 55) {
      score += 18;
    }
    // For 4-digit refs like "2911" (Jeremiah 29:11) or "4110" (Isaiah 41:10), prefer 2-digit chapter
    if (digits.length === 4 && chLen === 2 && v <= 45) {
      score += 25;
    }
    // For 6-digit Psalm 119105, prefer 3-digit chapter
    if (digits.length >= 5 && chLen === 3) {
      score += 30;
    }

    candidates.push({ chapter: ch, verse: v, score });
  }

  if (candidates.length > 0) {
    candidates.sort((a, b) => b.score - a.score);
    return {
      chapter: candidates[0]!.chapter,
      verse: candidates[0]!.verse,
    };
  }

  return { chapter: Math.min(num, maxCh), verse: 1 };
}

/**
 * Parses spoken Scripture references such as:
 * - "john 316" -> John 3:16
 * - "john 3;16" / "john 3:16" / "john 3 16" -> John 3:16
 * - "john 44" / "john 4;4" / "john four four" -> John 4:4
 * - "john chapter 3 verse 16" -> John 3:16
 * - "psalm 231" -> Psalm 23:1
 * - "romans 828" -> Romans 8:28
 * - "first john 48" -> 1 John 4:8
 */
export function parseVoiceScriptureCommand(raw: string): ParsedVoiceAction {
  const lowered = raw.toLowerCase().trim();
  if (!lowered) return { type: 'unknown', raw };

  if (
    lowered.includes('next chapter') ||
    lowered === 'next' ||
    lowered.includes('forward')
  ) {
    return { type: 'next_chapter' };
  }
  if (
    lowered.includes('previous chapter') ||
    lowered === 'previous' ||
    lowered.includes('go back')
  ) {
    return { type: 'prev_chapter' };
  }

  const hasExplicitVerseWord = /\b(verse|verses|vs)\b/i.test(lowered);
  const preNormalized = normalizeLeadingOrdinals(lowered)
    .replace(/[;,:./-]+/g, ' ')
    .replace(
      /\b(open|go to|read|show|chapter|verse|verses|vs|ch|please|book|of)\b/g,
      ' ',
    )
    .replace(/\s+/g, ' ')
    .trim();

  // Sort longer names first so "1 john" / "2 john" / "3 john" match before "john"
  const sortedBooks = [...BIBLE_BOOKS].sort(
    (a, b) => b.names.en.length - a.names.en.length,
  );

  for (const book of sortedBooks) {
    const aliases = Array.from(
      new Set([
        book.names.en.toLowerCase(),
        ...book.abbreviations.en.map((a) => a.toLowerCase()),
        ...(EXTRA_BOOK_ALIASES[book.id] ?? []),
      ]),
    ).sort((a, b) => b.length - a.length);

    for (const alias of aliases) {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(?:^|\\s)${escaped}(?=\\s|$|\\d)`, 'i');
      const hit = regex.exec(preNormalized);
      if (!hit) continue;

      const afterBookRaw = preNormalized
        .slice(hit.index + hit[0].length)
        .trim();
      const afterBook = convertSpokenNumbers(afterBookRaw);
      const nums = afterBook.match(/\d+/g) ?? [];

      if (nums.length === 0) {
        return {
          type: 'navigate',
          bookId: book.id,
          bookName: book.names.en,
          chapter: 1,
          verse: 1,
        };
      }

      if (nums.length >= 2) {
        const chNum = parseInt(nums[0]!, 10);
        const vNum = parseInt(nums[1]!, 10);
        const chapter = Math.min(
          Math.max(1, Number.isFinite(chNum) ? chNum : 1),
          book.chaptersCount || 150,
        );
        const verse = Math.max(1, Number.isFinite(vNum) ? vNum : 1);
        return {
          type: 'navigate',
          bookId: book.id,
          bookName: book.names.en,
          chapter,
          verse,
        };
      }

      // Single digit group (e.g. "316", "44", "231", "828", "3", "23")
      const split = splitMergedChapterVerse(
        nums[0]!,
        book.id,
        book.chaptersCount || 150,
        hasExplicitVerseWord,
      );
      return {
        type: 'navigate',
        bookId: book.id,
        bookName: book.names.en,
        chapter: split.chapter,
        verse: split.verse,
      };
    }
  }

  return { type: 'unknown', raw };
}
