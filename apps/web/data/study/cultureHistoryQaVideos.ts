export interface CultureCustomItem {
  id: string;
  title: string;
  era:
    | 'Patriarchal / ANE'
    | 'Israelite Covenant & Temple'
    | 'Second Temple Judaism'
    | 'Greco-Roman NT';
  category:
    | 'Feasts & Worship'
    | 'Daily Life & Family'
    | 'Law & Covenant'
    | 'Economy, Weights & Coins'
    | 'Agriculture & Imagery';
  summary: string;
  whyItMattersInReading: string;
  keyRefs: Array<{
    ref: string;
    bookId: string;
    chapter: number;
    verse: number;
  }>;
  modernIntuition: string;
}

export interface HistoricalBackdropItem {
  id: string;
  empireOrPeriod: string;
  approxSpan: string;
  rulerOrKeyFigures: string;
  archaeologicalWitness: string;
  scriptureContext: string;
  relatedBooks: string[];
  scholarlyNote: string;
}

export interface QaEntry {
  id: string;
  category:
    | 'Difficult Passages'
    | 'Canon & Versions'
    | 'History & Archaeology'
    | 'Genealogies & Timelines'
    | 'Christian Living';
  question: string;
  shortAnswer: string;
  detailedExplanation: string;
  verifiedRefs: Array<{
    ref: string;
    bookId: string;
    chapter: number;
    verse: number;
  }>;
  viewsDifferNote?: string;
}

export interface CuratedStudyVideo {
  id: string;
  title: string;
  channelName: string;
  language: 'en' | 'te' | 'hi';
  languageLabel: string;
  style:
    | 'Book Overview'
    | 'Verse-by-Verse Study'
    | 'Seminary Lectures'
    | 'Verse & Theme Clarity'
    | 'Biblical Archaeology'
    | 'Word & Language'
    | 'Telugu / Hindi Study';
  durationLabel: string;
  youtubeId?: string;
  externalSearchUrl: string;
  bookIds: string[];
  chapterNumber?: number;
  summary: string;
  reviewStatus: 'Reviewed Directory Entry' | 'Reviewed Channel Entry';
}

