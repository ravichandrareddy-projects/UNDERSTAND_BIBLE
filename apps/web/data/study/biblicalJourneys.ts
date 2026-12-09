import expandedPilotData from '../bible/fixtures/expandedPilotChapters.generated.json';

/**
 * Curated Biblical Journeys dataset anchored to OpenBible.info Bible Geocoding Data (CC BY 4.0)
 * and historical-geographical scholarship. Uncertain or debated identifications (especially
 * Exodus wilderness stations and Elijah's brook/home) are explicitly labeled as 'candidate'
 * or 'probable' with clear notes.
 */

export type JourneyCategory = 'old_testament' | 'gospel' | 'acts';
export type JourneyFigureKey =
  | 'abraham'
  | 'jacob'
  | 'joseph'
  | 'moses'
  | 'joshua'
  | 'ruth'
  | 'david'
  | 'elijah'
  | 'jonah'
  | 'jesus'
  | 'peter'
  | 'paul';
export type WaypointRole = 'start' | 'stop' | 'destination';
export type TravelMethod = 'foot' | 'sea' | 'mixed';
export type IdentificationConfidence = 'high' | 'probable' | 'candidate';
export type CompassDirection =
  'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export interface JourneyScriptureRef {
  readable: string;
  bookId: string;
  chapter: number;
  verse: number;
}

export interface JourneyWaypoint {
  id: string;
  order: number;
  placeName: string;
  modernName: string;
  lat: number;
  lon: number;
  role: WaypointRole;
  scriptureRef: JourneyScriptureRef;
  verses: JourneyScriptureRef[];
  narrative: string;
  travelMethod: TravelMethod;
  confidence: IdentificationConfidence;
  openBibleId?: string;
}

export interface BiblicalJourney {
  id: string;
  figureKey: JourneyFigureKey;
  title: string;
  eraLabel: string;
  category: JourneyCategory;
  routeColor: string;
  scriptureBookId: string;
  scriptureChapter: number;
  overviewSummary: string;
  uncertaintyNote: string;
  waypoints: JourneyWaypoint[];
}

export interface JourneyLeg {
  legIndex: number;
  fromStop: JourneyWaypoint;
  toStop: JourneyWaypoint;
  bearingDegrees: number;
  compassLabel: CompassDirection;
  distanceKm: number;
  travelMethod: TravelMethod;
}

export interface PilotVerseSnippet {
  text: string;
  editionCode: string;
}

interface PilotFixtureVerse {
  verseNumber: number;
  label?: string;
  text: string;
}

const PILOT_CHAPTERS_MAP = expandedPilotData as unknown as Record<
  string,
  Record<string, PilotFixtureVerse[] | undefined> | undefined
>;

/**
 * Looks up verbatim public-domain WEB Scripture strictly from bundled pilot chapter fixtures.
 * Never fabricates or reconstructs verse text when a chapter/verse is not bundled.
 */
export function lookupPilotVerseSnippet(
  bookId: string,
  chapter: number,
  verse: number,
): PilotVerseSnippet | null {
  const normalizedBook = bookId.trim().toUpperCase();
  if (
    !normalizedBook ||
    !Number.isInteger(chapter) ||
    !Number.isInteger(verse) ||
    chapter < 1 ||
    verse < 1
  ) {
    return null;
  }

  const chapterKey = `${normalizedBook}_${chapter}`;
  const chapterFixtures = PILOT_CHAPTERS_MAP[chapterKey];
  if (!chapterFixtures) return null;

  const webVerses = chapterFixtures['eng-web'];
  if (!webVerses) return null;

  const matched = webVerses.find((entry) => entry.verseNumber === verse);
  if (!matched || !matched.text) return null;

  return {
    text: matched.text,
    editionCode: 'WEB',
  };
}

