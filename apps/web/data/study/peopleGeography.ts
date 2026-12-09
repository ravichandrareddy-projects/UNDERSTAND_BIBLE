import peopleGeographyRaw from './peopleGeography.generated.json';
import {
  getJourneysForPerson,
  type JourneyScriptureRef,
} from './biblicalJourneys';

export type PersonPlaceRole = 'birthplace' | 'deathplace' | 'mentioned';

export interface PersonLinkedPlace {
  placeId: string;
  name: string;
  modernName: string;
  lat: number;
  lon: number;
  role: PersonPlaceRole;
  confidenceScore: number;
  verseRefs: JourneyScriptureRef[];
}

export interface PersonGeographySummary {
  personId: string;
  personName: string;
  hasGeographicRecords: boolean;
  note?: string | undefined;
  birthPlace?: PersonLinkedPlace | undefined;
  deathPlace?: PersonLinkedPlace | undefined;
  places: PersonLinkedPlace[];
}

interface PeopleGeographyDataset {
  attribution: string;
  totalPeople: number;
  peopleWithGeographicRecords: number;
  records: Record<string, PersonGeographySummary>;
}

const DATASET = peopleGeographyRaw as unknown as PeopleGeographyDataset;

export const PEOPLE_GEOGRAPHY_ATTRIBUTION = DATASET.attribution;

const NAME_INDEX = new Map<string, PersonGeographySummary>();
for (const rec of Object.values(DATASET.records)) {
  const exact = rec.personName.trim().toLowerCase();
  NAME_INDEX.set(exact, rec);
  const stripped = exact.replace(/\s*\([^)]*\)/g, '').trim();
  if (stripped && !NAME_INDEX.has(stripped)) {
    NAME_INDEX.set(stripped, rec);
  }
}

function deriveSummaryFromJourneys(
  personIdOrName: string,
): PersonGeographySummary | null {
  const journeys = getJourneysForPerson(personIdOrName);
  if (journeys.length === 0) return null;

  const dedup = new Map<string, PersonLinkedPlace>();
  for (const journey of journeys) {
    for (const wp of journey.waypoints) {
      const key =
        wp.openBibleId ??
        `${wp.lat.toFixed(3)},${wp.lon.toFixed(3)}:${wp.placeName}`;
      const existing = dedup.get(key);
      const score =
        wp.confidence === 'high'
          ? 1000
          : wp.confidence === 'probable'
            ? 650
            : 350;
      if (!existing) {
        dedup.set(key, {
          placeId: wp.openBibleId ?? wp.id,
          name: wp.placeName,
          modernName: wp.modernName,
          lat: wp.lat,
          lon: wp.lon,
          role: 'mentioned',
          confidenceScore: score,
          verseRefs: [...wp.verses],
        });
      } else {
        const seen = new Set(existing.verseRefs.map((v) => v.readable));
        for (const vr of wp.verses) {
          if (!seen.has(vr.readable)) {
            existing.verseRefs.push(vr);
            seen.add(vr.readable);
          }
        }
      }
    }
  }

  const places = [...dedup.values()];
  const firstJourney = journeys[0];
  return {
    personId: personIdOrName,
    personName: firstJourney
      ? firstJourney.title.split('’')[0] || personIdOrName
      : personIdOrName,
    hasGeographicRecords: places.length > 0,
    places,
  };
}

/**
 * Resolves verified biblical places and Scripture co-occurrence citations for any
 * tracked biblical person (by Theographic personId, exact name, or short name/slug).
 */
export function getPlacesForPerson(
  personIdOrName: string,
): PersonGeographySummary {
  const trimmed = personIdOrName.trim();
  if (!trimmed) {
    return {
      personId: '',
      personName: '',
      hasGeographicRecords: false,
      note: 'No biblical figure selected.',
      places: [],
    };
  }

  const direct = DATASET.records[trimmed];
  if (direct) return direct;

  const byName = NAME_INDEX.get(trimmed.toLowerCase());
  if (byName) return byName;

  const derived = deriveSummaryFromJourneys(trimmed);
  if (derived) return derived;

  return {
    personId: trimmed,
    personName: trimmed,
    hasGeographicRecords: false,
    note: 'No geocoded terrestrial location is confirmed for this biblical figure in OpenBible.info or Theographic records.',
    places: [],
  };
}

export function getAllTrackedPersonIds(): string[] {
  return Object.keys(DATASET.records);
}

export function getPeopleGeographyStats(): {
  totalPeople: number;
  peopleWithGeographicRecords: number;
} {
  return {
    totalPeople: DATASET.totalPeople,
    peopleWithGeographicRecords: DATASET.peopleWithGeographicRecords,
  };
}
