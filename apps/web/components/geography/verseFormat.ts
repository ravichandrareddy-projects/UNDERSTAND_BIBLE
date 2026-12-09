import { BIBLE_BOOKS } from '../../data/bible/books';

export interface MapScriptureRef {
  readable: string;
  bookId?: string | undefined;
  chapter?: number | undefined;
  verse?: number | undefined;
  usx?: string | undefined;
}

const BOOK_NAME_LOOKUP: Map<string, string> = (() => {
  const map = new Map<string, string>();
  for (const book of BIBLE_BOOKS) {
    map.set(book.id.toLowerCase(), book.names.en);
    map.set(book.names.en.toLowerCase(), book.names.en);
    for (const abbr of book.abbreviations.en ?? []) {
      map.set(abbr.toLowerCase(), book.names.en);
    }
  }
  const extraAliases: Array<[string, string]> = [
    ['ex', 'Exodus'],
    ['exod', 'Exodus'],
    ['num', 'Numbers'],
    ['deut', 'Deuteronomy'],
    ['josh', 'Joshua'],
    ['judg', 'Judges'],
    ['1 sam', '1 Samuel'],
    ['2 sam', '2 Samuel'],
    ['1 kgs', '1 Kings'],
    ['2 kgs', '2 Kings'],
    ['1 chr', '1 Chronicles'],
    ['2 chr', '2 Chronicles'],
    ['esth', 'Esther'],
    ['ps', 'Psalms'],
    ['pss', 'Psalms'],
    ['prov', 'Proverbs'],
    ['eccl', 'Ecclesiastes'],
    ['song', 'Song of Solomon'],
    ['isa', 'Isaiah'],
    ['jer', 'Jeremiah'],
    ['lam', 'Lamentations'],
    ['ezek', 'Ezekiel'],
    ['dan', 'Daniel'],
    ['obad', 'Obadiah'],
    ['jonah', 'Jonah'],
    ['jon', 'Jonah'],
    ['mic', 'Micah'],
    ['nah', 'Nahum'],
    ['hab', 'Habakkuk'],
    ['zeph', 'Zephaniah'],
    ['hag', 'Haggai'],
    ['zech', 'Zechariah'],
    ['mal', 'Malachi'],
    ['matt', 'Matthew'],
    ['mt', 'Matthew'],
    ['mk', 'Mark'],
    ['lk', 'Luke'],
    ['jn', 'John'],
    ['acts', 'Acts'],
    ['rom', 'Romans'],
    ['1 cor', '1 Corinthians'],
    ['2 cor', '2 Corinthians'],
    ['gal', 'Galatians'],
    ['eph', 'Ephesians'],
    ['phil', 'Philippians'],
    ['col', 'Colossians'],
    ['1 thess', '1 Thessalonians'],
    ['2 thess', '2 Thessalonians'],
    ['1 tim', '1 Timothy'],
    ['2 tim', '2 Timothy'],
    ['phlm', 'Philemon'],
    ['heb', 'Hebrews'],
    ['jas', 'James'],
    ['1 pet', '1 Peter'],
    ['2 pet', '2 Peter'],
    ['1 jn', '1 John'],
    ['2 jn', '2 John'],
    ['3 jn', '3 John'],
    ['rev', 'Revelation'],
  ];
  for (const [alias, fullName] of extraAliases) {
    map.set(alias, fullName);
  }
  return map;
})();

/**
 * Expands an abbreviated Scripture reference (e.g. "Exod 19:20", "1 Kgs 18:19",
 * "Num 33:12-14") into a clear full Book Name + Chapter:Verse string.
 */
export function formatPlainVerseRef(ref: MapScriptureRef): string {
  const rawReadable = (ref.readable || '').trim();
  const usxBook = ref.usx ? ref.usx.split(/\s+/)[0] : undefined;
  const fallbackBookId = (ref.bookId || usxBook || '').trim().toLowerCase();

  if (rawReadable) {
    const match = rawReadable.match(/^(.+?)\s+(\d+(?::[^\s]+)?)$/);
    if (match) {
      const prefix = match[1]!.replace(/\.$/, '').replace(/\s+/g, ' ').trim();
      const rest = match[2]!;
      const resolved =
        BOOK_NAME_LOOKUP.get(prefix.toLowerCase()) ??
        (fallbackBookId ? BOOK_NAME_LOOKUP.get(fallbackBookId) : undefined);
      if (resolved) {
        return `${resolved} ${rest}`;
      }
    }
    return rawReadable;
  }

  if (ref.usx) {
    const [code, chV] = ref.usx.trim().split(/\s+/);
    const resolved = code
      ? BOOK_NAME_LOOKUP.get(code.toLowerCase())
      : undefined;
    if (resolved && chV) return `${resolved} ${chV}`;
  }

  if (fallbackBookId) {
    const resolved = BOOK_NAME_LOOKUP.get(fallbackBookId);
    if (resolved && typeof ref.chapter === 'number') {
      return `${resolved} ${ref.chapter}${typeof ref.verse === 'number' ? `:${ref.verse}` : ''}`;
    }
  }

  return rawReadable;
}