export const BIBLICAL_JOURNEYS: BiblicalJourney[] = [
  {
    id: 'abraham',
    figureKey: 'abraham',
    title: 'Abraham’s Journey of Promise',
    eraLabel: 'Patriarchs · c. 2100–1700 BC (Chronologies Differ)',
    category: 'old_testament',
    routeColor: '#92400e',
    scriptureBookId: 'GEN',
    scriptureChapter: 12,
    overviewSummary:
      'From Ur of the Chaldeans along the Fertile Crescent to Haran, then southwest across Aram-Damascus into Canaan’s central hill country—Shechem, Bethel, and Hebron.',
    uncertaintyNote:
      'Most scholars identify Ur with Tell el-Muqayyar in southern Mesopotamia, though an older minority tradition places Ur in Upper Mesopotamia (Urfa). Bethel is commonly linked with Beitin (with alternative hill-country candidates).',
    waypoints: [
      {
        id: 'abraham-1-ur',
        order: 1,
        placeName: 'Ur of the Chaldeans',
        modernName: 'Tell el-Muqayyar (southern Iraq)',
        lat: 30.9621,
        lon: 46.1037,
        role: 'start',
        scriptureRef: {
          readable: 'Genesis 11:31',
          bookId: 'GEN',
          chapter: 11,
          verse: 31,
        },
        verses: [
          { readable: 'Genesis 11:28', bookId: 'GEN', chapter: 11, verse: 28 },
          { readable: 'Genesis 11:31', bookId: 'GEN', chapter: 11, verse: 31 },
          { readable: 'Genesis 15:7', bookId: 'GEN', chapter: 15, verse: 7 },
          { readable: 'Nehemiah 9:7', bookId: 'NEH', chapter: 9, verse: 7 },
        ],
        narrative:
          'Terah led Abram, Sarai, and Lot out of Ur in lower Mesopotamia along the Euphrates corridor toward Canaan.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'a6cf75c',
      },
      {
        id: 'abraham-2-haran',
        order: 2,
        placeName: 'Haran',
        modernName: 'Harran (southeastern Turkey)',
        lat: 36.8644,
        lon: 39.0328,
        role: 'stop',
        scriptureRef: {
          readable: 'Genesis 12:4',
          bookId: 'GEN',
          chapter: 12,
          verse: 4,
        },
        verses: [
          { readable: 'Genesis 11:31', bookId: 'GEN', chapter: 11, verse: 31 },
          { readable: 'Genesis 12:1', bookId: 'GEN', chapter: 12, verse: 1 },
          { readable: 'Genesis 12:4', bookId: 'GEN', chapter: 12, verse: 4 },
          { readable: 'Genesis 12:5', bookId: 'GEN', chapter: 12, verse: 5 },
        ],
        narrative:
          'After Terah died in Haran, God called seventy-five-year-old Abram to leave his kindred and journey to the land He would show him.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a6d9af3',
      },
      {
        id: 'abraham-3-damascus',
        order: 3,
        placeName: 'Damascus',
        modernName: 'Damascus (Syria)',
        lat: 33.5111,
        lon: 36.3064,
        role: 'stop',
        scriptureRef: {
          readable: 'Genesis 14:15',
          bookId: 'GEN',
          chapter: 14,
          verse: 15,
        },
        verses: [
          { readable: 'Genesis 14:15', bookId: 'GEN', chapter: 14, verse: 15 },
          { readable: 'Genesis 15:2', bookId: 'GEN', chapter: 15, verse: 2 },
        ],
        narrative:
          'Major oasis hub along the King’s Highway corridor between Mesopotamia and Canaan, later passed by Abraham when rescuing Lot north of Damascus.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a69c1d4',
      },
      {
        id: 'abraham-4-shechem',
        order: 4,
        placeName: 'Shechem',
        modernName: 'Tell Balatah (West Bank)',
        lat: 32.2136,
        lon: 35.2819,
        role: 'stop',
        scriptureRef: {
          readable: 'Genesis 12:6',
          bookId: 'GEN',
          chapter: 12,
          verse: 6,
        },
        verses: [
          { readable: 'Genesis 12:6', bookId: 'GEN', chapter: 12, verse: 6 },
          { readable: 'Genesis 12:7', bookId: 'GEN', chapter: 12, verse: 7 },
        ],
        narrative:
          'At the oak of Moreh in Shechem, the LORD appeared to Abram and promised this land to his offspring; Abram built his first recorded altar in Canaan.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'adf74d4',
      },
      {
        id: 'abraham-5-bethel',
        order: 5,
        placeName: 'Bethel',
        modernName: 'Beitin (north of Jerusalem)',
        lat: 31.9228,
        lon: 35.2414,
        role: 'stop',
        scriptureRef: {
          readable: 'Genesis 12:8',
          bookId: 'GEN',
          chapter: 12,
          verse: 8,
        },
        verses: [
          { readable: 'Genesis 12:8', bookId: 'GEN', chapter: 12, verse: 8 },
          { readable: 'Genesis 13:3', bookId: 'GEN', chapter: 13, verse: 3 },
          { readable: 'Genesis 13:4', bookId: 'GEN', chapter: 13, verse: 4 },
        ],
        narrative:
          'Abram pitched his tent on the ridge between Bethel and Ai, built an altar, and called upon the name of the LORD.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'a64f355',
      },
      {
        id: 'abraham-6-hebron',
        order: 6,
        placeName: 'Hebron (Mamre)',
        modernName: 'Tel Rumeida (Hebron)',
        lat: 31.5251,
        lon: 35.1022,
        role: 'destination',
        scriptureRef: {
          readable: 'Genesis 13:18',
          bookId: 'GEN',
          chapter: 13,
          verse: 18,
        },
        verses: [
          { readable: 'Genesis 13:18', bookId: 'GEN', chapter: 13, verse: 18 },
          { readable: 'Genesis 18:1', bookId: 'GEN', chapter: 18, verse: 1 },
          { readable: 'Genesis 23:19', bookId: 'GEN', chapter: 23, verse: 19 },
        ],
        narrative:
          'Abram settled by the oaks of Mamre in Hebron, later acquiring the cave of Machpelah as the family burial place for Sarah and the patriarchs.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a85151a',
      },
    ],
  },
  {
    id: 'jacob',
    figureKey: 'jacob',
    title: 'Jacob’s Patriarchal Journey',
    eraLabel: 'Patriarchs · Gen 28–46',
    category: 'old_testament',
    routeColor: '#854d0e',
    scriptureBookId: 'GEN',
    scriptureChapter: 28,
    overviewSummary:
      'Jacob’s flight from Beersheba via Bethel to Haran in Paddan-aram, his return across the Jabbok at Mahanaim and Peniel to Shechem, Bethel, and Hebron, and his final descent through Beersheba into Egypt.',
    uncertaintyNote:
      'Haran, Shechem, Hebron, and Beersheba are firmly established; Mahanaim, Peniel, Bethel, and Goshen carry multiple scholarly or regional identifications.',
    waypoints: [
      {
        id: 'jacob-1-beersheba',
        order: 1,
        placeName: 'Beersheba',
        modernName: 'Tel Beer Sheva (northern Negev)',
        lat: 31.2447,
        lon: 34.8408,
        role: 'start',
        scriptureRef: {
          readable: 'Genesis 28:10',
          bookId: 'GEN',
          chapter: 28,
          verse: 10,
        },
        verses: [
          { readable: 'Genesis 27:43', bookId: 'GEN', chapter: 27, verse: 43 },
          { readable: 'Genesis 28:10', bookId: 'GEN', chapter: 28, verse: 10 },
        ],
        narrative:
          'Sent by Isaac and Rebekah away from Esau’s anger, Jacob departed Beersheba northward toward Haran.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'ad2f6c2',
      },
      {
        id: 'jacob-2-bethel',
        order: 2,
        placeName: 'Bethel (Jacob’s Ladder)',
        modernName: 'Beitin (central hill country)',
        lat: 31.9228,
        lon: 35.2414,
        role: 'stop',
        scriptureRef: {
          readable: 'Genesis 28:19',
          bookId: 'GEN',
          chapter: 28,
          verse: 19,
        },
        verses: [
          { readable: 'Genesis 28:11', bookId: 'GEN', chapter: 28, verse: 11 },
          { readable: 'Genesis 28:19', bookId: 'GEN', chapter: 28, verse: 19 },
          { readable: 'Genesis 28:22', bookId: 'GEN', chapter: 28, verse: 22 },
        ],
        narrative:
          'Dreaming of angels ascending and descending a stairway reaching to heaven, Jacob named the place Bethel (“House of God”) and vowed a tithe.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'a64f355',
      },
      {
        id: 'jacob-3-haran',
        order: 3,
        placeName: 'Haran (Paddan-aram)',
        modernName: 'Harran (Upper Mesopotamia)',
        lat: 36.8644,
        lon: 39.0328,
        role: 'stop',
        scriptureRef: {
          readable: 'Genesis 29:4',
          bookId: 'GEN',
          chapter: 29,
          verse: 4,
        },
        verses: [
          { readable: 'Genesis 29:4', bookId: 'GEN', chapter: 29, verse: 4 },
          { readable: 'Genesis 29:18', bookId: 'GEN', chapter: 29, verse: 18 },
          { readable: 'Genesis 30:25', bookId: 'GEN', chapter: 30, verse: 25 },
        ],
        narrative:
          'Jacob spent twenty years in Laban’s household at Haran, marrying Leah and Rachel and fathering eleven sons and Dinah.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a6d9af3',
      },
      {
        id: 'jacob-4-mahanaim',
        order: 4,
        placeName: 'Gilead / Mahanaim',
        modernName: 'Tell edh-Dhahab el-Gharbi (Jabbok Valley, Jordan)',
        lat: 32.1857,
        lon: 35.6867,
        role: 'stop',
        scriptureRef: {
          readable: 'Genesis 32:2',
          bookId: 'GEN',
          chapter: 32,
          verse: 2,
        },
        verses: [
          { readable: 'Genesis 31:21', bookId: 'GEN', chapter: 31, verse: 21 },
          { readable: 'Genesis 31:47', bookId: 'GEN', chapter: 31, verse: 47 },
          { readable: 'Genesis 32:2', bookId: 'GEN', chapter: 32, verse: 2 },
        ],
        narrative:
          'After making a boundary covenant with Laban at Galeed in Gilead, Jacob encountered God’s angels and named the camp Mahanaim (“Two Camps”).',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'ae5bfe9',
      },
      {
        id: 'jacob-5-peniel',
        order: 5,
        placeName: 'Peniel (Penuel)',
        modernName: 'Tell edh-Dhahab esh-Sherqiyeh (Jabbok ford)',
        lat: 32.1844,
        lon: 35.7029,
        role: 'stop',
        scriptureRef: {
          readable: 'Genesis 32:30',
          bookId: 'GEN',
          chapter: 32,
          verse: 30,
        },
        verses: [
          { readable: 'Genesis 32:24', bookId: 'GEN', chapter: 32, verse: 24 },
          { readable: 'Genesis 32:30', bookId: 'GEN', chapter: 32, verse: 30 },
          { readable: 'Genesis 32:31', bookId: 'GEN', chapter: 32, verse: 31 },
        ],
        narrative:
          'Wrestling through the night beside the Jabbok ford, Jacob received the covenant name Israel and called the site Peniel (“Face of God”).',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'a8a9ff9',
      },
      {
        id: 'jacob-6-shechem',
        order: 6,
        placeName: 'Shechem',
        modernName: 'Tell Balatah (West Bank)',
        lat: 32.2136,
        lon: 35.2819,
        role: 'stop',
        scriptureRef: {
          readable: 'Genesis 33:18',
          bookId: 'GEN',
          chapter: 33,
          verse: 18,
        },
        verses: [
          { readable: 'Genesis 33:18', bookId: 'GEN', chapter: 33, verse: 18 },
          { readable: 'Genesis 33:19', bookId: 'GEN', chapter: 33, verse: 19 },
          { readable: 'Genesis 34:1', bookId: 'GEN', chapter: 34, verse: 1 },
        ],
        narrative:
          'Arriving safely in Canaan after reconciling with Esau, Jacob bought a plot of ground before Shechem and erected an altar.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'adf74d4',
      },
      {
        id: 'jacob-7-bethel-return',
        order: 7,
        placeName: 'Bethel (Covenant Renewal)',
        modernName: 'Beitin (north of Jerusalem)',
        lat: 31.9228,
        lon: 35.2414,
        role: 'stop',
        scriptureRef: {
          readable: 'Genesis 35:6',
          bookId: 'GEN',
          chapter: 35,
          verse: 6,
        },
        verses: [
          { readable: 'Genesis 35:1', bookId: 'GEN', chapter: 35, verse: 1 },
          { readable: 'Genesis 35:6', bookId: 'GEN', chapter: 35, verse: 6 },
          { readable: 'Genesis 35:15', bookId: 'GEN', chapter: 35, verse: 15 },
        ],
        narrative:
          'Purifying his household of foreign idols, Jacob returned to Bethel where God reaffirmed the Abrahamic blessing and his name Israel.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'a64f355',
      },
      {
        id: 'jacob-8-hebron',
        order: 8,
        placeName: 'Hebron (Mamre)',
        modernName: 'Tel Rumeida (Hebron)',
        lat: 31.5251,
        lon: 35.1022,
        role: 'stop',
        scriptureRef: {
          readable: 'Genesis 35:27',
          bookId: 'GEN',
          chapter: 35,
          verse: 27,
        },
        verses: [
          { readable: 'Genesis 35:27', bookId: 'GEN', chapter: 35, verse: 27 },
          { readable: 'Genesis 37:14', bookId: 'GEN', chapter: 37, verse: 14 },
          { readable: 'Genesis 49:30', bookId: 'GEN', chapter: 49, verse: 30 },
        ],
        narrative:
          'Jacob rejoined his aged father Isaac at Mamre in Hebron and later directed his sons to bury him there in Machpelah.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a85151a',
      },
      {
        id: 'jacob-9-beersheba-south',
        order: 9,
        placeName: 'Beersheba (Night Vision)',
        modernName: 'Tel Beer Sheva (Negev gateway)',
        lat: 31.2447,
        lon: 34.8408,
        role: 'stop',
        scriptureRef: {
          readable: 'Genesis 46:1',
          bookId: 'GEN',
          chapter: 46,
          verse: 1,
        },
        verses: [
          { readable: 'Genesis 46:1', bookId: 'GEN', chapter: 46, verse: 1 },
          { readable: 'Genesis 46:3', bookId: 'GEN', chapter: 46, verse: 3 },
          { readable: 'Genesis 46:5', bookId: 'GEN', chapter: 46, verse: 5 },
        ],
        narrative:
          'Offering sacrifices at Beersheba during the famine, Jacob received God’s assurance: “Do not be afraid to go down to Egypt, for there I will make you into a great nation.”',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'ad2f6c2',
      },
      {
        id: 'jacob-10-egypt',
        order: 10,
        placeName: 'Egypt (Goshen)',
        modernName: 'Qantir / eastern Nile Delta',
        lat: 30.7994,
        lon: 31.8342,
        role: 'destination',
        scriptureRef: {
          readable: 'Genesis 46:28',
          bookId: 'GEN',
          chapter: 46,
          verse: 28,
        },
        verses: [
          { readable: 'Genesis 46:28', bookId: 'GEN', chapter: 46, verse: 28 },
          { readable: 'Genesis 47:11', bookId: 'GEN', chapter: 47, verse: 11 },
          { readable: 'Genesis 47:28', bookId: 'GEN', chapter: 47, verse: 28 },
        ],
        narrative:
          'Reunited joyfully with Joseph in Goshen, Jacob blessed Pharaoh and spent his final seventeen years in Egypt.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'a60f092',
      },
    ],
  },
  {
    id: 'joseph',
    figureKey: 'joseph',
    title: 'Joseph’s Route to Egypt',
    eraLabel: 'Patriarchs · Gen 37–47',
    category: 'old_testament',
    routeColor: '#b45309',
    scriptureBookId: 'GEN',
    scriptureChapter: 37,
    overviewSummary:
      'Sent by his father from the Valley of Hebron to check on his brothers near Shechem and Dothan, Joseph was sold to Ishmaelite traders and carried down the international caravan highway into Egypt.',
    uncertaintyNote:
      'Hebron, Shechem, and Tel Dotan (Dothan) are firmly established archaeological tells; Goshen represents the eastern Nile Delta pastoral region.',
    waypoints: [
      {
        id: 'joseph-1-hebron',
        order: 1,
        placeName: 'Hebron (Valley of Hebron)',
        modernName: 'Tel Rumeida (Hebron)',
        lat: 31.5251,
        lon: 35.1022,
        role: 'start',
        scriptureRef: {
          readable: 'Genesis 37:14',
          bookId: 'GEN',
          chapter: 37,
          verse: 14,
        },
        verses: [
          { readable: 'Genesis 37:2', bookId: 'GEN', chapter: 37, verse: 2 },
          { readable: 'Genesis 37:14', bookId: 'GEN', chapter: 37, verse: 14 },
        ],
        narrative:
          'Jacob sent seventeen-year-old Joseph northward from the Valley of Hebron to see how his brothers and flocks were faring.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a85151a',
      },
      {
        id: 'joseph-2-shechem',
        order: 2,
        placeName: 'Shechem',
        modernName: 'Tell Balatah (West Bank)',
        lat: 32.2136,
        lon: 35.2819,
        role: 'stop',
        scriptureRef: {
          readable: 'Genesis 37:14',
          bookId: 'GEN',
          chapter: 37,
          verse: 14,
        },
        verses: [
          { readable: 'Genesis 37:12', bookId: 'GEN', chapter: 37, verse: 12 },
          { readable: 'Genesis 37:15', bookId: 'GEN', chapter: 37, verse: 15 },
          { readable: 'Genesis 37:16', bookId: 'GEN', chapter: 37, verse: 16 },
        ],
        narrative:
          'Wandering in the open fields around Shechem, Joseph learned from a local traveler that his brothers had moved north to Dothan.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'adf74d4',
      },
      {
        id: 'joseph-3-dothan',
        order: 3,
        placeName: 'Dothan',
        modernName: 'Tel Dotan (northern Samaria)',
        lat: 32.4206,
        lon: 35.1802,
        role: 'stop',
        scriptureRef: {
          readable: 'Genesis 37:17',
          bookId: 'GEN',
          chapter: 37,
          verse: 17,
        },
        verses: [
          { readable: 'Genesis 37:17', bookId: 'GEN', chapter: 37, verse: 17 },
          { readable: 'Genesis 37:23', bookId: 'GEN', chapter: 37, verse: 23 },
          { readable: 'Genesis 37:28', bookId: 'GEN', chapter: 37, verse: 28 },
        ],
        narrative:
          'Positioned directly beside the caravan pass linking Gilead and Egypt, Dothan was where Joseph’s brothers threw him into a cistern and sold him for twenty shekels of silver.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'ab635e4',
      },
      {
        id: 'joseph-4-egypt-goshen',
        order: 4,
        placeName: 'Egypt (Goshen / Nile Delta)',
        modernName: 'Qantir / eastern Nile Delta (Egypt)',
        lat: 30.7994,
        lon: 31.8342,
        role: 'destination',
        scriptureRef: {
          readable: 'Genesis 39:1',
          bookId: 'GEN',
          chapter: 39,
          verse: 1,
        },
        verses: [
          { readable: 'Genesis 37:36', bookId: 'GEN', chapter: 37, verse: 36 },
          { readable: 'Genesis 39:1', bookId: 'GEN', chapter: 39, verse: 1 },
          { readable: 'Genesis 41:41', bookId: 'GEN', chapter: 41, verse: 41 },
          { readable: 'Genesis 47:11', bookId: 'GEN', chapter: 47, verse: 11 },
        ],
        narrative:
          'Sold in Egypt to Potiphar and later elevated by Pharaoh after interpreting his dreams, Joseph preserved Israel’s family in the fertile region of Goshen.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'a60f092',
      },
    ],
  },
  {
    id: 'exodus',
    figureKey: 'moses',
    title: 'Moses’ Route: The Exodus & Wilderness Encampments',
    eraLabel: 'Exodus · Early c. 1446 BC or Late c. 1270 BC',
    category: 'old_testament',
    routeColor: '#7c2d12',
    scriptureBookId: 'EXO',
    scriptureChapter: 14,
    overviewSummary:
      'All 19 major biblical stations of Moses’ journey from Rameses in Goshen across the Sea of Reeds, through the Sinai wilderness encampments to Mount Sinai, Kadesh-barnea, Ezion-geber, and the plains of Moab up to Mount Nebo overlooking the Promised Land.',
    uncertaintyNote:
      'Caution: Exact locations for Succoth, Etham, Pi-hahiroth / the Sea of Reeds crossing (Yam Suph), Shur, Marah, Elim, Dophkah/Alush, Rephidim, Mount Sinai, Kibroth-hattaavah, Hazeroth, and Mount Hor carry scholarly uncertainty. The traditional southern Sinai itinerary (via Jebel Musa) is shown alongside OpenBible.info candidate coordinates.',
    waypoints: [
      {
        id: 'exodus-1-rameses',
        order: 1,
        placeName: 'Rameses',
        modernName: 'Qantir / Tell el-Daba (eastern Nile Delta)',
        lat: 30.7994,
        lon: 31.8342,
        role: 'start',
        scriptureRef: {
          readable: 'Exodus 12:37',
          bookId: 'EXO',
          chapter: 12,
          verse: 37,
        },
        verses: [
          { readable: 'Exodus 12:37', bookId: 'EXO', chapter: 12, verse: 37 },
          { readable: 'Numbers 33:3', bookId: 'NUM', chapter: 33, verse: 3 },
        ],
        narrative:
          'On the morning after Passover in Goshen, Moses led Israel out of Rameses in full sight of Egypt.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'a079b21',
      },
      {
        id: 'exodus-2-succoth',
        order: 2,
        placeName: 'Succoth',
        modernName: 'Tell el-Maskhuta candidate (Wadi Tumilat)',
        lat: 30.5527,
        lon: 32.099,
        role: 'stop',
        scriptureRef: {
          readable: 'Exodus 12:37',
          bookId: 'EXO',
          chapter: 12,
          verse: 37,
        },
        verses: [
          { readable: 'Exodus 12:37', bookId: 'EXO', chapter: 12, verse: 37 },
          { readable: 'Numbers 33:5', bookId: 'NUM', chapter: 33, verse: 5 },
        ],
        narrative:
          'First staging camp along the Wadi Tumilat corridor leading eastward out of the Nile Delta.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'aa28709',
      },
      {
        id: 'exodus-3-etham',
        order: 3,
        placeName: 'Etham',
        modernName: 'Tell Abu Sefeh / edge of the wilderness candidate',
        lat: 30.861,
        lon: 32.3523,
        role: 'stop',
        scriptureRef: {
          readable: 'Exodus 13:20',
          bookId: 'EXO',
          chapter: 13,
          verse: 20,
        },
        verses: [
          { readable: 'Exodus 13:20', bookId: 'EXO', chapter: 13, verse: 20 },
          { readable: 'Numbers 33:6', bookId: 'NUM', chapter: 33, verse: 6 },
        ],
        narrative:
          'Encamped on the edge of the wilderness as the LORD guided Israel by a pillar of cloud by day and fire by night.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'a27d0e0',
      },
      {
        id: 'exodus-4-pi-hahiroth',
        order: 4,
        placeName: 'Pi-hahiroth / Red Sea Crossing (Scholarly Candidate)',
        modernName: 'Bitter Lakes / Northern Gulf of Suez corridor',
        lat: 30.0,
        lon: 32.5,
        role: 'stop',
        scriptureRef: {
          readable: 'Exodus 14:2',
          bookId: 'EXO',
          chapter: 14,
          verse: 2,
        },
        verses: [
          { readable: 'Exodus 14:2', bookId: 'EXO', chapter: 14, verse: 2 },
          { readable: 'Exodus 14:22', bookId: 'EXO', chapter: 14, verse: 22 },
          { readable: 'Numbers 33:7', bookId: 'NUM', chapter: 33, verse: 7 },
        ],
        narrative:
          'Turning back before Pi-hahiroth between Migdol and the sea, Israel crossed through Yam Suph (“Sea of Reeds”) on dry ground while Pharaoh’s chariots perished.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'ababfd2',
      },
      {
        id: 'exodus-5-shur',
        order: 5,
        placeName: 'Wilderness of Shur',
        modernName: 'Northwestern Sinai desert plain (Etham wilderness)',
        lat: 29.82,
        lon: 32.88,
        role: 'stop',
        scriptureRef: {
          readable: 'Exodus 15:22',
          bookId: 'EXO',
          chapter: 15,
          verse: 22,
        },
        verses: [
          { readable: 'Exodus 15:22', bookId: 'EXO', chapter: 15, verse: 22 },
          { readable: 'Numbers 33:8', bookId: 'NUM', chapter: 33, verse: 8 },
        ],
        narrative:
          'Moses led Israel onward from the Sea of Reeds into the arid Wilderness of Shur, marching three days without finding water.',
        travelMethod: 'foot',
        confidence: 'candidate',
      },
      {
        id: 'exodus-6-marah',
        order: 6,
        placeName: 'Marah',
        modernName: 'Ain Hawarah candidate (western Sinai)',
        lat: 29.583,
        lon: 33.166,
        role: 'stop',
        scriptureRef: {
          readable: 'Exodus 15:23',
          bookId: 'EXO',
          chapter: 15,
          verse: 23,
        },
        verses: [
          { readable: 'Exodus 15:23', bookId: 'EXO', chapter: 15, verse: 23 },
          { readable: 'Numbers 33:8', bookId: 'NUM', chapter: 33, verse: 8 },
        ],
        narrative:
          'At Marah the water was too bitter to drink until the LORD showed Moses a tree to cast into the spring, making it sweet.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'ad3970d',
      },
      {
        id: 'exodus-7-elim',
        order: 7,
        placeName: 'Elim',
        modernName: 'Wadi Gharandal candidate (western Sinai)',
        lat: 29.35,
        lon: 33.3,
        role: 'stop',
        scriptureRef: {
          readable: 'Exodus 15:27',
          bookId: 'EXO',
          chapter: 15,
          verse: 27,
        },
        verses: [
          { readable: 'Exodus 15:27', bookId: 'EXO', chapter: 15, verse: 27 },
          { readable: 'Numbers 33:9', bookId: 'NUM', chapter: 33, verse: 9 },
        ],
        narrative:
          'Oasis encampment featuring twelve springs of water and seventy palm trees.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'a2410c1',
      },
      {
        id: 'exodus-8-red-sea-camp',
        order: 8,
        placeName: 'Encampment by the Red Sea',
        modernName: 'Eastern Gulf of Suez coastal plain',
        lat: 29.08,
        lon: 33.42,
        role: 'stop',
        scriptureRef: {
          readable: 'Numbers 33:10',
          bookId: 'NUM',
          chapter: 33,
          verse: 10,
        },
        verses: [
          { readable: 'Numbers 33:10', bookId: 'NUM', chapter: 33, verse: 10 },
        ],
        narrative:
          'Recorded in Moses’ itinerary of stations: after leaving Elim, Israel encamped briefly beside the Red Sea shore.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'a3ba698',
      },
      {
        id: 'exodus-9-wilderness-of-sin',
        order: 9,
        placeName: 'Wilderness of Sin',
        modernName: 'Debbet el-Ramleh / El-Markha plain candidate',
        lat: 28.9,
        lon: 33.6,
        role: 'stop',
        scriptureRef: {
          readable: 'Exodus 16:1',
          bookId: 'EXO',
          chapter: 16,
          verse: 1,
        },
        verses: [
          { readable: 'Exodus 16:1', bookId: 'EXO', chapter: 16, verse: 1 },
          { readable: 'Numbers 33:11', bookId: 'NUM', chapter: 33, verse: 11 },
        ],
        narrative:
          'One month after departing Egypt, the LORD provided quail in the evening and daily manna from heaven in the Wilderness of Sin.',
        travelMethod: 'foot',
        confidence: 'candidate',
      },
      {
        id: 'exodus-10-dophkah-alush',
        order: 10,
        placeName: 'Dophkah & Alush (Sinai Mining Route)',
        modernName: 'Serabit el-Khadim / Wadi el-Esh corridor',
        lat: 28.72,
        lon: 33.69,
        role: 'stop',
        scriptureRef: {
          readable: 'Numbers 33:12',
          bookId: 'NUM',
          chapter: 33,
          verse: 12,
        },
        verses: [
          { readable: 'Numbers 33:12', bookId: 'NUM', chapter: 33, verse: 12 },
          { readable: 'Numbers 33:13', bookId: 'NUM', chapter: 33, verse: 13 },
          { readable: 'Numbers 33:14', bookId: 'NUM', chapter: 33, verse: 14 },
        ],
        narrative:
          'Two inland stations listed in Numbers 33 as Israel ascended through the southern Sinai copper and turquoise mining wadis.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'a070c7b',
      },
      {
        id: 'exodus-11-rephidim',
        order: 11,
        placeName: 'Rephidim',
        modernName: 'Wadi Feiran / Wadi Rufaiyil candidate',
        lat: 28.55,
        lon: 33.85,
        role: 'stop',
        scriptureRef: {
          readable: 'Exodus 17:1',
          bookId: 'EXO',
          chapter: 17,
          verse: 1,
        },
        verses: [
          { readable: 'Exodus 17:1', bookId: 'EXO', chapter: 17, verse: 1 },
          { readable: 'Exodus 17:6', bookId: 'EXO', chapter: 17, verse: 6 },
          { readable: 'Numbers 33:14', bookId: 'NUM', chapter: 33, verse: 14 },
        ],
        narrative:
          'Water gushed from the rock at Horeb when Moses struck it, Joshua defeated Amalek while Moses’ hands were upheld, and Jethro advised organizing judges.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'a05ebb7',
      },
      {
        id: 'exodus-12-mount-sinai',
        order: 12,
        placeName: 'Mount Sinai (Horeb)',
        modernName: 'Jebel Musa traditional candidate (southern Sinai)',
        lat: 28.5397,
        lon: 33.9733,
        role: 'stop',
        scriptureRef: {
          readable: 'Exodus 19:2',
          bookId: 'EXO',
          chapter: 19,
          verse: 2,
        },
        verses: [
          { readable: 'Exodus 19:2', bookId: 'EXO', chapter: 19, verse: 2 },
          { readable: 'Exodus 19:20', bookId: 'EXO', chapter: 19, verse: 20 },
          { readable: 'Exodus 20:1', bookId: 'EXO', chapter: 20, verse: 1 },
          { readable: 'Numbers 33:15', bookId: 'NUM', chapter: 33, verse: 15 },
        ],
        narrative:
          'Israel camped before the mountain for nearly a year—receiving the Ten Commandments, ratifying the Sinai covenant, and constructing the Tabernacle.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'abfba2a',
      },
      {
        id: 'exodus-13-kibroth-hattaavah',
        order: 13,
        placeName: 'Kibroth-hattaavah',
        modernName: 'Erweis el-Ebeirig candidate (eastern Sinai)',
        lat: 28.7887,
        lon: 34.2754,
        role: 'stop',
        scriptureRef: {
          readable: 'Numbers 11:34',
          bookId: 'NUM',
          chapter: 11,
          verse: 34,
        },
        verses: [
          { readable: 'Numbers 11:34', bookId: 'NUM', chapter: 11, verse: 34 },
          { readable: 'Numbers 33:16', bookId: 'NUM', chapter: 33, verse: 16 },
        ],
        narrative:
          'First stop after breaking camp from Sinai under the lifted cloud; Moses appointed seventy elders and Israel craved meat.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'ae7836a',
      },
      {
        id: 'exodus-14-hazeroth',
        order: 14,
        placeName: 'Hazeroth',
        modernName: 'Ain el-Khadra candidate (eastern Sinai)',
        lat: 28.8969,
        lon: 34.4217,
        role: 'stop',
        scriptureRef: {
          readable: 'Numbers 11:35',
          bookId: 'NUM',
          chapter: 11,
          verse: 35,
        },
        verses: [
          { readable: 'Numbers 11:35', bookId: 'NUM', chapter: 11, verse: 35 },
          { readable: 'Numbers 33:17', bookId: 'NUM', chapter: 33, verse: 17 },
        ],
        narrative:
          'Oasis halt north of Kibroth-hattaavah where Miriam and Aaron spoke against Moses before the congregation marched to Paran.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'a1b6474',
      },
      {
        id: 'exodus-15-kadesh-barnea',
        order: 15,
        placeName: 'Kadesh-barnea (Paran)',
        modernName: 'Ain el-Qudeirat (northeastern Sinai)',
        lat: 30.6483,
        lon: 34.4222,
        role: 'stop',
        scriptureRef: {
          readable: 'Numbers 13:26',
          bookId: 'NUM',
          chapter: 13,
          verse: 26,
        },
        verses: [
          { readable: 'Numbers 13:26', bookId: 'NUM', chapter: 13, verse: 26 },
          { readable: 'Numbers 20:1', bookId: 'NUM', chapter: 20, verse: 1 },
          { readable: 'Numbers 33:36', bookId: 'NUM', chapter: 33, verse: 36 },
        ],
        narrative:
          'Primary desert oasis base from which twelve spies entered Canaan and where Miriam died near the close of the wilderness wandering.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'ac2cef0',
      },
      {
        id: 'exodus-16-ezion-geber',
        order: 16,
        placeName: 'Ezion-geber',
        modernName:
          'Head of Gulf of Aqaba (Tell el-Kheleifeh / Jezirat Faraun)',
        lat: 29.55,
        lon: 35.0,
        role: 'stop',
        scriptureRef: {
          readable: 'Numbers 33:35',
          bookId: 'NUM',
          chapter: 33,
          verse: 35,
        },
        verses: [
          { readable: 'Numbers 33:35', bookId: 'NUM', chapter: 33, verse: 35 },
          { readable: 'Deuteronomy 2:8', bookId: 'DEU', chapter: 2, verse: 8 },
        ],
        narrative:
          'When Edom refused passage through the highlands, Moses led Israel south along the Arabah past Elath and Ezion-geber to skirt Edom’s border.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'a8e53d5',
      },
      {
        id: 'exodus-17-mount-hor',
        order: 17,
        placeName: 'Mount Hor',
        modernName: 'Jebel Harun / Har Zin candidate (border of Edom)',
        lat: 30.317,
        lon: 35.407,
        role: 'stop',
        scriptureRef: {
          readable: 'Numbers 20:22',
          bookId: 'NUM',
          chapter: 20,
          verse: 22,
        },
        verses: [
          { readable: 'Numbers 20:22', bookId: 'NUM', chapter: 20, verse: 22 },
          { readable: 'Numbers 33:37', bookId: 'NUM', chapter: 33, verse: 37 },
        ],
        narrative:
          'On the border of Edom, Aaron climbed Mount Hor with Moses and Eleazar, passed on the high priestly garments, and died there.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'ad8027f',
      },
      {
        id: 'exodus-18-plains-of-moab',
        order: 18,
        placeName: 'Plains of Moab (Shittim)',
        modernName: 'Abel-shittim / Jordan Valley east of Jericho',
        lat: 31.8402,
        lon: 35.6737,
        role: 'stop',
        scriptureRef: {
          readable: 'Numbers 22:1',
          bookId: 'NUM',
          chapter: 22,
          verse: 1,
        },
        verses: [
          { readable: 'Numbers 22:1', bookId: 'NUM', chapter: 22, verse: 1 },
          { readable: 'Numbers 33:48', bookId: 'NUM', chapter: 33, verse: 48 },
        ],
        narrative:
          'Final wilderness encampment east of the Jordan opposite Jericho, where Moses delivered the covenant addresses of Deuteronomy and commissioned Joshua.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'aca767b',
      },
      {
        id: 'exodus-19-mount-nebo',
        order: 19,
        placeName: 'Mount Nebo (Pisgah) — Final Look at Promised Land',
        modernName: 'Jabal al-Naba / Rujm Siyaghah (Jordan)',
        lat: 31.7678,
        lon: 35.7256,
        role: 'destination',
        scriptureRef: {
          readable: 'Deuteronomy 34:1',
          bookId: 'DEU',
          chapter: 34,
          verse: 1,
        },
        verses: [
          {
            readable: 'Deuteronomy 34:1',
            bookId: 'DEU',
            chapter: 34,
            verse: 1,
          },
          {
            readable: 'Deuteronomy 34:5',
            bookId: 'DEU',
            chapter: 34,
            verse: 5,
          },
        ],
        narrative:
          'Moses ascended Mount Nebo to the top of Pisgah opposite Jericho, beheld all the Promised Land from Gilead to the Western Sea, and died in Moab as the servant of the LORD.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'aefaa2d',
      },
    ],
  },
  {
    id: 'joshua',
    figureKey: 'joshua',
    title: 'Joshua & Entering Canaan',
    eraLabel: 'Conquest & Inheritance · Josh 3–24',
    category: 'old_testament',
    routeColor: '#9a3412',
    scriptureBookId: 'JOS',
    scriptureChapter: 3,
    overviewSummary:
      'Crossing the flooded Jordan River from the plains of Moab to Gilgal and Jericho, advancing into the hill country via Ai and Gibeon, campaigning north to Hazor, setting up the Tabernacle at Shiloh, and renewing the covenant at Shechem.',
    uncertaintyNote:
      'Jericho (Tell es-Sultan), Gibeon (El-Jib), Hazor (Tel Hazor), Shiloh (Khirbet Seilun), and Shechem (Tell Balatah) carry high confidence; Gilgal and Ai (Et-Tell) have multiple proposed identifications.',
    waypoints: [
      {
        id: 'joshua-1-moab',
        order: 1,
        placeName: 'Plains of Moab (Shittim)',
        modernName: 'Abel-shittim (Jordan Valley east bank)',
        lat: 31.8402,
        lon: 35.6737,
        role: 'start',
        scriptureRef: {
          readable: 'Joshua 3:1',
          bookId: 'JOS',
          chapter: 3,
          verse: 1,
        },
        verses: [
          { readable: 'Joshua 1:1', bookId: 'JOS', chapter: 1, verse: 1 },
          { readable: 'Joshua 2:1', bookId: 'JOS', chapter: 2, verse: 1 },
          { readable: 'Joshua 3:1', bookId: 'JOS', chapter: 3, verse: 1 },
        ],
        narrative:
          'Succeeding Moses at Shittim, Joshua dispatched two spies to Jericho and prepared Israel to cross the Jordan.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'aca767b',
      },
      {
        id: 'joshua-2-jordan',
        order: 2,
        placeName: 'Jordan River Crossing',
        modernName: 'Jordan River opposite Jericho',
        lat: 31.835,
        lon: 35.545,
        role: 'stop',
        scriptureRef: {
          readable: 'Joshua 3:16',
          bookId: 'JOS',
          chapter: 3,
          verse: 16,
        },
        verses: [
          { readable: 'Joshua 3:15', bookId: 'JOS', chapter: 3, verse: 15 },
          { readable: 'Joshua 3:16', bookId: 'JOS', chapter: 3, verse: 16 },
          { readable: 'Joshua 4:18', bookId: 'JOS', chapter: 4, verse: 18 },
        ],
        narrative:
          'When the priests bearing the ark stepped into the flood-stage Jordan, the waters stopped upstream near Adam and Israel crossed on dry ground.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'ae686c9',
      },
      {
        id: 'joshua-3-gilgal',
        order: 3,
        placeName: 'Gilgal',
        modernName: 'Khirbet el-Mefjir candidate (east of Jericho)',
        lat: 31.8819,
        lon: 35.46,
        role: 'stop',
        scriptureRef: {
          readable: 'Joshua 4:19',
          bookId: 'JOS',
          chapter: 4,
          verse: 19,
        },
        verses: [
          { readable: 'Joshua 4:19', bookId: 'JOS', chapter: 4, verse: 19 },
          { readable: 'Joshua 5:10', bookId: 'JOS', chapter: 5, verse: 10 },
          { readable: 'Joshua 9:6', bookId: 'JOS', chapter: 9, verse: 6 },
        ],
        narrative:
          'Twelve memorial stones from the riverbed were set up at Gilgal, where Israel renewed circumcision and kept their first Passover in Canaan.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'ab94aea',
      },
      {
        id: 'joshua-4-jericho',
        order: 4,
        placeName: 'Jericho',
        modernName: 'Tell es-Sultan (Jordan Valley)',
        lat: 31.8717,
        lon: 35.4446,
        role: 'stop',
        scriptureRef: {
          readable: 'Joshua 6:20',
          bookId: 'JOS',
          chapter: 6,
          verse: 20,
        },
        verses: [
          { readable: 'Joshua 6:1', bookId: 'JOS', chapter: 6, verse: 1 },
          { readable: 'Joshua 6:16', bookId: 'JOS', chapter: 6, verse: 16 },
          { readable: 'Joshua 6:20', bookId: 'JOS', chapter: 6, verse: 20 },
        ],
        narrative:
          'After marching around the city for seven days, Jericho’s walls collapsed at the blast of the trumpets while Rahab’s household was spared.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a231f80',
      },
      {
        id: 'joshua-5-ai',
        order: 5,
        placeName: 'Ai',
        modernName: 'Et-Tell candidate (hill country ascent)',
        lat: 31.9169,
        lon: 35.2611,
        role: 'stop',
        scriptureRef: {
          readable: 'Joshua 8:1',
          bookId: 'JOS',
          chapter: 8,
          verse: 1,
        },
        verses: [
          { readable: 'Joshua 7:2', bookId: 'JOS', chapter: 7, verse: 2 },
          { readable: 'Joshua 8:1', bookId: 'JOS', chapter: 8, verse: 1 },
          { readable: 'Joshua 8:28', bookId: 'JOS', chapter: 8, verse: 28 },
        ],
        narrative:
          'Securing the central ridge pass between Jericho and Bethel after Achan’s sin was resolved.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'a7e13e1',
      },
      {
        id: 'joshua-6-gibeon',
        order: 6,
        placeName: 'Gibeon',
        modernName: 'El-Jib (Benjamin plateau)',
        lat: 31.8475,
        lon: 35.1834,
        role: 'stop',
        scriptureRef: {
          readable: 'Joshua 10:12',
          bookId: 'JOS',
          chapter: 10,
          verse: 12,
        },
        verses: [
          { readable: 'Joshua 9:3', bookId: 'JOS', chapter: 9, verse: 3 },
          { readable: 'Joshua 10:6', bookId: 'JOS', chapter: 10, verse: 6 },
          { readable: 'Joshua 10:12', bookId: 'JOS', chapter: 10, verse: 12 },
        ],
        narrative:
          'Marching all night from Gilgal to defend Gibeon from a southern coalition, Joshua routed the opposing kings in the Battle of Beth-horon.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'aede336',
      },
      {
        id: 'joshua-7-hazor',
        order: 7,
        placeName: 'Hazor',
        modernName: 'Tel Hazor (Upper Galilee)',
        lat: 33.0183,
        lon: 35.5692,
        role: 'stop',
        scriptureRef: {
          readable: 'Joshua 11:10',
          bookId: 'JOS',
          chapter: 11,
          verse: 10,
        },
        verses: [
          { readable: 'Joshua 11:1', bookId: 'JOS', chapter: 11, verse: 1 },
          { readable: 'Joshua 11:10', bookId: 'JOS', chapter: 11, verse: 10 },
          { readable: 'Joshua 11:13', bookId: 'JOS', chapter: 11, verse: 13 },
        ],
        narrative:
          'Defeating Jabin’s northern confederacy at the Waters of Merom, Joshua burned Hazor—the head of all those northern kingdoms.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a6f33c5',
      },
      {
        id: 'joshua-8-shiloh',
        order: 8,
        placeName: 'Shiloh',
        modernName: 'Khirbet Seilun (hill country of Ephraim)',
        lat: 32.0557,
        lon: 35.2895,
        role: 'stop',
        scriptureRef: {
          readable: 'Joshua 18:1',
          bookId: 'JOS',
          chapter: 18,
          verse: 1,
        },
        verses: [
          { readable: 'Joshua 18:1', bookId: 'JOS', chapter: 18, verse: 1 },
          { readable: 'Joshua 18:10', bookId: 'JOS', chapter: 18, verse: 10 },
          { readable: 'Joshua 19:51', bookId: 'JOS', chapter: 19, verse: 51 },
        ],
        narrative:
          'The whole congregation assembled at Shiloh to set up the Tent of Meeting and cast lots for the remaining tribal inheritances.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'aa4680a',
      },
      {
        id: 'joshua-9-shechem',
        order: 9,
        placeName: 'Shechem (Covenant Renewal)',
        modernName: 'Tell Balatah (West Bank)',
        lat: 32.2136,
        lon: 35.2819,
        role: 'destination',
        scriptureRef: {
          readable: 'Joshua 24:1',
          bookId: 'JOS',
          chapter: 24,
          verse: 1,
        },
        verses: [
          { readable: 'Joshua 24:1', bookId: 'JOS', chapter: 24, verse: 1 },
          { readable: 'Joshua 24:15', bookId: 'JOS', chapter: 24, verse: 15 },
          { readable: 'Joshua 24:25', bookId: 'JOS', chapter: 24, verse: 25 },
        ],
        narrative:
          'Gathering all tribes to Shechem, Joshua charged Israel—“Choose this day whom you will serve... as for me and my house, we will serve the LORD.”',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'adf74d4',
      },
    ],
  },
  {
    id: 'ruth',
    figureKey: 'ruth',
    title: 'Ruth & Naomi’s Return',
    eraLabel: 'Judges · Ruth 1–4',
    category: 'old_testament',
    routeColor: '#6b4c35',
    scriptureBookId: 'RUT',
    scriptureChapter: 1,
    overviewSummary:
      'Driven by famine from Bethlehem to Moab and widowed in foreign hills, Naomi returned with loyal Ruth across the Jordan rift back to Bethlehem—where Boaz redeemed their inheritance in David’s royal lineage.',
    uncertaintyNote:
      'Bethlehem is certain; the Book of Ruth names the highland region of Moab (“fields of Moab”) without specifying a single town inside Moab.',
    waypoints: [
      {
        id: 'ruth-1-bethlehem-out',
        order: 1,
        placeName: 'Bethlehem (Famine Departure)',
        modernName: 'Bethlehem (Judean hills)',
        lat: 31.7043,
        lon: 35.2076,
        role: 'start',
        scriptureRef: {
          readable: 'Ruth 1:1',
          bookId: 'RUT',
          chapter: 1,
          verse: 1,
        },
        verses: [
          { readable: 'Ruth 1:1', bookId: 'RUT', chapter: 1, verse: 1 },
          { readable: 'Ruth 1:2', bookId: 'RUT', chapter: 1, verse: 2 },
        ],
        narrative:
          'During a severe famine in the days of the judges, Elimelech and Naomi left Bethlehem in Judah with Mahlon and Chilion to sojourn in Moab.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a112427',
      },
      {
        id: 'ruth-2-moab',
        order: 2,
        placeName: 'Country of Moab',
        modernName: 'Moab plateau (east of the Dead Sea, Jordan)',
        lat: 31.1806,
        lon: 35.7014,
        role: 'stop',
        scriptureRef: {
          readable: 'Ruth 1:4',
          bookId: 'RUT',
          chapter: 1,
          verse: 4,
        },
        verses: [
          { readable: 'Ruth 1:4', bookId: 'RUT', chapter: 1, verse: 4 },
          { readable: 'Ruth 1:16', bookId: 'RUT', chapter: 1, verse: 16 },
          { readable: 'Ruth 1:17', bookId: 'RUT', chapter: 1, verse: 17 },
        ],
        narrative:
          'After ten years and the loss of Elimelech and both sons, Ruth pledged covenant faithfulness to Naomi: “Where you go I will go... your people shall be my people, and your God my God.”',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'aa0b1d6',
      },
      {
        id: 'ruth-3-bethlehem-return',
        order: 3,
        placeName: 'Bethlehem (Barley Harvest & Redemption)',
        modernName: 'Bethlehem (Judean hills)',
        lat: 31.7043,
        lon: 35.2076,
        role: 'destination',
        scriptureRef: {
          readable: 'Ruth 1:22',
          bookId: 'RUT',
          chapter: 1,
          verse: 22,
        },
        verses: [
          { readable: 'Ruth 1:19', bookId: 'RUT', chapter: 1, verse: 19 },
          { readable: 'Ruth 1:22', bookId: 'RUT', chapter: 1, verse: 22 },
          { readable: 'Ruth 4:13', bookId: 'RUT', chapter: 4, verse: 13 },
          { readable: 'Ruth 4:17', bookId: 'RUT', chapter: 4, verse: 17 },
        ],
        narrative:
          'Arriving at the beginning of the barley harvest, Ruth gleaned in Boaz’s fields and became the mother of Obed—grandfather of King David.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a112427',
      },
    ],
  },
  {
    id: 'david',
    figureKey: 'david',
    title: 'David’s Kingdom & Wilderness Flight',
    eraLabel: 'United Monarchy · c. 1040–970 BC',
    category: 'old_testament',
    routeColor: '#7f1d1d',
    scriptureBookId: '1SA',
    scriptureChapter: 17,
    overviewSummary:
      'Anointed in Bethlehem and triumphant in the Valley of Elah, David fled King Saul through Gibeah, Nob, Adullam, En-gedi, and Ziklag—then reigned at Hebron and Jerusalem, enduring Absalom’s revolt via Mahanaim before returning to Zion.',
    uncertaintyNote:
      'Bethlehem, Elah, Adullam, En-gedi, Hebron, and Jerusalem are firmly situated; Nob (Ras el-Mesharif), Gibeah (Tel el-Ful), Ziklag (Tell esh-Sharia), and Mahanaim carry alternative scholarly candidates.',
    waypoints: [
      {
        id: 'david-1-bethlehem',
        order: 1,
        placeName: 'Bethlehem',
        modernName: 'Bethlehem (Judean hill country)',
        lat: 31.7043,
        lon: 35.2076,
        role: 'start',
        scriptureRef: {
          readable: '1 Samuel 16:13',
          bookId: '1SA',
          chapter: 16,
          verse: 13,
        },
        verses: [
          { readable: '1 Samuel 16:1', bookId: '1SA', chapter: 16, verse: 1 },
          { readable: '1 Samuel 16:13', bookId: '1SA', chapter: 16, verse: 13 },
          { readable: '1 Samuel 17:12', bookId: '1SA', chapter: 17, verse: 12 },
        ],
        narrative:
          'Samuel traveled to Jesse’s house in Bethlehem and anointed the youngest shepherd son David as future king of Israel.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a112427',
      },
      {
        id: 'david-2-elah',
        order: 2,
        placeName: 'Valley of Elah',
        modernName: 'Wadi es-Sunt (Shephelah foothills)',
        lat: 31.6906,
        lon: 34.9631,
        role: 'stop',
        scriptureRef: {
          readable: '1 Samuel 17:2',
          bookId: '1SA',
          chapter: 17,
          verse: 2,
        },
        verses: [
          { readable: '1 Samuel 17:2', bookId: '1SA', chapter: 17, verse: 2 },
          { readable: '1 Samuel 17:49', bookId: '1SA', chapter: 17, verse: 49 },
          { readable: '1 Samuel 17:50', bookId: '1SA', chapter: 17, verse: 50 },
        ],
        narrative:
          'Between Socoh and Azekah in the Valley of Elah, David defeated the Philistine champion Goliath with a sling and five smooth stones.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'ab183f8',
      },
      {
        id: 'david-3-gibeah',
        order: 3,
        placeName: 'Gibeah (Court of Saul)',
        modernName: 'Tel el-Ful (north of Jerusalem)',
        lat: 31.8231,
        lon: 35.2307,
        role: 'stop',
        scriptureRef: {
          readable: '1 Samuel 18:10',
          bookId: '1SA',
          chapter: 18,
          verse: 10,
        },
        verses: [
          { readable: '1 Samuel 18:10', bookId: '1SA', chapter: 18, verse: 10 },
          { readable: '1 Samuel 19:11', bookId: '1SA', chapter: 19, verse: 11 },
          { readable: '1 Samuel 20:1', bookId: '1SA', chapter: 20, verse: 1 },
        ],
        narrative:
          'Serving in Saul’s royal court and forging a lifelong covenant with Jonathan, David escaped through a window when Saul’s jealousy turned lethal.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'ac24f5f',
      },
      {
        id: 'david-4-nob',
        order: 4,
        placeName: 'Nob',
        modernName: 'Ras el-Mesharif candidate (ridge overlooking Jerusalem)',
        lat: 31.7996,
        lon: 35.233,
        role: 'stop',
        scriptureRef: {
          readable: '1 Samuel 21:1',
          bookId: '1SA',
          chapter: 21,
          verse: 1,
        },
        verses: [
          { readable: '1 Samuel 21:1', bookId: '1SA', chapter: 21, verse: 1 },
          { readable: '1 Samuel 21:9', bookId: '1SA', chapter: 21, verse: 9 },
          { readable: '1 Samuel 22:19', bookId: '1SA', chapter: 22, verse: 19 },
        ],
        narrative:
          'Fleeing past Jerusalem, David received consecrated bread and Goliath’s sword from Ahimelech the priest at Nob.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'afdda14',
      },
      {
        id: 'david-5-adullam',
        order: 5,
        placeName: 'Cave of Adullam',
        modernName: 'Khirbet esh-Sheikh Madhkur (Shephelah)',
        lat: 31.6574,
        lon: 34.9992,
        role: 'stop',
        scriptureRef: {
          readable: '1 Samuel 22:1',
          bookId: '1SA',
          chapter: 22,
          verse: 1,
        },
        verses: [
          { readable: '1 Samuel 22:1', bookId: '1SA', chapter: 22, verse: 1 },
          { readable: '1 Samuel 22:2', bookId: '1SA', chapter: 22, verse: 2 },
        ],
        narrative:
          'David’s family and four hundred distressed and indebted men rallied to him in the stronghold cave of Adullam.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'af82614',
      },
      {
        id: 'david-6-engedi',
        order: 6,
        placeName: 'En-gedi',
        modernName: 'Ein Gedi oasis (Dead Sea western shore)',
        lat: 31.4615,
        lon: 35.3924,
        role: 'stop',
        scriptureRef: {
          readable: '1 Samuel 24:1',
          bookId: '1SA',
          chapter: 24,
          verse: 1,
        },
        verses: [
          { readable: '1 Samuel 23:29', bookId: '1SA', chapter: 23, verse: 29 },
          { readable: '1 Samuel 24:1', bookId: '1SA', chapter: 24, verse: 1 },
          { readable: '1 Samuel 24:4', bookId: '1SA', chapter: 24, verse: 4 },
        ],
        narrative:
          'Hiding in the limestone caves above the springs of En-gedi, David spared Saul’s life and refused to strike the LORD’s anointed.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a51df0e',
      },
      {
        id: 'david-7-ziklag',
        order: 7,
        placeName: 'Ziklag',
        modernName: 'Tell esh-Sharia candidate (western Negev)',
        lat: 31.3776,
        lon: 34.8736,
        role: 'stop',
        scriptureRef: {
          readable: '1 Samuel 27:6',
          bookId: '1SA',
          chapter: 27,
          verse: 6,
        },
        verses: [
          { readable: '1 Samuel 27:6', bookId: '1SA', chapter: 27, verse: 6 },
          { readable: '1 Samuel 30:1', bookId: '1SA', chapter: 30, verse: 1 },
          { readable: '1 Samuel 30:26', bookId: '1SA', chapter: 30, verse: 26 },
        ],
        narrative:
          'Assigned to David in the Negev borderlands until Saul’s fall at Gilboa; from Ziklag David pursued the Amalekite raiders and shared spoil with Judah’s elders.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'a0ed7ff',
      },
      {
        id: 'david-8-hebron',
        order: 8,
        placeName: 'Hebron (First Capital)',
        modernName: 'Tel Rumeida (Hebron)',
        lat: 31.5251,
        lon: 35.1022,
        role: 'stop',
        scriptureRef: {
          readable: '2 Samuel 2:1',
          bookId: '2SA',
          chapter: 2,
          verse: 1,
        },
        verses: [
          { readable: '2 Samuel 2:1', bookId: '2SA', chapter: 2, verse: 1 },
          { readable: '2 Samuel 2:4', bookId: '2SA', chapter: 2, verse: 4 },
          { readable: '2 Samuel 5:3', bookId: '2SA', chapter: 5, verse: 3 },
        ],
        narrative:
          'David reigned over Judah from Hebron for seven and a half years before all twelve tribes anointed him king over united Israel.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a85151a',
      },
      {
        id: 'david-9-jerusalem',
        order: 9,
        placeName: 'Jerusalem (City of David)',
        modernName: 'Jerusalem (City of David & Mount Zion)',
        lat: 31.7767,
        lon: 35.2342,
        role: 'stop',
        scriptureRef: {
          readable: '2 Samuel 5:7',
          bookId: '2SA',
          chapter: 5,
          verse: 7,
        },
        verses: [
          { readable: '2 Samuel 5:7', bookId: '2SA', chapter: 5, verse: 7 },
          { readable: '2 Samuel 6:15', bookId: '2SA', chapter: 6, verse: 15 },
          { readable: '2 Samuel 7:16', bookId: '2SA', chapter: 7, verse: 16 },
        ],
        narrative:
          'Capturing the Jebusite stronghold of Zion, David brought up the Ark of the Covenant with rejoicing and received the eternal Messianic dynasty promise.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a15257a',
      },
      {
        id: 'david-10-mahanaim',
        order: 10,
        placeName: 'Mahanaim (Exile during Absalom’s Revolt)',
        modernName: 'Tell edh-Dhahab el-Gharbi (Transjordan)',
        lat: 32.1857,
        lon: 35.6867,
        role: 'stop',
        scriptureRef: {
          readable: '2 Samuel 17:24',
          bookId: '2SA',
          chapter: 17,
          verse: 24,
        },
        verses: [
          { readable: '2 Samuel 15:14', bookId: '2SA', chapter: 15, verse: 14 },
          { readable: '2 Samuel 17:24', bookId: '2SA', chapter: 17, verse: 24 },
          { readable: '2 Samuel 18:33', bookId: '2SA', chapter: 18, verse: 33 },
        ],
        narrative:
          'Fleeing Absalom’s coup across the Kidron and Jordan, David took refuge at Mahanaim and mourned Absalom at the gate.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'ae5bfe9',
      },
      {
        id: 'david-11-jerusalem-return',
        order: 11,
        placeName: 'Jerusalem (Restored Reign)',
        modernName: 'Jerusalem (Old City & Temple Mount)',
        lat: 31.7767,
        lon: 35.2342,
        role: 'destination',
        scriptureRef: {
          readable: '2 Samuel 19:15',
          bookId: '2SA',
          chapter: 19,
          verse: 15,
        },
        verses: [
          { readable: '2 Samuel 19:15', bookId: '2SA', chapter: 19, verse: 15 },
          { readable: '1 Kings 1:39', bookId: '1KI', chapter: 1, verse: 39 },
          { readable: '1 Kings 2:10', bookId: '1KI', chapter: 2, verse: 10 },
        ],
        narrative:
          'Escorted back across the Jordan to Jerusalem, David purchased Araunah’s threshing floor for the future Temple and enthroned Solomon.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a15257a',
      },
    ],
  },
  {
    id: 'elijah',
    figureKey: 'elijah',
    title: 'Elijah’s Prophetic Ministry',
    eraLabel: 'Divided Kingdom · c. 875–850 BC',
    category: 'old_testament',
    routeColor: '#3f6212',
    scriptureBookId: '1KI',
    scriptureChapter: 18,
    overviewSummary:
      'From Gilead and the Brook Cherith during the drought to Zarephath in Phoenicia, confronting Baal’s prophets on Mount Carmel, running to Jezreel, fleeing through Beersheba to Mount Horeb, journeying toward Damascus, and ascending by the Jordan.',
    uncertaintyNote:
      'Zarephath (Sarepta), Mount Carmel, Jezreel, Beersheba, and Damascus are certain; Tishbe in Gilead, the Brook Cherith (Wadi al-Yabis candidate), and Mount Horeb carry traditional/candidate identifications.',
    waypoints: [
      {
        id: 'elijah-1-tishbe',
        order: 1,
        placeName: 'Tishbe / Gilead',
        modernName: 'Gilead highland region (east of Jordan)',
        lat: 32.187,
        lon: 35.6921,
        role: 'start',
        scriptureRef: {
          readable: '1 Kings 17:1',
          bookId: '1KI',
          chapter: 17,
          verse: 1,
        },
        verses: [
          { readable: '1 Kings 17:1', bookId: '1KI', chapter: 17, verse: 1 },
        ],
        narrative:
          'Elijah the Tishbite, of Tishbe in Gilead, announced to King Ahab that neither dew nor rain would fall except by the word of the LORD.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'ae73b90',
      },
      {
        id: 'elijah-2-cherith',
        order: 2,
        placeName: 'Brook Cherith',
        modernName: 'Wadi al-Yabis candidate (east of Jordan)',
        lat: 32.3091,
        lon: 35.5599,
        role: 'stop',
        scriptureRef: {
          readable: '1 Kings 17:3',
          bookId: '1KI',
          chapter: 17,
          verse: 3,
        },
        verses: [
          { readable: '1 Kings 17:3', bookId: '1KI', chapter: 17, verse: 3 },
          { readable: '1 Kings 17:5', bookId: '1KI', chapter: 17, verse: 5 },
        ],
        narrative:
          'Hidden east of the Jordan beside the Brook Cherith, Elijah drank from the stream while ravens brought bread and meat morning and evening.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'aa7bee8',
      },
      {
        id: 'elijah-3-zarephath',
        order: 3,
        placeName: 'Zarephath',
        modernName: 'Sarepta / Sarafand (Phoenician coast, Lebanon)',
        lat: 33.4631,
        lon: 35.295,
        role: 'stop',
        scriptureRef: {
          readable: '1 Kings 17:9',
          bookId: '1KI',
          chapter: 17,
          verse: 9,
        },
        verses: [
          { readable: '1 Kings 17:9', bookId: '1KI', chapter: 17, verse: 9 },
          { readable: '1 Kings 17:14', bookId: '1KI', chapter: 17, verse: 14 },
          { readable: '1 Kings 17:22', bookId: '1KI', chapter: 17, verse: 22 },
        ],
        narrative:
          'Sent into Sidon’s territory, Elijah sustained a Gentile widow’s flour and oil through the famine and raised her son from death.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a6fa2d3',
      },
      {
        id: 'elijah-4-carmel',
        order: 4,
        placeName: 'Mount Carmel',
        modernName: 'Mount Carmel ridge (overlooking Kishon & Jezreel)',
        lat: 32.6725,
        lon: 35.0233,
        role: 'stop',
        scriptureRef: {
          readable: '1 Kings 18:19',
          bookId: '1KI',
          chapter: 18,
          verse: 19,
        },
        verses: [
          { readable: '1 Kings 18:19', bookId: '1KI', chapter: 18, verse: 19 },
          { readable: '1 Kings 18:38', bookId: '1KI', chapter: 18, verse: 38 },
          { readable: '1 Kings 18:42', bookId: '1KI', chapter: 18, verse: 42 },
        ],
        narrative:
          'Confronting 450 prophets of Baal on Mount Carmel, fire fell from heaven upon Elijah’s water-drenched altar before rain broke the drought.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a3e21c6',
      },
      {
        id: 'elijah-5-jezreel',
        order: 5,
        placeName: 'Jezreel',
        modernName: 'Tel Yizre’el (Jezreel Valley)',
        lat: 32.5579,
        lon: 35.328,
        role: 'stop',
        scriptureRef: {
          readable: '1 Kings 18:46',
          bookId: '1KI',
          chapter: 18,
          verse: 46,
        },
        verses: [
          { readable: '1 Kings 18:45', bookId: '1KI', chapter: 18, verse: 45 },
          { readable: '1 Kings 18:46', bookId: '1KI', chapter: 18, verse: 46 },
          { readable: '1 Kings 21:1', bookId: '1KI', chapter: 21, verse: 1 },
        ],
        narrative:
          'Outrunning Ahab’s chariot across the valley to Jezreel, Elijah later confronted Ahab at Naboth’s vineyard after Jezebel threatened his life.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'ae0bf4a',
      },
      {
        id: 'elijah-6-beersheba',
        order: 6,
        placeName: 'Beersheba',
        modernName: 'Tel Beer Sheva (southern Judah)',
        lat: 31.2447,
        lon: 34.8408,
        role: 'stop',
        scriptureRef: {
          readable: '1 Kings 19:3',
          bookId: '1KI',
          chapter: 19,
          verse: 3,
        },
        verses: [
          { readable: '1 Kings 19:3', bookId: '1KI', chapter: 19, verse: 3 },
          { readable: '1 Kings 19:4', bookId: '1KI', chapter: 19, verse: 4 },
        ],
        narrative:
          'Leaving his servant at Beersheba, Elijah walked a day into the wilderness where an angel strengthened him with bread and water for a forty-day journey.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'ad2f6c2',
      },
      {
        id: 'elijah-7-horeb',
        order: 7,
        placeName: 'Mount Horeb (Sinai)',
        modernName: 'Jebel Musa traditional candidate (Sinai)',
        lat: 28.5397,
        lon: 33.9733,
        role: 'stop',
        scriptureRef: {
          readable: '1 Kings 19:8',
          bookId: '1KI',
          chapter: 19,
          verse: 8,
        },
        verses: [
          { readable: '1 Kings 19:8', bookId: '1KI', chapter: 19, verse: 8 },
          { readable: '1 Kings 19:11', bookId: '1KI', chapter: 19, verse: 11 },
          { readable: '1 Kings 19:12', bookId: '1KI', chapter: 19, verse: 12 },
        ],
        narrative:
          'At Horeb, the mountain of God, the LORD spoke to Elijah not in wind, earthquake, or fire, but in a low whisper—commissioning Elisha and preserving 7,000 faithful.',
        travelMethod: 'foot',
        confidence: 'candidate',
        openBibleId: 'a9bb03e',
      },
      {
        id: 'elijah-8-damascus',
        order: 8,
        placeName: 'Wilderness of Damascus',
        modernName: 'Damascus corridor (Syria)',
        lat: 33.5111,
        lon: 36.3064,
        role: 'stop',
        scriptureRef: {
          readable: '1 Kings 19:15',
          bookId: '1KI',
          chapter: 19,
          verse: 15,
        },
        verses: [
          { readable: '1 Kings 19:15', bookId: '1KI', chapter: 19, verse: 15 },
          { readable: '1 Kings 19:16', bookId: '1KI', chapter: 19, verse: 16 },
        ],
        narrative:
          'Commanded to return toward the wilderness of Damascus to initiate the anointing of Hazael, Jehu, and Elisha of Abel-meholah.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a69c1d4',
      },
      {
        id: 'elijah-9-jordan',
        order: 9,
        placeName: 'Jordan River (Translation by Whirlwind)',
        modernName: 'Jordan River (lower Jordan opposite Jericho)',
        lat: 31.7614,
        lon: 35.5583,
        role: 'destination',
        scriptureRef: {
          readable: '2 Kings 2:8',
          bookId: '2KI',
          chapter: 2,
          verse: 8,
        },
        verses: [
          { readable: '2 Kings 2:6', bookId: '2KI', chapter: 2, verse: 6 },
          { readable: '2 Kings 2:8', bookId: '2KI', chapter: 2, verse: 8 },
          { readable: '2 Kings 2:11', bookId: '2KI', chapter: 2, verse: 11 },
        ],
        narrative:
          'Parting the Jordan with his cloak before fifty prophets from Jericho, Elijah was taken up in a whirlwind with chariots of fire while Elisha inherited his mantle.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'ae686c9',
      },
    ],
  },
  {
    id: 'jonah',
    figureKey: 'jonah',
    title: 'Jonah’s Mission Route',
    eraLabel: 'Divided Kingdom · c. 780–750 BC',
    category: 'old_testament',
    routeColor: '#0f766e',
    scriptureBookId: 'JON',
    scriptureChapter: 1,
    overviewSummary:
      'From Gath-hepher in Lower Galilee, Jonah fled God’s call to Joppa, boarded a Tarshish-bound ship into the Mediterranean storm, was delivered by a great fish, and obeyed the second call—traveling northeast to Nineveh on the Tigris.',
    uncertaintyNote:
      'Gath-hepher (Tel Gat Hefer), Joppa (Jaffa), and Nineveh (Mosul) are firmly verified. The open Mediterranean storm point is illustrative of the westward voyage toward Tarshish, and Tarshish itself has multiple ancient port candidates.',
    waypoints: [
      {
        id: 'jonah-1-gath-hepher',
        order: 1,
        placeName: 'Gath-hepher',
        modernName: 'Tel Gat Hefer (Lower Galilee near Nazareth)',
        lat: 32.7392,
        lon: 35.3282,
        role: 'start',
        scriptureRef: {
          readable: '2 Kings 14:25',
          bookId: '2KI',
          chapter: 14,
          verse: 25,
        },
        verses: [
          { readable: '2 Kings 14:25', bookId: '2KI', chapter: 14, verse: 25 },
          { readable: 'Jonah 1:1', bookId: 'JON', chapter: 1, verse: 1 },
        ],
        narrative:
          'Home village of Jonah son of Amittai in Zebulun, where the prophet earlier foretold Jeroboam II’s northern border restoration.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'ac51cec',
      },
      {
        id: 'jonah-2-joppa',
        order: 2,
        placeName: 'Joppa',
        modernName: 'Jaffa (Mediterranean port)',
        lat: 32.0545,
        lon: 34.753,
        role: 'stop',
        scriptureRef: {
          readable: 'Jonah 1:3',
          bookId: 'JON',
          chapter: 1,
          verse: 3,
        },
        verses: [
          { readable: 'Jonah 1:3', bookId: 'JON', chapter: 1, verse: 3 },
        ],
        narrative:
          'Instead of heading east toward Assyria, Jonah went down to the harbor at Joppa, paid his fare, and boarded a merchant ship bound for Tarshish.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'ae023a9',
      },
      {
        id: 'jonah-3-great-sea',
        order: 3,
        placeName: 'Great Sea (Storm toward Tarshish)',
        modernName: 'Eastern Mediterranean Sea',
        lat: 33.24,
        lon: 33.47,
        role: 'stop',
        scriptureRef: {
          readable: 'Jonah 1:4',
          bookId: 'JON',
          chapter: 1,
          verse: 4,
        },
        verses: [
          { readable: 'Jonah 1:4', bookId: 'JON', chapter: 1, verse: 4 },
          { readable: 'Jonah 1:17', bookId: 'JON', chapter: 1, verse: 17 },
          { readable: 'Jonah 2:10', bookId: 'JON', chapter: 2, verse: 10 },
        ],
        narrative:
          'Cast overboard at his own urging to calm the tempest, Jonah prayed from the belly of the great fish for three days and was delivered back onto dry land.',
        travelMethod: 'sea',
        confidence: 'candidate',
        openBibleId: 'aa805fb',
      },
      {
        id: 'jonah-4-nineveh',
        order: 4,
        placeName: 'Nineveh',
        modernName: 'Kuyunjik / Mosul (Tigris River, northern Iraq)',
        lat: 36.3594,
        lon: 43.1528,
        role: 'destination',
        scriptureRef: {
          readable: 'Jonah 3:3',
          bookId: 'JON',
          chapter: 3,
          verse: 3,
        },
        verses: [
          { readable: 'Jonah 3:3', bookId: 'JON', chapter: 3, verse: 3 },
          { readable: 'Jonah 3:5', bookId: 'JON', chapter: 3, verse: 5 },
          { readable: 'Jonah 4:11', bookId: 'JON', chapter: 4, verse: 11 },
        ],
        narrative:
          'Obeying God’s renewed commission, Jonah walked into the great Assyrian metropolis proclaiming forty days until judgment—and the entire city repented in sackcloth.',
        travelMethod: 'mixed',
        confidence: 'high',
        openBibleId: 'a70fd5d',
      },
    ],
  },
  {
    id: 'jesus',
    figureKey: 'jesus',
    title: 'Jesus’ Galilean & Judean Ministry',
    eraLabel: 'Gospels · c. 6–4 BC to AD 30/33',
    category: 'gospel',
    routeColor: '#1b4d3e',
    scriptureBookId: 'LUK',
    scriptureChapter: 4,
    overviewSummary:
      'Key geographic arc of the Gospels: birth in Bethlehem, upbringing in Nazareth, ministry headquarters in Capernaum and crossings on the Sea of Galilee, journeying through Samaria and Jericho to Bethany and Jerusalem.',
    uncertaintyNote:
      'Primary Gospel cities are identified with high archaeological confidence. Sychar is associated either with Askar near Jacob’s Well or nearby ancient Shechem (Tell Balatah).',
    waypoints: [
      {
        id: 'jesus-1-bethlehem',
        order: 1,
        placeName: 'Bethlehem',
        modernName: 'Bethlehem (Judean hill country)',
        lat: 31.7043,
        lon: 35.2076,
        role: 'start',
        scriptureRef: {
          readable: 'Luke 2:4',
          bookId: 'LUK',
          chapter: 2,
          verse: 4,
        },
        verses: [
          { readable: 'Luke 2:4', bookId: 'LUK', chapter: 2, verse: 4 },
          { readable: 'Luke 2:7', bookId: 'LUK', chapter: 2, verse: 7 },
          { readable: 'Matthew 2:1', bookId: 'MAT', chapter: 2, verse: 1 },
        ],
        narrative:
          'Joseph and Mary traveled from Nazareth to the town of David, where Jesus was born and visited by shepherds and magi.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a112427',
      },
      {
        id: 'jesus-2-nazareth',
        order: 2,
        placeName: 'Nazareth',
        modernName: 'Nazareth (Lower Galilee)',
        lat: 32.7021,
        lon: 35.2977,
        role: 'stop',
        scriptureRef: {
          readable: 'Luke 4:16',
          bookId: 'LUK',
          chapter: 4,
          verse: 16,
        },
        verses: [
          { readable: 'Luke 4:16', bookId: 'LUK', chapter: 4, verse: 16 },
          { readable: 'Luke 2:39', bookId: 'LUK', chapter: 2, verse: 39 },
          { readable: 'Matthew 2:23', bookId: 'MAT', chapter: 2, verse: 23 },
        ],
        narrative:
          'Jesus grew up in Nazareth and read Isaiah 61 in its synagogue, announcing the year of the LORD’s favor.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'af5884f',
      },
      {
        id: 'jesus-3-capernaum',
        order: 3,
        placeName: 'Capernaum',
        modernName: 'Tell Hum (north shore of Sea of Galilee)',
        lat: 32.8811,
        lon: 35.575,
        role: 'stop',
        scriptureRef: {
          readable: 'Matthew 4:13',
          bookId: 'MAT',
          chapter: 4,
          verse: 13,
        },
        verses: [
          { readable: 'Matthew 4:13', bookId: 'MAT', chapter: 4, verse: 13 },
          { readable: 'Mark 1:21', bookId: 'MRK', chapter: 1, verse: 21 },
          { readable: 'John 6:59', bookId: 'JHN', chapter: 6, verse: 59 },
        ],
        narrative:
          'Jesus made Capernaum His Galilean base—calling fishermen, teaching in the synagogue, and healing in Peter’s home.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'af2161c',
      },
      {
        id: 'jesus-4-galilee',
        order: 4,
        placeName: 'Sea of Galilee Crossing',
        modernName: 'Lake Kinneret (Sea of Galilee)',
        lat: 32.8189,
        lon: 35.59,
        role: 'stop',
        scriptureRef: {
          readable: 'Mark 4:35',
          bookId: 'MRK',
          chapter: 4,
          verse: 35,
        },
        verses: [
          { readable: 'Mark 4:35', bookId: 'MRK', chapter: 4, verse: 35 },
          { readable: 'Matthew 8:23', bookId: 'MAT', chapter: 8, verse: 23 },
          { readable: 'John 6:1', bookId: 'JHN', chapter: 6, verse: 1 },
        ],
        narrative:
          'Repeated boat crossings between Capernaum, Gennesaret, Bethsaida, and the Decapolis shore—where Jesus stilled the storm and taught in parables from the boat.',
        travelMethod: 'sea',
        confidence: 'high',
        openBibleId: 'a562fcc',
      },
      {
        id: 'jesus-5-sychar',
        order: 5,
        placeName: 'Sychar (Samaria)',
        modernName: 'Askar / Jacob’s Well near Tell Balatah',
        lat: 32.213,
        lon: 35.285,
        role: 'stop',
        scriptureRef: {
          readable: 'John 4:5',
          bookId: 'JHN',
          chapter: 4,
          verse: 5,
        },
        verses: [
          { readable: 'John 4:5', bookId: 'JHN', chapter: 4, verse: 5 },
          { readable: 'John 4:14', bookId: 'JHN', chapter: 4, verse: 14 },
          { readable: 'John 4:24', bookId: 'JHN', chapter: 4, verse: 24 },
        ],
        narrative:
          'Taking the central ridge route through Samaria, Jesus spoke with the Samaritan woman at Jacob’s well about living water and worship in spirit and truth.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'a27b472',
      },
      {
        id: 'jesus-6-jericho',
        order: 6,
        placeName: 'Jericho',
        modernName: 'Herodian & ancient Jericho (Jordan Valley)',
        lat: 31.8717,
        lon: 35.4446,
        role: 'stop',
        scriptureRef: {
          readable: 'Luke 19:1',
          bookId: 'LUK',
          chapter: 19,
          verse: 1,
        },
        verses: [
          { readable: 'Luke 19:1', bookId: 'LUK', chapter: 19, verse: 1 },
          { readable: 'Mark 10:46', bookId: 'MRK', chapter: 10, verse: 46 },
          { readable: 'Luke 19:9', bookId: 'LUK', chapter: 19, verse: 9 },
        ],
        narrative:
          'Ascending from the Jordan Valley toward Jerusalem for Passover, Jesus restored Bartimaeus’s sight and dined at the house of Zacchaeus.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a231f80',
      },
      {
        id: 'jesus-7-bethany',
        order: 7,
        placeName: 'Bethany',
        modernName: 'Al-Eizariya (eastern slope of Mount of Olives)',
        lat: 31.7717,
        lon: 35.2559,
        role: 'stop',
        scriptureRef: {
          readable: 'John 12:1',
          bookId: 'JHN',
          chapter: 12,
          verse: 1,
        },
        verses: [
          { readable: 'John 12:1', bookId: 'JHN', chapter: 12, verse: 1 },
          { readable: 'John 11:1', bookId: 'JHN', chapter: 11, verse: 1 },
          { readable: 'Luke 24:50', bookId: 'LUK', chapter: 24, verse: 50 },
        ],
        narrative:
          'Home of Mary, Martha, and Lazarus—where Jesus raised Lazarus, was anointed for burial, and lodged during Passion Week.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a4f35bc',
      },
      {
        id: 'jesus-8-jerusalem',
        order: 8,
        placeName: 'Jerusalem',
        modernName: 'Jerusalem (Old City & Temple Mount)',
        lat: 31.7767,
        lon: 35.2342,
        role: 'destination',
        scriptureRef: {
          readable: 'Matthew 21:10',
          bookId: 'MAT',
          chapter: 21,
          verse: 10,
        },
        verses: [
          { readable: 'Matthew 21:10', bookId: 'MAT', chapter: 21, verse: 10 },
          { readable: 'Matthew 28:6', bookId: 'MAT', chapter: 28, verse: 6 },
          { readable: 'Luke 24:47', bookId: 'LUK', chapter: 24, verse: 47 },
        ],
        narrative:
          'Site of the Triumphal Entry, Temple teaching, Last Supper, Gethsemane, crucifixion outside the city wall, and resurrection.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a15257a',
      },
    ],
  },
  {
    id: 'peter',
    figureKey: 'peter',
    title: 'Peter’s Galilean & Apostolic Ministry',
    eraLabel: 'Gospels & Acts · c. AD 27–50',
    category: 'acts',
    routeColor: '#1d4ed8',
    scriptureBookId: 'ACT',
    scriptureChapter: 10,
    overviewSummary:
      'Called from fishing at Bethsaida and Capernaum on the Sea of Galilee, Simon Peter preached Pentecost in Jerusalem, ministered along the Judean plain through Lydda and Joppa to Cornelius in Caesarea, and later visited Antioch.',
    uncertaintyNote:
      'Capernaum, Jerusalem, Lydda (Lod), Joppa (Jaffa), Caesarea, and Antioch are certain; Bethsaida is widely associated with et-Tell (alongside el-Araj on the northern shore).',
    waypoints: [
      {
        id: 'peter-1-bethsaida',
        order: 1,
        placeName: 'Bethsaida',
        modernName: 'Et-Tell / el-Araj (north shore of Sea of Galilee)',
        lat: 32.9078,
        lon: 35.627,
        role: 'start',
        scriptureRef: {
          readable: 'John 1:44',
          bookId: 'JHN',
          chapter: 1,
          verse: 44,
        },
        verses: [
          { readable: 'John 1:44', bookId: 'JHN', chapter: 1, verse: 44 },
          { readable: 'John 12:21', bookId: 'JHN', chapter: 12, verse: 21 },
        ],
        narrative:
          'Hometown of Andrew, Peter, and Philip by the northern end of the Sea of Galilee.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'a91b732',
      },
      {
        id: 'peter-2-capernaum',
        order: 2,
        placeName: 'Capernaum',
        modernName: 'Tell Hum (north shore of Sea of Galilee)',
        lat: 32.8811,
        lon: 35.575,
        role: 'stop',
        scriptureRef: {
          readable: 'Mark 1:29',
          bookId: 'MRK',
          chapter: 1,
          verse: 29,
        },
        verses: [
          { readable: 'Matthew 8:14', bookId: 'MAT', chapter: 8, verse: 14 },
          { readable: 'Mark 1:29', bookId: 'MRK', chapter: 1, verse: 29 },
        ],
        narrative:
          'Peter and Andrew maintained their household in Capernaum, where Jesus healed Peter’s mother-in-law and anchored His Galilean ministry.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'af2161c',
      },
      {
        id: 'peter-3-galilee',
        order: 3,
        placeName: 'Sea of Galilee',
        modernName: 'Lake Kinneret (Sea of Galilee)',
        lat: 32.8189,
        lon: 35.59,
        role: 'stop',
        scriptureRef: {
          readable: 'Matthew 4:18',
          bookId: 'MAT',
          chapter: 4,
          verse: 18,
        },
        verses: [
          { readable: 'Matthew 4:18', bookId: 'MAT', chapter: 4, verse: 18 },
          { readable: 'Matthew 14:29', bookId: 'MAT', chapter: 14, verse: 29 },
          { readable: 'Luke 5:4', bookId: 'LUK', chapter: 5, verse: 4 },
        ],
        narrative:
          'Fishing partner with James and John, Peter left his nets at Jesus’ call—“Follow me, and I will make you fishers of men”—and later was restored by the risen Lord beside the shore.',
        travelMethod: 'sea',
        confidence: 'high',
        openBibleId: 'a562fcc',
      },
      {
        id: 'peter-4-jerusalem',
        order: 4,
        placeName: 'Jerusalem',
        modernName: 'Jerusalem',
        lat: 31.7767,
        lon: 35.2342,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 2:14',
          bookId: 'ACT',
          chapter: 2,
          verse: 14,
        },
        verses: [
          { readable: 'Acts 2:14', bookId: 'ACT', chapter: 2, verse: 14 },
          { readable: 'Acts 3:1', bookId: 'ACT', chapter: 3, verse: 1 },
          { readable: 'Acts 4:8', bookId: 'ACT', chapter: 4, verse: 8 },
          { readable: 'Acts 12:12', bookId: 'ACT', chapter: 12, verse: 12 },
        ],
        narrative:
          'Boldly proclaiming the risen Messiah at Pentecost, healing at the Beautiful Gate, and escaping Herod’s prison by angelic rescue.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a15257a',
      },
      {
        id: 'peter-5-lydda',
        order: 5,
        placeName: 'Lydda',
        modernName: 'Lod (Sharon plain)',
        lat: 31.9514,
        lon: 34.8953,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 9:32',
          bookId: 'ACT',
          chapter: 9,
          verse: 32,
        },
        verses: [
          { readable: 'Acts 9:32', bookId: 'ACT', chapter: 9, verse: 32 },
          { readable: 'Acts 9:34', bookId: 'ACT', chapter: 9, verse: 34 },
          { readable: 'Acts 9:35', bookId: 'ACT', chapter: 9, verse: 35 },
        ],
        narrative:
          'Visiting the saints throughout Judea and Sharon, Peter healed paralyzed Aeneas at Lydda, and all who lived in Lydda and Sharon turned to the Lord.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a2c5cc7',
      },
      {
        id: 'peter-6-joppa',
        order: 6,
        placeName: 'Joppa',
        modernName: 'Jaffa (Mediterranean coast)',
        lat: 32.0545,
        lon: 34.753,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 9:38',
          bookId: 'ACT',
          chapter: 9,
          verse: 38,
        },
        verses: [
          { readable: 'Acts 9:38', bookId: 'ACT', chapter: 9, verse: 38 },
          { readable: 'Acts 10:5', bookId: 'ACT', chapter: 10, verse: 5 },
          { readable: 'Acts 10:11', bookId: 'ACT', chapter: 10, verse: 11 },
        ],
        narrative:
          'Peter raised Dorcas (Tabitha) at Joppa and stayed with Simon the tanner, where a rooftop vision prepared him to welcome Gentiles.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'ae023a9',
      },
      {
        id: 'peter-7-caesarea',
        order: 7,
        placeName: 'Caesarea Maritima',
        modernName: 'Caesarea Maritima (Mediterranean coast)',
        lat: 32.5,
        lon: 34.8917,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 10:24',
          bookId: 'ACT',
          chapter: 10,
          verse: 24,
        },
        verses: [
          { readable: 'Acts 10:24', bookId: 'ACT', chapter: 10, verse: 24 },
          { readable: 'Acts 10:34', bookId: 'ACT', chapter: 10, verse: 34 },
          { readable: 'Acts 10:44', bookId: 'ACT', chapter: 10, verse: 44 },
        ],
        narrative:
          'Entering the home of Roman centurion Cornelius, Peter preached Christ to the Gentiles as the Holy Spirit fell upon all who heard.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a58735e',
      },
      {
        id: 'peter-8-antioch',
        order: 8,
        placeName: 'Antioch (Syria)',
        modernName: 'Antakya (Orontes Valley, Turkey)',
        lat: 36.2267,
        lon: 36.1717,
        role: 'destination',
        scriptureRef: {
          readable: 'Galatians 2:11',
          bookId: 'GAL',
          chapter: 2,
          verse: 11,
        },
        verses: [
          { readable: 'Galatians 2:11', bookId: 'GAL', chapter: 2, verse: 11 },
          { readable: 'Acts 15:7', bookId: 'ACT', chapter: 15, verse: 7 },
        ],
        narrative:
          'Having defended Gentile freedom at the Jerusalem Council, Peter visited the church at Syrian Antioch where Paul urged full table fellowship.',
        travelMethod: 'mixed',
        confidence: 'high',
        openBibleId: 'ae41ab4',
      },
    ],
  },
  {
    id: 'paul-1',
    figureKey: 'paul',
    title: 'Paul’s First Missionary Journey',
    eraLabel: 'Apostolic History · c. AD 46–48',
    category: 'acts',
    routeColor: '#9b2c2c',
    scriptureBookId: 'ACT',
    scriptureChapter: 13,
    overviewSummary:
      'Commissioned by the church in Syrian Antioch, Barnabas and Saul sailed via Seleucia Pieria across Cyprus (Salamis to Paphos), crossed to Pamphylia (Perga), and proclaimed the gospel in Galatian Pisidian Antioch, Iconium, Lystra, and Derbe.',
    uncertaintyNote:
      'Antioch, Seleucia, Salamis, Paphos, Perga, Pisidian Antioch, Iconium, and Lystra have high archaeological certainty; Derbe is well supported at Kerti Hüyük with two secondary site candidates in Lycaonia.',
    waypoints: [
      {
        id: 'paul1-1-antioch',
        order: 1,
        placeName: 'Antioch (Syria)',
        modernName: 'Antakya (Orontes Valley, Turkey)',
        lat: 36.2267,
        lon: 36.1717,
        role: 'start',
        scriptureRef: {
          readable: 'Acts 13:2',
          bookId: 'ACT',
          chapter: 13,
          verse: 2,
        },
        verses: [
          { readable: 'Acts 13:2', bookId: 'ACT', chapter: 13, verse: 2 },
          { readable: 'Acts 13:3', bookId: 'ACT', chapter: 13, verse: 3 },
          { readable: 'Acts 11:26', bookId: 'ACT', chapter: 11, verse: 26 },
        ],
        narrative:
          'During worship and fasting, the Holy Spirit directed the multi-ethnic church at Antioch to set apart Barnabas and Saul for missionary service.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'ae41ab4',
      },
      {
        id: 'paul1-2-seleucia',
        order: 2,
        placeName: 'Seleucia Pieria',
        modernName: 'Çevlik (Mediterranean port of Antioch)',
        lat: 36.1213,
        lon: 35.9286,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 13:4',
          bookId: 'ACT',
          chapter: 13,
          verse: 4,
        },
        verses: [
          { readable: 'Acts 13:4', bookId: 'ACT', chapter: 13, verse: 4 },
        ],
        narrative:
          'Following the Orontes valley southwest from Antioch, they reached the Roman harbor at Seleucia and boarded a vessel bound for Cyprus.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a6d306d',
      },
      {
        id: 'paul1-3-salamis',
        order: 3,
        placeName: 'Salamis (Cyprus)',
        modernName: 'Salamis ruins near Famagusta (eastern Cyprus)',
        lat: 35.1796,
        lon: 33.9029,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 13:5',
          bookId: 'ACT',
          chapter: 13,
          verse: 5,
        },
        verses: [
          { readable: 'Acts 13:5', bookId: 'ACT', chapter: 13, verse: 5 },
        ],
        narrative:
          'Landing on Barnabas’s home island of Cyprus, they proclaimed the word of God in the Jewish synagogues of Salamis, assisted by John Mark.',
        travelMethod: 'sea',
        confidence: 'high',
        openBibleId: 'afa863b',
      },
      {
        id: 'paul1-4-paphos',
        order: 4,
        placeName: 'Paphos',
        modernName: 'Nea Paphos (western Cyprus)',
        lat: 34.7572,
        lon: 32.4066,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 13:6',
          bookId: 'ACT',
          chapter: 13,
          verse: 6,
        },
        verses: [
          { readable: 'Acts 13:6', bookId: 'ACT', chapter: 13, verse: 6 },
          { readable: 'Acts 13:12', bookId: 'ACT', chapter: 13, verse: 12 },
        ],
        narrative:
          'In the Roman provincial capital, proconsul Sergius Paulus believed after Elymas the magician was struck temporarily blind; Luke henceforth calls Saul “Paul.”',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a314765',
      },
      {
        id: 'paul1-5-perga',
        order: 5,
        placeName: 'Perga (Pamphylia)',
        modernName: 'Perge near Antalya (southern Turkey)',
        lat: 37.0052,
        lon: 30.9049,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 13:13',
          bookId: 'ACT',
          chapter: 13,
          verse: 13,
        },
        verses: [
          { readable: 'Acts 13:13', bookId: 'ACT', chapter: 13, verse: 13 },
          { readable: 'Acts 14:25', bookId: 'ACT', chapter: 14, verse: 25 },
        ],
        narrative:
          'Sailing northwest across the Cilician Sea to Pamphylia, Paul and Barnabas arrived at Perga, where John Mark departed back to Jerusalem.',
        travelMethod: 'sea',
        confidence: 'high',
        openBibleId: 'aff04b8',
      },
      {
        id: 'paul1-6-pisidian-antioch',
        order: 6,
        placeName: 'Pisidian Antioch',
        modernName: 'Yalvaç (Anatolian plateau, Turkey)',
        lat: 38.3054,
        lon: 31.1899,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 13:14',
          bookId: 'ACT',
          chapter: 13,
          verse: 14,
        },
        verses: [
          { readable: 'Acts 13:14', bookId: 'ACT', chapter: 13, verse: 14 },
          { readable: 'Acts 13:38', bookId: 'ACT', chapter: 13, verse: 38 },
          { readable: 'Acts 13:47', bookId: 'ACT', chapter: 13, verse: 47 },
        ],
        narrative:
          'Ascending the Taurus mountain passes, Paul preached a landmark synagogue sermon in Pisidian Antioch and turned boldly to the Gentiles when opposed.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a6c704a',
      },
      {
        id: 'paul1-7-iconium',
        order: 7,
        placeName: 'Iconium',
        modernName: 'Konya (central Anatolia, Turkey)',
        lat: 37.8722,
        lon: 32.4923,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 14:1',
          bookId: 'ACT',
          chapter: 14,
          verse: 1,
        },
        verses: [
          { readable: 'Acts 13:51', bookId: 'ACT', chapter: 13, verse: 51 },
          { readable: 'Acts 14:1', bookId: 'ACT', chapter: 14, verse: 1 },
          { readable: 'Acts 14:3', bookId: 'ACT', chapter: 14, verse: 3 },
        ],
        narrative:
          'Travelled southeast along the Roman Via Sebaste to Iconium, where many Jews and Greeks believed before a plot forced them to flee.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'ae425aa',
      },
      {
        id: 'paul1-8-lystra',
        order: 8,
        placeName: 'Lystra',
        modernName: 'Tel Lystra / Hatunsaray (Turkey)',
        lat: 37.6017,
        lon: 32.3384,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 14:8',
          bookId: 'ACT',
          chapter: 14,
          verse: 8,
        },
        verses: [
          { readable: 'Acts 14:8', bookId: 'ACT', chapter: 14, verse: 8 },
          { readable: 'Acts 14:15', bookId: 'ACT', chapter: 14, verse: 15 },
          { readable: 'Acts 14:19', bookId: 'ACT', chapter: 14, verse: 19 },
        ],
        narrative:
          'After healing a man crippled from birth, the crowd mistook Barnabas and Paul for Zeus and Hermes; later, agitators stoned Paul outside the city.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'af0719d',
      },
      {
        id: 'paul1-9-derbe',
        order: 9,
        placeName: 'Derbe',
        modernName: 'Kerti Hüyük (Lycaonia, Turkey)',
        lat: 37.3509,
        lon: 33.2714,
        role: 'destination',
        scriptureRef: {
          readable: 'Acts 14:20',
          bookId: 'ACT',
          chapter: 14,
          verse: 20,
        },
        verses: [
          { readable: 'Acts 14:20', bookId: 'ACT', chapter: 14, verse: 20 },
          { readable: 'Acts 14:21', bookId: 'ACT', chapter: 14, verse: 21 },
          { readable: 'Acts 14:22', bookId: 'ACT', chapter: 14, verse: 22 },
        ],
        narrative:
          'At Derbe they made many disciples, then retraced their steps through Lystra, Iconium, and Pisidian Antioch to appoint elders before returning to Syrian Antioch.',
        travelMethod: 'foot',
        confidence: 'probable',
        openBibleId: 'aa401a9',
      },
    ],
  },
  {
    id: 'paul-2',
    figureKey: 'paul',
    title: 'Paul’s Second & Aegean Journey',
    eraLabel: 'Apostolic History · c. AD 49–52',
    category: 'acts',
    routeColor: '#1e3a8a',
    scriptureBookId: 'ACT',
    scriptureChapter: 16,
    overviewSummary:
      'Traveling overland from Syrian Antioch through Asia Minor to Troas, Paul answered the Macedonian call—carrying the gospel into Europe at Philippi, Thessalonica, Berea, Athens, and Corinth, before sailing via Ephesus back to Caesarea Maritima.',
    uncertaintyNote:
      'All major cities on this Aegean circuit are verified by inscriptions and continuous historical documentation.',
    waypoints: [
      {
        id: 'paul2-1-antioch',
        order: 1,
        placeName: 'Antioch (Syria)',
        modernName: 'Antakya (Turkey)',
        lat: 36.2267,
        lon: 36.1717,
        role: 'start',
        scriptureRef: {
          readable: 'Acts 15:40',
          bookId: 'ACT',
          chapter: 15,
          verse: 40,
        },
        verses: [
          { readable: 'Acts 15:40', bookId: 'ACT', chapter: 15, verse: 40 },
          { readable: 'Acts 15:41', bookId: 'ACT', chapter: 15, verse: 41 },
        ],
        narrative:
          'Following the Jerusalem Council, Paul chose Silas and traveled north through Syria and Cilicia to strengthen the young churches.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'ae41ab4',
      },
      {
        id: 'paul2-2-troas',
        order: 2,
        placeName: 'Troas',
        modernName: 'Alexandria Troas (northwestern Aegean coast)',
        lat: 39.7519,
        lon: 26.1586,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 16:8',
          bookId: 'ACT',
          chapter: 16,
          verse: 8,
        },
        verses: [
          { readable: 'Acts 16:8', bookId: 'ACT', chapter: 16, verse: 8 },
          { readable: 'Acts 16:9', bookId: 'ACT', chapter: 16, verse: 9 },
          { readable: 'Acts 16:10', bookId: 'ACT', chapter: 16, verse: 10 },
        ],
        narrative:
          'Joined by Timothy in Lystra and redirected across Mysia to Troas, Paul saw the night vision of a Macedonian pleading, “Come over to Macedonia and help us.”',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a91c509',
      },
      {
        id: 'paul2-3-philippi',
        order: 3,
        placeName: 'Philippi',
        modernName: 'Philippi (northeastern Greece)',
        lat: 41.0121,
        lon: 24.2846,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 16:12',
          bookId: 'ACT',
          chapter: 16,
          verse: 12,
        },
        verses: [
          { readable: 'Acts 16:12', bookId: 'ACT', chapter: 16, verse: 12 },
          { readable: 'Acts 16:14', bookId: 'ACT', chapter: 16, verse: 14 },
          { readable: 'Acts 16:31', bookId: 'ACT', chapter: 16, verse: 31 },
        ],
        narrative:
          'Sailing from Troas via Samothrace to Neapolis, Paul entered the Roman colony of Philippi—where Lydia and the Philippian jailer believed.',
        travelMethod: 'sea',
        confidence: 'high',
        openBibleId: 'a49e1d0',
      },
      {
        id: 'paul2-4-thessalonica',
        order: 4,
        placeName: 'Thessalonica',
        modernName: 'Thessaloniki (northern Greece)',
        lat: 40.6378,
        lon: 22.9458,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 17:1',
          bookId: 'ACT',
          chapter: 17,
          verse: 1,
        },
        verses: [
          { readable: 'Acts 17:1', bookId: 'ACT', chapter: 17, verse: 1 },
          { readable: 'Acts 17:2', bookId: 'ACT', chapter: 17, verse: 2 },
          { readable: 'Acts 17:4', bookId: 'ACT', chapter: 17, verse: 4 },
        ],
        narrative:
          'Following the Via Egnatia westward, Paul reasoned for three Sabbaths in Thessalonica’s synagogue, planting a vibrant Macedonian congregation.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'afa9d8e',
      },
      {
        id: 'paul2-5-berea',
        order: 5,
        placeName: 'Berea',
        modernName: 'Veria (northern Greece)',
        lat: 40.5183,
        lon: 22.2,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 17:10',
          bookId: 'ACT',
          chapter: 17,
          verse: 10,
        },
        verses: [
          { readable: 'Acts 17:10', bookId: 'ACT', chapter: 17, verse: 10 },
          { readable: 'Acts 17:11', bookId: 'ACT', chapter: 17, verse: 11 },
          { readable: 'Acts 17:12', bookId: 'ACT', chapter: 17, verse: 12 },
        ],
        narrative:
          'Sent by night to Berea, Paul and Silas encountered eager hearers who examined the Scriptures daily to verify the gospel message.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a62fe31',
      },
      {
        id: 'paul2-6-athens',
        order: 6,
        placeName: 'Athens',
        modernName: 'Athens (Greece)',
        lat: 37.9719,
        lon: 23.7267,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 17:16',
          bookId: 'ACT',
          chapter: 17,
          verse: 16,
        },
        verses: [
          { readable: 'Acts 17:16', bookId: 'ACT', chapter: 17, verse: 16 },
          { readable: 'Acts 17:22', bookId: 'ACT', chapter: 17, verse: 22 },
          { readable: 'Acts 17:28', bookId: 'ACT', chapter: 17, verse: 28 },
        ],
        narrative:
          'Escorted by sea to Athens, Paul debated Stoic and Epicurean philosophers and addressed the Areopagus council on the “unknown god.”',
        travelMethod: 'sea',
        confidence: 'high',
        openBibleId: 'a1fe6e7',
      },
      {
        id: 'paul2-7-corinth',
        order: 7,
        placeName: 'Corinth',
        modernName: 'Ancient Corinth (Isthmus of Corinth)',
        lat: 37.9058,
        lon: 22.8787,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 18:1',
          bookId: 'ACT',
          chapter: 18,
          verse: 1,
        },
        verses: [
          { readable: 'Acts 18:1', bookId: 'ACT', chapter: 18, verse: 1 },
          { readable: 'Acts 18:4', bookId: 'ACT', chapter: 18, verse: 4 },
          { readable: 'Acts 18:11', bookId: 'ACT', chapter: 18, verse: 11 },
        ],
        narrative:
          'Working alongside Priscilla and Aquila as tentmakers, Paul ministered eighteen months in Corinth and appeared before proconsul Gallio.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a6f437a',
      },
      {
        id: 'paul2-8-ephesus',
        order: 8,
        placeName: 'Ephesus',
        modernName: 'Ephesus near Selçuk (western Turkey)',
        lat: 37.9391,
        lon: 27.3407,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 18:19',
          bookId: 'ACT',
          chapter: 18,
          verse: 19,
        },
        verses: [
          { readable: 'Acts 18:19', bookId: 'ACT', chapter: 18, verse: 19 },
          { readable: 'Acts 18:21', bookId: 'ACT', chapter: 18, verse: 21 },
        ],
        narrative:
          'Sailing from Cenchreae across the Aegean to Ephesus, Paul reasoned in the synagogue and promised to return, leaving Priscilla and Aquila there.',
        travelMethod: 'sea',
        confidence: 'high',
        openBibleId: 'a5feb15',
      },
      {
        id: 'paul2-9-caesarea',
        order: 9,
        placeName: 'Caesarea Maritima',
        modernName: 'Caesarea Maritima (Mediterranean coast)',
        lat: 32.5,
        lon: 34.8917,
        role: 'destination',
        scriptureRef: {
          readable: 'Acts 18:22',
          bookId: 'ACT',
          chapter: 18,
          verse: 22,
        },
        verses: [
          { readable: 'Acts 18:22', bookId: 'ACT', chapter: 18, verse: 22 },
        ],
        narrative:
          'Sailing from Ephesus across the eastern Mediterranean to Caesarea, Paul went up to greet the Jerusalem church and returned to Syrian Antioch.',
        travelMethod: 'sea',
        confidence: 'high',
        openBibleId: 'a58735e',
      },
    ],
  },
  {
    id: 'paul-rome',
    figureKey: 'paul',
    title: 'Paul’s Voyage to Rome',
    eraLabel: 'Apostolic History · c. AD 59–60',
    category: 'acts',
    routeColor: '#312e81',
    scriptureBookId: 'ACT',
    scriptureChapter: 27,
    overviewSummary:
      'Arrested in Jerusalem and imprisoned at Caesarea, Paul appealed to Caesar—embarking under Roman guard past Sidon and Crete’s Fair Havens, surviving shipwreck on Malta, landing at Puteoli, and entering Rome via the Appian Way.',
    uncertaintyNote:
      'Jerusalem, Caesarea, Sidon, Fair Havens (Kaloi Limenes), Puteoli, and Rome are certain. Malta is confirmed as the island (Acts 28:1), while St. Paul’s Bay is the traditional candidate cove for the shipwreck.',
    waypoints: [
      {
        id: 'rome-1-jerusalem',
        order: 1,
        placeName: 'Jerusalem',
        modernName: 'Jerusalem',
        lat: 31.7767,
        lon: 35.2342,
        role: 'start',
        scriptureRef: {
          readable: 'Acts 21:17',
          bookId: 'ACT',
          chapter: 21,
          verse: 17,
        },
        verses: [
          { readable: 'Acts 21:17', bookId: 'ACT', chapter: 21, verse: 17 },
          { readable: 'Acts 23:11', bookId: 'ACT', chapter: 23, verse: 11 },
        ],
        narrative:
          'After delivering the Gentile relief offering and being seized in the Temple precinct, the Lord assured Paul he would testify in Rome as well.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a15257a',
      },
      {
        id: 'rome-2-caesarea',
        order: 2,
        placeName: 'Caesarea Maritima',
        modernName: 'Caesarea Maritima',
        lat: 32.5,
        lon: 34.8917,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 23:33',
          bookId: 'ACT',
          chapter: 23,
          verse: 33,
        },
        verses: [
          { readable: 'Acts 23:33', bookId: 'ACT', chapter: 23, verse: 33 },
          { readable: 'Acts 25:11', bookId: 'ACT', chapter: 25, verse: 11 },
          { readable: 'Acts 27:1', bookId: 'ACT', chapter: 27, verse: 1 },
        ],
        narrative:
          'Escorted under Roman cavalry guard to Caesarea, Paul testified before Felix, Festus, and Agrippa II, invoking his right as a Roman citizen to appeal to Caesar.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'a58735e',
      },
      {
        id: 'rome-3-sidon',
        order: 3,
        placeName: 'Sidon',
        modernName: 'Sidon (coastal Lebanon)',
        lat: 33.561,
        lon: 35.3719,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 27:3',
          bookId: 'ACT',
          chapter: 27,
          verse: 3,
        },
        verses: [
          { readable: 'Acts 27:3', bookId: 'ACT', chapter: 27, verse: 3 },
        ],
        narrative:
          'Embarking on a coastal Adramyttian ship under centurion Julius, they put in at Sidon the next day, where Paul was permitted to visit local believers.',
        travelMethod: 'sea',
        confidence: 'high',
        openBibleId: 'a98e4d7',
      },
      {
        id: 'rome-4-fair-havens',
        order: 4,
        placeName: 'Fair Havens (Crete)',
        modernName: 'Kaloi Limenes (southern Crete)',
        lat: 34.9214,
        lon: 24.7311,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 27:8',
          bookId: 'ACT',
          chapter: 27,
          verse: 8,
        },
        verses: [
          { readable: 'Acts 27:8', bookId: 'ACT', chapter: 27, verse: 8 },
          { readable: 'Acts 27:12', bookId: 'ACT', chapter: 27, verse: 12 },
        ],
        narrative:
          'After changing ships in Myra, strong headwinds forced the Alexandrian grain vessel along southern Crete to Fair Havens, where Paul warned against winter sailing.',
        travelMethod: 'sea',
        confidence: 'high',
        openBibleId: 'aae626a',
      },
      {
        id: 'rome-5-malta',
        order: 5,
        placeName: 'Malta Shipwreck',
        modernName: 'St. Paul’s Bay candidate (Malta)',
        lat: 35.937,
        lon: 14.375,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 28:1',
          bookId: 'ACT',
          chapter: 28,
          verse: 1,
        },
        verses: [
          { readable: 'Acts 28:1', bookId: 'ACT', chapter: 28, verse: 1 },
          { readable: 'Acts 27:44', bookId: 'ACT', chapter: 27, verse: 44 },
          { readable: 'Acts 28:8', bookId: 'ACT', chapter: 28, verse: 8 },
        ],
        narrative:
          'Driven fourteen days by the violent northeaster storm, all 276 aboard survived shipwreck on Malta, where Paul healed the father of Publius and wintered three months.',
        travelMethod: 'sea',
        confidence: 'probable',
        openBibleId: 'a57835d',
      },
      {
        id: 'rome-6-puteoli',
        order: 6,
        placeName: 'Puteoli',
        modernName: 'Pozzuoli (Bay of Naples, Italy)',
        lat: 40.8258,
        lon: 14.1217,
        role: 'stop',
        scriptureRef: {
          readable: 'Acts 28:13',
          bookId: 'ACT',
          chapter: 28,
          verse: 13,
        },
        verses: [
          { readable: 'Acts 28:13', bookId: 'ACT', chapter: 28, verse: 13 },
          { readable: 'Acts 28:14', bookId: 'ACT', chapter: 28, verse: 14 },
        ],
        narrative:
          'Sailing aboard an Alexandrian ship via Syracuse and Rhegium, Paul landed at Italy’s major grain port of Puteoli and stayed seven days with fellow believers.',
        travelMethod: 'sea',
        confidence: 'high',
        openBibleId: 'a4488e9',
      },
      {
        id: 'rome-7-rome',
        order: 7,
        placeName: 'Rome',
        modernName: 'Rome (Italy)',
        lat: 41.8922,
        lon: 12.4852,
        role: 'destination',
        scriptureRef: {
          readable: 'Acts 28:16',
          bookId: 'ACT',
          chapter: 28,
          verse: 16,
        },
        verses: [
          { readable: 'Acts 28:16', bookId: 'ACT', chapter: 28, verse: 16 },
          { readable: 'Acts 28:30', bookId: 'ACT', chapter: 28, verse: 30 },
          { readable: 'Acts 28:31', bookId: 'ACT', chapter: 28, verse: 31 },
        ],
        narrative:
          'Walking up the Appian Way, Paul was met by Roman Christians at the Forum of Appius and Three Taverns, and proclaimed the kingdom of God in Rome for two years.',
        travelMethod: 'foot',
        confidence: 'high',
        openBibleId: 'afc8e7a',
      },
    ],
  },
];

