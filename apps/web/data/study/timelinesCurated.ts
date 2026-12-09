export interface TimelineEra {
  id: string;
  order: number;
  title: string;
  defaultSpan: string;
  isUndated?: boolean;
  datesDiffer?: boolean;
  alternativeDatesSummary?: string;
  keyChapters: Array<{ label: string; bookId: string; chapter: number }>;
  summary: string;
  dominantEmpire: string;
}

export interface GenealogicalAccountNode {
  name: string;
  role: string;
  verseRef: string;
  confidence:
    'stated' | 'stated_elsewhere' | 'inferred' | 'disputed' | 'tradition';
}

export interface RoyalSynchronismRow {
  eraSpan: string;
  judahKing: string;
  judahProphetOrNote: string;
  israelKing: string;
  israelProphetOrNote: string;
  scriptureRef: {
    label: string;
    bookId: string;
    chapter: number;
    verse: number;
  };
}

export const TIMELINE_CLARITY_ERAS: TimelineEra[] = [
  {
    id: 'primeval',
    order: 1,
    title: 'Primeval History (Creation, Flood & Babel)',
    defaultSpan: 'Undated (Creation Origin)',
    isUndated: true,
    keyChapters: [
      { label: 'Gen 1–3', bookId: 'GEN', chapter: 1 },
      { label: 'Gen 5', bookId: 'GEN', chapter: 5 },
      { label: 'Gen 11', bookId: 'GEN', chapter: 11 },
    ],
    summary:
      'Genesis 1–11 establishes theological origins rather than an absolute BC calendar year. Genealogies in Genesis 5 & 11 record ancestral milestones.',
    dominantEmpire: 'Ancient Near Eastern Antiquity',
  },
  {
    id: 'patriarchs',
    order: 2,
    title: 'The Patriarchs (Abraham, Isaac, Jacob & Joseph)',
    defaultSpan: 'Wide Range · c. 2100–1700 BC (Dates Differ)',
    datesDiffer: true,
    alternativeDatesSummary:
      'Depends directly on whether the Exodus is dated early (c. 1446 BC) or late (13th century BC), plus how Egyptian Sojourn lengths are reckoned.',
    keyChapters: [
      { label: 'Gen 12', bookId: 'GEN', chapter: 12 },
      { label: 'Gen 22', bookId: 'GEN', chapter: 22 },
      { label: 'Gen 49', bookId: 'GEN', chapter: 49 },
    ],
    summary:
      'Covenant promise from Ur & Haran to Canaan, culminating in twelve tribes preserved in Egypt through Joseph.',
    dominantEmpire: 'Middle Bronze Canaan & Egypt',
  },
  {
    id: 'exodus',
    order: 3,
    title: 'Egypt & Exodus',
    defaultSpan: 'Early c. 1446 BC  OR  Late c. 1270–1260 BC',
    datesDiffer: true,
    alternativeDatesSummary:
      'Early Date (c. 1446 BC): Counts 480 years back from Solomon’s 4th year (1 Kgs 6:1). Late Date (c. 1270 BC): Aligns Ramesses store-cities (Exod 1:11) & Late Bronze Canaan transitions.',
    keyChapters: [
      { label: 'Exod 14', bookId: 'EXO', chapter: 14 },
      { label: 'Exod 19–20', bookId: 'EXO', chapter: 19 },
    ],
    summary:
      'Deliverance across the Red Sea and establishment of the Sinai covenant law. Both major chronological models are presented side-by-side cleanly.',
    dominantEmpire: 'New Kingdom Egypt (18th/19th Dynasty)',
  },
  {
    id: 'wilderness-conquest',
    order: 4,
    title: 'Wilderness & Conquest',
    defaultSpan: 'Follows Exodus Option (40 Years + Canaan Entry)',
    datesDiffer: true,
    alternativeDatesSummary:
      'Placed immediately following either the Early (15th c. BC) or Late (13th c. BC) Exodus chronology.',
    keyChapters: [{ label: 'Exod 19–20', bookId: 'EXO', chapter: 19 }],
    summary:
      'Forty years in Sinai/Kadesh-barnea wilderness, Jordan crossing, and inheritance settlement among the twelve tribes.',
    dominantEmpire: 'Late Bronze Canaanite City-States',
  },
  {
    id: 'judges',
    order: 5,
    title: 'Judges (incl. Ruth)',
    defaultSpan: 'Approx. 14th–11th Centuries BC (Overlapping Judgeships)',
    datesDiffer: true,
    alternativeDatesSummary:
      'Regional judgeships (Othniel, Deborah, Gideon, Samson) likely overlapped across different tribes rather than running strictly back-to-back.',
    keyChapters: [
      { label: 'Ruth 1', bookId: 'RUT', chapter: 1 },
      { label: 'Ruth 4', bookId: 'RUT', chapter: 4 },
    ],
    summary:
      'Tribal confederation in Canaan alongside quiet covenant faithfulness in Bethlehem (Book of Ruth).',
    dominantEmpire: 'Iron Age I Levant',
  },
  {
    id: 'united-monarchy',
    order: 6,
    title: 'United Monarchy (Saul, David & Solomon)',
    defaultSpan: 'c. 1050–930 BC',
    datesDiffer: true,
    alternativeDatesSummary:
      'Solomon’s 4th regnal year (Temple foundation) is widely placed around c. 966/967 BC.',
    keyChapters: [
      { label: 'Psalm 23', bookId: 'PSA', chapter: 23 },
      { label: 'Psalm 122', bookId: 'PSA', chapter: 122 },
    ],
    summary:
      'Jerusalem established as royal capital; David receives the eternal throne covenant (2 Sam 7); Temple erected under Solomon.',
    dominantEmpire: 'United Israelite Kingdom',
  },
  {
    id: 'divided-kingdom',
    order: 7,
    title: 'Divided Kingdom (Israel & Judah)',
    defaultSpan: 'c. 930–722 BC (Default: Thiele · Alternatives Available)',
    datesDiffer: true,
    alternativeDatesSummary:
      'Default uses Edwin Thiele’s synchronization of accession vs non-accession year counting and father-son coregencies. Scholars also consult Albright, Galil, and Kitchen.',
    keyChapters: [{ label: '2 Kgs 10', bookId: '2KI', chapter: 10 }],
    summary:
      'Parallel royal dynasties in Samaria (Houses of Jeroboam, Omri, Jehu) and Jerusalem (House of David), confronted by Elijah, Elisha, Amos, Hosea, and Isaiah.',
    dominantEmpire: 'Aram-Damascus & Neo-Assyrian Empire',
  },
  {
    id: 'fall-of-samaria',
    order: 8,
    title: 'Fall of Samaria (Northern Kingdom)',
    defaultSpan: '722/721 BC',
    datesDiffer: true,
    alternativeDatesSummary:
      'Tiglath-pileser III, Shalmaneser V, and Sargon II campaigns place Samaria’s final fall across 722/721 BC depending on siege vs deportation year.',
    keyChapters: [
      { label: '2 Kgs 10 (Jehu Dynasty)', bookId: '2KI', chapter: 10 },
    ],
    summary:
      'Assyrian conquest of Samaria and dispersion of northern tribes, while Judah under Hezekiah survives Sennacherib’s siege.',
    dominantEmpire: 'Neo-Assyrian Empire',
  },
  {
    id: 'fall-of-jerusalem-exile',
    order: 9,
    title: 'Fall of Jerusalem & Babylonian Exile',
    defaultSpan: '587/586 BC (Both Years Shown)',
    datesDiffer: true,
    alternativeDatesSummary:
      'Chronologists divide between July 587 BC and July 586 BC based on Tishri vs Nisan regnal-year reckoning in Jeremiah, Kings, and Babylonian Chronicles.',
    keyChapters: [{ label: 'Isa 53', bookId: 'ISA', chapter: 53 }],
    summary:
      'Nebuchadnezzar destroys Solomon’s Temple; Judah endures 70 years of prophetic chastening and exilic promise.',
    dominantEmpire: 'Neo-Babylonian Empire',
  },
  {
    id: 'return-second-temple',
    order: 10,
    title: 'Return & Second Temple',
    defaultSpan: 'From 538 BC',
    keyChapters: [
      { label: 'Psalm 122 (Temple Zion)', bookId: 'PSA', chapter: 122 },
    ],
    summary:
      'Cyrus’ 538 BC edict of return; Zerubbabel, Ezra, and Nehemiah rebuild altar, Second Temple (516 BC), and Jerusalem walls.',
    dominantEmpire: 'Achaemenid Persian Empire',
  },
  {
    id: 'intertestamental',
    order: 11,
    title: 'Between the Testaments (incl. Maccabean Period)',
    defaultSpan: 'Approx. 400–4 BC',
    keyChapters: [{ label: 'Tobit 1 (DRA)', bookId: 'TOB', chapter: 1 }],
    summary:
      'Hellenistic transformations, Septuagint translation in Alexandria, rise of Pharisees/Sadducees/Synagogues, and Maccabean struggle preserved in Catholic/Orthodox canons.',
    dominantEmpire: 'Hellenistic Empires → Early Rome',
  },
  {
    id: 'jesus-ministry',
    order: 12,
    title: 'Life & Ministry of Jesus',
    defaultSpan: 'Birth c. 6–4 BC · Crucifixion c. AD 30 or AD 33',
    datesDiffer: true,
    alternativeDatesSummary:
      'Astronomical Passover Friday alignments highlight both April AD 30 and April AD 33 as leading historical dates.',
    keyChapters: [
      { label: 'Matt 1', bookId: 'MAT', chapter: 1 },
      { label: 'Luke 2–3', bookId: 'LUK', chapter: 2 },
      { label: 'John 1 & 3', bookId: 'JHN', chapter: 3 },
      { label: 'Matt 28', bookId: 'MAT', chapter: 28 },
    ],
    summary:
      'Incarnation during Herod’s closing reign, Galilean/Judean ministry under Pilate, atonement, and resurrection.',
    dominantEmpire: 'Roman Empire (Augustus & Tiberius)',
  },
  {
    id: 'early-church',
    order: 13,
    title: 'Early Church (Acts, Letters & Revelation)',
    defaultSpan: 'c. AD 30/33 – c. AD 95 (Ranges per Book)',
    datesDiffer: true,
    alternativeDatesSummary:
      'Pauline epistle dates (e.g. Early vs Late Galatians), Prison Epistles location, and Domitian vs Neronian dating of Revelation remain actively discussed.',
    keyChapters: [
      { label: 'Acts 2', bookId: 'ACT', chapter: 2 },
      { label: 'Acts 17', bookId: 'ACT', chapter: 17 },
      { label: 'Rom 8', bookId: 'ROM', chapter: 8 },
      { label: '1 Cor 13', bookId: '1CO', chapter: 13 },
      { label: 'Eph 1', bookId: 'EPH', chapter: 1 },
      { label: 'Rev 21', bookId: 'REV', chapter: 21 },
    ],
    summary:
      'Pentecost outpouring, gospel expansion from Jerusalem to Athens and Rome, apostolic letters, and New Creation vision.',
    dominantEmpire: 'Roman Empire (Claudius to Domitian)',
  },
];

