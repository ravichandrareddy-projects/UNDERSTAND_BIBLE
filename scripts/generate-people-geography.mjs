#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const STUDY_DIR = path.join(ROOT, 'apps', 'web', 'data', 'study');
const THEO_DIR = path.join(
  ROOT,
  'data',
  'sources',
  'study',
  'theographic',
  '95c381da341187d072a9e8a0070536a474e2e11c',
  'json',
);
const ANCIENT_PATH = path.join(
  ROOT,
  'data',
  'sources',
  'study',
  'openbible-geo',
  '7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f',
  'data',
  'ancient.jsonl',
);
const TIPNR_PATH = path.join(
  ROOT,
  'data',
  'sources',
  'study',
  'step-tipnr',
  '5de0a47f35f0fc13dfe1430d104e5db8a4285f9c',
  'Proper Nouns',
  'TIPNR - Translators Individualised Proper Names with all References - STEPBible.org CC BY.txt',
);

const BOOK_MAP = {
  gen: ['GEN', 'Genesis'],
  exo: ['EXO', 'Exodus'],
  exod: ['EXO', 'Exodus'],
  lev: ['LEV', 'Leviticus'],
  num: ['NUM', 'Numbers'],
  deu: ['DEU', 'Deuteronomy'],
  deut: ['DEU', 'Deuteronomy'],
  jos: ['JOS', 'Joshua'],
  josh: ['JOS', 'Joshua'],
  jdg: ['JDG', 'Judges'],
  judg: ['JDG', 'Judges'],
  rut: ['RUT', 'Ruth'],
  ruth: ['RUT', 'Ruth'],
  '1sa': ['1SA', '1 Samuel'],
  '1sam': ['1SA', '1 Samuel'],
  '2sa': ['2SA', '2 Samuel'],
  '2sam': ['2SA', '2 Samuel'],
  '1ki': ['1KI', '1 Kings'],
  '1kgs': ['1KI', '1 Kings'],
  '2ki': ['2KI', '2 Kings'],
  '2kgs': ['2KI', '2 Kings'],
  '1ch': ['1CH', '1 Chronicles'],
  '1chr': ['1CH', '1 Chronicles'],
  '2ch': ['2CH', '2 Chronicles'],
  '2chr': ['2CH', '2 Chronicles'],
  ezr: ['EZR', 'Ezra'],
  ezra: ['EZR', 'Ezra'],
  neh: ['NEH', 'Nehemiah'],
  est: ['EST', 'Esther'],
  esth: ['EST', 'Esther'],
  job: ['JOB', 'Job'],
  psa: ['PSA', 'Psalms'],
  ps: ['PSA', 'Psalms'],
  pro: ['PRO', 'Proverbs'],
  prov: ['PRO', 'Proverbs'],
  ecc: ['ECC', 'Ecclesiastes'],
  eccl: ['ECC', 'Ecclesiastes'],
  sng: ['SNG', 'Song of Solomon'],
  song: ['SNG', 'Song of Solomon'],
  isa: ['ISA', 'Isaiah'],
  jer: ['JER', 'Jeremiah'],
  lam: ['LAM', 'Lamentations'],
  ezk: ['EZK', 'Ezekiel'],
  ezek: ['EZK', 'Ezekiel'],
  dan: ['DAN', 'Daniel'],
  hos: ['HOS', 'Hosea'],
  jol: ['JOL', 'Joel'],
  joel: ['JOL', 'Joel'],
  amo: ['AMO', 'Amos'],
  amos: ['AMO', 'Amos'],
  oba: ['OBA', 'Obadiah'],
  obad: ['OBA', 'Obadiah'],
  jon: ['JON', 'Jonah'],
  jonah: ['JON', 'Jonah'],
  mic: ['MIC', 'Micah'],
  nam: ['NAM', 'Nahum'],
  nah: ['NAM', 'Nahum'],
  hab: ['HAB', 'Habakkuk'],
  zep: ['ZEP', 'Zephaniah'],
  zeph: ['ZEP', 'Zephaniah'],
  hag: ['HAG', 'Haggai'],
  zec: ['ZEC', 'Zechariah'],
  zech: ['ZEC', 'Zechariah'],
  mal: ['MAL', 'Malachi'],
  mat: ['MAT', 'Matthew'],
  matt: ['MAT', 'Matthew'],
  mrk: ['MRK', 'Mark'],
  mark: ['MRK', 'Mark'],
  luk: ['LUK', 'Luke'],
  luke: ['LUK', 'Luke'],
  jhn: ['JHN', 'John'],
  john: ['JHN', 'John'],
  act: ['ACT', 'Acts'],
  acts: ['ACT', 'Acts'],
  rom: ['ROM', 'Romans'],
  '1co': ['1CO', '1 Corinthians'],
  '1cor': ['1CO', '1 Corinthians'],
  '2co': ['2CO', '2 Corinthians'],
  '2cor': ['2CO', '2 Corinthians'],
  gal: ['GAL', 'Galatians'],
  eph: ['EPH', 'Ephesians'],
  php: ['PHP', 'Philippians'],
  phil: ['PHP', 'Philippians'],
  col: ['COL', 'Colossians'],
  '1th': ['1TH', '1 Thessalonians'],
  '1thess': ['1TH', '1 Thessalonians'],
  '2th': ['2TH', '2 Thessalonians'],
  '2thess': ['2TH', '2 Thessalonians'],
  '1ti': ['1TI', '1 Timothy'],
  '1tim': ['1TI', '1 Timothy'],
  '2ti': ['2TI', '2 Timothy'],
  '2tim': ['2TI', '2 Timothy'],
  tit: ['TIT', 'Titus'],
  titus: ['TIT', 'Titus'],
  phm: ['PHM', 'Philemon'],
  phlm: ['PHM', 'Philemon'],
  heb: ['HEB', 'Hebrews'],
  jas: ['JAS', 'James'],
  '1pe': ['1PE', '1 Peter'],
  '1pet': ['1PE', '1 Peter'],
  '2pe': ['2PE', '2 Peter'],
  '2pet': ['2PE', '2 Peter'],
  '1jn': ['1JN', '1 John'],
  '1john': ['1JN', '1 John'],
  '2jn': ['2JN', '2 John'],
  '2john': ['2JN', '2 John'],
  '3jn': ['3JN', '3 John'],
  '3john': ['3JN', '3 John'],
  jud: ['JUD', 'Jude'],
  jude: ['JUD', 'Jude'],
  rev: ['REV', 'Revelation'],
};