const PERSON_ID_TO_FIGURE_KEY: Record<string, JourneyFigureKey> = {
  reccdFYIq50NyxNej: 'abraham',
  recsU2ZSdzBvDqzgI: 'jacob',
  rechuDYJoK32gmrME: 'joseph',
  recjNRR60PAuFtjha: 'moses',
  recLuZtSmAO6erIsc: 'joshua',
  rec1ZMFtfbEvoGC73: 'david',
  recbHLkz06CSe3C4K: 'elijah',
  recDDzG65U8UNAY4h: 'jonah',
  recgkFqZovgbr3pAi: 'jesus',
  recX9MMADoVI2CSP1: 'peter',
  recgkzNX07a7kGFYL: 'paul',
};

const PERSON_NAME_TO_FIGURE_KEY: Record<string, JourneyFigureKey> = {
  abraham: 'abraham',
  abram: 'abraham',
  jacob: 'jacob',
  'jacob (israel)': 'jacob',
  israel: 'jacob',
  joseph: 'joseph',
  'joseph (son of jacob)': 'joseph',
  moses: 'moses',
  exodus: 'moses',
  joshua: 'joshua',
  ruth: 'ruth',
  naomi: 'ruth',
  david: 'david',
  elijah: 'elijah',
  jonah: 'jonah',
  jesus: 'jesus',
  'jesus christ': 'jesus',
  peter: 'peter',
  'simon peter': 'peter',
  paul: 'paul',
  'saul of tarsus': 'paul',
};

