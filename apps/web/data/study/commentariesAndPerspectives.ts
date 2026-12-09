export interface CommentaryEntry {
  id: string;
  bookId: string;
  chapterNumber: number;
  verseRange: string;
  author: string;
  workTitle: string;
  era: string;
  tradition:
    'Early Church Patristic' | 'Catholic' | 'Reformed' | 'Evangelical Classic';
  licence: 'Public Domain';
  excerpt: string;
  takeaway: string;
}

export interface InterpretationView {
  tradition: string;
  era: string;
  summary: string;
  keyArguments: string;
  supportingRefs: string[];
}

export interface ScriptureInterpretationCase {
  id: string;
  bookId: string;
  chapterNumber: number;
  passageRef: string;
  question: string;
  sharedCoreAgreement: string;
  views: InterpretationView[];
  citationsNote: string;
}

export interface TeachingPointOutline {
  bookId: string;
  chapterNumber: number;
  title: string;
  bigIdea: string;
  movements: Array<{
    heading: string;
    verseRef: string;
    teachingNote: string;
  }>;
  historicalCaution: string;
  discussionQuestions: string[];
  prayerFocus: string;
}

export const CLASSIC_COMMENTARIES: CommentaryEntry[] = [
  {
    id: 'mh-gen-1',
    bookId: 'GEN',
    chapterNumber: 1,
    verseRange: '1:1–5',
    author: 'Matthew Henry',
    workTitle: 'Complete Commentary on the Whole Bible (1706)',
    era: '18th Century',
    tradition: 'Reformed',
    licence: 'Public Domain',
    excerpt:
      'In the beginning of time, God produced the heaven and the earth out of nothing. What was at first formless and dark received light, shape, and blessing solely through His commanding word.',
    takeaway:
      'Creation exhibits order emerging from God’s spoken word and Spirit.',
  },
  {
    id: 'aug-gen-1',
    bookId: 'GEN',
    chapterNumber: 1,
    verseRange: '1:1–31',
    author: 'Augustine of Hippo',
    workTitle: 'Confessions & Literal Meaning of Genesis (c. 401–415 AD)',
    era: 'Patristic (5th Century)',
    tradition: 'Early Church Patristic',
    licence: 'Public Domain',
    excerpt:
      'Do not think of time running before creation; God made time itself together with created reality. Humility forbids mocking science or turning metaphor into hasty dogma.',
    takeaway:
      'Time itself is part of creation; read Genesis with awe and intellectual humility.',
  },
  {
    id: 'spurgeon-psa-23',
    bookId: 'PSA',
    chapterNumber: 23,
    verseRange: '23:1–6',
    author: 'Charles H. Spurgeon',
    workTitle: 'The Treasury of David (1870)',
    era: '19th Century',
    tradition: 'Evangelical Classic',
    licence: 'Public Domain',
    excerpt:
      'David does not say "The Lord is the shepherd of the world" only, but claims personal trust: "My Shepherd." Even in the darkest valley, the presence of the Shepherd turns fear into stillness.',
    takeaway:
      'Covenant care is deeply personal through abundance and valley alike.',
  },
  {
    id: 'aquinas-mat-16',
    bookId: 'MAT',
    chapterNumber: 16,
    verseRange: '16:13–19',
    author: 'Thomas Aquinas',
    workTitle: 'Catena Aurea (1263 AD)',
    era: 'Medieval Scholastic (13th Century)',
    tradition: 'Catholic',
    licence: 'Public Domain',
    excerpt:
      'Compiling Chrysostom and Jerome: Peter confesses Christ as Son of the living God by the Father’s revelation, not flesh and blood, and receives pastoral trust within the apostolic foundation.',
    takeaway:
      'Confession of Jesus’ divine identity anchors the church’s stability.',
  },
  {
    id: 'chrysostom-jhn-3',
    bookId: 'JHN',
    chapterNumber: 3,
    verseRange: '3:1–16',
    author: 'John Chrysostom',
    workTitle: 'Homilies on the Gospel of John (c. 391 AD)',
    era: 'Patristic (4th Century)',
    tradition: 'Early Church Patristic',
    licence: 'Public Domain',
    excerpt:
      'Jesus deals gently with Nicodemus’ nighttime caution, lifting his mind from earthly credentials to heavenly birth from above—shown in water, Spirit, and the lifting up of the Son of Man.',
    takeaway:
      'Spiritual rebirth cannot be achieved by human status; it comes from above.',
  },
  {
    id: 'jfb-jhn-3',
    bookId: 'JHN',
    chapterNumber: 3,
    verseRange: '3:16',
    author: 'Jamieson, Fausset & Brown',
    workTitle: 'Commentary Critical and Explanatory (1871)',
    era: '19th Century',
    tradition: 'Evangelical Classic',
    licence: 'Public Domain',
    excerpt:
      '"For God so loved the world"—not merely one nation, but a fallen humanity—expressed not merely by sentiment, but by the giving of His only begotten Son.',
    takeaway:
      'Divine love is demonstrated concretely in self-giving redemption.',
  },
  {
    id: 'barnes-rom-8',
    bookId: 'ROM',
    chapterNumber: 8,
    verseRange: '8:1–39',
    author: 'Albert Barnes',
    workTitle: 'Notes on the New Testament (1834)',
    era: '19th Century',
    tradition: 'Reformed',
    licence: 'Public Domain',
    excerpt:
      'Paul moves from "no condemnation" in verse 1 to "no separation" in verse 39. The groaning of creation awaits full renewal alongside God’s adopted children.',
    takeaway:
      'Assurance rests not on human sinlessness, but on Christ’s intercession.',
  },
  {
    id: 'mh-1co-13',
    bookId: '1CO',
    chapterNumber: 13,
    verseRange: '13:1–13',
    author: 'Matthew Henry',
    workTitle: 'Complete Commentary on the Whole Bible (1706)',
    era: '18th Century',
    tradition: 'Reformed',
    licence: 'Public Domain',
    excerpt:
      'Even spectacular spiritual gifts pass away when full maturity arrives, whereas patient, humble charity endures into eternity.',
    takeaway:
      'Spiritual maturity is measured by self-giving love rather than spectacle.',
  },
];

