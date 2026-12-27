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

const NUMBER_WORDS: Record<string, string> = {
  first: '1',
  '1st': '1',
  one: '1',
  second: '2',
  '2nd': '2',
  two: '2',
  third: '3',
  '3rd': '3',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  ten: '10',
  eleven: '11',
  twelve: '12',
  thirteen: '13',
  fourteen: '14',
  fifteen: '15',
  sixteen: '16',
  seventeen: '17',
  eighteen: '18',
  nineteen: '19',
  twenty: '20',
};

function normalizeVoiceText(raw: string): string {
  let clean = raw
    .toLowerCase()
    .replace(/[;,:./-]+/g, ' ')
    .replace(
      /\b(open|go to|read|show|chapter|verse|verses|vs|ch|please)\b/g,
      ' ',
    )
    .replace(/\s+/g, ' ')
    .trim();

  // Convert common spoken words into digits ("john four four" -> "john 4 4", "first john" -> "1 john")
  clean = clean
    .split(' ')
    .map((tok) => NUMBER_WORDS[tok] ?? tok)
    .join(' ');

  return clean;
}

/**
 * Parses spoken Scripture references such as:
 * - "john 4;4" / "john 4:4" / "john 4 4"
 * - "john chapter 4 verse 4"
 * - "first john 2 3" / "1 corinthians 13:4"
 * - "psalm 23" / "genesis 1"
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

  const normalized = normalizeVoiceText(raw);

  // Sort longer names first so "1 john" / "2 john" / "3 john" match before "john",
  // and "song of solomon" matches before shorter abbreviations.
  const sortedBooks = [...BIBLE_BOOKS].sort(
    (a, b) => b.names.en.length - a.names.en.length,
  );

  for (const book of sortedBooks) {
    const candidates = [
      book.names.en.toLowerCase(),
      ...book.abbreviations.en.map((a) => a.toLowerCase()),
    ].sort((a, b) => b.length - a.length);

    for (const alias of candidates) {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(?:^|\\s)${escaped}(?=\\s|$|\\d)`, 'i');
      const hit = regex.exec(normalized);
      if (hit) {
        const afterBook = normalized.slice(hit.index + hit[0].length).trim();
        const nums = afterBook.match(/\d+/g) ?? [];
        const rawCh = nums[0] ? parseInt(nums[0], 10) : 1;
        const rawV = nums[1] ? parseInt(nums[1], 10) : 1;
        const chapter = Math.min(
          Math.max(1, Number.isFinite(rawCh) ? rawCh : 1),
          book.chaptersCount || 150,
        );
        const verse = Math.max(1, Number.isFinite(rawV) ? rawV : 1);

        return {
          type: 'navigate',
          bookId: book.id,
          bookName: book.names.en,
          chapter,
          verse,
        };
      }
    }
  }

  return { type: 'unknown', raw };
}