export const MATTHEW_1_ACCOUNT: GenealogicalAccountNode[] = [
  {
    name: 'Abraham',
    role: 'Patriarch of Promise',
    verseRef: 'Matt 1:2',
    confidence: 'stated',
  },
  {
    name: 'Isaac & Jacob',
    role: 'Covenant Heirs',
    verseRef: 'Matt 1:2',
    confidence: 'stated',
  },
  {
    name: 'Judah & Tamar',
    role: 'Royal Tribe Line',
    verseRef: 'Matt 1:3',
    confidence: 'stated',
  },
  {
    name: 'Boaz & Ruth',
    role: 'Bethlehem Kinsman Line',
    verseRef: 'Matt 1:5',
    confidence: 'stated',
  },
  {
    name: 'King David',
    role: 'United Kingdom Monarch',
    verseRef: 'Matt 1:6',
    confidence: 'stated',
  },
  {
    name: 'Solomon → Jeconiah',
    role: 'Royal Throne of Judah (Generations Grouped)',
    verseRef: 'Matt 1:6–11',
    confidence: 'stated',
  },
  {
    name: 'Shealtiel & Zerubbabel',
    role: 'Post-Exilic Davidic Governor',
    verseRef: 'Matt 1:12',
    confidence: 'stated',
  },
  {
    name: 'Jacob → Joseph',
    role: 'Legal Father of Jesus',
    verseRef: 'Matt 1:15–16',
    confidence: 'stated',
  },
  {
    name: 'Jesus the Messiah (via Mary)',
    role: 'Son of David, Legal Royal Heir',
    verseRef: 'Matt 1:16',
    confidence: 'stated',
  },
];