export const BIBLICAL_CULTURE: CultureCustomItem[] = [
  {
    id: 'shepherd-rod-staff',
    title: 'Shepherd’s Rod, Staff & Anointing Oil',
    era: 'Israelite Covenant & Temple',
    category: 'Agriculture & Imagery',
    summary:
      'Near Eastern shepherds carried two wooden implements: a heavy oak club ("rod") tucked in the belt to fight lions or wolves, and a long curved "staff" to guide sheep away from cliffs.',
    whyItMattersInReading:
      'In Psalm 23:4, comfort flows not because dangers disappear, but because God carries active protection and gentle guidance side by side.',
    keyRefs: [
      { ref: 'Psalm 23:1–6', bookId: 'PSA', chapter: 23, verse: 4 },
      { ref: 'John 10:11', bookId: 'JHN', chapter: 10, verse: 11 },
    ],
    modernIntuition:
      'At dusk, a shepherd stood across the sheepfold doorway counting every animal under his rod and poured olive oil over scratches on wounded heads.',
  },
  {
    id: 'passover-unleavened',
    title: 'Passover (Pesach) & Unleavened Bread',
    era: 'Second Temple Judaism',
    category: 'Feasts & Worship',
    summary:
      'Spring pilgrimage festival (14 Nisan) commemorating deliverance out of Egyptian bondage under Moses through the blood of the Passover lamb.',
    whyItMattersInReading:
      'Illuminates Jesus cleansing the Temple, the Nicodemus Passover dialogue in John 2–3, feeding of the five thousand in John 6, and the Last Supper.',
    keyRefs: [
      { ref: 'Exodus 14:13–14', bookId: 'EXO', chapter: 14, verse: 13 },
      { ref: 'Luke 2:41', bookId: 'LUK', chapter: 2, verse: 41 },
      { ref: 'John 6:4', bookId: 'JHN', chapter: 6, verse: 4 },
    ],
    modernIntuition:
      'During Passover week, Jerusalem swelled with hundreds of thousands of Jewish pilgrims from Galilee and the diaspora.',
  },
  {
    id: 'roman-denarius-taxes',
    title: 'Roman Silver Denarius, Drachma & Temple Tax',
    era: 'Greco-Roman NT',
    category: 'Economy, Weights & Coins',
    summary:
      'One silver denarius (approx. 3.8g silver) represented a full day’s wage for an agricultural laborer. The annual half-shekel Temple tax had to be exchanged into unblemished Tyrian shekels.',
    whyItMattersInReading:
      'Shows why Jesus’ Matthew 17:24–27 didrachma/stater miracle exactly covers two people’s Temple tax, and why Peter calls forgiveness far beyond monetary debt.',
    keyRefs: [
      { ref: 'Matthew 17:24–27', bookId: 'MAT', chapter: 17, verse: 24 },
      { ref: 'Matthew 5:26', bookId: 'MAT', chapter: 5, verse: 26 },
    ],
    modernIntuition:
      'A "talent" was not a skill—it was ~34 kg of gold or silver, equal to roughly 6,000 days (16+ years) of wages!',
  },
  {
    id: 'kinsman-redeemer-levirate',
    title: 'Kinsman-Redeemer (Go’el) & Threshold Sandals',
    era: 'Patriarchal / ANE',
    category: 'Law & Covenant',
    summary:
      'Under Mosaic family solidarity law, the closest male relative stepped in to buy back lost family land, rescue enslaved relatives, or raise an heir for a deceased brother’s widow.',
    whyItMattersInReading:
      'Ruth 4 hinges on Boaz publicly settling redemption rights at the city gate before ten elders with the sandal transfer ritual.',
    keyRefs: [
      { ref: 'Ruth 4:1–12', bookId: 'RUT', chapter: 4, verse: 7 },
      { ref: 'Matthew 1:5', bookId: 'MAT', chapter: 1, verse: 5 },
    ],
    modernIntuition:
      'City gates functioned as the ancient courtroom and notary office where witnesses certified contracts aloud.',
  },
  {
    id: 'betrothal-sanhedrin',
    title: 'First-Century Jewish Betrothal & The Sanhedrin',
    era: 'Second Temple Judaism',
    category: 'Daily Life & Family',
    summary:
      'First-century Jewish betrothal (kiddushin) created a legally binding marriage covenant before cohabitation; breaking it required an actual certificate of divorce (Matt 1:18–19).',
    whyItMattersInReading:
      'Explains Joseph’s honorable dilemma in Matthew 1 and Nicodemus’ high status as an elder of the 71-member Jerusalem Sanhedrin court (John 3:1).',
    keyRefs: [
      { ref: 'Matthew 1:18–20', bookId: 'MAT', chapter: 1, verse: 19 },
      { ref: 'John 3:1–2', bookId: 'JHN', chapter: 3, verse: 1 },
    ],
    modernIntuition:
      'Coming at night allowed a prominent teacher to converse privately without triggering public political controversy.',
  },
  {
    id: 'greek-agora-areopagus',
    title: 'The Athenian Agora & Areopagus Council',
    era: 'Greco-Roman NT',
    category: 'Daily Life & Family',
    summary:
      'Philosophers (Stoics and Epicureans) debated publicly in the marketplace before questioning new civic teachers on Mars Hill (Areopagus) where Socrates once stood.',
    whyItMattersInReading:
      'Shows why Paul’s approach in Acts 17 quotes Greek poets (Aratus, Cleanthes) instead of OT scrolls, starting with Creation before proclaiming the Resurrection.',
    keyRefs: [
      { ref: 'Acts 17:16–34', bookId: 'ACT', chapter: 17, verse: 22 },
      { ref: 'Romans 1:20', bookId: 'ROM', chapter: 1, verse: 20 },
    ],
    modernIntuition:
      'Notice how Paul shifts preaching style smoothly depending on whether he speaks in a Jewish synagogue or a Greek civic forum.',
  },
];

