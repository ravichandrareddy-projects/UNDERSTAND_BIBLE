export interface FlowchartElement {
  id: string;
  label: string;
  referenceLabel: string;
  bookId: string;
  chapter: number;
  verse: number;
  detail: string;
}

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

export const TIMELINE_FLOWCHART_ELEMENTS: Record<string, FlowchartElement[]> = {
  primeval: [
    {
      id: 'el-creation',
      label: 'Creation & Humanity in God’s Image',
      referenceLabel: 'Genesis 1:1–27',
      bookId: 'GEN',
      chapter: 1,
      verse: 27,
      detail: 'God speaks cosmos into order and appoints humanity as stewards.',
    },
    {
      id: 'el-flood',
      label: 'Noah’s Ark & Covenant Rainbow',
      referenceLabel: 'Genesis 8:1–9:17',
      bookId: 'GEN',
      chapter: 8,
      verse: 1,
      detail:
        'Waters subside across creation and God establishes a covenant with every creature.',
    },
    {
      id: 'el-babel',
      label: 'Tower of Babel & Table of Nations',
      referenceLabel: 'Genesis 11:1–9',
      bookId: 'GEN',
      chapter: 11,
      verse: 9,
      detail: 'Languages scattered across the earth ahead of Abraham’s call.',
    },
  ],
  patriarchs: [
    {
      id: 'el-abraham-call',
      label: 'Abram Called from Ur & Haran',
      referenceLabel: 'Genesis 12:1–3',
      bookId: 'GEN',
      chapter: 12,
      verse: 1,
      detail:
        'Promise of land, descendants, and blessing to all families of earth.',
    },
    {
      id: 'el-moriah',
      label: 'Binding & Provision on Mount Moriah',
      referenceLabel: 'Genesis 22:8–14',
      bookId: 'GEN',
      chapter: 22,
      verse: 8,
      detail: 'God provides the ram; covenant oath confirmed to Abraham.',
    },
    {
      id: 'el-judah-blessing',
      label: 'Jacob’s Scepter Prophecy to Judah',
      referenceLabel: 'Genesis 49:10',
      bookId: 'GEN',
      chapter: 49,
      verse: 10,
      detail: 'Twelve tribes in Egypt under Joseph’s preservation.',
    },
  ],
  exodus: [
    {
      id: 'el-burning-bush',
      label: 'Call of Moses at Sinai / Horeb',
      referenceLabel: 'Exodus 3:10–14',
      bookId: 'EXO',
      chapter: 3,
      verse: 14,
      detail: 'God reveals His covenant name “I AM” to deliver Israel.',
    },
    {
      id: 'el-red-sea',
      label: 'Red Sea Deliverance & Song',
      referenceLabel: 'Exodus 14:21–31',
      bookId: 'EXO',
      chapter: 14,
      verse: 21,
      detail: 'Israel crosses safely through the parted waters out of Egypt.',
    },
    {
      id: 'el-1kgs-anchor',
      label: 'Chronological Anchor (480 Years)',
      referenceLabel: '1 Kings 6:1',
      bookId: '1KI',
      chapter: 6,
      verse: 1,
      detail:
        'Anchor text used in Early Exodus (c. 1446 BC) vs Late Ramesses calculation.',
    },
  ],
  'wilderness-conquest': [
    {
      id: 'el-sinai-covenant',
      label: 'Ten Commandments at Mount Sinai',
      referenceLabel: 'Exodus 20:1–17',
      bookId: 'EXO',
      chapter: 20,
      verse: 1,
      detail: 'Torah law given to shape Israel as a kingdom of priests.',
    },
    {
      id: 'el-jordan-entry',
      label: 'Crossing the Jordan into Canaan',
      referenceLabel: 'Joshua 3:14–17',
      bookId: 'JOS',
      chapter: 3,
      verse: 14,
      detail:
        'Priests carry the Ark across on dry ground into the promised land.',
    },
  ],
  judges: [
    {
      id: 'el-deborah-song',
      label: 'Deborah & Barak Deliverance',
      referenceLabel: 'Judges 4:4–16',
      bookId: 'JDG',
      chapter: 4,
      verse: 4,
      detail:
        'Overlapping tribal judgeships guide Israel through cycles of repentance.',
    },
    {
      id: 'el-ruth-boaz',
      label: 'Ruth & Boaz at Bethlehem Gate',
      referenceLabel: 'Ruth 4:9–17',
      bookId: 'RUT',
      chapter: 4,
      verse: 13,
      detail: 'Kinsman-redeemer marriage becomes David’s ancestral root.',
    },
  ],
  'united-monarchy': [
    {
      id: 'el-david-covenant',
      label: 'Eternal Throne Covenant to David',
      referenceLabel: '2 Samuel 7:12–16',
      bookId: '2SA',
      chapter: 7,
      verse: 16,
      detail:
        'God promises David an enduring house, kingdom, and Messiah heir.',
    },
    {
      id: 'el-shepherd-psalm',
      label: 'Shepherd & Zion Psalms',
      referenceLabel: 'Psalm 23:1–6',
      bookId: 'PSA',
      chapter: 23,
      verse: 1,
      detail: 'Worship songs of Jerusalem under David & Solomon.',
    },
    {
      id: 'el-solomon-temple',
      label: 'Temple Dedicated in Jerusalem',
      referenceLabel: '1 Kings 8:22–30',
      bookId: '1KI',
      chapter: 8,
      verse: 27,
      detail: 'Solomon consecrates the first stone Temple on Mount Moriah.',
    },
  ],
  'divided-kingdom': [
    {
      id: 'el-kingdom-split',
      label: 'Israel & Judah Split Under Rehoboam',
      referenceLabel: '1 Kings 12:16–20',
      bookId: '1KI',
      chapter: 12,
      verse: 16,
      detail:
        'Northern ten tribes follow Jeroboam; Davidic dynasty continues in Judah.',
    },
    {
      id: 'el-jehu-purge',
      label: 'Jehu Purges Omride Baalism',
      referenceLabel: '2 Kings 10:15–30',
      bookId: '2KI',
      chapter: 10,
      verse: 15,
      detail:
        'Synchronized externally with Shalmaneser III’s Black Obelisk tribute.',
    },
  ],
  'fall-of-samaria': [
    {
      id: 'el-samaria-siege',
      label: 'Assyrian Siege of Samaria (722/721 BC)',
      referenceLabel: '2 Kings 17:5–8',
      bookId: '2KI',
      chapter: 17,
      verse: 6,
      detail: 'Shalmaneser & Sargon conquer northern Israel.',
    },
    {
      id: 'el-hezekiah-deliverance',
      label: 'Hezekiah & Isaiah Seek the LORD',
      referenceLabel: 'Isaiah 37:14–36',
      bookId: 'ISA',
      chapter: 37,
      verse: 14,
      detail: 'Jerusalem spared during Sennacherib’s Judean campaign.',
    },
  ],
  'fall-of-jerusalem-exile': [
    {
      id: 'el-babylon-capture',
      label: 'Nebuchadnezzar Destroys Temple (587/586 BC)',
      referenceLabel: '2 Kings 25:8–12',
      bookId: '2KI',
      chapter: 25,
      verse: 8,
      detail: 'Exile to Babylon fulfilling Jeremiah’s warning and hope.',
    },
    {
      id: 'el-suffering-servant',
      label: 'Suffering Servant Comfort Prophecy',
      referenceLabel: 'Isaiah 53:4–6',
      bookId: 'ISA',
      chapter: 53,
      verse: 5,
      detail: 'Exilic promise of vicarious atonement and restoration.',
    },
  ],
  'return-second-temple': [
    {
      id: 'el-cyrus-edict',
      label: 'Cyrus Decree of Return (538 BC)',
      referenceLabel: 'Ezra 1:1–4',
      bookId: 'EZR',
      chapter: 1,
      verse: 1,
      detail: 'Persian emperor authorizes Jewish return to rebuild the Temple.',
    },
    {
      id: 'el-nehemiah-wall',
      label: 'Jerusalem Walls Rebuilt',
      referenceLabel: 'Nehemiah 6:15–16',
      bookId: 'NEH',
      chapter: 6,
      verse: 15,
      detail:
        'City restored in 52 days under Nehemiah and Ezra’s Torah renewal.',
    },
  ],
  intertestamental: [
    {
      id: 'el-tobit-diaspora',
      label: 'Diaspora Faithfulness (Catholic/Orthodox Canon)',
      referenceLabel: 'Tobit 1:1–17',
      bookId: 'TOB',
      chapter: 1,
      verse: 1,
      detail: 'Preserves Jewish piety during Hellenistic & diaspora centuries.',
    },
    {
      id: 'el-daniel-kingdoms',
      label: 'Sequence of Four Empires Prophecy',
      referenceLabel: 'Daniel 2:31–44',
      bookId: 'DAN',
      chapter: 2,
      verse: 44,
      detail:
        'Points toward God’s unshakable kingdom arising in the Roman era.',
    },
  ],
  'jesus-ministry': [
    {
      id: 'el-nativity',
      label: 'Bethlehem Nativity & Royal Genealogies',
      referenceLabel: 'Luke 2:4–14',
      bookId: 'LUK',
      chapter: 2,
      verse: 11,
      detail:
        'Word becomes flesh during Caesar Augustus and Herod’s closing reign.',
    },
    {
      id: 'el-nicodemus-john3',
      label: 'Dialogue on New Birth & God’s Love',
      referenceLabel: 'John 3:14–16',
      bookId: 'JHN',
      chapter: 3,
      verse: 16,
      detail: 'Core Gospel declaration in Jerusalem.',
    },
    {
      id: 'el-great-commission',
      label: 'Resurrection & Great Commission',
      referenceLabel: 'Matthew 28:18–20',
      bookId: 'MAT',
      chapter: 28,
      verse: 19,
      detail: 'Risen Christ commissions disciples to all nations.',
    },
  ],
  'early-church': [
    {
      id: 'el-pentecost',
      label: 'Outpouring of the Holy Spirit at Pentecost',
      referenceLabel: 'Acts 2:1–12',
      bookId: 'ACT',
      chapter: 2,
      verse: 4,
      detail: 'Gospel proclaimed in the languages of every gathered nation.',
    },
    {
      id: 'el-areopagus',
      label: 'Paul Addresses the Athenian Areopagus',
      referenceLabel: 'Acts 17:22–31',
      bookId: 'ACT',
      chapter: 17,
      verse: 24,
      detail:
        'Mediterranean expansion bridging Jewish scrolls and Greek philosophy.',
    },
    {
      id: 'el-new-jerusalem',
      label: 'New Heaven & New Earth Vision',
      referenceLabel: 'Revelation 21:1–5',
      bookId: 'REV',
      chapter: 21,
      verse: 1,
      detail:
        'Culmination of biblical history with God dwelling with humanity.',
    },
  ],
};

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