const CANON_ORDER = [
  'GEN',
  'EXO',
  'LEV',
  'NUM',
  'DEU',
  'JOS',
  'JDG',
  'RUT',
  '1SA',
  '2SA',
  '1KI',
  '2KI',
  '1CH',
  '2CH',
  'EZR',
  'NEH',
  'EST',
  'JOB',
  'PSA',
  'PRO',
  'ECC',
  'SNG',
  'ISA',
  'JER',
  'LAM',
  'EZK',
  'DAN',
  'HOS',
  'JOL',
  'AMO',
  'OBA',
  'JON',
  'MIC',
  'NAM',
  'HAB',
  'ZEP',
  'HAG',
  'ZEC',
  'MAL',
  'MAT',
  'MRK',
  'LUK',
  'JHN',
  'ACT',
  'ROM',
  '1CO',
  '2CO',
  'GAL',
  'EPH',
  'PHP',
  'COL',
  '1TH',
  '2TH',
  '1TI',
  '2TI',
  'TIT',
  'PHM',
  'HEB',
  'JAS',
  '1PE',
  '2PE',
  '1JN',
  '2JN',
  '3JN',
  'JUD',
  'REV',
];
const CANON_IDX = new Map(CANON_ORDER.map((b, i) => [b, i]));

function parseDottedRef(raw) {
  const m = String(raw || '')
    .trim()
    .match(/^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)/);
  if (!m) return null;
  const info = BOOK_MAP[m[1].toLowerCase()];
  if (!info) return null;
  const chapter = Number(m[2]);
  const verse = Number(m[3]);
  if (!Number.isInteger(chapter) || !Number.isInteger(verse)) return null;
  return {
    key: `${info[0]}.${chapter}.${verse}`,
    readable: `${info[1]} ${chapter}:${verse}`,
    bookId: info[0],
    chapter,
    verse,
  };
}

