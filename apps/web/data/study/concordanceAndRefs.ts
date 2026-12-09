export interface CrossReferenceLink {
  targetRef: string;
  targetBookId: string;
  targetChapter: number;
  targetVerse: number;
  category: 'quotation' | 'fulfillment' | 'parallel' | 'theme';
  note: string;
}

export interface ChapterCrossRefSet {
  fromVerse: number;
  links: CrossReferenceLink[];
}

export interface StrongsLexiconEntry {
  strongsId: string;
  language: 'Hebrew' | 'Greek';
  originalWord: string;
  transliteration: string;
  lemma: string;
  partOfSpeech: string;
  gloss: string;
  definition: string;
  usageCount: number;
  sampleRefs: Array<{
    ref: string;
    bookId: string;
    chapter: number;
    verse: number;
  }>;
  matchTerms: string[];
}

export const CROSS_REFERENCE_ATTRIBUTION =
  'Cross-reference connections curated from OpenBible.info Cross-References (CC BY 4.0) & USFM edition internal \\x markers.';

export const CONCORDANCE_ATTRIBUTION =
  'Original-language lexical roots & Strong’s entries anchored to STEPBible TBESH/TBESG/TAHOT/TAGNT (Tyndale House, Cambridge · CC BY 4.0).';

export const CROSS_REFERENCES_BY_CHAPTER: Record<string, ChapterCrossRefSet[]> =
  {
    GEN_1: [
      {
        fromVerse: 1,
        links: [
          {
            targetRef: 'John 1:1–3',
            targetBookId: 'JHN',
            targetChapter: 1,
            targetVerse: 1,
            category: 'theme',
            note: 'The eternal Word present with God before creation began',
          },
          {
            targetRef: 'Psalm 104:24',
            targetBookId: 'PSA',
            targetChapter: 104,
            targetVerse: 24,
            category: 'theme',
            note: 'Creation fashioned in manifold wisdom',
          },
          {
            targetRef: 'Revelation 21:1',
            targetBookId: 'REV',
            targetChapter: 21,
            targetVerse: 1,
            category: 'parallel',
            note: 'From the first heavens and earth to the new heavens and new earth',
          },
        ],
      },
      {
        fromVerse: 3,
        links: [
          {
            targetRef: 'John 1:5',
            targetBookId: 'JHN',
            targetChapter: 1,
            targetVerse: 5,
            category: 'theme',
            note: 'Light shining in darkness that darkness cannot overcome',
          },
          {
            targetRef: '2 Corinthians 4:6',
            targetBookId: '2CO',
            targetChapter: 4,
            targetVerse: 6,
            category: 'quotation',
            note: 'God who commanded light to shine out of darkness shines in human hearts',
          },
        ],
      },
      {
        fromVerse: 26,
        links: [
          {
            targetRef: 'Ephesians 1:4–5',
            targetBookId: 'EPH',
            targetChapter: 1,
            targetVerse: 4,
            category: 'theme',
            note: 'Human dignity, covenant image, and adoption in Christ',
          },
          {
            targetRef: 'Matthew 19:4',
            targetBookId: 'MAT',
            targetChapter: 19,
            targetVerse: 4,
            category: 'quotation',
            note: 'Jesus affirms male and female created from the beginning',
          },
        ],
      },
    ],
    EXO_14: [
      {
        fromVerse: 14,
        links: [
          {
            targetRef: 'Romans 8:31',
            targetBookId: 'ROM',
            targetChapter: 8,
            targetVerse: 31,
            category: 'theme',
            note: 'If God fights for His people, who can prevail against them?',
          },
        ],
      },
      {
        fromVerse: 21,
        links: [
          {
            targetRef: '1 Corinthians 10:1–2',
            targetBookId: '1CO',
            targetChapter: 10,
            targetVerse: 1,
            category: 'theme',
            note: 'Passing through the sea viewed as covenant deliverance',
          },
        ],
      },
    ],
    PSA_23: [
      {
        fromVerse: 1,
        links: [
          {
            targetRef: 'John 10:11',
            targetBookId: 'JHN',
            targetChapter: 10,
            targetVerse: 11,
            category: 'fulfillment',
            note: 'Jesus declares Himself the Good Shepherd who lays down His life',
          },
          {
            targetRef: 'Revelation 7:17',
            targetBookId: 'REV',
            targetChapter: 7,
            targetVerse: 17,
            category: 'parallel',
            note: 'The Lamb will shepherd them and guide them to springs of living water',
          },
        ],
      },
      {
        fromVerse: 4,
        links: [
          {
            targetRef: 'Romans 8:38–39',
            targetBookId: 'ROM',
            targetChapter: 8,
            targetVerse: 38,
            category: 'theme',
            note: 'Neither death nor darkness can separate the believer from God’s presence',
          },
        ],
      },
    ],
    ISA_53: [
      {
        fromVerse: 5,
        links: [
          {
            targetRef: 'Romans 4:25',
            targetBookId: 'ROM',
            targetChapter: 4,
            targetVerse: 25,
            category: 'fulfillment',
            note: 'Delivered over for our trespasses and raised for our justification',
          },
          {
            targetRef: 'Acts 8:32–35',
            targetBookId: 'ACT',
            targetChapter: 8,
            targetVerse: 32,
            category: 'quotation',
            note: 'Philip proclaims Jesus beginning directly from this passage',
          },
        ],
      },
    ],
    MAT_1: [
      {
        fromVerse: 1,
        links: [
          {
            targetRef: 'Genesis 12:1–3',
            targetBookId: 'GEN',
            targetChapter: 12,
            targetVerse: 1,
            category: 'fulfillment',
            note: 'Abrahamic covenant blessing for all families of the earth',
          },
          {
            targetRef: 'Genesis 49:10',
            targetBookId: 'GEN',
            targetChapter: 49,
            targetVerse: 10,
            category: 'fulfillment',
            note: 'The scepter and royal line through Judah',
          },
          {
            targetRef: 'Luke 3:23–38',
            targetBookId: 'LUK',
            targetChapter: 3,
            targetVerse: 23,
            category: 'parallel',
            note: 'Companion Gospel genealogy traced in reverse back to Adam (kept distinct)',
          },
        ],
      },
      {
        fromVerse: 5,
        links: [
          {
            targetRef: 'Ruth 4:18–22',
            targetBookId: 'RUT',
            targetChapter: 4,
            targetVerse: 18,
            category: 'parallel',
            note: 'Boaz and Ruth integrated in the royal Davidic pedigree',
          },
        ],
      },
    ],
    JHN_1: [
      {
        fromVerse: 1,
        links: [
          {
            targetRef: 'Genesis 1:1',
            targetBookId: 'GEN',
            targetChapter: 1,
            targetVerse: 1,
            category: 'theme',
            note: 'Echoes Bereshith ("In the beginning")',
          },
          {
            targetRef: 'Psalm 33:6',
            targetBookId: 'PSA',
            targetChapter: 33,
            targetVerse: 6,
            category: 'theme',
            note: 'By the word of the LORD the heavens were made',
          },
        ],
      },
      {
        fromVerse: 14,
        links: [
          {
            targetRef: 'Exodus 40:34',
            targetBookId: 'EXO',
            targetChapter: 40,
            targetVerse: 34,
            category: 'theme',
            note: 'Tabernacle glory ("pitched His tent / dwelled among us")',
          },
        ],
      },
    ],
    JHN_3: [
      {
        fromVerse: 5,
        links: [
          {
            targetRef: 'Ezekiel 36:25–27',
            targetBookId: 'EZK',
            targetChapter: 36,
            targetVerse: 25,
            category: 'theme',
            note: 'Prophetic promise of cleansing water and new Spirit',
          },
        ],
      },
      {
        fromVerse: 14,
        links: [
          {
            targetRef: 'Numbers 21:8–9',
            targetBookId: 'NUM',
            targetChapter: 21,
            targetVerse: 8,
            category: 'quotation',
            note: 'Moses lifting up the bronze serpent in the wilderness',
          },
        ],
      },
      {
        fromVerse: 16,
        links: [
          {
            targetRef: 'Genesis 22:2',
            targetBookId: 'GEN',
            targetChapter: 22,
            targetVerse: 2,
            category: 'theme',
            note: '"Only/beloved son" language on Mount Moriah',
          },
          {
            targetRef: 'Romans 8:32',
            targetBookId: 'ROM',
            targetChapter: 8,
            targetVerse: 32,
            category: 'parallel',
            note: 'He who did not spare His own Son, but gave Him up for us all',
          },
        ],
      },
    ],
    ROM_8: [
      {
        fromVerse: 28,
        links: [
          {
            targetRef: 'Ephesians 1:11',
            targetBookId: 'EPH',
            targetChapter: 1,
            targetVerse: 11,
            category: 'parallel',
            note: 'Working all things according to the counsel of His will',
          },
        ],
      },
    ],
    '1CO_13': [
      {
        fromVerse: 4,
        links: [
          {
            targetRef: 'John 3:16',
            targetBookId: 'JHN',
            targetChapter: 3,
            targetVerse: 16,
            category: 'theme',
            note: 'Self-giving agape love modeled in God’s gift of His Son',
          },
          {
            targetRef: 'Romans 8:35',
            targetBookId: 'ROM',
            targetChapter: 8,
            targetVerse: 35,
            category: 'theme',
            note: 'Unbreakable love of Christ across suffering',
          },
        ],
      },
    ],
  };