/**
 * Returns all curated directional journeys associated with a biblical person ID,
 * figureKey, slug, or display name.
 */
export function getJourneysForPerson(
  personIdOrName: string,
): BiblicalJourney[] {
  const raw = personIdOrName.trim();
  if (!raw) return [];

  const byId = PERSON_ID_TO_FIGURE_KEY[raw];
  const normalized = raw.toLowerCase();
  const byName = PERSON_NAME_TO_FIGURE_KEY[normalized];
  const matchedKey = byId ?? byName;

  if (matchedKey) {
    return BIBLICAL_JOURNEYS.filter((j) => j.figureKey === matchedKey);
  }

  return BIBLICAL_JOURNEYS.filter((j) => j.id.toLowerCase() === normalized);
}

const EARTH_RADIUS_KM = 6371;

const COMPASS_LABELS: readonly CompassDirection[] = [
  'N',
  'NE',
  'E',
  'SE',
  'S',
  'SW',
  'W',
  'NW',
];

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

/**
 * Great-circle Haversine distance in kilometers between two WGS-84 coordinates.
 */
export function calculateHaversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const phi1 = toRadians(lat1);
  const phi2 = toRadians(lat2);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c);
}

/**
 * Initial forward azimuth bearing in degrees [0, 360) from point 1 to point 2.
 */
