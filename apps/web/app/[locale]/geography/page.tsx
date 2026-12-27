'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type KeyboardEvent,
} from 'react';
import { useTranslations } from 'next-intl';
import { PageHeader } from '../../../components/layout/PageHeader';
import { PageContent } from '../../../components/layout/PageContent';
import tabStyles from '../../../components/ui/Tabs.module.css';
import {
  DynamicBibleMap,
  formatPlainVerseRef,
  type MapPlaceItem,
  type MapRegionBounds,
  type MapScriptureRef,
  type MapTileLayerId,
} from '../../../components/geography/DynamicBibleMap';
import {
  BIBLICAL_JOURNEYS,
  getJourneyDirections,
  getJourneysForPerson,
  getJourneyTotalDistanceKm,
  lookupPilotVerseSnippet,
  type BiblicalJourney,
  type IdentificationConfidence,
  type JourneyScriptureRef,
  type JourneyWaypoint,
  type PilotVerseSnippet,
  type TravelMethod,
} from '../../../data/study/biblicalJourneys';
import {
  getPeopleGeographyStats,
  getPlacesForPerson,
  PEOPLE_GEOGRAPHY_ATTRIBUTION,
  type PersonLinkedPlace,
  type PersonPlaceRole,
} from '../../../data/study/peopleGeography';
import { getBook } from '../../../data/bible/books';
import peopleTimelineData from '../../../data/study/peopleAndTimelines.generated.json';
import geographyData from '../../../data/study/geography.generated.json';
import styles from '../../../components/pages/pages.module.css';
import geoStyles from './geography.module.css';

type RegionPreset = 'israel' | 'galilee' | 'all' | 'mediterranean';
type GeographyTabId = 'places' | 'journeys';

const GEO_FOCUS_STORAGE_KEY = 'ub_geo_focus_v1';

interface GeoSessionState {
  focusedPersonKey: string | null;
  activeTab: GeographyTabId;
  activeJourneyId: string;
  activeStopIndex: number | null;
  selectedPlaceId: string;
  selectedFocusedPlaceId: string | null;
}

const REGION_BOUNDS: Record<RegionPreset, MapRegionBounds & { label: string }> =
  {
    israel: {
      label: 'Promised Land (Canaan)',
      minLon: 33.8,
      maxLon: 36.6,
      minLat: 29.3,
      maxLat: 33.6,
    },
    galilee: {
      label: 'Galilee & Samaria',
      minLon: 34.7,
      maxLon: 36.1,
      minLat: 32.1,
      maxLat: 33.3,
    },
    all: {
      label: 'All Biblical World',
      minLon: 11,
      maxLon: 48,
      minLat: 26,
      maxLat: 44,
    },
    mediterranean: {
      label: 'Paul’s Mediterranean',
      minLon: 11.5,
      maxLon: 37.5,
      minLat: 31,
      maxLat: 42.5,
    },
  };

const JOURNEY_SHORT_TAGS: Record<string, string> = {
  abraham: 'Abraham · Genesis',
  jacob: 'Jacob · 10 Stops',
  joseph: 'Joseph · To Egypt',
  exodus: 'Moses · 19 Exodus Stops',
  joshua: 'Joshua · Entering Canaan',
  ruth: 'Ruth · Moab to Bethlehem',
  david: 'David · 11 Kingdom & Flight Stops',
  elijah: 'Elijah · 9 Prophetic Stops',
  jonah: 'Jonah · 4 Mission Stops',
  jesus: 'Jesus’ Ministry · Gospels',
  peter: 'Peter · 8 Apostolic Stops',
  'paul-1': 'Paul’s 1st · Acts 13–14',
  'paul-2': 'Paul’s 2nd · Acts 15–18',
  'paul-rome': 'Voyage to Rome · Acts 27–28',
};

const QUICK_FOCUS_PILLS: Array<{ key: string; label: string }> = [
  { key: 'all', label: 'All Sites' },
  { key: 'recjNRR60PAuFtjha', label: 'Moses (19 Stops)' },
  { key: 'reccdFYIq50NyxNej', label: 'Abraham' },
  { key: 'recsU2ZSdzBvDqzgI', label: 'Jacob' },
  { key: 'rechuDYJoK32gmrME', label: 'Joseph' },
  { key: 'recLuZtSmAO6erIsc', label: 'Joshua' },
  { key: 'ruth', label: 'Ruth' },
  { key: 'rec1ZMFtfbEvoGC73', label: 'David' },
  { key: 'recbHLkz06CSe3C4K', label: 'Elijah' },
  { key: 'recDDzG65U8UNAY4h', label: 'Jonah' },
  { key: 'recgkFqZovgbr3pAi', label: 'Jesus' },
  { key: 'recX9MMADoVI2CSP1', label: 'Peter' },
  { key: 'recgkzNX07a7kGFYL', label: 'Paul' },
];

const PERSON_ALIAS_TO_CANONICAL: Record<string, string> = {
  abraham: 'reccdFYIq50NyxNej',
  abram: 'reccdFYIq50NyxNej',
  jacob: 'recsU2ZSdzBvDqzgI',
  'jacob (israel)': 'recsU2ZSdzBvDqzgI',
  israel: 'recsU2ZSdzBvDqzgI',
  joseph: 'rechuDYJoK32gmrME',
  'joseph (son of jacob)': 'rechuDYJoK32gmrME',
  moses: 'recjNRR60PAuFtjha',
  exodus: 'recjNRR60PAuFtjha',
  joshua: 'recLuZtSmAO6erIsc',
  ruth: 'ruth',
  naomi: 'ruth',
  david: 'rec1ZMFtfbEvoGC73',
  elijah: 'recbHLkz06CSe3C4K',
  jonah: 'recDDzG65U8UNAY4h',
  jesus: 'recgkFqZovgbr3pAi',
  'jesus christ': 'recgkFqZovgbr3pAi',
  peter: 'recX9MMADoVI2CSP1',
  'simon peter': 'recX9MMADoVI2CSP1',
  paul: 'recgkzNX07a7kGFYL',
  'saul of tarsus': 'recgkzNX07a7kGFYL',
};

type StudyPersonEntry = (typeof peopleTimelineData.people)[number];

const PEOPLE_BY_ID = new Map<string, StudyPersonEntry>(
  peopleTimelineData.people.map((p) => [p.id, p]),
);

const PEOPLE_BY_NAME_LOWER = (() => {
  const map = new Map<string, StudyPersonEntry>();
  for (const p of peopleTimelineData.people) {
    const exact = p.name.trim().toLowerCase();
    if (!map.has(exact)) map.set(exact, p);
    const stripped = exact.replace(/\s*\([^)]*\)/g, '').trim();
    if (stripped && !map.has(stripped)) map.set(stripped, p);
  }
  return map;
})();

function normalizeFocusedPersonKey(
  raw: string | null | undefined,
): string | null {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || trimmed.toLowerCase() === 'all') return null;

  if (PEOPLE_BY_ID.has(trimmed)) return trimmed;

  const lower = trimmed.toLowerCase();
  const alias = PERSON_ALIAS_TO_CANONICAL[lower];
  if (alias) return alias;

  const byName = PEOPLE_BY_NAME_LOWER.get(lower);
  if (byName) return byName.id;

  const geoMatch = getPlacesForPerson(trimmed);
  if (geoMatch.personId && PEOPLE_BY_ID.has(geoMatch.personId)) {
    return geoMatch.personId;
  }

  if (getJourneysForPerson(trimmed).length > 0) {
    return lower;
  }

  return trimmed;
}

function readGeoSession(): Partial<GeoSessionState> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(GEO_FOCUS_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<GeoSessionState>;
  } catch {
    return null;
  }
}