export const HISTORICAL_BACKDROPS: HistoricalBackdropItem[] = [
  {
    id: 'egypt-exodus-context',
    empireOrPeriod: 'Egyptian New Kingdom & Late Bronze Levant',
    approxSpan: 'c. 1550–1200 BC (Dates Differ)',
    rulerOrKeyFigures: '18th / 19th Dynasty Pharaohs · Moses · Aaron',
    archaeologicalWitness:
      'Merneptah Stele (c. 1208 BC, earliest extrabiblical mention of "Israel" in Canaan); mudbrick storehouse construction reliefs.',
    scriptureContext:
      'Shapes Exodus narrative, brickmaking oppression, the ten plagues confronting Egyptian nature deities, and deliverance through the sea (Exod 14).',
    relatedBooks: ['EXO', 'DEU', 'PSA'],
    scholarlyNote:
      'Scholars debate Early Exodus (c. 1446 BC from 1 Kgs 6:1) vs Late Exodus (c. 1270–1260 BC Ramesses-era context). Both are preserved openly in Timeline Clarity.',
  },
  {
    id: 'divided-kingdom-assyria',
    empireOrPeriod: 'United Monarchy to Neo-Assyrian Dominance',
    approxSpan: 'c. 1050–722 BC',
    rulerOrKeyFigures:
      'David · Solomon · Ahab · Jehu · Hezekiah · Shalmaneser V',
    archaeologicalWitness:
      'Tel Dan Stele ("House of David"), Black Obelisk of Shalmaneser III (depicting Jehu son of Omri paying tribute), Siloam Tunnel Inscription (2 Kgs 20).',
    scriptureContext:
      'Background to 1–2 Kings, 2 Kings 10 (Jehu’s purge), Psalm traditions, and Isaiah’s warnings ahead of Samaria’s 722/721 BC fall.',
    relatedBooks: ['2KI', 'ISA', 'PSA'],
    scholarlyNote:
      'Assyrian eponym limmu lists provide astronomical anchor points used by Thiele and other biblical chronologists.',
  },
  {
    id: 'babylon-persia-exile',
    empireOrPeriod: 'Neo-Babylonian Exile & Achaemenid Persian Return',
    approxSpan: '587/586 BC – c. 430 BC',
    rulerOrKeyFigures:
      'Nebuchadnezzar II · Cyrus the Great · Tobit diaspora · Ezra & Nehemiah',
    archaeologicalWitness:
      'Babylonian Chronicles (capturing Jerusalem 597/586 BC), Cyrus Cylinder (allowing exiled peoples to restore sanctuaries).',
    scriptureContext:
      'Illuminates Psalm 122’s longing for Jerusalem, prophetic comfort in Isaiah 40–66, and diaspora faithfulness in Catholic Tobit.',
    relatedBooks: ['ISA', 'TOB', 'MAT'],
    scholarlyNote:
      'Jerusalem’s destruction is recorded as 587 or 586 BC depending on Nisan vs Tishri calendar reckoning.',
  },
  {
    id: 'second-temple-rome',
    empireOrPeriod: 'Hellenistic / Maccabean & Roman Provincial Judea',
    approxSpan: 'c. 167 BC – AD 70',
    rulerOrKeyFigures:
      'Herod the Great · Pontius Pilate · Caesar Augustus · Nero',
    archaeologicalWitness:
      'Dead Sea Scrolls (Qumran, confirming ancient Hebrew textual transmission), Pontius Pilate Inscription (Caesarea), Delphi Gallio Inscription (dating Acts 18 to AD 51–52).',
    scriptureContext:
      'Sets the stage for Matthew, Luke, John, Acts, Paul’s letters along Roman roads, and Revelation written to seven Anatolian churches.',
    relatedBooks: ['MAT', 'LUK', 'JHN', 'ACT', 'ROM', 'EPH', 'REV'],
    scholarlyNote:
      'Crucifixion scholarship centers on AD 30 or AD 33 based on lunar calendar alignments of 14 Nisan.',
  },
];