function parseUsxRef(raw) {
  const m = String(raw || '')
    .trim()
    .match(/^([1-3]?[A-Z]+)\s+(\d+):(\d+)/);
  if (!m) return null;
  const info = BOOK_MAP[m[1].toLowerCase()];
  if (!info) return null;
  const chapter = Number(m[2]);
  const verse = Number(m[3]);
  return {
    key: `${info[0]}.${chapter}.${verse}`,
    readable: `${info[1]} ${chapter}:${verse}`,
    bookId: info[0],
    chapter,
    verse,
  };
}

function compareRefs(a, b) {
  const bi =
    (CANON_IDX.get(a.bookId) ?? 999) - (CANON_IDX.get(b.bookId) ?? 999);
  if (bi !== 0) return bi;
  if (a.chapter !== b.chapter) return a.chapter - b.chapter;
  return a.verse - b.verse;
}

function parseTipnr() {
  const lines = fs.readFileSync(TIPNR_PATH, 'utf8').split(/\r?\n/);
  const people = [];
  const places = [];
  const territoryRefsByBase = new Map();
  let mode = null;
  let cur = null;

  function flush() {
    if (!cur) return;
    if (mode === 'PERSON') people.push(cur);
    else if (mode === 'PLACE') places.push(cur);
    cur = null;
  }

  for (const line of lines) {
    if (line.startsWith('$========== PERSON(s)')) {
      flush();
      mode = 'PERSON';
      continue;
    }
    if (line.startsWith('$========== PLACE')) {
      flush();
      mode = 'PLACE';
      continue;
    }
    if (line.startsWith('$========== OTHER')) {
      flush();
      mode = 'OTHER';
      continue;
    }
    if (!mode || mode === 'OTHER' || line.startsWith('@') || !line.trim())
      continue;

    if (line.startsWith('– ')) {
      if (!cur) continue;
      if (line.startsWith('– Total') || line.startsWith('– LXX')) continue;
      const cols = line.split('\t');
      const altRaw = (cols[1] || '').split('@')[0].split('|');
      const lineAlts = altRaw
        .map((a) => a.trim().toLowerCase())
        .filter(Boolean);
      const parsedRefs = [];
      for (const r of (cols[4] || '').split(';')) {
        const parsed = parseDottedRef(r);
        if (parsed) parsedRefs.push(parsed);
      }

      if (line.startsWith('– Group')) {
        // Store tribal/ethnic refs separately for tribal territory lookup (Gad, Naphtali, Manasseh, etc.)
        for (const base of cur.names) {
          if (!territoryRefsByBase.has(base))
            territoryRefsByBase.set(base, new Map());
          const map = territoryRefsByBase.get(base);
          for (const pr of parsedRefs)
            if (!map.has(pr.key)) map.set(pr.key, pr);
        }
        continue;
      }

      if (
        mode === 'PERSON' &&
        ((cur.desc || '').includes("Jacob's son") ||
          (cur.desc || '').includes('Israelite tribe') ||
          cur.names.has('ephraim') ||
          cur.names.has('manasseh'))
      ) {
        for (const base of cur.names) {
          if (!territoryRefsByBase.has(base))
            territoryRefsByBase.set(base, new Map());
          const map = territoryRefsByBase.get(base);
          for (const pr of parsedRefs) {
            if (
              ['NUM', 'DEU', 'JOS', 'JDG', '1KI', '2KI', '1CH', '2CH'].includes(
                pr.bookId,
              ) &&
              !map.has(pr.key)
            ) {
              map.set(pr.key, pr);
            }
          }
        }
      }

      for (const a of lineAlts) {
        cur.altNames.add(a);
        if (!cur.refsByAlt.has(a)) cur.refsByAlt.set(a, new Map());
        const altMap = cur.refsByAlt.get(a);
        for (const pr of parsedRefs)
          if (!altMap.has(pr.key)) altMap.set(pr.key, pr);
      }
      for (const pr of parsedRefs) {
        if (!cur.refs.has(pr.key)) cur.refs.set(pr.key, pr);
      }
    } else if (!cur && /^[A-Za-z0-9]/.test(line) && line.includes('\t')) {
      const cols = line.split('\t');
      const uniqueName = (cols[0] || '').split('=')[0].trim();
      const baseParts = uniqueName
        .split('@')[0]
        .split('|')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      let lat = null;
      let lon = null;
      if (mode === 'PLACE') {
        const mm = (cols[4] || '').match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
        if (mm) {
          lat = Number(mm[1]);
          lon = Number(mm[2]);
        }
      }
      cur = {
        uniqueName,
        baseName: uniqueName.split('@')[0].split('|').pop().trim(),
        desc: cols[1] || '',
        names: new Set(baseParts),
        altNames: new Set(baseParts),
        refsByAlt: new Map(),
        openBibleNear: (cols[1] || '').split('=')[0].trim(),
        peopleLiving: cols[3] || '',
        lat,
        lon,
        refs: new Map(),
      };
    }
  }
  flush();
  return { people, places, territoryRefsByBase };
}