export const SCRIPTURE_INTERPRETATIONS: ScriptureInterpretationCase[] = [
  {
    id: 'gen-1-days',
    bookId: 'GEN',
    chapterNumber: 1,
    passageRef: 'Genesis 1:1–2:3',
    question: 'How are the "Six Days" (Hebrew: yôm) of Creation understood?',
    sharedCoreAgreement:
      'Across all Christian traditions, Genesis 1 teaches that the one true God intentionally created all matter, life, and humanity out of nothing (creatio ex nihilo), declared creation good, and placed humanity in His image.',
    views: [
      {
        tradition: 'Young-Earth Calendar Day View',
        era: 'Reformation & Modern Evangelical',
        summary:
          'Reads yôm paired with "evening and morning" and Exodus 20:11 as six consecutive 24-hour solar days within recent human history.',
        keyArguments:
          'Ordinals + "evening and morning" + Sabbath pattern in Exodus 20:11 favor straightforward solar days.',
        supportingRefs: ['Gen 1:5', 'Exod 20:11'],
      },
      {
        tradition: 'Day-Age / Progressive Creation',
        era: 'Classic & Modern Apologetics',
        summary:
          'Understands yôm as extended divine epochs or ages of unspecified length, noting sun/moon appear on Day 4 and Scripture uses "day" flexibly (Gen 2:4; Ps 90:4).',
        keyArguments:
          'Events of Day 6 (naming animals, creating Adam & Eve) and Gen 2:4 encompass broad spans of time.',
        supportingRefs: ['Gen 2:4', 'Ps 90:4', '2 Pet 3:8'],
      },
      {
        tradition: 'Literary Framework / Cosmic Temple',
        era: 'Patristic (Augustine) & Modern ANE Scholarship',
        summary:
          'Sees two triads of forming (Days 1–3) and filling (Days 4–6) culminating in God enthroned in His cosmic temple on Day 7 rather than a modern scientific timetable.',
        keyArguments:
          'Structural symmetry (Day 1 Light <-> Day 4 Lights; Day 2 Sea/Sky <-> Day 5 Fish/Birds; Day 3 Land <-> Day 6 Creatures/Humans).',
        supportingRefs: ['Gen 1:2–31', 'Isa 66:1'],
      },
    ],
    citationsNote:
      'Historical & theological positions summarized neutrally; verbatim text stays strictly unchanged.',
  },
  {
    id: 'mat-16-rock',
    bookId: 'MAT',
    chapterNumber: 16,
    passageRef: 'Matthew 16:18',
    question: 'What is "this rock" (petra) upon which Jesus builds His church?',
    sharedCoreAgreement:
      'All historic traditions affirm Jesus Christ Himself builds and sustains the Church, that Peter made the landmark confession of Jesus as Messiah and Son of the living God, and that hell will never triumph over God’s Church.',
    views: [
      {
        tradition: 'Catholic Interpretation',
        era: 'Councils & Catholic Tradition',
        summary:
          'Identifies Simon—renamed Kephas/Petros ("Rock")—as the visible apostolic foundation and ongoing Petrine ministry in unity with the apostolic college.',
        keyArguments:
          'In Aramaic, Jesus used the identical word Kepha for both Simon and "this rock" (John 1:42), followed immediately by keys of authority (Isa 22:22).',
        supportingRefs: ['Matt 16:18–19', 'John 1:42', 'Isa 22:22'],
      },
      {
        tradition: 'Eastern Orthodox & Patristic Consensus',
        era: 'Chrysostom, Augustine, Orthodox Tradition',
        summary:
          'Emphasizes that "this rock" is primarily Peter’s confession of faith in Christ as the Son of God—shared with all the apostles as equal co-heirs of the keys.',
        keyArguments:
          'Greek differentiates masculine Petros (stone/Peter) from feminine petra (bedrock confession). Every bishop/apostle participates in this confession.',
        supportingRefs: ['Matt 16:16–18', 'Matt 18:18', 'Eph 2:20'],
      },
      {
        tradition: 'Protestant & Reformed Interpretation',
        era: '16th-Century Reformation to Modern',
        summary:
          'Points directly to Christ Himself (and faith in His person/gospel) as the unshakeable Rock, while honoring Peter’s first-mover preaching role at Pentecost.',
        keyArguments:
          '1 Cor 3:11 says no other foundation can be laid than Jesus Christ; Peter calls Jesus the living Cornerstone (1 Pet 2:4–6).',
        supportingRefs: ['1 Cor 3:11', '1 Pet 2:4–8', 'Acts 2:14'],
      },
    ],
    citationsNote:
      'Views compared strictly from primary historical confessional traditions.',
  },
  {
    id: 'jhn-3-water-spirit',
    bookId: 'JHN',
    chapterNumber: 3,
    passageRef: 'John 3:5',
    question: 'What does "born of water and the Spirit" refer to?',
    sharedCoreAgreement:
      'Christians unanimously agree that entrance into God’s kingdom requires sovereign spiritual regeneration through the Holy Spirit—not mere biological descent or human merit.',
    views: [
      {
        tradition:
          'Sacramental Baptismal View (Catholic, Orthodox, Lutheran, Anglican)',
        era: 'Patristic (Justin, Chrysostom) to Present',
        summary:
          'Connects "water and Spirit" directly to Christian baptism as the covenant sign and instrument through which the Spirit unites believers to Christ.',
        keyArguments:
          'Immediate context in John 3:22–26 features Jesus and John baptizing; Titus 3:5 calls it "washing of regeneration."',
        supportingRefs: ['John 3:5', 'John 3:22', 'Titus 3:5'],
      },
      {
        tradition: 'Ezekiel 36 Covenant Purification View',
        era: 'Reformed & Biblical Theology',
        summary:
          'Understands "water and Spirit" as a hendiadys echoing Ezekiel 36:25–27 ("clean water... put My Spirit within you"), explaining why Jesus asks a teacher of Israel why he did not already know this.',
        keyArguments:
          'Water in John’s OT context symbolizes divine cleansing from sin preceding Christian baptism’s institution.',
        supportingRefs: ['Ezek 36:25–27', 'John 3:10'],
      },
      {
        tradition: 'Physical Birth vs. Spiritual Birth Contrast',
        era: 'Modern Evangelical',
        summary:
          'Reads "water" (amniotic natural birth) contrasted with "Spirit" (second birth from above), paralleling John 3:6 ("born of flesh... born of Spirit").',
        keyArguments:
          'Direct structural parallel between vv. 5 and 6 answering Nicodemus’ question about a second physical birth in v. 4.',
        supportingRefs: ['John 3:4–6'],
      },
    ],
    citationsNote:
      '"Views Differ" presentation honors diverse faithful readings cleanly.',
  },
  {
    id: 'mat-luk-genealogies',
    bookId: 'MAT',
    chapterNumber: 1,
    passageRef: 'Matthew 1:1–17 & Luke 3:23–38',
    question:
      'Why do the two Gospel genealogies of Jesus list different names from David to Joseph?',
    sharedCoreAgreement:
      'Both Matthew 1 and Luke 3 testify that Jesus is the rightful Messianic heir of King David and Abraham, conceived by the Holy Spirit and legally embraced in the household of David.',
    views: [
      {
        tradition:
          'Royal Legal Line (Matthew) vs. Mary’s Biological Line (Luke)',
        era: 'Reformation & Modern Scholarship',
        summary:
          'Matthew traces throne succession through King Solomon down to Joseph as legal father; Luke traces Nathan’s line through Mary (naming Eli/Heli as Joseph’s father-in-law).',
        keyArguments:
          'Luke omits "begat" and signals legal sonship context ("as was supposed", Luke 3:23).',
        supportingRefs: ['Matt 1:6–16', 'Luke 3:23–31'],
      },
      {
        tradition: 'Levirate Marriage Resolution (Sextus Julius Africanus)',
        era: 'Early Church (3rd Century AD)',
        summary:
          'Ancient church historian Africanus recorded a family tradition that Eli and Jacob were half-brothers through the same mother; upon Eli’s childless death, Jacob raised Joseph under levirate law.',
        keyArguments:
          'Explains why both Matthew and Luke call Joseph’s line distinct while naming Joseph directly.',
        supportingRefs: ['Deut 25:5–6', 'Matt 1:16', 'Luke 3:23'],
      },
    ],
    citationsNote:
      'Matthew 1 and Luke 3 are displayed as two separate source accounts.',
  },
  {
    id: 'rom-9-election',
    bookId: 'ROM',
    chapterNumber: 8,
    passageRef: 'Romans 8:28–30 & Romans 9',
    question:
      'How do divine sovereignty and human responsibility relate in salvation?',
    sharedCoreAgreement:
      'All orthodox Christians affirm God’s grace initiates salvation, God is never the author of sin, and human beings are genuinely accountable to repent and trust the gospel.',
    views: [
      {
        tradition: 'Reformed / Augustinian Election',
        era: 'Augustine, Calvin, Westminster',
        summary:
          'Emphasizes unconditional individual election grounded solely in God’s merciful purpose, guaranteeing perseverance for all whom God effectually calls.',
        keyArguments:
          'Golden chain of Romans 8:29–30 and God’s sovereign mercy to Jacob before birth (Rom 9:11).',
        supportingRefs: ['Rom 8:29–30', 'Eph 1:4–5'],
      },
      {
        tradition: 'Wesleyan / Arminian & Corporate Calling',
        era: 'Early Greek Fathers, Arminius, Wesley',
        summary:
          'Understands foreknowledge as knowing who responds in faith empowered by prevenient grace, and reads Romans 9 primarily as God’s historical freedom to include Gentiles alongside Israel.',
        keyArguments:
          'God earnestly desires all to be saved (1 Tim 2:4) and extends saving grace in Christ.',
        supportingRefs: ['Rom 8:29', '1 Tim 2:4', 'Rom 10:12–13'],
      },
    ],
    citationsNote: 'Attributed fairly without partisan dismissal.',
  },
];