export const LUKE_3_ACCOUNT: GenealogicalAccountNode[] = [
  {
    name: 'Jesus',
    role: 'Son, "as was supposed, of Joseph"',
    verseRef: 'Luke 3:23',
    confidence: 'stated',
  },
  {
    name: 'Heli (Eli)',
    role: 'Listed immediately above Joseph (Views Differ: Mary’s father vs Levirate line)',
    verseRef: 'Luke 3:23',
    confidence: 'disputed',
  },
  {
    name: 'Zerubbabel & Shealtiel',
    role: 'Post-Exilic Ancestors',
    verseRef: 'Luke 3:27',
    confidence: 'stated',
  },
  {
    name: 'Nathan (Son of David)',
    role: 'Non-Solomonic Davidic Branch',
    verseRef: 'Luke 3:31',
    confidence: 'stated',
  },
  {
    name: 'King David & Jesse',
    role: 'Root of Davidic Promise',
    verseRef: 'Luke 3:31–32',
    confidence: 'stated',
  },
  {
    name: 'Judah → Abraham',
    role: 'Patriarchs of Israel',
    verseRef: 'Luke 3:33–34',
    confidence: 'stated',
  },
  {
    name: 'Shem → Noah → Seth → Adam',
    role: 'Universal Human Lineage ("Son of God")',
    verseRef: 'Luke 3:36–38',
    confidence: 'stated',
  },
];