export const STRONGS_LEXICON: StrongsLexiconEntry[] = [
  {
    strongsId: 'H7225',
    language: 'Hebrew',
    originalWord: 'רֵאשִׁית',
    transliteration: 'rēʾšîṯ',
    lemma: 'reshith',
    partOfSpeech: 'Noun Feminine',
    gloss: 'beginning, first, chief, firstfruits',
    definition:
      'Denotes the starting point in time or priority of rank; opens Genesis 1:1 ("Bereshith — In beginning") and recurs in Wisdom literature (Prov 1:7).',
    usageCount: 51,
    sampleRefs: [
      { ref: 'Genesis 1:1', bookId: 'GEN', chapter: 1, verse: 1 },
      { ref: 'John 1:1', bookId: 'JHN', chapter: 1, verse: 1 },
    ],
    matchTerms: ['beginning', 'first', 'chief'],
  },
  {
    strongsId: 'H7307',
    language: 'Hebrew',
    originalWord: 'רוּחַ',
    transliteration: 'rûaḥ',
    lemma: 'ruach',
    partOfSpeech: 'Noun Common',
    gloss: 'Spirit, breath, wind',
    definition:
      'Life-giving breath, wind of God, and the Spirit hovering over primordial waters (Gen 1:2) and blowing across the Red Sea (Exod 14:21).',
    usageCount: 378,
    sampleRefs: [
      { ref: 'Genesis 1:2', bookId: 'GEN', chapter: 1, verse: 2 },
      { ref: 'Exodus 14:21', bookId: 'EXO', chapter: 14, verse: 21 },
    ],
    matchTerms: ['spirit', 'wind', 'breath'],
  },
  {
    strongsId: 'H2617',
    language: 'Hebrew',
    originalWord: 'חֶסֶד',
    transliteration: 'ḥeseḏ',
    lemma: 'chesed',
    partOfSpeech: 'Noun Masculine',
    gloss: 'steadfast covenant love, mercy, kindness',
    definition:
      'Loyal, faithful lovingkindness bound to covenant promises; describes Ruth’s devotion and God’s pursuing mercy in Psalm 23:6.',
    usageCount: 248,
    sampleRefs: [
      { ref: 'Psalm 23:6', bookId: 'PSA', chapter: 23, verse: 6 },
      { ref: 'Ruth 1:8', bookId: 'RUT', chapter: 1, verse: 8 },
    ],
    matchTerms: ['love', 'lovingkindness', 'mercy', 'goodness', 'kindness'],
  },
  {
    strongsId: 'H7462',
    language: 'Hebrew',
    originalWord: 'רָעָה',
    transliteration: 'rāʿâ',
    lemma: 'raah',
    partOfSpeech: 'Verb Qal',
    gloss: 'to pasture, tend, shepherd',
    definition:
      'Active care of a shepherd guiding flocks to water and protecting them from predators (Psalm 23:1: "The LORD is my shepherd").',
    usageCount: 173,
    sampleRefs: [{ ref: 'Psalm 23:1', bookId: 'PSA', chapter: 23, verse: 1 }],
    matchTerms: ['shepherd', 'pasture', 'feed'],
  },
  {
    strongsId: 'H7965',
    language: 'Hebrew',
    originalWord: 'שָׁלוֹם',
    transliteration: 'šālôm',
    lemma: 'shalom',
    partOfSpeech: 'Noun Masculine',
    gloss: 'wholeness, peace, completeness, well-being',
    definition:
      'Far richer than mere absence of conflict: wholeness of body, community harmony, and rightness with God (Isaiah 53:5).',
    usageCount: 237,
    sampleRefs: [
      { ref: 'Isaiah 53:5', bookId: 'ISA', chapter: 53, verse: 5 },
      { ref: 'Psalm 122:6', bookId: 'PSA', chapter: 122, verse: 6 },
    ],
    matchTerms: ['peace', 'wholeness', 'welfare'],
  },
  {
    strongsId: 'G3056',
    language: 'Greek',
    originalWord: 'λόγος',
    transliteration: 'lógos',
    lemma: 'logos',
    partOfSpeech: 'Noun Masculine',
    gloss: 'Word, speech, reason, divine utterance',
    definition:
      'Used in John 1:1–14 for the eternal Son through whom all things were created, echoing Genesis 1 ("And God said") and Jewish Wisdom motifs.',
    usageCount: 330,
    sampleRefs: [
      { ref: 'John 1:1', bookId: 'JHN', chapter: 1, verse: 1 },
      { ref: 'John 1:14', bookId: 'JHN', chapter: 1, verse: 14 },
    ],
    matchTerms: ['word', 'speech', 'message'],
  },
  {
    strongsId: 'G0026',
    language: 'Greek',
    originalWord: 'ἀγάπη',
    transliteration: 'agápē',
    lemma: 'agape',
    partOfSpeech: 'Noun Feminine',
    gloss: 'self-giving love, charity, covenant affection',
    definition:
      'Unconditional, self-sacrificial love seeking the good of another; central to John 3:16, Romans 8:39, and 1 Corinthians 13.',
    usageCount: 116,
    sampleRefs: [
      { ref: '1 Corinthians 13:4', bookId: '1CO', chapter: 13, verse: 4 },
      { ref: 'Romans 8:39', bookId: 'ROM', chapter: 8, verse: 39 },
      { ref: 'John 3:16', bookId: 'JHN', chapter: 3, verse: 16 },
    ],
    matchTerms: ['love', 'charity', 'beloved'],
  },
  {
    strongsId: 'G5457',
    language: 'Greek',
    originalWord: 'φῶς',
    transliteration: 'phōs',
    lemma: 'phos',
    partOfSpeech: 'Noun Neuter',
    gloss: 'light, illumination, moral radiance',
    definition:
      'Radiant revelation piercing spiritual darkness (John 1:5; John 3:19–21; Acts 26).',
    usageCount: 73,
    sampleRefs: [
      { ref: 'John 1:5', bookId: 'JHN', chapter: 1, verse: 5 },
      { ref: 'John 3:19', bookId: 'JHN', chapter: 3, verse: 19 },
    ],
    matchTerms: ['light', 'lights'],
  },
  {
    strongsId: 'G0509',
    language: 'Greek',
    originalWord: 'ἄνωθεν',
    transliteration: 'ánōthen',
    lemma: 'anothen',
    partOfSpeech: 'Adverb',
    gloss: 'from above, anew, again',
    definition:
      'Carries intentional dual meaning in John 3:3: both "again" (understood literally by Nicodemus) and "from above / from heaven" (intended by Jesus).',
    usageCount: 13,
    sampleRefs: [
      { ref: 'John 3:3', bookId: 'JHN', chapter: 3, verse: 3 },
      { ref: 'John 3:7', bookId: 'JHN', chapter: 3, verse: 7 },
    ],
    matchTerms: ['anew', 'again', 'above', 'born'],
  },
  {
    strongsId: 'G4151',
    language: 'Greek',
    originalWord: 'πνεῦμα',
    transliteration: 'pneûma',
    lemma: 'pneuma',
    partOfSpeech: 'Noun Neuter',
    gloss: 'Spirit, wind, breath',
    definition:
      'Greek counterpart to Hebrew ruach; used deliberately in John 3:8 where the wind blows wherever it wills and the Spirit gives new birth.',
    usageCount: 379,
    sampleRefs: [
      { ref: 'John 3:8', bookId: 'JHN', chapter: 3, verse: 8 },
      { ref: 'Romans 8:11', bookId: 'ROM', chapter: 8, verse: 11 },
      { ref: 'Acts 2:4', bookId: 'ACT', chapter: 2, verse: 4 },
    ],
    matchTerms: ['spirit', 'wind', 'breath'],
  },
  {
    strongsId: 'G4102',
    language: 'Greek',
    originalWord: 'πίστις',
    transliteration: 'pístis',
    lemma: 'pistis',
    partOfSpeech: 'Noun Feminine',
    gloss: 'faith, trust, faithfulness',
    definition:
      'Relational trust and allegiance to God’s promise in Christ (Romans 1:17; Ephesians 2:8; 1 Corinthians 13:13).',
    usageCount: 243,
    sampleRefs: [
      { ref: 'Romans 1:17', bookId: 'ROM', chapter: 1, verse: 17 },
      { ref: '1 Corinthians 13:13', bookId: '1CO', chapter: 13, verse: 13 },
    ],
    matchTerms: ['faith', 'believe', 'believes', 'trust', 'faithful'],
  },
  {
    strongsId: 'G5485',
    language: 'Greek',
    originalWord: 'χάρις',
    transliteration: 'cháris',
    lemma: 'charis',
    partOfSpeech: 'Noun Feminine',
    gloss: 'grace, unmerited favor, gracious gift',
    definition:
      'Generous, unmerited favor bestowed freely without earning; emphasized in John 1:14–17 and Ephesians 1:6–7.',
    usageCount: 155,
    sampleRefs: [
      { ref: 'John 1:14', bookId: 'JHN', chapter: 1, verse: 14 },
      { ref: 'Ephesians 1:7', bookId: 'EPH', chapter: 1, verse: 7 },
    ],
    matchTerms: ['grace', 'favor'],
  },
  {
    strongsId: 'G0932',
    language: 'Greek',
    originalWord: 'βασιλεία',
    transliteration: 'basileía',
    lemma: 'basileia',
    partOfSpeech: 'Noun Feminine',
    gloss: 'kingdom, royal reign, sovereignty',
    definition:
      'Not primarily a physical territory, but the active, liberating royal reign of God announced by Jesus (Matthew 5:3; John 3:3–5).',
    usageCount: 162,
    sampleRefs: [
      { ref: 'Matthew 5:3', bookId: 'MAT', chapter: 5, verse: 3 },
      { ref: 'John 3:3', bookId: 'JHN', chapter: 3, verse: 3 },
    ],
    matchTerms: ['kingdom', 'reign', 'king'],
  },
  {
    strongsId: 'G2222',
    language: 'Greek',
    originalWord: 'ζωή',
    transliteration: 'zōḗ',
    lemma: 'zoe',
    partOfSpeech: 'Noun Feminine',
    gloss: 'life, eternal life, fullness of existence',
    definition:
      'Qualitative and eternal life rooted in fellowship with God (John 1:4; John 3:16; John 6:35).',
    usageCount: 135,
    sampleRefs: [
      { ref: 'John 1:4', bookId: 'JHN', chapter: 1, verse: 4 },
      { ref: 'John 3:16', bookId: 'JHN', chapter: 3, verse: 16 },
    ],
    matchTerms: ['life', 'living'],
  },
];

export function getCrossRefsForChapter(
  bookId: string,
  chapterNumber: number,
): ChapterCrossRefSet[] {
  return CROSS_REFERENCES_BY_CHAPTER[`${bookId}_${chapterNumber}`] ?? [];
}

export function findLexiconEntriesForWord(word: string): StrongsLexiconEntry[] {
  const clean = word
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
  if (!clean) return [];
  return STRONGS_LEXICON.filter(
    (e) =>
      e.strongsId.toLowerCase() === clean ||
      e.lemma.toLowerCase().includes(clean) ||
      e.matchTerms.some((m) => clean.includes(m) || m.includes(clean)),
  );
}