export const TEACHING_POINTS_BY_CHAPTER: Record<string, TeachingPointOutline> =
  {
    GEN_1: {
      bookId: 'GEN',
      chapterNumber: 1,
      title: 'God Speaks Order, Life & Dignity Into Being',
      bigIdea:
        'Creation is neither an accident nor a battle among rival gods — the one sovereign God speaks beauty out of emptiness and crowns humanity with His image.',
      movements: [
        {
          heading: '1. From Formless Chaos to Spoken Light (vv. 1–5)',
          verseRef: 'Genesis 1:1–5',
          teachingNote:
            'Notice the sequence: God’s Spirit hovers patiently, then God speaks light into existence before sun or moon even appear.',
        },
        {
          heading: '2. Architect of Boundaries & Habitats (vv. 6–19)',
          verseRef: 'Genesis 1:6–19',
          teachingNote:
            'Waters, sky, dry land, and celestial rhythms become a generous home prepared before living creatures arrive.',
        },
        {
          heading: '3. Image-Bearers Entrusted with Stewardship (vv. 26–31)',
          verseRef: 'Genesis 1:26–31',
          teachingNote:
            'Unlike ANE myths where humans are slaves to gods, male and female alike bear God’s royal image as faithful stewards ("very good").',
        },
      ],
      historicalCaution:
        'Avoid forcing Genesis 1 to answer 21st-century physics textbook questions; keep the main emphasis on WHO created and WHY.',
      discussionQuestions: [
        'How does knowing we bear God’s image change how we treat neglected or overlooked neighbors this week?',
        'Where in your life right now feels "formless and empty," needing God’s steady light?',
        'Why does God establish a rhythm of rest on the seventh step (Gen 2:1–3)?',
      ],
      prayerFocus:
        'Praise the Creator for the beauty of today’s creation and ask for faithfulness as stewards of work, family, and earth.',
    },
    JHN_3: {
      bookId: 'JHN',
      chapterNumber: 3,
      title: 'From Nighttime Religion to New Birth From Above',
      bigIdea:
        'Religious pedigree and moral respectability cannot substitute for spiritual rebirth — God offers eternal life through the lifted-up Son.',
      movements: [
        {
          heading: '1. Nicodemus’ Sincere but Earthbound Curiosity (vv. 1–4)',
          verseRef: 'John 3:1–4',
          teachingNote:
            'A top Israelite scholar approaches by night; Jesus cuts past flattery to diagnose the core need: birth from above.',
        },
        {
          heading:
            '2. Mystery of the Spirit & the Bronze Serpent Sign (vv. 5–15)',
          verseRef: 'John 3:5–15',
          teachingNote:
            'Like Israelites looking in faith toward the lifted bronze serpent (Num 21), looking in faith to the lifted-up Christ brings life.',
        },
        {
          heading: '3. The Heart of the Father’s Love (vv. 16–21)',
          verseRef: 'John 3:16–21',
          teachingNote:
            'Salvation begins in God’s initiating love; stepping into the light exposes darkness in order to heal it.',
        },
      ],
      historicalCaution:
        'Notice v. 3 "anothen" purposefully carries both "again" and "from above"; explain Nicodemus’ background as a Sanhedrin Pharisee.',
      discussionQuestions: [
        'Why might successful or religious people find "starting over from above" harder than outsiders do?',
        'What fear keeps us hiding in the dark vs stepping into Christ’s honest light (vv. 19–21)?',
      ],
      prayerFocus:
        'Thank God for not waiting for us to climb up to Him, but giving His Son in love.',
    },
    PSA_23: {
      bookId: 'PSA',
      chapterNumber: 23,
      title:
        'Followed by Steadfast Goodness Through Green Pastures & Dark Valleys',
      bigIdea:
        'Because Yahweh is both attentive Shepherd and generous Host, peace does not require trouble-free circumstances.',
      movements: [
        {
          heading: '1. Quiet Rest & Right Guidance (vv. 1–3)',
          verseRef: 'Psalm 23:1–3',
          teachingNote:
            'Sheep will not lie down while afraid or hungry; the Shepherd leads for His own name’s faithful honor.',
        },
        {
          heading: '2. Presence Inside the Darkest Shadow (v. 4)',
          verseRef: 'Psalm 23:4',
          teachingNote:
            'Notice the shift from speaking ABOUT God ("He leads") to speaking TO God ("You are with me") right inside the valley!',
        },
        {
          heading: '3. A Table Spread & Endless Mercy (vv. 5–6)',
          verseRef: 'Psalm 23:5–6',
          teachingNote:
            'Hebrew "pursue/follow" (radaph) is normally used for enemies chasing someone — here, God’s goodness actively hunts us down all our days.',
        },
      ],
      historicalCaution:
        'In ancient Judea, a shepherd’s rod defended against wolves while the hooked staff rescued sheep from crevices — both symbolize protective care.',
      discussionQuestions: [
        'Which image speaks deepest right now: rest by still waters, protection in a dark valley, or a table among rivals?',
        'What does it mean to notice goodness "pursuing" you during difficult seasons?',
      ],
      prayerFocus:
        'Practice quiet trust in the Good Shepherd, handing over one specific worry for today.',
    },
  };