function writeGeoSession(state: GeoSessionState): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(GEO_FOCUS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

function removeGeoSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(GEO_FOCUS_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

function confidenceTier(score: number): {
  label: string;
  badgeClass: string;
} {
  if (score >= 700) {
    return {
      label: 'High Confidence',
      badgeClass: geoStyles.confHigh ?? '',
    };
  }
  if (score >= 300) {
    return {
      label: 'Probable Identification',
      badgeClass: geoStyles.confProbable ?? '',
    };
  }
  return {
    label: 'Uncertain / Disputed',
    badgeClass: geoStyles.confCandidate ?? '',
  };
}

function waypointConfidenceMeta(confidence: IdentificationConfidence): {
  label: string;
  badgeClass: string;
} {
  if (confidence === 'high') {
    return { label: 'High Confidence', badgeClass: geoStyles.confHigh ?? '' };
  }
  if (confidence === 'probable') {
    return {
      label: 'Probable Site',
      badgeClass: geoStyles.confProbable ?? '',
    };
  }
  return {
    label: 'Candidate / Disputed',
    badgeClass: geoStyles.confCandidate ?? '',
  };
}

function travelMethodLabel(method: TravelMethod): string {
  if (method === 'sea') return 'By Sea';
  if (method === 'mixed') return 'Land & Sea';
  return 'By Foot';
}

function categoryBadgeLabel(category: BiblicalJourney['category']): string {
  if (category === 'old_testament') return 'Old Testament';
  if (category === 'gospel') return 'Gospels';
  return 'Acts of the Apostles';
}

function personPlaceRoleLabel(role: PersonPlaceRole): string {
  if (role === 'birthplace') return 'Birthplace';
  if (role === 'deathplace') return 'Death / Burial Place';
  return 'Biblical Site';
}

function formatPlainBookChapter(bookId: string, chapter: number): string {
  const book = getBook(bookId, 'catholic');
  const bookName = book?.names?.en || bookId;
  return `${bookName} ${chapter}`;
}

function getWaypointVerses(wp: JourneyWaypoint): JourneyScriptureRef[] {
  return wp.verses && wp.verses.length > 0 ? wp.verses : [wp.scriptureRef];
}

function findSnippetsForRefs(
  refs: ReadonlyArray<{
    readable: string;
    bookId?: string | undefined;
    chapter?: number | undefined;
    verse?: number | undefined;
    usx?: string | undefined;
  }>,
  maxItems = 3,
): Array<{ label: string; snippet: PilotVerseSnippet }> {
  const results: Array<{ label: string; snippet: PilotVerseSnippet }> = [];
  const seen = new Set<string>();

  for (const ref of refs) {
    let bookId = ref.bookId;
    let chapter = ref.chapter;
    let verse = ref.verse;

    if ((!bookId || !chapter || !verse) && ref.usx) {
      const [bookPart, chV] = ref.usx.split(/\s+/);
      if (bookPart && chV) {
        const [chStr, vsStr] = chV.split(':');
        bookId = bookPart;
        chapter = Number(chStr);
        verse = Number(vsStr);
      }
    }

    if (!bookId || !chapter || !verse) continue;
    const label = formatPlainVerseRef(ref);
    if (seen.has(label)) continue;

    const snippet = lookupPilotVerseSnippet(bookId, chapter, verse);
    if (snippet) {
      seen.add(label);
      results.push({ label, snippet });
      if (results.length >= maxItems) break;
    }
  }

  return results;
}

export default function GeographyPage() {
  const tStudy = useTranslations('studyPages');

  const defaultJerusalemId =
    geographyData.places.find((p) => p.name === 'Jerusalem')?.id ||
    geographyData.places[0]!.id;

  const peopleGeoStats = useMemo(() => getPeopleGeographyStats(), []);

  const allSelectablePeople = useMemo(() => {
    const items = peopleTimelineData.people.map((p) => {
      const journeys = getJourneysForPerson(p.id);
      const geo = getPlacesForPerson(p.id);
      const descriptor =
        journeys.length > 0
          ? `${journeys.length === 1 ? `${journeys[0]!.waypoints.length}-stop route` : `${journeys.length} routes`}`
          : geo.hasGeographicRecords
            ? `${geo.places.length} ${geo.places.length === 1 ? 'site' : 'sites'}`
            : 'No terrestrial site';
      return {
        key: p.id,
        name: p.name,
        verseCount: p.verseCount,
        descriptor,
        label: `${p.name} — ${descriptor} (${p.verseCount} refs)`,
      };
    });

    items.push({
      key: 'ruth',
      name: 'Ruth',
      verseCount: 12,
      descriptor: '3-stop route',
      label: 'Ruth — 3-stop route (Ruth 1–4)',
    });

    return items;
  }, []);

  const [activeTab, setActiveTab] = useState<GeographyTabId>('places');
  const [focusedPersonKey, setFocusedPersonKey] = useState<string | null>(null);
  const [personSearchQuery, setPersonSearchQuery] = useState('');

  // Places & Interactive Map state
  const [regionPreset, setRegionPreset] = useState<RegionPreset>('israel');
  const [placesFitTrigger, setPlacesFitTrigger] = useState(0);
  const [placesOverlayJourneyId, setPlacesOverlayJourneyId] =
    useState<string>('none');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showAllDirectory, setShowAllDirectory] = useState(false);
  const [selectedPlaceId, setSelectedPlaceId] =
    useState<string>(defaultJerusalemId);
  const [selectedFocusedPlaceId, setSelectedFocusedPlaceId] = useState<
    string | null
  >(null);

  // Biblical Journeys Explorer state
  const [selectedJourneyId, setSelectedJourneyId] = useState<string>(
    BIBLICAL_JOURNEYS[0]?.id ?? 'abraham',
  );
  const [activeWaypointIndex, setActiveWaypointIndex] = useState<number | null>(
    null,
  );
  const [journeyFitTrigger, setJourneyFitTrigger] = useState(0);
  const [isTourPlaying, setIsTourPlaying] = useState(false);

  const [hasHydratedSession, setHasHydratedSession] = useState(false);

  const syncStateFromUrlOrSession = useCallback(() => {
    if (typeof window === 'undefined') return;
    const qs = new URLSearchParams(window.location.search);
    const journeyParam = qs.get('journey')?.trim().toLowerCase();
    const personParam = qs.get('person')?.trim();
    const tabParam = qs.get('tab')?.trim().toLowerCase();

    if (journeyParam) {
      const matched = BIBLICAL_JOURNEYS.find((j) => j.id === journeyParam);
      if (matched) {
        const canonicalPerson = normalizeFocusedPersonKey(matched.figureKey);
        setActiveTab('journeys');
        setFocusedPersonKey(canonicalPerson);
        setSelectedJourneyId(matched.id);
        setActiveWaypointIndex(null);
        setSelectedFocusedPlaceId(null);
        setJourneyFitTrigger((n) => n + 1);
        setPlacesFitTrigger((n) => n + 1);
        setHasHydratedSession(true);
        return;
      }
    }

    if (personParam) {
      const normalizedKey = normalizeFocusedPersonKey(personParam);
      if (normalizedKey) {
        const journeys = getJourneysForPerson(normalizedKey);
        const geo = getPlacesForPerson(normalizedKey);
        setFocusedPersonKey(normalizedKey);
        setActiveWaypointIndex(null);

        if (journeys.length > 0) {
          setActiveTab('journeys');
          setSelectedJourneyId(journeys[0]!.id);
          setSelectedFocusedPlaceId(null);
        } else {
          setActiveTab('places');
          setSelectedFocusedPlaceId(
            geo.birthPlace?.placeId ?? geo.places[0]?.placeId ?? null,
          );
        }

        setPlacesFitTrigger((n) => n + 1);
        setJourneyFitTrigger((n) => n + 1);
        setHasHydratedSession(true);
        return;
      }
    }

    const saved = readGeoSession();
    if (saved) {
      const restoredPerson = normalizeFocusedPersonKey(saved.focusedPersonKey);
      setFocusedPersonKey(restoredPerson);

      if (saved.activeTab === 'places' || saved.activeTab === 'journeys') {
        setActiveTab(saved.activeTab);
      }

      if (
        saved.activeJourneyId &&
        BIBLICAL_JOURNEYS.some((j) => j.id === saved.activeJourneyId)
      ) {
        setSelectedJourneyId(saved.activeJourneyId);
      } else if (restoredPerson) {
        const firstForPerson = getJourneysForPerson(restoredPerson)[0];
        if (firstForPerson) setSelectedJourneyId(firstForPerson.id);
      }

      if (
        typeof saved.activeStopIndex === 'number' &&
        Number.isInteger(saved.activeStopIndex) &&
        saved.activeStopIndex >= 0
      ) {
        setActiveWaypointIndex(saved.activeStopIndex);
      } else {
        setActiveWaypointIndex(null);
      }

      if (
        saved.selectedPlaceId &&
        geographyData.places.some((p) => p.id === saved.selectedPlaceId)
      ) {
        setSelectedPlaceId(saved.selectedPlaceId);
      }

      setSelectedFocusedPlaceId(saved.selectedFocusedPlaceId ?? null);
    }

    if (tabParam === 'journeys') {
      setActiveTab('journeys');
    }

    setHasHydratedSession(true);
  }, []);

  // Hydrate session cache & URL deep-link on mount and bfcache pageshow
  useEffect(() => {
    syncStateFromUrlOrSession();
    window.addEventListener('pageshow', syncStateFromUrlOrSession);
    return () =>
      window.removeEventListener('pageshow', syncStateFromUrlOrSession);
  }, [syncStateFromUrlOrSession]);

  // Persist focus & active inspection into sessionStorage (lives until app/tab session closes)
  useEffect(() => {
    if (!hasHydratedSession) return;
    const defaultJourneyId = BIBLICAL_JOURNEYS[0]?.id ?? 'abraham';
    if (
      focusedPersonKey === null &&
      activeTab === 'places' &&
      activeWaypointIndex === null &&
      selectedPlaceId === defaultJerusalemId &&
      selectedJourneyId === defaultJourneyId &&
      selectedFocusedPlaceId === null
    ) {
      removeGeoSession();
      return;
    }
    writeGeoSession({
      focusedPersonKey,
      activeTab,
      activeJourneyId: selectedJourneyId,
      activeStopIndex: activeWaypointIndex,
      selectedPlaceId,
      selectedFocusedPlaceId,
    });
  }, [
    hasHydratedSession,
    focusedPersonKey,
    activeTab,
    selectedJourneyId,
    activeWaypointIndex,
    selectedPlaceId,
    selectedFocusedPlaceId,
    defaultJerusalemId,
  ]);

  const focusedStudyPerson = useMemo(
    () =>
      focusedPersonKey
        ? (PEOPLE_BY_ID.get(focusedPersonKey) ??
          PEOPLE_BY_NAME_LOWER.get(focusedPersonKey.toLowerCase()) ??
          null)
        : null,
    [focusedPersonKey],
  );

  const focusedJourneys = useMemo(
    () =>
      focusedPersonKey
        ? getJourneysForPerson(focusedPersonKey)
        : BIBLICAL_JOURNEYS,
    [focusedPersonKey],
  );

  const focusedPersonGeo = useMemo(
    () => (focusedPersonKey ? getPlacesForPerson(focusedPersonKey) : null),
    [focusedPersonKey],
  );

  const focusedPersonDisplayName = useMemo(() => {
    if (!focusedPersonKey) return 'All Sites';
    if (focusedStudyPerson) return focusedStudyPerson.name;
    if (focusedPersonKey === 'ruth') return 'Ruth';
    if (focusedPersonGeo?.personName) return focusedPersonGeo.personName;
    return focusedPersonKey;
  }, [focusedPersonKey, focusedStudyPerson, focusedPersonGeo]);

  const isFocusedMode = focusedPersonKey !== null;
  const hasFocusedCuratedJourneys = isFocusedMode && focusedJourneys.length > 0;
  const hasFocusedPlacesOnly =
    isFocusedMode &&
    focusedJourneys.length === 0 &&
    Boolean(focusedPersonGeo?.hasGeographicRecords);
  const isUnlocatedFocusedPerson =
    isFocusedMode &&
    focusedJourneys.length === 0 &&
    !focusedPersonGeo?.hasGeographicRecords;

  const matchingSelectablePeople = useMemo(() => {
    const q = personSearchQuery.trim().toLowerCase();
    if (!q) return [];
    return allSelectablePeople
      .filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.descriptor.toLowerCase().includes(q),
      )
      .slice(0, 14);
  }, [allSelectablePeople, personSearchQuery]);

  const bounds = REGION_BOUNDS[regionPreset];

  const placeTypes = useMemo(() => {
    const set = new Set<string>();
    for (const p of geographyData.places) {
      if (p.type) set.add(p.type);
    }
    return ['all', ...Array.from(set).slice(0, 6)];
  }, []);

  const filteredPlaces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return geographyData.places.filter((p) => {
      if (typeFilter !== 'all' && p.type !== typeFilter) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.modernName.toLowerCase().includes(q) &&
        !p.comment.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [searchQuery, typeFilter]);

  const focusedSelectedPlace = useMemo<PersonLinkedPlace | null>(() => {
    if (!hasFocusedPlacesOnly || !focusedPersonGeo) return null;
    return (
      focusedPersonGeo.places.find(
        (pl) => pl.placeId === selectedFocusedPlaceId,
      ) ??
      focusedPersonGeo.birthPlace ??
      focusedPersonGeo.places[0] ??
      null
    );
  }, [hasFocusedPlacesOnly, focusedPersonGeo, selectedFocusedPlaceId]);

  const visibleJourneys = focusedJourneys;

  const activeJourney = useMemo(
    () =>
      visibleJourneys.find((j) => j.id === selectedJourneyId) ??
      visibleJourneys[0] ??
      BIBLICAL_JOURNEYS[0]!,
    [visibleJourneys, selectedJourneyId],
  );

  const placesOverlayJourney = useMemo(() => {
    if (hasFocusedCuratedJourneys) {
      return activeJourney;
    }
    if (isFocusedMode) {
      return null;
    }
    return placesOverlayJourneyId === 'none'
      ? null
      : (BIBLICAL_JOURNEYS.find((j) => j.id === placesOverlayJourneyId) ??
          null);
  }, [
    hasFocusedCuratedJourneys,
    isFocusedMode,
    activeJourney,
    placesOverlayJourneyId,
  ]);

  const mapPlaces = useMemo<MapPlaceItem[]>(() => {
    // Keep any journey route cleanly focused without distracting OpenBible green/yellow/red dots
    if (placesOverlayJourney) {
      return [];
    }
    if (isFocusedMode) {
      if (hasFocusedCuratedJourneys || isUnlocatedFocusedPerson) {
        return [];
      }
      return (focusedPersonGeo?.places ?? []).map((pl) => ({
        id: pl.placeId,
        name: pl.name,
        modernName: pl.modernName,
        lat: pl.lat,
        lon: pl.lon,
        confidenceScore: pl.confidenceScore,
        roleLabel: personPlaceRoleLabel(pl.role),
        verseCount: pl.verseRefs.length,
        verses: pl.verseRefs.map((vr) => ({
          readable: formatPlainVerseRef(vr),
          bookId: vr.bookId,
          chapter: vr.chapter,
          verse: vr.verse,
        })),
      }));
    }

    return filteredPlaces.map((p) => ({
      id: p.id,
      name: p.name,
      modernName: p.modernName,
      lat: p.lat,
      lon: p.lon,
      confidenceScore: p.confidenceScore,
      type: p.type,
      verseCount: p.verseCount,
      altIdentifications: p.altIdentifications,
      comment: p.comment,
      verses: p.verses.map((v) => ({
        readable: formatPlainVerseRef(v),
        usx: v.usx,
      })),
    }));
  }, [
    placesOverlayJourney,
    isFocusedMode,
    hasFocusedCuratedJourneys,
    isUnlocatedFocusedPerson,
    focusedPersonGeo,
    filteredPlaces,
  ]);

  const selectedPlace = useMemo(
    () =>
      geographyData.places.find((p) => p.id === selectedPlaceId) ||
      filteredPlaces[0] ||
      geographyData.places[0]!,
    [selectedPlaceId, filteredPlaces],
  );

  const journeyLegs = useMemo(
    () => getJourneyDirections(activeJourney),
    [activeJourney],
  );

  const totalDistanceKm = useMemo(
    () => getJourneyTotalDistanceKm(activeJourney),
    [activeJourney],
  );

  const placesDefaultTileLayer: MapTileLayerId = useMemo(() => {
    if (
      placesOverlayJourney &&
      placesOverlayJourney.category !== 'old_testament'
    ) {
      return 'roman';
    }
    return 'ancient';
  }, [placesOverlayJourney]);

  const journeysDefaultTileLayer: MapTileLayerId = useMemo(
    () => (activeJourney.category === 'old_testament' ? 'ancient' : 'roman'),
    [activeJourney.category],
  );

  const handleSelectRegion = useCallback((preset: RegionPreset) => {
    setPlacesOverlayJourneyId('none');
    setRegionPreset(preset);
    setPlacesFitTrigger((n) => n + 1);
  }, []);

  const handleSelectPlace = useCallback(
    (id: string) => {
      if (hasFocusedPlacesOnly) {
        setSelectedFocusedPlaceId(id);
      } else {
        setSelectedPlaceId(id);
      }
    },
    [hasFocusedPlacesOnly],
  );

  const handleSelectFocusPerson = useCallback((rawKey: string | null) => {
    setIsTourPlaying(false);
    setActiveWaypointIndex(null);

    const normalizedKey = normalizeFocusedPersonKey(rawKey);
    if (!normalizedKey) {
      setFocusedPersonKey(null);
      setSelectedFocusedPlaceId(null);
      setPlacesOverlayJourneyId('none');
      removeGeoSession();
      setPlacesFitTrigger((n) => n + 1);
      setJourneyFitTrigger((n) => n + 1);
      return;
    }

    const journeys = getJourneysForPerson(normalizedKey);
    const geo = getPlacesForPerson(normalizedKey);

    setFocusedPersonKey(normalizedKey);
    setPersonSearchQuery('');

    if (journeys.length > 0) {
      setSelectedJourneyId(journeys[0]!.id);
      setSelectedFocusedPlaceId(null);
      setActiveTab('journeys');
    } else {
      setSelectedFocusedPlaceId(
        geo.birthPlace?.placeId ?? geo.places[0]?.placeId ?? null,
      );
      setActiveTab('places');
    }

    setPlacesFitTrigger((n) => n + 1);
    setJourneyFitTrigger((n) => n + 1);
  }, []);

  const handleClearFocus = useCallback(() => {
    handleSelectFocusPerson(null);
  }, [handleSelectFocusPerson]);

  const handleSelectJourney = useCallback((journeyId: string) => {
    setIsTourPlaying(false);
    setSelectedJourneyId(journeyId);
    setActiveWaypointIndex(null);
    setJourneyFitTrigger((n) => n + 1);
  }, []);

  const fullscreenJourneyOptions = useMemo(
    () =>
      BIBLICAL_JOURNEYS.map((j) => ({
        id: j.id,
        title: j.title,
        figureLabel: JOURNEY_SHORT_TAGS[j.id] ?? j.title,
        routeColor: j.routeColor,
      })),
    [],
  );

  const allSearchablePlaces = useMemo<MapPlaceItem[]>(
    () =>
      geographyData.places.map((p) => ({
        id: p.id,
        name: p.name,
        modernName: p.modernName,
        lat: p.lat,
        lon: p.lon,
        confidenceScore: p.confidenceScore,
        type: p.type,
        verseCount: p.verseCount,
        altIdentifications: p.altIdentifications,
        comment: p.comment,
        verses: p.verses.map((v) => ({
          readable: formatPlainVerseRef(v),
          usx: v.usx,
        })),
      })),
    [],
  );

  const handleSelectMapJourneyFromFullscreen = useCallback(
    (journeyId: string) => {
      setIsTourPlaying(false);
      setActiveWaypointIndex(null);

      if (journeyId === 'none') {
        setFocusedPersonKey(null);
        setSelectedFocusedPlaceId(null);
        setPlacesOverlayJourneyId('none');
        removeGeoSession();
        setActiveTab('places');
        setPlacesFitTrigger((n) => n + 1);
        return;
      }

      const chosen = BIBLICAL_JOURNEYS.find((j) => j.id === journeyId);
      if (!chosen) return;

      setSelectedJourneyId(chosen.id);
      if (isFocusedMode) {
        setFocusedPersonKey(chosen.figureKey);
        setJourneyFitTrigger((n) => n + 1);
      } else if (activeTab === 'places') {
        setPlacesOverlayJourneyId(chosen.id);
        setPlacesFitTrigger((n) => n + 1);
      } else {
        setJourneyFitTrigger((n) => n + 1);
      }
    },
    [isFocusedMode, activeTab],
  );

  const handleSelectWaypoint = useCallback((index: number) => {
    setIsTourPlaying(false);
    setActiveWaypointIndex(index);
  }, []);

  const handlePrevStop = useCallback(() => {
    setIsTourPlaying(false);
    setActiveWaypointIndex((prev) => {
      if (prev === null) return 0;
      return Math.max(0, prev - 1);
    });
  }, []);

  const handleNextStop = useCallback(() => {
    setIsTourPlaying(false);
    const maxIdx = activeJourney.waypoints.length - 1;
    setActiveWaypointIndex((prev) => {
      if (prev === null) return 0;
      return Math.min(maxIdx, prev + 1);
    });
  }, [activeJourney.waypoints.length]);

  const handleResetRoute = useCallback(() => {
    setIsTourPlaying(false);
    setActiveWaypointIndex(null);
    setPlacesFitTrigger((n) => n + 1);
    setJourneyFitTrigger((n) => n + 1);
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (isTourPlaying) {
      setIsTourPlaying(false);
      return;
    }
    const maxIdx = activeJourney.waypoints.length - 1;
    if (activeWaypointIndex === null || activeWaypointIndex >= maxIdx) {
      setActiveWaypointIndex(0);
    }
    setIsTourPlaying(true);
  }, [isTourPlaying, activeWaypointIndex, activeJourney.waypoints.length]);

  useEffect(() => {
    if (!isTourPlaying) return;
    const maxIdx = activeJourney.waypoints.length - 1;
    if (activeWaypointIndex !== null && activeWaypointIndex >= maxIdx) {
      setIsTourPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveWaypointIndex((prev) => {
        if (prev === null) return 0;
        return Math.min(prev + 1, maxIdx);
      });
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [isTourPlaying, activeWaypointIndex, activeJourney]);

  const displayedDirectoryPlaces = useMemo(
    () => (showAllDirectory ? filteredPlaces : filteredPlaces.slice(0, 36)),
    [filteredPlaces, showAllDirectory],
  );

  const selectedPlaceTier = selectedPlace
    ? confidenceTier(selectedPlace.confidenceScore)
    : null;

  const selectedPlaceSnippets = useMemo(
    () => (selectedPlace ? findSnippetsForRefs(selectedPlace.verses, 2) : []),
    [selectedPlace],
  );

  const focusedPlaceSnippets = useMemo(
    () =>
      focusedSelectedPlace
        ? findSnippetsForRefs(focusedSelectedPlace.verseRefs, 2)
        : [],
    [focusedSelectedPlace],
  );

  const activeStop =
    activeWaypointIndex !== null
      ? (activeJourney.waypoints[activeWaypointIndex] ?? null)
      : null;
  const activeOutgoingLeg =
    activeWaypointIndex !== null
      ? (journeyLegs[activeWaypointIndex] ?? null)
      : null;
  const activeIncomingLeg =
    activeWaypointIndex !== null && activeWaypointIndex > 0
      ? (journeyLegs[activeWaypointIndex - 1] ?? null)
      : null;

  const activeStopBundledSnippets = useMemo(() => {
    if (!activeStop) return [];
    return findSnippetsForRefs(getWaypointVerses(activeStop), 4);
  }, [activeStop]);

  const showJourneysTab = !isFocusedMode || hasFocusedCuratedJourneys;

  useEffect(() => {
    if (!showJourneysTab && activeTab === 'journeys') {
      setActiveTab('places');
    }
  }, [showJourneysTab, activeTab]);

  const tabItems = [
    {
      id: 'places' as const,
      label: hasFocusedCuratedJourneys
        ? `${focusedPersonDisplayName} Stops Map (${activeJourney.waypoints.length})`
        : hasFocusedPlacesOnly
          ? `${focusedPersonDisplayName} Places (${focusedPersonGeo?.places.length ?? 0})`
          : isUnlocatedFocusedPerson
            ? `${focusedPersonDisplayName} (0 Terrestrial Sites)`
            : `Interactive Map & Places (${filteredPlaces.length})`,
    },
    ...(showJourneysTab
      ? [
          {
            id: 'journeys' as const,
            label: isFocusedMode
              ? `${focusedPersonDisplayName} Route & Directions`
              : `Biblical Journeys (${BIBLICAL_JOURNEYS.length})`,
          },
        ]
      : []),
  ];

  const handleTabKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    let nextIdx: number | undefined;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (idx + 1) % tabItems.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (idx - 1 + tabItems.length) % tabItems.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = tabItems.length - 1;
    }
    if (nextIdx !== undefined) {
      e.preventDefault();
      const target = tabItems[nextIdx];
      if (target) {
        setActiveTab(target.id);
        document.getElementById(`tab-${target.id}`)?.focus();
      }
    }
  };

  const renderPlainRefBadges = (
    refs: ReadonlyArray<MapScriptureRef>,
    keyPrefix: string,
  ) => (
    <div className={geoStyles.versePillsWrap}>
      {refs.map((ref, idx) => {
        const plain = formatPlainVerseRef(ref);
        return (
          <span
            key={`${keyPrefix}-${plain}-${idx}`}
            className={geoStyles.verseCitationBadge}
          >
            {plain}
          </span>
        );
      })}
    </div>
  );

  const renderActiveStopVersePanel = (stop: JourneyWaypoint) => (
    <div className={geoStyles.activeSpotlightBox}>
      <div className={geoStyles.inspectorHeader}>
        <div>
          <span className={styles.featureCardTitle}>
            Stop {stop.order}: {stop.placeName}
          </span>
          <div className={styles.featureMeta}>
            {stop.modernName} · {travelMethodLabel(stop.travelMethod)} ·{' '}
            {stop.lat.toFixed(3)}° N, {stop.lon.toFixed(3)}° E
          </div>
        </div>
        <span
          className={`${geoStyles.confBadge} ${
            waypointConfidenceMeta(stop.confidence).badgeClass
          }`}
        >
          {waypointConfidenceMeta(stop.confidence).label}
        </span>
      </div>

      <p className={styles.featureDesc} style={{ marginTop: 0 }}>
        {stop.narrative}
      </p>

      {renderPlainRefBadges(getWaypointVerses(stop), `spotlight-${stop.id}`)}

      {activeStopBundledSnippets.map(({ label, snippet }) => (
        <blockquote
          key={`spotlight-quote-${stop.id}-${label}`}
          className={geoStyles.scriptureQuoteBox}
        >
          <span className={geoStyles.scriptureQuoteMeta}>
            {label} · World English Bible ({snippet.editionCode})
          </span>
          “{snippet.text}”
        </blockquote>
      ))}
    </div>
  );

  const placesContent = (
    <div className={geoStyles.pageStack}>
      {/* Historical Antiquity Map */}
      <div className={styles.featurePanel}>
        <div className={geoStyles.panelHeader}>
          <div className={geoStyles.panelTitleWrap}>
            <h3
              className={`${styles.featurePanelTitle} ${geoStyles.panelTitle}`}
            >
              {hasFocusedCuratedJourneys
                ? `${focusedPersonDisplayName} Focus Map (${activeJourney.waypoints.length} Stops)`
                : hasFocusedPlacesOnly
                  ? `${focusedPersonDisplayName} Biblical Places (${focusedPersonGeo?.places.length ?? 0} Sites)`
                  : isUnlocatedFocusedPerson
                    ? `${focusedPersonDisplayName} — Geographic Record`
                    : `Biblical Antiquity Atlas (${geographyData.totalSourcePlaces} Ancient Sites Tracked)`}
            </h3>
            <p
              className={`${styles.featurePanelDesc} ${geoStyles.panelSubtitle}`}
            >
              {hasFocusedCuratedJourneys
                ? `Unrelated locations are hidden for this session. Showing only ${activeJourney.title} stops, directional arrows, and Scripture references.`
                : hasFocusedPlacesOnly
                  ? `Unrelated locations are hidden for this session. Showing only verified OpenBible/Theographic places linked to ${focusedPersonDisplayName}.`
                  : isUnlocatedFocusedPerson
                    ? `Unrelated locations are hidden for this session. No geocoded terrestrial site is assigned to ${focusedPersonDisplayName}.`
                    : 'Ancient World Atlas, 1st-century Roman Era, Earth Relief, and Satellite layers powered by OpenBible.info (CC BY 4.0) with archaeological confidence scores.'}
            </p>
          </div>

          {!isFocusedMode && (
            <div
              className={geoStyles.pillGroup}
              role="group"
              aria-label="Map region presets"
            >
              {(Object.keys(REGION_BOUNDS) as RegionPreset[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`${styles.tab} ${geoStyles.pillBtn} ${
                    regionPreset === key && !placesOverlayJourney
                      ? styles.tabActive
                      : ''
                  }`}
                  onClick={() => handleSelectRegion(key)}
                >
                  {REGION_BOUNDS[key].label}
                </button>
              ))}
            </div>
          )}
        </div>

        {!isFocusedMode && (
          <div className={geoStyles.overlayControlRow}>
            <label className={geoStyles.overlayToggleLabel}>
              <span>Journey Overlay:</span>
              <select
                className={geoStyles.overlaySelect}
                value={placesOverlayJourneyId}
                onChange={(e) => {
                  setPlacesOverlayJourneyId(e.target.value);
                  setPlacesFitTrigger((n) => n + 1);
                }}
                aria-label="Overlay biblical journey route on places map"
              >
                <option value="none">None (Places Focus)</option>
                {BIBLICAL_JOURNEYS.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                  </option>
                ))}
              </select>
            </label>
            <span className={geoStyles.overlayMetaHint}>
              {mapPlaces.length} filtered sites plotted · Pan, zoom, or click
              any marker
            </span>
          </div>
        )}

        {isUnlocatedFocusedPerson ? (
          <div className={geoStyles.unlocatedNoticeBox} role="status">
            <strong>
              No geocoded terrestrial location for {focusedPersonDisplayName}
            </strong>
            <span>
              {focusedPersonGeo?.note ||
                'No geocoded terrestrial location is confirmed for this biblical figure in OpenBible.info or Theographic records.'}
            </span>
            <button
              type="button"
              className={geoStyles.tourBtn}
              onClick={handleClearFocus}
            >
              Show All Sites
            </button>
          </div>
        ) : (
          <DynamicBibleMap
            places={mapPlaces}
            selectedPlaceId={
              hasFocusedPlacesOnly
                ? (focusedSelectedPlace?.placeId ?? null)
                : isFocusedMode
                  ? null
                  : (selectedPlace?.id ?? null)
            }
            onSelectPlace={handleSelectPlace}
            regionBounds={isFocusedMode ? undefined : bounds}
            activeJourney={placesOverlayJourney}
            activeWaypointIndex={
              hasFocusedCuratedJourneys ? activeWaypointIndex : null
            }
            onSelectWaypoint={
              hasFocusedCuratedJourneys ? handleSelectWaypoint : undefined
            }
            defaultTileLayer={placesDefaultTileLayer}
            fitTrigger={placesFitTrigger}
            searchablePlaces={allSearchablePlaces}
            searchableJourneys={BIBLICAL_JOURNEYS}
            journeyOptions={fullscreenJourneyOptions}
            onSelectJourneyOption={handleSelectMapJourneyFromFullscreen}
            ariaLabel={
              isFocusedMode
                ? `Focused antiquity map for ${focusedPersonDisplayName}`
                : `Interactive biblical antiquity map showing ${mapPlaces.length} ancient sites in ${
                    placesOverlayJourney
                      ? placesOverlayJourney.title
                      : bounds.label
                  }`
            }
          />
        )}

        {/* Selected Place Inspector in All Sites Mode */}
        {!isFocusedMode && selectedPlace && selectedPlaceTier && (
          <div
            className={`${styles.featureCard} ${styles.featureCardActive} ${geoStyles.inspectorCard}`}
          >
            <div className={geoStyles.inspectorHeader}>
              <div>
                <span
                  className={`${styles.featureCardTitle} ${geoStyles.inspectorTitle}`}
                >
                  {selectedPlace.name}
                </span>
                <div className={styles.featureMeta}>
                  Modern Identification:{' '}
                  <strong>
                    {selectedPlace.modernName || 'Various candidates'}
                  </strong>{' '}
                  · Coordinates: {selectedPlace.lat}° N, {selectedPlace.lon}° E
                </div>
              </div>
              <div className={geoStyles.inspectorBadges}>
                <span
                  className={`${geoStyles.confBadge} ${selectedPlaceTier.badgeClass}`}
                >
                  {selectedPlaceTier.label} (Score{' '}
                  {selectedPlace.confidenceScore})
                </span>
                {selectedPlace.altIdentifications > 1 && (
                  <span className={styles.featureBadge}>
                    {selectedPlace.altIdentifications} candidate sites
                  </span>
                )}
              </div>
            </div>

            {selectedPlace.comment && (
              <div className={styles.featureDesc}>{selectedPlace.comment}</div>
            )}

            <div className={geoStyles.verseLinksRow}>
              {renderPlainRefBadges(
                selectedPlace.verses,
                `inspector-${selectedPlace.id}`,
              )}
            </div>

            {selectedPlaceSnippets.map(({ label, snippet }) => (
              <blockquote
                key={`place-quote-${selectedPlace.id}-${label}`}
                className={geoStyles.scriptureQuoteBox}
              >
                <span className={geoStyles.scriptureQuoteMeta}>
                  {label} · World English Bible ({snippet.editionCode})
                </span>
                “{snippet.text}”
              </blockquote>
            ))}
          </div>
        )}

        {/* Selected Place Inspector for Non-Journey Focused Person (e.g. Esther, Solomon, Daniel) */}
        {hasFocusedPlacesOnly && focusedSelectedPlace && (
          <div
            className={`${styles.featureCard} ${styles.featureCardActive} ${geoStyles.inspectorCard}`}
          >
            <div className={geoStyles.inspectorHeader}>
              <div>
                <span
                  className={`${styles.featureCardTitle} ${geoStyles.inspectorTitle}`}
                >
                  {focusedSelectedPlace.name}
                </span>
                <div className={styles.featureMeta}>
                  Modern Identification:{' '}
                  <strong>
                    {focusedSelectedPlace.modernName || 'Various candidates'}
                  </strong>{' '}
                  · Coordinates: {focusedSelectedPlace.lat.toFixed(3)}° N,{' '}
                  {focusedSelectedPlace.lon.toFixed(3)}° E
                </div>
              </div>
              <div className={geoStyles.inspectorBadges}>
                <span className={styles.featureBadge}>
                  {personPlaceRoleLabel(focusedSelectedPlace.role)}
                </span>
                <span
                  className={`${geoStyles.confBadge} ${
                    confidenceTier(focusedSelectedPlace.confidenceScore)
                      .badgeClass
                  }`}
                >
                  {confidenceTier(focusedSelectedPlace.confidenceScore).label}{' '}
                  (Score {focusedSelectedPlace.confidenceScore})
                </span>
              </div>
            </div>

            <div className={geoStyles.verseLinksRow}>
              {renderPlainRefBadges(
                focusedSelectedPlace.verseRefs,
                `person-place-${focusedSelectedPlace.placeId}`,
              )}
            </div>

            {focusedPlaceSnippets.map(({ label, snippet }) => (
              <blockquote
                key={`person-quote-${focusedSelectedPlace.placeId}-${label}`}
                className={geoStyles.scriptureQuoteBox}
              >
                <span className={geoStyles.scriptureQuoteMeta}>
                  {label} · World English Bible ({snippet.editionCode})
                </span>
                “{snippet.text}”
              </blockquote>
            ))}
          </div>
        )}

        {/* Active Stop Inspector when Curated Journey Figure Focus is active */}
        {hasFocusedCuratedJourneys &&
          activeStop &&
          renderActiveStopVersePanel(activeStop)}
      </div>

      {/* Directory Grid */}
      {hasFocusedCuratedJourneys ? (
        <div className={styles.featurePanel}>
          <div className={geoStyles.panelHeader}>
            <div className={geoStyles.panelTitleWrap}>
              <h3
                className={`${styles.featurePanelTitle} ${geoStyles.panelTitle}`}
              >
                {activeJourney.title} — All {activeJourney.waypoints.length}{' '}
                Stops
              </h3>
              <p
                className={`${styles.featurePanelDesc} ${geoStyles.panelSubtitle}`}
              >
                Showing only {focusedPersonDisplayName} route stops for this
                browser session. Click any stop card to focus it on the map.
              </p>
            </div>
            <button
              type="button"
              className={geoStyles.tourBtn}
              onClick={handleClearFocus}
            >
              Show All Sites
            </button>
          </div>

          <div className={geoStyles.placesGrid}>
            {activeJourney.waypoints.map((wp, index) => {
              const conf = waypointConfidenceMeta(wp.confidence);
              const snippets = findSnippetsForRefs(getWaypointVerses(wp), 1);
              return (
                <article
                  key={wp.id}
                  onClick={() => handleSelectWaypoint(index)}
                  className={`${styles.featureCard} ${geoStyles.placeCard} ${
                    activeWaypointIndex === index
                      ? styles.featureCardActive
                      : ''
                  }`}
                >
                  <div className={geoStyles.placeCardHeader}>
                    <button
                      type="button"
                      className={geoStyles.stopSelectBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectWaypoint(index);
                      }}
                    >
                      <span
                        className={`${geoStyles.stopOrderBadge} ${
                          wp.role === 'start'
                            ? geoStyles.roleStart
                            : wp.role === 'destination'
                              ? geoStyles.roleDestination
                              : geoStyles.roleStop
                        }`}
                      >
                        {wp.role === 'start'
                          ? 'START'
                          : wp.role === 'destination'
                            ? 'END'
                            : `STOP ${wp.order}`}
                      </span>
                      <span className={styles.featureCardTitle}>
                        {wp.placeName}
                      </span>
                    </button>
                  </div>
                  <div className={styles.featureMeta}>
                    {wp.modernName} · {wp.lat.toFixed(3)}° N,{' '}
                    {wp.lon.toFixed(3)}° E
                  </div>
                  <div
                    className={geoStyles.inspectorBadges}
                    style={{ marginTop: 6 }}
                  >
                    <span
                      className={`${geoStyles.confBadge} ${conf.badgeClass}`}
                    >
                      {conf.label}
                    </span>
                  </div>
                  <p className={styles.featureDesc}>{wp.narrative}</p>
                  {snippets[0] && (
                    <blockquote className={geoStyles.scriptureQuoteBox}>
                      <span className={geoStyles.scriptureQuoteMeta}>
                        {snippets[0].label} · World English Bible (
                        {snippets[0].snippet.editionCode})
                      </span>
                      “{snippets[0].snippet.text}”
                    </blockquote>
                  )}
                  <div style={{ marginTop: 8 }}>
                    {renderPlainRefBadges(
                      getWaypointVerses(wp),
                      `focused-dir-${wp.id}`,
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : hasFocusedPlacesOnly && focusedPersonGeo ? (
        <div className={styles.featurePanel}>
          <div className={geoStyles.panelHeader}>
            <div className={geoStyles.panelTitleWrap}>
              <h3
                className={`${styles.featurePanelTitle} ${geoStyles.panelTitle}`}
              >
                {focusedPersonDisplayName} — {focusedPersonGeo.places.length}{' '}
                Linked Biblical{' '}
                {focusedPersonGeo.places.length === 1 ? 'Place' : 'Places'}
              </h3>
              <p
                className={`${styles.featurePanelDesc} ${geoStyles.panelSubtitle}`}
              >
                All unrelated sites are hidden for this session. Click a place
                card to highlight it on the map.
              </p>
            </div>
            <button
              type="button"
              className={geoStyles.tourBtn}
              onClick={handleClearFocus}
            >
              Show All Sites
            </button>
          </div>

          <div className={geoStyles.placesGrid}>
            {focusedPersonGeo.places.map((pl) => {
              const tier = confidenceTier(pl.confidenceScore);
              const snippets = findSnippetsForRefs(pl.verseRefs, 1);
              return (
                <article
                  key={pl.placeId}
                  onClick={() => handleSelectPlace(pl.placeId)}
                  className={`${styles.featureCard} ${geoStyles.placeCard} ${
                    focusedSelectedPlace?.placeId === pl.placeId
                      ? styles.featureCardActive
                      : ''
                  }`}
                >
                  <div className={geoStyles.placeCardHeader}>
                    <button
                      type="button"
                      className={geoStyles.stopSelectBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectPlace(pl.placeId);
                      }}
                    >
                      <span className={styles.featureCardTitle}>{pl.name}</span>
                    </button>
                    <span className={styles.featureBadge}>
                      {personPlaceRoleLabel(pl.role)}
                    </span>
                  </div>
                  <div className={styles.featureMeta}>
                    {pl.modernName} · {pl.lat.toFixed(3)}° N,{' '}
                    {pl.lon.toFixed(3)}° E
                  </div>
                  <div
                    className={geoStyles.inspectorBadges}
                    style={{ marginTop: 6 }}
                  >
                    <span
                      className={`${geoStyles.confBadge} ${tier.badgeClass}`}
                    >
                      {tier.label}
                    </span>
                  </div>
                  {snippets[0] && (
                    <blockquote className={geoStyles.scriptureQuoteBox}>
                      <span className={geoStyles.scriptureQuoteMeta}>
                        {snippets[0].label} · World English Bible (
                        {snippets[0].snippet.editionCode})
                      </span>
                      “{snippets[0].snippet.text}”
                    </blockquote>
                  )}
                  <div style={{ marginTop: 8 }}>
                    {renderPlainRefBadges(
                      pl.verseRefs,
                      `person-card-${pl.placeId}`,
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <p className={geoStyles.attributionNote}>
            {PEOPLE_GEOGRAPHY_ATTRIBUTION}
          </p>
        </div>
      ) : !isFocusedMode ? (
        <div className={styles.featurePanel}>
          <div className={geoStyles.filterControls}>
            <input
              type="search"
              className={`${styles.searchInput} ${geoStyles.searchInputField}`}
              placeholder="Filter ancient or modern places..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowAllDirectory(false);
              }}
              aria-label="Filter biblical places"
            />
            <div className={geoStyles.pillGroup}>
              {placeTypes.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`${styles.tab} ${geoStyles.pillBtn} ${
                    typeFilter === t ? styles.tabActive : ''
                  }`}
                  onClick={() => {
                    setTypeFilter(t);
                    setShowAllDirectory(false);
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className={geoStyles.placesGrid}>
            {displayedDirectoryPlaces.map((place) => {
              const tier = confidenceTier(place.confidenceScore);
              return (
                <article
                  key={place.id}
                  onClick={() => handleSelectPlace(place.id)}
                  className={`${styles.featureCard} ${geoStyles.placeCard} ${
                    selectedPlace?.id === place.id
                      ? styles.featureCardActive
                      : ''
                  }`}
                >
                  <div className={geoStyles.placeCardHeader}>
                    <button
                      type="button"
                      className={geoStyles.stopSelectBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectPlace(place.id);
                      }}
                    >
                      <span className={styles.featureCardTitle}>
                        {place.name}
                      </span>
                    </button>
                    <span className={styles.featureBadge}>{place.type}</span>
                  </div>
                  <div className={styles.featureMeta}>
                    {place.modernName} · {place.lat}°, {place.lon}° ·{' '}
                    {place.verseCount} refs
                  </div>
                  <div className={styles.featureDesc}>
                    <span
                      className={`${geoStyles.confBadge} ${tier.badgeClass}`}
                    >
                      {tier.label}
                    </span>
                    {place.comment ? ` — ${place.comment}` : ''}
                  </div>
                  {place.verses.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      {renderPlainRefBadges(
                        place.verses.slice(0, 3),
                        `dir-${place.id}`,
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {filteredPlaces.length > 36 && (
            <div className={geoStyles.showMoreRow}>
              <span className={geoStyles.overlayMetaHint}>
                Showing {displayedDirectoryPlaces.length} of{' '}
                {filteredPlaces.length} matching sites
              </span>
              <button
                type="button"
                className={geoStyles.tourBtn}
                onClick={() => setShowAllDirectory((prev) => !prev)}
              >
                {showAllDirectory
                  ? 'Show Top 36 Sites'
                  : `Show All ${filteredPlaces.length} Sites`}
              </button>
            </div>
          )}

          <p className={geoStyles.attributionNote}>
            {geographyData.attribution}
          </p>
        </div>
      ) : null}
    </div>
  );

  const journeysContent = (
    <div className={geoStyles.pageStack}>
      {isFocusedMode && !hasFocusedCuratedJourneys ? (
        <div className={styles.featurePanel}>
          <div className={geoStyles.panelHeader}>
            <div className={geoStyles.panelTitleWrap}>
              <h3
                className={`${styles.featurePanelTitle} ${geoStyles.panelTitle}`}
              >
                {focusedPersonDisplayName} — Geographic Sites &amp; Scripture
                Citations
              </h3>
              <p
                className={`${styles.featurePanelDesc} ${geoStyles.panelSubtitle}`}
              >
                {hasFocusedPlacesOnly
                  ? `${focusedPersonDisplayName} has ${focusedPersonGeo?.places.length ?? 0} verified biblical places plotted on the Places Map tab and no multi-stop curated travel route.`
                  : focusedPersonGeo?.note ||
                    `No geocoded terrestrial location is confirmed for ${focusedPersonDisplayName}.`}
              </p>
            </div>
            <div className={geoStyles.pillGroup}>
              {hasFocusedPlacesOnly && (
                <button
                  type="button"
                  className={`${geoStyles.tourBtn} ${geoStyles.tourBtnPrimary}`}
                  onClick={() => setActiveTab('places')}
                >
                  View {focusedPersonDisplayName} Places Map
                </button>
              )}
              <button
                type="button"
                className={geoStyles.tourBtn}
                onClick={handleClearFocus}
              >
                Show All Sites
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.featurePanel}>
          <div className={geoStyles.panelHeader}>
            <div className={geoStyles.panelTitleWrap}>
              <h3
                className={`${styles.featurePanelTitle} ${geoStyles.panelTitle}`}
              >
                Interactive Biblical Journeys &amp; Direction Explorer
              </h3>
              <p
                className={`${styles.featurePanelDesc} ${geoStyles.panelSubtitle}`}
              >
                Follow Scripture’s major journeys across Ancient World &amp;
                Roman-era maps with compass bearings, distances, verse
                citations, and honest scholarly notes.
              </p>
            </div>
          </div>

          {/* Route Selector Pills */}
          <div
            className={geoStyles.journeySelectorGrid}
            role="group"
            aria-label="Select a biblical journey"
          >
            {visibleJourneys.map((journey) => {
              const isSelected = journey.id === activeJourney.id;
              const totalKm = getJourneyTotalDistanceKm(journey);
              return (
                <button
                  key={journey.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`${geoStyles.journeyPillCard} ${
                    isSelected ? geoStyles.journeyPillCardActive : ''
                  }`}
                  onClick={() => handleSelectJourney(journey.id)}
                >
                  <span className={geoStyles.journeyPillTop}>
                    <span
                      className={geoStyles.journeyColorDot}
                      style={{ backgroundColor: journey.routeColor }}
                      aria-hidden="true"
                    />
                    <span className={geoStyles.journeyEraLabel}>
                      {JOURNEY_SHORT_TAGS[journey.id] ?? journey.eraLabel}
                    </span>
                  </span>
                  <span className={geoStyles.journeyPillTitle}>
                    {journey.title}
                  </span>
                  <span className={styles.featureMeta}>
                    {journey.waypoints.length} stops · ~
                    {totalKm.toLocaleString()} km
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Journey Summary + Honest Uncertainty Banner */}
          <div className={geoStyles.journeySummaryBox}>
            <div className={geoStyles.journeyMetaBar}>
              <div>
                <h4 className={geoStyles.journeyOverviewTitle}>
                  {activeJourney.title}
                </h4>
                <div className={styles.featureMeta}>
                  {activeJourney.eraLabel}
                </div>
              </div>
              <div className={geoStyles.journeyMetaBadges}>
                <span className={styles.featureBadge}>
                  {categoryBadgeLabel(activeJourney.category)}
                </span>
                <span className={styles.featureBadge}>
                  {activeJourney.waypoints.length} stops · ~
                  {totalDistanceKm.toLocaleString()} km
                </span>
                <span className={geoStyles.verseCitationBadge}>
                  {formatPlainBookChapter(
                    activeJourney.scriptureBookId,
                    activeJourney.scriptureChapter,
                  )}
                </span>
                {!isFocusedMode && (
                  <button
                    type="button"
                    className={geoStyles.tourBtn}
                    onClick={() =>
                      handleSelectFocusPerson(activeJourney.figureKey)
                    }
                  >
                    Focus Only This Figure
                  </button>
                )}
              </div>
            </div>

            <p className={geoStyles.journeyOverviewText}>
              {activeJourney.overviewSummary}
            </p>

            {activeJourney.uncertaintyNote && (
              <div className={geoStyles.uncertaintyBanner} role="note">
                <strong>Scholarly &amp; Archaeological Note:</strong>{' '}
                {activeJourney.uncertaintyNote}
              </div>
            )}
          </div>

          {/* Historical Interactive Leaflet Route Map with Arrows & Plain Verse Popups */}
          <DynamicBibleMap
            places={[]}
            activeJourney={activeJourney}
            activeWaypointIndex={activeWaypointIndex}
            onSelectWaypoint={handleSelectWaypoint}
            defaultTileLayer={journeysDefaultTileLayer}
            fitTrigger={journeyFitTrigger}
            searchablePlaces={allSearchablePlaces}
            searchableJourneys={BIBLICAL_JOURNEYS}
            journeyOptions={fullscreenJourneyOptions}
            onSelectJourneyOption={handleSelectMapJourneyFromFullscreen}
            ariaLabel={`Interactive historical journey map for ${activeJourney.title}`}
          />

          {/* Tour Playback & Step-by-Step Direction Bar */}
          <div className={geoStyles.tourControlsBar}>
            <div
              className={geoStyles.tourButtons}
              role="group"
              aria-label="Journey tour playback controls"
            >
              <button
                type="button"
                className={`${geoStyles.tourBtn} ${geoStyles.tourBtnPrimary}`}
                onClick={handleTogglePlay}
              >
                {isTourPlaying ? '⏸ Pause Tour' : '▶ Play Tour'}
              </button>
              <button
                type="button"
                className={geoStyles.tourBtn}
                disabled={activeWaypointIndex === 0}
                onClick={handlePrevStop}
              >
                ← Prev Stop
              </button>
              <button
                type="button"
                className={geoStyles.tourBtn}
                disabled={
                  activeWaypointIndex !== null &&
                  activeWaypointIndex >= activeJourney.waypoints.length - 1
                }
                onClick={handleNextStop}
              >
                Next Stop →
              </button>
              <button
                type="button"
                className={geoStyles.tourBtn}
                onClick={handleResetRoute}
              >
                Reset Full Route
              </button>
            </div>

            <div className={geoStyles.activeLegReadout} aria-live="polite">
              {activeStop ? (
                <>
                  <span className={geoStyles.activeLegHighlight}>
                    Stop {activeStop.order} of {activeJourney.waypoints.length}:{' '}
                    {activeStop.placeName}
                  </span>
                  {activeOutgoingLeg ? (
                    <span>
                      · Next leg → {activeOutgoingLeg.toStop.placeName} (
                      {activeOutgoingLeg.distanceKm} km{' '}
                      {activeOutgoingLeg.compassLabel},{' '}
                      {activeOutgoingLeg.bearingDegrees}°)
                    </span>
                  ) : activeIncomingLeg ? (
                    <span>
                      · Arrived from {activeIncomingLeg.fromStop.placeName} (
                      {activeIncomingLeg.distanceKm} km{' '}
                      {activeIncomingLeg.compassLabel})
                    </span>
                  ) : null}
                </>
              ) : (
                <span>
                  <strong className={geoStyles.activeLegHighlight}>
                    Full Route Overview
                  </strong>{' '}
                  · {activeJourney.waypoints[0]?.placeName} →{' '}
                  {
                    activeJourney.waypoints[activeJourney.waypoints.length - 1]
                      ?.placeName
                  }{' '}
                  (~{totalDistanceKm.toLocaleString()} km total)
                </span>
              )}
            </div>
          </div>

          {/* Dedicated Active-Stop Verse Panel */}
          {activeStop && renderActiveStopVersePanel(activeStop)}

          {/* Step-by-Step Timeline: Where It Started → Stops → Where It Went */}
          <div className={geoStyles.directionSectionHeader}>
            <h4 className={geoStyles.directionHeading}>
              Where It Started → Stops → Where It Went
            </h4>
            <span className={geoStyles.directionSubhint}>
              Click any stop card to pan and zoom the map directly to that
              location
            </span>
          </div>

          <div className={geoStyles.timelineGrid}>
            {activeJourney.waypoints.map((wp, index) => {
              const isActive = activeWaypointIndex === index;
              const conf = waypointConfidenceMeta(wp.confidence);
              const outgoingLeg = journeyLegs[index];
              const incomingLeg =
                index > 0 ? journeyLegs[index - 1] : undefined;
              const roleClass =
                wp.role === 'start'
                  ? geoStyles.roleStart
                  : wp.role === 'destination'
                    ? geoStyles.roleDestination
                    : geoStyles.roleStop;
              const badgeText =
                wp.role === 'start'
                  ? 'START'
                  : wp.role === 'destination'
                    ? 'END'
                    : `STOP ${wp.order}`;
              const versesList = getWaypointVerses(wp);
              const cardSnippets = findSnippetsForRefs(versesList, 1);

              return (
                <article
                  key={wp.id}
                  onClick={() => handleSelectWaypoint(index)}
                  className={`${styles.featureCard} ${geoStyles.stopCard} ${
                    isActive ? styles.featureCardActive : ''
                  }`}
                >
                  <div className={geoStyles.stopCardHeader}>
                    <button
                      type="button"
                      className={geoStyles.stopSelectBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectWaypoint(index);
                      }}
                    >
                      <span
                        className={`${geoStyles.stopOrderBadge} ${roleClass}`}
                      >
                        {badgeText}
                      </span>
                      <span className={styles.featureCardTitle}>
                        {wp.placeName}
                      </span>
                    </button>
                  </div>

                  <div className={styles.featureMeta}>
                    {wp.modernName} · {wp.lat.toFixed(3)}° N,{' '}
                    {wp.lon.toFixed(3)}° E
                  </div>

                  <div className={geoStyles.inspectorBadges}>
                    <span
                      className={`${geoStyles.confBadge} ${conf.badgeClass}`}
                    >
                      {conf.label}
                    </span>
                    <span className={styles.featureBadge}>
                      {travelMethodLabel(wp.travelMethod)}
                    </span>
                  </div>

                  {outgoingLeg ? (
                    <div className={geoStyles.stopLegDirection}>
                      <span>
                        Leg {index + 1} → {outgoingLeg.distanceKm} km{' '}
                        {outgoingLeg.compassLabel} ({outgoingLeg.bearingDegrees}
                        °) to {outgoingLeg.toStop.placeName}
                      </span>
                    </div>
                  ) : incomingLeg ? (
                    <div className={geoStyles.stopLegDirection}>
                      <span>
                        Final Destination · {incomingLeg.distanceKm} km{' '}
                        {incomingLeg.compassLabel} from{' '}
                        {incomingLeg.fromStop.placeName}
                      </span>
                    </div>
                  ) : null}

                  <p className={styles.featureDesc}>{wp.narrative}</p>

                  {cardSnippets[0] && (
                    <blockquote className={geoStyles.scriptureQuoteBox}>
                      <span className={geoStyles.scriptureQuoteMeta}>
                        {cardSnippets[0].label} · World English Bible (
                        {cardSnippets[0].snippet.editionCode})
                      </span>
                      “{cardSnippets[0].snippet.text}”
                    </blockquote>
                  )}

                  <div className={geoStyles.stopFooter}>
                    {renderPlainRefBadges(versesList, `stop-${wp.id}`)}
                    <span className={geoStyles.directionSubhint}>
                      {isActive ? 'Focused on map' : 'Tap to locate'}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          <p className={geoStyles.attributionNote}>
            {geographyData.attribution} Historical base layers: Consortium of
            Ancient World Mappers (CAWM, CC BY 4.0) and Digital Atlas of the
            Roman Empire (DARE, CC BY 4.0). Journey compass bearings and
            distances use WGS-84 great-circle Haversine calculations; Exodus
            wilderness stops reflect scholarly candidate locations rather than
            finalized ancient road markers.
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      <PageHeader
        title={tStudy('geographyTitle')}
        subtitle={tStudy('geographySubtitle')}
      />
      <PageContent>
        {/* Session-Cached Figure Focus Bar (All 180+ Biblical People) */}
        <div className={`${styles.featurePanel} ${geoStyles.focusStripPanel}`}>
          <div className={geoStyles.focusStripRow}>
            <span className={geoStyles.focusStripLabel}>
              Session Focus Mode ({peopleGeoStats.totalPeople} Biblical People ·{' '}
              {BIBLICAL_JOURNEYS.length} Curated Routes):
            </span>
            <div
              className={geoStyles.pillGroup}
              role="group"
              aria-label="Quick focus biblical figures"
            >
              {QUICK_FOCUS_PILLS.map((opt) => {
                const isSelected =
                  opt.key === 'all'
                    ? focusedPersonKey === null
                    : focusedPersonKey === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    className={`${styles.tab} ${geoStyles.pillBtn} ${
                      isSelected ? styles.tabActive : ''
                    }`}
                    onClick={() =>
                      handleSelectFocusPerson(
                        opt.key === 'all' ? null : opt.key,
                      )
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
              {isFocusedMode && (
                <button
                  type="button"
                  className={geoStyles.tourBtn}
                  onClick={handleClearFocus}
                >
                  Show All Sites
                </button>
              )}
            </div>
          </div>

          <div className={geoStyles.personPickerRow}>
            <input
              type="search"
              className={`${styles.searchInput} ${geoStyles.personSearchInput}`}
              placeholder="Focus any of 180 biblical people (Esther, Solomon, Samuel, Isaiah...)"
              value={personSearchQuery}
              onChange={(e) => setPersonSearchQuery(e.target.value)}
              aria-label="Focus Biblical Figure (All 180 People)"
            />
            <select
              className={geoStyles.personSelectControl}
              value={focusedPersonKey ?? 'all'}
              onChange={(e) =>
                handleSelectFocusPerson(
                  e.target.value === 'all' ? null : e.target.value,
                )
              }
              aria-label="Focus Biblical Figure selector"
            >
              <option value="all">
                All Sites ({geographyData.places.length} Places &amp;{' '}
                {BIBLICAL_JOURNEYS.length} Journeys)
              </option>
              {allSelectablePeople.map((person) => (
                <option key={person.key} value={person.key}>
                  {person.label}
                </option>
              ))}
            </select>
          </div>

          {matchingSelectablePeople.length > 0 && (
            <div
              className={geoStyles.personQuickResults}
              role="group"
              aria-label="Matching biblical figures"
            >
              {matchingSelectablePeople.map((person) => (
                <button
                  key={`search-person-${person.key}`}
                  type="button"
                  className={`${styles.tab} ${geoStyles.pillBtn} ${
                    focusedPersonKey === person.key ? styles.tabActive : ''
                  }`}
                  onClick={() => handleSelectFocusPerson(person.key)}
                >
                  {person.name} ({person.descriptor})
                </button>
              ))}
            </div>
          )}

          {isFocusedMode && (
            <div
              className={geoStyles.personFocusBanner}
              style={{ marginTop: 10, marginBottom: 0 }}
              role="status"
            >
              <span>
                <strong>
                  {focusedPersonDisplayName} Only · Saved for This Session
                </strong>{' '}
                — unrelated place markers and routes are hidden until you click
                “Show All Sites” or close and reopen the app.
              </span>
            </div>
          )}
        </div>

        <div>
          <div
            className={tabStyles.tabList}
            role="tablist"
            aria-label="Geography views"
          >
            {tabItems.map((tab, i) => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`panel-${tab.id}`}
                className={tabStyles.tab}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, i)}
                tabIndex={activeTab === tab.id ? 0 : -1}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div
            id="panel-places"
            role="tabpanel"
            aria-labelledby="tab-places"
            hidden={activeTab !== 'places'}
            className={tabStyles.tabPanel}
            tabIndex={0}
          >
            {placesContent}
          </div>
          <div
            id="panel-journeys"
            role="tabpanel"
            aria-labelledby="tab-journeys"
            hidden={activeTab !== 'journeys'}
            className={tabStyles.tabPanel}
            tabIndex={0}
          >
            {journeysContent}
          </div>
        </div>
      </PageContent>
    </>
  );
}