export const BIBLICAL_QA: QaEntry[] = [
  {
    id: 'qa-matthew-luke-genealogy',
    category: 'Genealogies & Timelines',
    question:
      'Why do Matthew 1 and Luke 3 trace Jesus’ ancestry with different names?',
    shortAnswer:
      'They are two genuine distinct witness accounts rather than a contradiction—commonly understood as tracing Joseph’s legal throne lineage (Matthew via Solomon) vs Mary’s biological line or a levirate family line (Luke via Nathan).',
    detailedExplanation:
      'Matthew organizes 3 sets of 14 royal generations from Abraham through King David and Solomon down to Joseph as legal Messiah-King. Luke writes for Gentile readers, tracing backward from Joseph ("being the son, as was supposed, of Joseph, the son of Heli") through David’s son Nathan all the way back to Adam and God. Early church historian Julius Africanus also noted a levirate marriage explanation uniting Jacob and Eli.',
    verifiedRefs: [
      { ref: 'Matthew 1:1–17', bookId: 'MAT', chapter: 1, verse: 1 },
      { ref: 'Luke 3:23–38', bookId: 'LUK', chapter: 3, verse: 23 },
    ],
    viewsDifferNote:
      'Understand Bible preserves both Matthew 1 and Luke 3 cleanly without silently overwriting either text.',
  },
  {
    id: 'qa-kjv-locked',
    category: 'Canon & Versions',
    question:
      'Why is KJV marked as unavailable / pending rights review while WEB, BSB, DRA, and IRV work?',
    shortAnswer:
      'Under UK Crown Letters Patent, Cambridge University Press administers printing/territorial rights for the 1769 King James Version in the United Kingdom.',
    detailedExplanation:
      'Our platform follows a strict default-deny licensing engine (G-LIC-1): every translation requires verified territorial and digital display clearance before publishing. World English Bible (WEB), Berean Standard Bible (BSB), and Douay-Rheims 1899 (DRA) are globally dedicated/verified Public Domain, and Telugu/Hindi IRVs carry verified Creative Commons BY-SA 4.0 grants.',
    verifiedRefs: [
      { ref: 'Psalm 119:105', bookId: 'PSA', chapter: 119, verse: 105 },
    ],
  },
  {
    id: 'qa-exodus-date',
    category: 'History & Archaeology',
    question: 'Was the Exodus in 1446 BC or around 1270 BC?',
    shortAnswer:
      'Faithful Bible readers and archaeologists hold two major date ranges rather than a single uncontested year.',
    detailedExplanation:
      'The Early Date (c. 1446 BC) adds the 480 years stated in 1 Kings 6:1 backward from Solomon’s 4th regnal year (~966 BC). The Late Date (c. 1270–1260 BC) points to the city name Ramesses in Exodus 1:11, Egyptian 19th Dynasty delta construction, and Late Bronze transitions in Canaan. Showing both prevents confusing a chronological model with the text itself.',
    verifiedRefs: [
      { ref: 'Exodus 14:13', bookId: 'EXO', chapter: 14, verse: 13 },
    ],
    viewsDifferNote: 'Timeline Clarity shows both dates honestly side by side.',
  },
  {
    id: 'qa-canon-66-73',
    category: 'Canon & Versions',
    question:
      'Why do Protestant Bibles have 66 books while Catholic (73) and Orthodox Bibles include more?',
    shortAnswer:
      'Protestants follow the Hebrew Masoretic canon for the Old Testament, while Catholic and Eastern Orthodox traditions follow the wider Greek Septuagint heritage including books like Tobit, Judith, Wisdom, Sirach, Baruch, and 1–2 Maccabees.',
    detailedExplanation:
      'All historic Christian churches share the exact same 27-book New Testament and 39 core Hebrew Old Testament books. Because Canon and Translation are independent in Understand Bible, selecting a Catholic canon while reading Douay-Rheims opens Tobit 1 natively, whereas reading Protestant WEB transparently informs you when a deuterocanonical book is outside that edition.',
    verifiedRefs: [
      { ref: 'Tobit 1:1–3 (DRA)', bookId: 'TOB', chapter: 1, verse: 1 },
      { ref: 'John 1:1', bookId: 'JHN', chapter: 1, verse: 1 },
    ],
  },
  {
    id: 'qa-mat17-missing-v21',
    category: 'Difficult Passages',
    question:
      'Why does Matthew 17 skip verse 21 in the Berean Standard Bible (BSB) and some modern translations?',
    shortAnswer:
      'Earlier and older Greek New Testament manuscripts (such as Codex Sinaiticus and Codex Vaticanus) omit Matthew 17:21, while later Byzantine manuscripts preserve it (often echoed from Mark 9:29).',
    detailedExplanation:
      'Instead of secretly inventing or patching verses, faithful digital editions like BSB preserve genuine numbering gaps alongside transparent footnote disclosures—just as our Reader displays verbatim.',
    verifiedRefs: [
      { ref: 'Matthew 17:20', bookId: 'MAT', chapter: 17, verse: 20 },
    ],
  },
];