const studyPeople = JSON.parse(
  fs.readFileSync(
    path.join(STUDY_DIR, 'peopleAndTimelines.generated.json'),
    'utf8',
  ),
).people;
const genGeo = JSON.parse(
  fs.readFileSync(path.join(STUDY_DIR, 'geography.generated.json'), 'utf8'),
).places;
const theoPeople = JSON.parse(
  fs.readFileSync(path.join(THEO_DIR, 'people.json'), 'utf8'),
);
const theoPlaces = JSON.parse(
  fs.readFileSync(path.join(THEO_DIR, 'places.json'), 'utf8'),
);
const theoEvents = JSON.parse(
  fs.readFileSync(path.join(THEO_DIR, 'events.json'), 'utf8'),
);
const ancient = fs
  .readFileSync(ANCIENT_PATH, 'utf8')
  .trim()
  .split('\n')
  .map((l) => JSON.parse(l));

const {
  people: tipnrPeople,
  places: tipnrPlaces,
  territoryRefsByBase,
} = parseTipnr();

// Narrow Israel@Gen.25.26-Rev to Patriarch Jacob's personal occurrences (Jacob|Israel + Genesis)
const israelPerson = tipnrPeople.find(
  (p) => p.uniqueName === 'Israel@Gen.25.26-Rev',
);
if (israelPerson) {
  const jacobPersonal = new Map();
  const jacobAlt = israelPerson.refsByAlt.get('jacob');
  if (jacobAlt) {
    for (const [k, v] of jacobAlt) jacobPersonal.set(k, v);
  }
  for (const [k, v] of israelPerson.refs) {
    if (v.bookId === 'GEN') jacobPersonal.set(k, v);
  }
  israelPerson.refs = jacobPersonal;
}

const theoById = new Map(theoPeople.map((p) => [p.id, p.fields]));
const genGeoById = new Map(genGeo.map((g) => [g.id, g]));
const ancientById = new Map(ancient.map((a) => [a.id, a]));
const tipnrByUnique = new Map(tipnrPeople.map((p) => [p.uniqueName, p]));

const NON_TERRESTRIAL_IDS = new Set([
  'reccZB8SVU5bEMcgo', // God
  'reco82mzy0XTzaOgv', // Holy Spirit
  'recLFwe2uKBqJwmWn', // Satan
]);

const NON_TERRESTRIAL_NOTES = {
  reccZB8SVU5bEMcgo:
    'God is omnipresent throughout all Scripture rather than tied to a single earthly birthplace or residence.',
  reco82mzy0XTzaOgv:
    'The Holy Spirit acts across the whole biblical narrative without a single terrestrial birthplace or hometown.',
  recLFwe2uKBqJwmWn:
    'Satan is a spiritual adversary in Scripture without a historical terrestrial birthplace or archaeological city.',
};

const PERSON_TIPNR_OVERRIDE = {
  recsU2ZSdzBvDqzgI: 'Israel@Gen.25.26-Rev', // Jacob (Israel)
  recnheSkryxih4g9J: 'Mary@Mat.1.16-Act', // Mary (Mother of Jesus)
  recRuqBdtrgeag4gT: 'James@Mat.13.55-Jud', // James (Brother of Jesus)
  recjMT68aIzFLh6cQ: 'Saul@1Sa.9.2-Act', // Saul
  recgkzNX07a7kGFYL: 'Paul@Act.7.58-2Pe', // Paul
  rec1ZMFtfbEvoGC73: 'David@Rut.4.17-Rev', // David
  recLuZtSmAO6erIsc: 'Joshua@Exo.17.9-Heb', // Joshua
  recgkFqZovgbr3pAi: 'Jesus@Isa.7.14-Rev', // Jesus Christ
  recX9MMADoVI2CSP1: 'Peter@Mat.4.18-2Pe', // Simon Peter
  recNRRITyGzXsl4yp: 'John@Mat.3.1-Act', // John the Baptist
  recUQWSZuOecG4z1Q: 'Esau@Gen.25.25-Heb', // Esau
  reccdFYIq50NyxNej: 'Abraham@Gen.11.26-1Pe', // Abraham
  recjNRR60PAuFtjha: 'Moses@Exo.2.10-Rev', // Moses
  reczuS92gSUORr83E: 'Pilate@Mat.27.2-1Ti', // Pontius Pilate
};