export function getCommentariesForChapter(
  bookId: string,
  chapterNumber: number,
): CommentaryEntry[] {
  const exact = CLASSIC_COMMENTARIES.filter(
    (c) => c.bookId === bookId && c.chapterNumber === chapterNumber,
  );
  if (exact.length > 0) return exact;
  return CLASSIC_COMMENTARIES.slice(0, 3);
}

export function getInterpretationsForChapter(
  bookId: string,
  chapterNumber: number,
): ScriptureInterpretationCase[] {
  return SCRIPTURE_INTERPRETATIONS.filter(
    (item) => item.bookId === bookId && item.chapterNumber === chapterNumber,
  );
}

export function getTeachingOutlineForChapter(
  bookId: string,
  chapterNumber: number,
  bookName: string,
): TeachingPointOutline {
  const exact = TEACHING_POINTS_BY_CHAPTER[`${bookId}_${chapterNumber}`];
  if (exact) return exact;
  return {
    bookId,
    chapterNumber,
    title: `Teaching & Small-Group Study Outline: ${bookName} ${chapterNumber}`,
    bigIdea: `Read ${bookName} ${chapterNumber} carefully within its canonical and historical context before applying personal takeaways.`,
    movements: [
      {
        heading: '1. Literary & Historical Observation',
        verseRef: `${bookName} ${chapterNumber}`,
        teachingNote:
          'Identify who speaks, who listens, repeated keywords (Concordance tab), and links to earlier OT promises.',
      },
      {
        heading: '2. Redemptive Connection Across Scripture',
        verseRef: `${bookName} ${chapterNumber}`,
        teachingNote:
          'Trace cross-references showing how this chapter advances God’s covenant purpose leading to Christ.',
      },
      {
        heading: '3. Practical Obedience & Worship',
        verseRef: `${bookName} ${chapterNumber}`,
        teachingNote:
          'Encourage humility, prayerful repentance, and tangible service shaped by the text.',
      },
    ],
    historicalCaution:
      'Separate direct textual statements from scholarly inferences and attribute historic views fairly.',
    discussionQuestions: [
      `What revealed truth about God’s character stands out clearest in ${bookName} ${chapterNumber}?`,
      'Which connected verse from Cross-References best illuminates this passage?',
      'How can our family or small group practice one response from this chapter this week?',
    ],
    prayerFocus: `Ask the Spirit to illuminate ${bookName} ${chapterNumber} with clarity, reverence, and practical love.`,
  };
}