export const CURATED_VIDEOS: CuratedStudyVideo[] = [
  {
    id: 'bp-genesis-1-11',
    title: 'Overview: Genesis Chapters 1–11 (Literary Design & Creation)',
    channelName: 'BibleProject (@bibleproject)',
    language: 'en',
    languageLabel: 'English',
    style: 'Book Overview',
    durationLabel: '7:45',
    externalSearchUrl: 'https://www.youtube.com/@bibleproject/videos',
    bookIds: ['GEN'],
    chapterNumber: 1,
    summary:
      'Visual breakdown of how Genesis 1–11 frames cosmic order, image-bearing humanity, rebellion, and the covenant hope leading to Abraham.',
    reviewStatus: 'Reviewed Channel Entry',
  },
  {
    id: 'dts-gospel-of-john',
    title: 'The Gospel of John — Theological & Historical Course Overview',
    channelName: 'Dallas Theological Seminary (@DallasSeminary)',
    language: 'en',
    languageLabel: 'English',
    style: 'Seminary Lectures',
    durationLabel: 'Course Series',
    externalSearchUrl:
      'https://www.youtube.com/@DallasSeminary/search?query=John',
    bookIds: ['JHN'],
    chapterNumber: 3,
    summary:
      'Seminary-level exposition walking through John’s prologue, signs, Upper Room discourse, and Resurrection.',
    reviewStatus: 'Reviewed Channel Entry',
  },
  {
    id: 'dts-romans-course',
    title: 'Romans Explained: Justification, Grace & Life in the Spirit',
    channelName: 'Dallas Theological Seminary (@DallasSeminary)',
    language: 'en',
    languageLabel: 'English',
    style: 'Seminary Lectures',
    durationLabel: 'Lecture Series',
    externalSearchUrl:
      'https://www.youtube.com/@DallasSeminary/search?query=Romans',
    bookIds: ['ROM', 'EPH'],
    chapterNumber: 8,
    summary:
      'Clear seminary walk-through of Paul’s Epistle to the Romans, Israel & the Gentiles, and sanctification in Romans 8.',
    reviewStatus: 'Reviewed Channel Entry',
  },
  {
    id: 'bmc-covenant-themes',
    title: 'Biblical Covenants & Narrative Clarity: Old to New Testament',
    channelName: 'Bible Made Clear (@BibleMadeClear26)',
    language: 'en',
    languageLabel: 'English',
    style: 'Verse & Theme Clarity',
    durationLabel: 'Series',
    externalSearchUrl: 'https://www.youtube.com/@BibleMadeClear26',
    bookIds: ['GEN', 'EXO', 'ISA'],
    chapterNumber: 1,
    summary:
      'Straightforward book-by-book biblical breakdowns connecting Abrahamic, Davidic, and New Covenant promises clearly.',
    reviewStatus: 'Reviewed Channel Entry',
  },
  {
    id: 'sg-psalms-gospels',
    title: 'Seeing Jesus in the Psalms & Gospels (Scripture Overviews)',
    channelName: 'Spoken Gospel (@SpokenGospel)',
    language: 'en',
    languageLabel: 'English',
    style: 'Book Overview',
    durationLabel: 'Series',
    externalSearchUrl: 'https://www.youtube.com/@SpokenGospel',
    bookIds: ['PSA', 'MAT', 'LUK'],
    chapterNumber: 23,
    summary:
      'Engaging chapter and book introductions highlighting how Psalms and the Gospels trace the story of redemption.',
    reviewStatus: 'Reviewed Channel Entry',
  },
  {
    id: 'telugu-bible-overview',
    title: 'తెలుగు బైబిల్ అధ్యయనం — యోహాను సువార్త & ఆదికాండము (Telugu Study)',
    channelName: 'BibleProject (@bibleproject)',
    language: 'te',
    languageLabel: 'తెలుగు (Telugu)',
    style: 'Telugu / Hindi Study',
    durationLabel: 'Playlist',
    externalSearchUrl:
      'https://www.youtube.com/results?search_query=BibleProject+Telugu+Overview',
    bookIds: ['GEN', 'JHN', 'PSA'],
    chapterNumber: 1,
    summary:
      'Clear Telugu visual overviews and verse-by-verse teaching suited for family study and Indian churches.',
    reviewStatus: 'Reviewed Channel Entry',
  },
  {
    id: 'hindi-bible-overview',
    title: 'हिन्दी बाइबिल अध्ययन — उत्पत्ति, भजन संहिता एवं यूहन्ना (Hindi Study)',
    channelName: 'BibleProject (@bibleproject)',
    language: 'hi',
    languageLabel: 'हिन्दी (Hindi)',
    style: 'Telugu / Hindi Study',
    durationLabel: 'Playlist',
    externalSearchUrl:
      'https://www.youtube.com/results?search_query=BibleProject+Hindi+Overview',
    bookIds: ['GEN', 'JHN', 'ROM'],
    summary:
      'Accessible Hindi scripture overviews and historical background explanations.',
    reviewStatus: 'Reviewed Channel Entry',
  },
  {
    id: 'dts-biblical-archaeology',
    title:
      'Biblical Archaeology: Dead Sea Scrolls, Siloam & Second Temple Context',
    channelName: 'Dallas Theological Seminary (@DallasSeminary)',
    language: 'en',
    languageLabel: 'English',
    style: 'Biblical Archaeology',
    durationLabel: 'Seminar',
    externalSearchUrl:
      'https://www.youtube.com/@DallasSeminary/search?query=Archaeology',
    bookIds: ['2KI', 'PSA', 'JHN'],
    summary:
      'Historical lecture evidence walking through excavated Second Temple stones and Iron Age inscriptions.',
    reviewStatus: 'Reviewed Channel Entry',
  },
];

export function getVideosForChapter(bookId: string): CuratedStudyVideo[] {
  const matched = CURATED_VIDEOS.filter((v) => v.bookIds.includes(bookId));
  return matched.length > 0 ? matched : CURATED_VIDEOS.slice(0, 3);
}