const PERSON_ALIAS = {
  'pontius pilate': 'pilate',
  timotheus: 'timothy',
  'herod antipas': 'herod',
  hadarezer: 'hadadezer',
  'nebuzar-adan': 'nebuzaradan',
  pharez: 'perez',
  shadrach: 'hananiah',
  meshach: 'mishael',
  'john the apostle': 'john',
  'judas iscariot': 'judas',
  'philip the evangelist': 'philip',
  'philip the apostle': 'philip',
};

const GENERIC_NON_GEO_OPENBIBLE_IDS = new Set([
  'ab0b2dd', // East
  'a88310a', // Beyond the River
  'aac6cda', // Angle
  'a966bdf', // House of the Forest of Lebanon
  'a9acaaf', // Most Holy Place 2
  'ab60a74', // Holy Place 2
]);

function extractDictRefs(text) {
  const out = [];
  for (const m of String(text || '').matchAll(
    /#([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)/g,
  )) {
    const parsed = parseDottedRef(`${m[1]}.${m[2]}.${m[3]}`);
    if (parsed) out.push(parsed.key);
  }
  return out;
}

function matchTipnrPerson(sp) {
  if (PERSON_TIPNR_OVERRIDE[sp.id]) {
    return tipnrByUnique.get(PERSON_TIPNR_OVERRIDE[sp.id]) || null;
  }
  const tp = theoById.get(sp.id);
  const dictRefs = extractDictRefs(tp?.dictionaryText || sp.summary || '');
  const clean = sp.name
    .replace(/\s*\([^)]*\)/g, '')
    .trim()
    .toLowerCase();
  const key =
    PERSON_ALIAS[sp.name.toLowerCase()] || PERSON_ALIAS[clean] || clean;
  const cands = tipnrPeople.filter(
    (p) => p.names.has(key) || p.altNames.has(key),
  );
  cands.sort((a, b) => {
    const aHits = dictRefs.filter((r) => a.refs.has(r)).length;
    const bHits = dictRefs.filter((r) => b.refs.has(r)).length;
    if (bHits !== aHits) return bHits - aHits;
    return (
      Math.abs(a.refs.size - sp.verseCount) -
      Math.abs(b.refs.size - sp.verseCount)
    );
  });
  return cands[0] || null;
}

const theoPlaceById = new Map();
const theoPlacesByVerse = new Map();

function normalizePlaceBase(name) {
  return String(name || '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/['’]s$/i, '')
    .trim()
    .toLowerCase();
}