export function calculateBearingDegrees(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const phi1 = toRadians(lat1);
  const phi2 = toRadians(lat2);
  const dLon = toRadians(lon2 - lon1);

  const y = Math.sin(dLon) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
  const theta = Math.atan2(y, x);
  return Math.round(((toDegrees(theta) % 360) + 360) % 360) % 360;
}

export function bearingToCompassLabel(
  bearingDegrees: number,
): CompassDirection {
  const normalized = ((bearingDegrees % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;
  return COMPASS_LABELS[index] ?? 'N';
}

/**
 * Computes ordered leg-by-leg compass directions and Haversine distances for a journey.
 */
export function getJourneyDirections(journey: BiblicalJourney): JourneyLeg[] {
  const ordered = [...journey.waypoints].sort((a, b) => a.order - b.order);
  const legs: JourneyLeg[] = [];

  for (let i = 0; i < ordered.length - 1; i += 1) {
    const fromStop = ordered[i];
    const toStop = ordered[i + 1];
    if (!fromStop || !toStop) continue;

    const bearingDegrees = calculateBearingDegrees(
      fromStop.lat,
      fromStop.lon,
      toStop.lat,
      toStop.lon,
    );
    const compassLabel = bearingToCompassLabel(bearingDegrees);
    const distanceKm = calculateHaversineKm(
      fromStop.lat,
      fromStop.lon,
      toStop.lat,
      toStop.lon,
    );

    legs.push({
      legIndex: i,
      fromStop,
      toStop,
      bearingDegrees,
      compassLabel,
      distanceKm,
      travelMethod: toStop.travelMethod,
    });
  }

  return legs;
}

export function getJourneyTotalDistanceKm(journey: BiblicalJourney): number {
  return getJourneyDirections(journey).reduce(
    (sum, leg) => sum + leg.distanceKm,
    0,
  );
}