export const ROYAL_SYNCHRONISMS: RoyalSynchronismRow[] = [
  {
    eraSpan: 'c. 930–910 BC',
    judahKing: 'Rehoboam & Abijah (House of David)',
    judahProphetOrNote: 'Southern Kingdom centered on Jerusalem Temple',
    israelKing: 'Jeroboam I',
    israelProphetOrNote: 'Golden calves at Bethel & Dan (1 Kgs 12)',
    scriptureRef: {
      label: '2 Kings 10 context',
      bookId: '2KI',
      chapter: 10,
      verse: 1,
    },
  },
  {
    eraSpan: 'c. 874–841 BC',
    judahKing: 'Jehoshaphat → Jehoram → Ahaziah',
    judahProphetOrNote: 'Alliance & Athaliah marriage link to Omri’s house',
    israelKing: 'Ahab → Ahaziah → Joram (House of Omri)',
    israelProphetOrNote: 'Elijah & Elisha confront Baal worship',
    scriptureRef: {
      label: '2 Kings 10:1–14',
      bookId: '2KI',
      chapter: 10,
      verse: 11,
    },
  },
  {
    eraSpan: 'c. 841–814 BC',
    judahKing: 'Queen Athaliah → Joash',
    judahProphetOrNote: 'Jehoiada safeguards Davidic heir Joash',
    israelKing: 'Jehu (Founder, House of Jehu)',
    israelProphetOrNote: 'Ends House of Omri; tribute shown on Black Obelisk',
    scriptureRef: {
      label: '2 Kings 10:28–36',
      bookId: '2KI',
      chapter: 10,
      verse: 30,
    },
  },
  {
    eraSpan: 'c. 729–686 BC',
    judahKing: 'Ahaz → Hezekiah',
    judahProphetOrNote: 'Isaiah prophesies; Jerusalem spared 701 BC',
    israelKing: 'Hoshea (Last King)',
    israelProphetOrNote: 'Samaria falls to Assyria c. 722/721 BC',
    scriptureRef: {
      label: 'Isaiah 53 context',
      bookId: 'ISA',
      chapter: 53,
      verse: 1,
    },
  },
];