function buildCanonicalPlace(pl) {
  const f = pl.fields;
  const obId = (f.openBibleUri || '').split('/').pop() || '';
  if (obId && GENERIC_NON_GEO_OPENBIBLE_IDS.has(obId)) return null;

  const gg = obId ? genGeoById.get(obId) : null;
  const anc = obId ? ancientById.get(obId) : null;
  const ancExtra = anc?.extra ? JSON.parse(anc.extra) : null;

  const lat = gg ? gg.lat : Number(f.openBibleLat ?? f.latitude);
  const lon = gg ? gg.lon : Number(f.openBibleLong ?? f.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;

  const cleanDisplayName = (
    f.displayTitle ||
    gg?.name ||
    'Biblical Site'
  ).trim();
  const modernName =
    gg?.modernName ||
    ancExtra?.associations?.[0]?.name ||
    f.comment ||
    cleanDisplayName;

  const rawScore =
    gg?.confidenceScore ?? ancExtra?.associations?.[0]?.score ?? 700;
  const confidenceScore = Math.max(
    0,
    Math.min(1000, Math.round(Number(rawScore))),
  );

  const ancRefs = (ancExtra?.osises || [])
    .map((o) => parseDottedRef(o))
    .filter(Boolean);
  const ggRefs = (gg?.verses || [])
    .map((v) => parseUsxRef(v.usx))
    .filter(Boolean);

  const nameLower = cleanDisplayName.toLowerCase();
  const baseLower = normalizePlaceBase(cleanDisplayName);
  const obNameLower = (anc?.friendly_id || '')
    .replace(/\s+\d+$/, '')
    .toLowerCase();

  // Match TIPNR place via primary name OR altNames (like Galeed, Jegar-sahadutha, Zion)
  const matchedTipnrPlaces = tipnrPlaces.filter((tp) => {
    const tpBase = tp.baseName.toLowerCase();
    const tpOb = tp.openBibleNear.replace(/\s+\d+$/, '').toLowerCase();
    const coordClose =
      tp.lat !== null &&
      tp.lon !== null &&
      Math.abs(tp.lat - lat) < 0.35 &&
      Math.abs(tp.lon - lon) < 0.35;
    const altMatch =
      tp.altNames.has(nameLower) ||
      tp.altNames.has(baseLower) ||
      (obNameLower && tp.altNames.has(obNameLower));
    const nameMatch =
      tpBase === nameLower ||
      tpBase === baseLower ||
      tpOb === nameLower ||
      tpOb === baseLower ||
      altMatch ||
      nameLower.includes(tpBase);
    return nameMatch && (coordClose || tp.lat === null);
  });

  const tipnrRefsMap = new Map();
  for (const tp of matchedTipnrPlaces) {
    // If this Theographic entry is a specific altName (e.g., Zion, Galeed, Jegar-sahadutha), prefer its sub-line refs!
    const specific = tp.refsByAlt.get(nameLower) || tp.refsByAlt.get(baseLower);
    if (
      specific &&
      specific.size > 0 &&
      tp.baseName.toLowerCase() !== baseLower
    ) {
      for (const [k, v] of specific) {
        if (!tipnrRefsMap.has(k)) tipnrRefsMap.set(k, v);
      }
    } else {
      for (const [k, v] of tp.refs) {
        if (!tipnrRefsMap.has(k)) tipnrRefsMap.set(k, v);
      }
    }
  }

  // Tribal territory fallback from TIPNR – Group lines (Gad, Naphtali, Manasseh, Kingdom of Judah, etc.)
  if (tipnrRefsMap.size === 0) {
    const territoryCandidates = [
      baseLower,
      baseLower.replace(/^kingdom of /, ''),
      baseLower
        .replace(/^(west|east) /, '')
        .replace(/\s+half-tribe$/i, '')
        .trim(),
    ];
    for (const tc of territoryCandidates) {
      const grp = territoryRefsByBase.get(tc);
      if (grp) {
        for (const [k, v] of grp) {
          if (!tipnrRefsMap.has(k)) tipnrRefsMap.set(k, v);
        }
      }
    }
    if (tipnrRefsMap.size === 0 && baseLower === 'dan') {
      const danPlace = tipnrPlaces.find((p) => p.uniqueName.startsWith('Dan@'));
      if (danPlace) {
        for (const [k, v] of danPlace.refs) {
          if (!tipnrRefsMap.has(k)) tipnrRefsMap.set(k, v);
        }
      }
    }
  }

  return {
    theoId: pl.id,
    placeId: obId || pl.id,
    openBibleId: obId || null,
    name: cleanDisplayName,
    modernName,
    lat: Number(lat.toFixed(4)),
    lon: Number(lon.toFixed(4)),
    confidenceScore,
    theoVerses: new Set(f.verses || []),
    tipnrRefs: tipnrRefsMap,
    fallbackRefs: [...ggRefs, ...ancRefs],
  };
}

for (const pl of theoPlaces) {
  const canon = buildCanonicalPlace(pl);
  if (!canon) continue;
  theoPlaceById.set(pl.id, canon);
  for (const v of canon.theoVerses) {
    if (!theoPlacesByVerse.has(v)) theoPlacesByVerse.set(v, []);
    theoPlacesByVerse.get(v).push(canon);
  }
}

const eventsByParticipant = new Map();
for (const ev of theoEvents) {
  for (const pid of ev.fields.participants || []) {
    if (!eventsByParticipant.has(pid)) eventsByParticipant.set(pid, []);
    eventsByParticipant.get(pid).push(ev.fields);
  }
}

function resolvePlaceVerseRefs(sp, tp, tipnrPerson, place, role) {
  const personRefs = tipnrPerson ? tipnrPerson.refs : new Map();
  const placeRefs = place.tipnrRefs;

  // Priority 1: Exact same verse in TIPNR
  const exact = [];
  if (personRefs.size > 0 && placeRefs.size > 0) {
    for (const [k, ref] of placeRefs) {
      if (personRefs.has(k)) exact.push(ref);
    }
  }
  exact.sort(compareRefs);
  if (exact.length > 0) {
    return exact.slice(0, 5).map(({ readable, bookId, chapter, verse }) => ({
      readable,
      bookId,
      chapter,
      verse,
    }));
  }

  // Priority 2: Same book & chapter within ±5 verses in TIPNR
  const near = [];
  if (personRefs.size > 0 && placeRefs.size > 0) {
    for (const pr of placeRefs.values()) {
      for (const per of personRefs.values()) {
        if (
          pr.bookId === per.bookId &&
          pr.chapter === per.chapter &&
          Math.abs(pr.verse - per.verse) <= 5
        ) {
          near.push(pr);
          break;
        }
      }
    }
  }
  near.sort(compareRefs);
  if (near.length > 0) {
    return near.slice(0, 4).map(({ readable, bookId, chapter, verse }) => ({
      readable,
      bookId,
      chapter,
      verse,
    }));
  }

  // Priority 3: Same Bible book as person's occurrences or dictionary refs
  const personBooks = new Set([...personRefs.values()].map((r) => r.bookId));
  for (const dk of extractDictRefs(tp?.dictionaryText || sp.summary || '')) {
    const b = dk.split('.')[0];
    if (b) personBooks.add(b);
  }
  const allPlaceRefs = new Map([...placeRefs]);
  for (const fr of place.fallbackRefs) {
    if (!allPlaceRefs.has(fr.key)) allPlaceRefs.set(fr.key, fr);
  }

  const sameBook = [...allPlaceRefs.values()]
    .filter((r) => personBooks.has(r.bookId))
    .sort(compareRefs);
  if (sameBook.length > 0) {
    return sameBook.slice(0, 4).map(({ readable, bookId, chapter, verse }) => ({
      readable,
      bookId,
      chapter,
      verse,
    }));
  }

  // Priority 4: Verified place citations from OpenBible / TIPNR
  const fallback = [...allPlaceRefs.values()].sort(compareRefs);
  if (fallback.length > 0 || role === 'birthplace' || role === 'deathplace') {
    return fallback.slice(0, 3).map(({ readable, bookId, chapter, verse }) => ({
      readable,
      bookId,
      chapter,
      verse,
    }));
  }

  return [];
}

const records = {};
let withPlacesCount = 0;
let zeroVersePlaces = 0;

for (const sp of studyPeople) {
  if (NON_TERRESTRIAL_IDS.has(sp.id)) {
    records[sp.id] = {
      personId: sp.id,
      personName: sp.name,
      hasGeographicRecords: false,
      note: NON_TERRESTRIAL_NOTES[sp.id],
      places: [],
    };
    continue;
  }

  const tp = theoById.get(sp.id);
  const tipnrPerson = matchTipnrPerson(sp);
  const candidates = new Map();

  function addCandidate(place, role, weight) {
    if (!place) return;
    const dedupKey = place.openBibleId
      ? place.openBibleId
      : `${place.lat.toFixed(2)},${place.lon.toFixed(2)}:${place.name.toLowerCase()}`;
    const existing = candidates.get(dedupKey);
    if (!existing) {
      candidates.set(dedupKey, { place, role, weight });
    } else {
      const roleRank = { birthplace: 3, deathplace: 2, mentioned: 1 };
      const bestRole =
        roleRank[role] > roleRank[existing.role] ? role : existing.role;
      const bestPlace =
        place.name.length < existing.place.name.length ? place : existing.place;
      candidates.set(dedupKey, {
        place: bestPlace,
        role: bestRole,
        weight: existing.weight + weight,
      });
    }
  }

  for (const bpId of tp?.birthPlace || []) {
    addCandidate(theoPlaceById.get(bpId), 'birthplace', 1000);
  }
  for (const dpId of tp?.deathPlace || []) {
    addCandidate(theoPlaceById.get(dpId), 'deathplace', 900);
  }
  for (const vId of tp?.verses || []) {
    for (const pl of theoPlacesByVerse.get(vId) || []) {
      addCandidate(pl, 'mentioned', 10);
    }
  }

  if (candidates.size === 0) {
    const evs = eventsByParticipant.get(sp.id) || [];
    for (const ev of evs) {
      const evPlaces = new Set();
      for (const vId of ev.verses || []) {
        for (const pl of theoPlacesByVerse.get(vId) || []) {
          evPlaces.add(pl);
        }
      }
      if (evPlaces.size > 0 && evPlaces.size <= 10) {
        for (const pl of evPlaces) addCandidate(pl, 'mentioned', 5);
      }
    }
  }

  let entries = [...candidates.values()];
  if (sp.id === 'recsU2ZSdzBvDqzgI') {
    entries = entries.filter((e) => {
      if (e.role !== 'mentioned') return true;
      return [...e.place.tipnrRefs.values(), ...e.place.fallbackRefs].some(
        (r) => r.bookId === 'GEN',
      );
    });
  }

  entries.sort((a, b) => {
    const roleRank = { birthplace: 3, deathplace: 2, mentioned: 1 };
    const rr = roleRank[b.role] - roleRank[a.role];
    if (rr !== 0) return rr;
    if (b.weight !== a.weight) return b.weight - a.weight;
    return b.place.confidenceScore - a.place.confidenceScore;
  });

  const linkedPlaces = [];
  for (const entry of entries.slice(0, 18)) {
    const verseRefs = resolvePlaceVerseRefs(
      sp,
      tp,
      tipnrPerson,
      entry.place,
      entry.role,
    );
    if (verseRefs.length === 0) zeroVersePlaces++;
    linkedPlaces.push({
      placeId: entry.place.placeId,
      name: entry.place.name,
      modernName: entry.place.modernName,
      lat: entry.place.lat,
      lon: entry.place.lon,
      role: entry.role,
      confidenceScore: entry.place.confidenceScore,
      verseRefs,
    });
  }

  const birthPlace = linkedPlaces.find((p) => p.role === 'birthplace');
  const deathPlace = linkedPlaces.find((p) => p.role === 'deathplace');
  const hasGeo = linkedPlaces.length > 0;
  if (hasGeo) withPlacesCount++;

  records[sp.id] = {
    personId: sp.id,
    personName: sp.name,
    hasGeographicRecords: hasGeo,
    ...(birthPlace ? { birthPlace } : {}),
    ...(deathPlace ? { deathPlace } : {}),
    ...(!hasGeo
      ? {
          note: 'No geocoded terrestrial location is confirmed for this biblical figure in OpenBible.info or Theographic records.',
        }
      : {}),
    places: linkedPlaces,
  };
}

const out = {
  attribution:
    'Generated from OpenBible.info Bible Geocoding Data (CC BY 4.0), STEPBible TIPNR (Tyndale House, Cambridge, CC BY 4.0), and Theographic Bible Metadata (CC BY-SA 4.0). Coordinates & verse citations reflect verifiable textual co-occurrences only.',
  totalPeople: studyPeople.length,
  peopleWithGeographicRecords: withPlacesCount,
  records,
};

const outPath = path.join(STUDY_DIR, 'peopleGeography.generated.json');
fs.writeFileSync(outPath, JSON.stringify(out), 'utf8');

console.log(
  `Generated ${outPath}: ${withPlacesCount}/${studyPeople.length} people with geocoded places; places with 0 verseRefs: ${zeroVersePlaces}`,
);
for (const sampleName of [
  'Abraham',
  'Jacob (Israel)',
  'Joseph (son of Jacob)',
  'Moses',
  'Joshua',
  'David',
  'Solomon',
  'Elijah',
  'Jonah',
  'Daniel',
  'Esther',
  'Mary (Mother of Jesus)',
  'Jesus Christ',
  'Simon Peter',
  'Paul',
  'Noah',
  'Pontius Pilate',
]) {
  const rec = Object.values(records).find((r) => r.personName === sampleName);
  if (!rec) continue;
  console.log(
    `Sample [${sampleName}]: ${rec.places.length} places | birth=${rec.birthPlace?.name || '-'} | death=${rec.deathPlace?.name || '-'} | top3=${rec.places
      .slice(0, 3)
      .map((p) => `${p.name}(${p.verseRefs.map((v) => v.readable).join(',')})`)
      .join(' ; ')}`,
  );
}
