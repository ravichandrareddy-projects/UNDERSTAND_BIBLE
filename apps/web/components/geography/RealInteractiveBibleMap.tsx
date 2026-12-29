'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { formatPlainVerseRef, type MapScriptureRef } from './verseFormat';
import {
  buildFullZigzagRoute,
  sampleRouteAtProgress,
  type FullAnimatedRoute,
} from './routeAnimation';
import styles from './RealInteractiveBibleMap.module.css';

export type { MapScriptureRef };

export type MapTileLayerId = 'ancient' | 'roman' | 'relief' | 'satellite';
export type MapPlaceConfidence = 'high' | 'probable' | 'candidate';

export interface MapPlaceItem {
  id: string;
  name: string;
  modernName?: string | undefined;
  lat: number;
  lon: number;
  confidenceScore?: number | undefined;
  confidence?: MapPlaceConfidence | undefined;
  type?: string | undefined;
  roleLabel?: string | undefined;
  verseCount?: number | undefined;
  altIdentifications?: number | undefined;
  comment?: string | undefined;
  verses?: MapScriptureRef[] | undefined;
}

export interface MapRegionBounds {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
  label?: string | undefined;
}

export interface MapJourneyWaypoint {
  id?: string | undefined;
  order?: number | undefined;
  placeName?: string | undefined;
  name?: string | undefined;
  modernName?: string | undefined;
  lat: number;
  lon: number;
  role: 'start' | 'stop' | 'destination';
  travelMethod?: 'foot' | 'sea' | 'mixed' | undefined;
  confidence?: MapPlaceConfidence | undefined;
  narrative?: string | undefined;
  scriptureRef?: MapScriptureRef | undefined;
  verses?: MapScriptureRef[] | undefined;
}

export interface MapJourney {
  id: string;
  title: string;
  figureKey?: string | undefined;
  eraLabel?: string | undefined;
  routeColor?: string | undefined;
  overviewSummary?: string | undefined;
  uncertaintyNote?: string | undefined;
  waypoints: MapJourneyWaypoint[];
}

export interface MapJourneyOption {
  id: string;
  title: string;
  figureLabel: string;
  routeColor?: string | undefined;
}

export interface RealInteractiveBibleMapProps {
  /** Ancient biblical sites to plot on the map */
  places?: MapPlaceItem[] | undefined;
  /** Full searchable place catalog even when route view hides background dots */
  searchablePlaces?: MapPlaceItem[] | undefined;
  /** Extra journeys whose waypoints should be searchable from the map search bar */
  searchableJourneys?: MapJourney[] | undefined;
  /** Travelers / journeys list for switching directly inside fullscreen mode */
  journeyOptions?: MapJourneyOption[] | undefined;
  /** Fired when user switches traveler or clears to All Sites inside map controls */
  onSelectJourneyOption?: ((journeyId: string) => void) | undefined;
  /** Currently selected place id */
  selectedPlaceId?: string | null | undefined;
  /** Fired when user selects a place marker */
  onSelectPlace?: ((id: string) => void) | undefined;
  /** Region bounding box to frame the map */
  regionBounds?: MapRegionBounds | undefined;
  /** Optional biblical journey route to plot with directional arrows */
  activeJourney?: MapJourney | null | undefined;
  /** Optional active stop/leg index (0..waypoints.length - 1) */
  activeWaypointIndex?: number | null | undefined;
  /** Fired when user clicks a journey stop or leg arrow */
  onSelectWaypoint?: ((index: number) => void) | undefined;
  /** @deprecated Scripture references in map popups are now plain non-clickable badges */
  onOpenVerse?:
    | ((ref: {
        bookId: string;
        chapter: number;
        verse: number;
        readable: string;
      }) => void)
    | undefined;
  /** Optional map height CSS value (default: clamp(360px, 54vh, 560px)) */
  height?: string | undefined;
  /** Accessible label for the interactive map container */
  ariaLabel?: string | undefined;
  /** Initial / contextual base map layer style (defaults to 'ancient') */
  defaultTileLayer?: MapTileLayerId | undefined;
  /** Increment to programmatically re-fit the current view */
  fitTrigger?: number | undefined;
}

interface TileProviderConfig {
  id: MapTileLayerId;
  label: string;
  title: string;
  url: string;
  attribution: string;
  minZoom: number;
  maxNativeZoom: number;
  maxZoom: number;
  fallbackId: MapTileLayerId;
}

interface HistoricalLabelSpec {
  name: string;
  lat: number;
  lon: number;
  kind: 'macro' | 'region' | 'water';
  minZoom: number;
  maxZoom: number;
}

const TILE_PROVIDERS: Record<MapTileLayerId, TileProviderConfig> = {
  relief: {
    id: 'relief',
    label: 'Ancient Relief',
    title: 'Fast Earth Relief Atlas (Esri World Shaded Relief — ~150ms CDN)',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Esri World Shaded Relief',
    minZoom: 2,
    maxNativeZoom: 13,
    maxZoom: 15,
    fallbackId: 'satellite',
  },
  satellite: {
    id: 'satellite',
    label: 'Satellite',
    title: 'Fast Satellite Imagery (Esri World Imagery — ~115ms CDN)',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Esri World Imagery',
    minZoom: 2,
    maxNativeZoom: 17,
    maxZoom: 17,
    fallbackId: 'relief',
  },
  roman: {
    id: 'roman',
    label: 'NT / Roman Era',
    title:
      '1st-Century Roman Era (Digital Atlas of the Roman Empire, Roads & Provinces)',
    url: 'https://dh.gu.se/tiles/imperium/{z}/{x}/{y}.png',
    attribution:
      'Digital Atlas of the Roman Empire (DARE), University of Gothenburg (CC BY 4.0)',
    minZoom: 4,
    maxNativeZoom: 11,
    maxZoom: 15,
    fallbackId: 'relief',
  },
  ancient: {
    id: 'ancient',
    label: 'CAWM Atlas',
    title:
      'Ancient Atlas (CAWM / University of Iowa — external university server, may be slow)',
    url: 'https://cawm.lib.uiowa.edu/tiles/{z}/{x}/{y}.png',
    attribution:
      'Consortium of Ancient World Mappers (CAWM / University of Iowa, CC BY 4.0)',
    minZoom: 2,
    maxNativeZoom: 11,
    maxZoom: 15,
    fallbackId: 'relief',
  },
};

const HISTORICAL_LABELS: HistoricalLabelSpec[] = [
  {
    name: 'Egypt',
    lat: 29.7,
    lon: 30.8,
    kind: 'macro',
    minZoom: 3,
    maxZoom: 8,
  },
  {
    name: 'Canaan',
    lat: 32.02,
    lon: 34.96,
    kind: 'macro',
    minZoom: 3,
    maxZoom: 6,
  },
  {
    name: 'Judea',
    lat: 31.66,
    lon: 35.12,
    kind: 'region',
    minZoom: 7,
    maxZoom: 15,
  },
  {
    name: 'Galilee',
    lat: 32.86,
    lon: 35.42,
    kind: 'region',
    minZoom: 7,
    maxZoom: 15,
  },
  {
    name: 'Samaria',
    lat: 32.27,
    lon: 35.22,
    kind: 'region',
    minZoom: 7,
    maxZoom: 15,
  },
  {
    name: 'Assyria',
    lat: 36.4,
    lon: 43.2,
    kind: 'macro',
    minZoom: 3,
    maxZoom: 9,
  },
  {
    name: 'Babylonia',
    lat: 32.35,
    lon: 44.55,
    kind: 'macro',
    minZoom: 3,
    maxZoom: 9,
  },
  {
    name: 'Moab',
    lat: 31.22,
    lon: 35.78,
    kind: 'region',
    minZoom: 6,
    maxZoom: 14,
  },
  {
    name: 'Edom',
    lat: 30.42,
    lon: 35.56,
    kind: 'region',
    minZoom: 6,
    maxZoom: 14,
  },
  {
    name: 'Ammon',
    lat: 31.98,
    lon: 36.06,
    kind: 'region',
    minZoom: 6,
    maxZoom: 14,
  },
  {
    name: 'Aram',
    lat: 34.05,
    lon: 37.25,
    kind: 'macro',
    minZoom: 4,
    maxZoom: 9,
  },
  {
    name: 'Philistia',
    lat: 31.56,
    lon: 34.48,
    kind: 'region',
    minZoom: 6,
    maxZoom: 14,
  },
  {
    name: 'Midian',
    lat: 28.35,
    lon: 35.1,
    kind: 'macro',
    minZoom: 4,
    maxZoom: 9,
  },
  {
    name: 'Persia',
    lat: 33.3,
    lon: 48.2,
    kind: 'macro',
    minZoom: 3,
    maxZoom: 8,
  },
  {
    name: 'Asia Minor',
    lat: 38.8,
    lon: 31.5,
    kind: 'macro',
    minZoom: 3,
    maxZoom: 8,
  },
  {
    name: 'Macedonia',
    lat: 41.35,
    lon: 22.8,
    kind: 'macro',
    minZoom: 3,
    maxZoom: 8,
  },
  {
    name: 'Rome',
    lat: 41.89,
    lon: 12.49,
    kind: 'macro',
    minZoom: 3,
    maxZoom: 8,
  },
  {
    name: 'Great Sea',
    lat: 33.45,
    lon: 30.6,
    kind: 'water',
    minZoom: 3,
    maxZoom: 10,
  },
  {
    name: 'Salt Sea',
    lat: 31.48,
    lon: 35.5,
    kind: 'water',
    minZoom: 6,
    maxZoom: 14,
  },
  {
    name: 'Jordan River',
    lat: 32.26,
    lon: 35.57,
    kind: 'water',
    minZoom: 7,
    maxZoom: 15,
  },
  {
    name: 'Euphrates',
    lat: 34.45,
    lon: 40.6,
    kind: 'water',
    minZoom: 3,
    maxZoom: 9,
  },
  {
    name: 'Nile',
    lat: 27.45,
    lon: 31.1,
    kind: 'water',
    minZoom: 3,
    maxZoom: 9,
  },
];

const CONFIDENCE_PALETTE: Record<
  MapPlaceConfidence,
  { fill: string; label: string }
> = {
  high: { fill: '#1f6f54', label: 'High Confidence' },
  probable: { fill: '#c5a15a', label: 'Probable' },
  candidate: { fill: '#c2591b', label: 'Candidate / Disputed' },
};

const DEFAULT_CENTER: [number, number] = [31.7767, 35.2342];
const DEFAULT_ZOOM = 7;

function escapeHtml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function resolvePlaceConfidence(place: MapPlaceItem): MapPlaceConfidence {
  if (place.confidence) return place.confidence;
  const score = place.confidenceScore ?? 1000;
  if (score >= 700) return 'high';
  if (score >= 300) return 'probable';
  return 'candidate';
}

function getWaypointTitle(wp: MapJourneyWaypoint): string {
  return wp.placeName || wp.name || 'Waypoint';
}

function getWaypointBadgeText(
  wp: MapJourneyWaypoint,
  index: number,
  total: number,
): string {
  if (index === 0 || wp.role === 'start') return 'START';
  if (index === total - 1 || wp.role === 'destination') return 'END';
  return String(wp.order ?? index + 1);
}

function isDashedLeg(
  fromWp: MapJourneyWaypoint,
  toWp: MapJourneyWaypoint,
): boolean {
  return (
    toWp.travelMethod === 'sea' ||
    toWp.travelMethod === 'mixed' ||
    fromWp.confidence === 'candidate' ||
    toWp.confidence === 'candidate'
  );
}

function buildVersePillsHtml(verseRefs: MapScriptureRef[]): string {
  if (verseRefs.length === 0) return '';
  const badges = verseRefs
    .slice(0, 8)
    .map(
      (v) =>
        `<span class="ub-popup-verse-pill">${escapeHtml(formatPlainVerseRef(v))}</span>`,
    )
    .join('');
  return `<div class="ub-popup-verses">${badges}</div>`;
}

function buildPlacePopupHtml(
  place: MapPlaceItem,
  confidenceLabel: string,
): string {
  const badgeText = place.roleLabel || place.type || 'SITE';
  const summary =
    place.comment && place.comment.length > 165
      ? `${place.comment.slice(0, 162).trimEnd()}…`
      : place.comment || '';

  const metaParts = [
    place.modernName || '',
    confidenceLabel,
    place.verseCount ? `${place.verseCount} refs` : '',
  ].filter(Boolean);

  return [
    '<div class="ub-popup-body">',
    `<div class="ub-popup-header"><span class="ub-popup-role">${escapeHtml(badgeText.toUpperCase())}</span><span class="ub-popup-title">${escapeHtml(place.name)}</span></div>`,
    metaParts.length > 0
      ? `<div class="ub-popup-meta">${escapeHtml(metaParts.join(' · '))}</div>`
      : '',
    summary
      ? `<div class="ub-popup-narrative">${escapeHtml(summary)}</div>`
      : '',
    buildVersePillsHtml(place.verses ?? []),
    '</div>',
  ].join('');
}

function buildWaypointPopupHtml(
  wp: MapJourneyWaypoint,
  badgeText: string,
  title: string,
  methodLabel: string,
  isCandidate: boolean,
): string {
  const roleLabel =
    badgeText === 'START' || badgeText === 'END'
      ? badgeText
      : `STOP ${badgeText}`;
  const roleClass =
    badgeText === 'START'
      ? 'ub-popup-role ub-popup-role-start'
      : badgeText === 'END'
        ? 'ub-popup-role ub-popup-role-end'
        : 'ub-popup-role';

  const verseRefs =
    wp.verses && wp.verses.length > 0
      ? wp.verses
      : wp.scriptureRef
        ? [wp.scriptureRef]
        : [];

  const summary =
    wp.narrative && wp.narrative.length > 165
      ? `${wp.narrative.slice(0, 162).trimEnd()}…`
      : wp.narrative || '';

  return [
    '<div class="ub-popup-body">',
    `<div class="ub-popup-header"><span class="${roleClass}">${escapeHtml(roleLabel)}</span><span class="ub-popup-title">${escapeHtml(title)}</span></div>`,
    wp.modernName || methodLabel
      ? `<div class="ub-popup-meta">${escapeHtml(wp.modernName || '')}${wp.modernName && methodLabel ? ' · ' : ''}${escapeHtml(methodLabel)}</div>`
      : '',
    isCandidate
      ? '<div class="ub-popup-meta" style="color:#c2591b;font-weight:700">Scholarly Candidate / Disputed Site</div>'
      : '',
    summary
      ? `<div class="ub-popup-narrative">${escapeHtml(summary)}</div>`
      : '',
    buildVersePillsHtml(verseRefs),
    '</div>',
  ].join('');
}

function isMapVisible(map: L.Map): boolean {
  const el = map.getContainer();
  if (!el || el.clientWidth <= 0 || el.clientHeight <= 0) return false;
  const size = map.getSize();
  return size.x > 0 && size.y > 0;
}

function safeFlyTo(
  map: L.Map,
  lat: number,
  lon: number,
  targetZoom: number,
): void {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
  const clampedZoom = Math.min(
    map.getMaxZoom(),
    Math.max(map.getMinZoom(), targetZoom),
  );
  if (!isMapVisible(map)) {
    // Hidden containers (0x0) cause Leaflet flyTo to divide by zero -> LatLng(NaN, NaN)
    map.setView([lat, lon], clampedZoom, { animate: false });
    return;
  }
  map.flyTo([lat, lon], clampedZoom, { duration: 0.65 });
}

function safeFitBounds(
  map: L.Map,
  bounds: L.LatLngBounds,
  padding: [number, number],
  maxZoom: number,
  animate: boolean,
): void {
  if (!bounds.isValid()) return;
  if (!isMapVisible(map)) {
    const center = bounds.getCenter();
    if (Number.isFinite(center.lat) && Number.isFinite(center.lng)) {
      map.setView(center, Math.max(map.getMinZoom(), 5), { animate: false });
    }
    return;
  }
  map.fitBounds(bounds, {
    paddingTopLeft: [padding[0], Math.max(padding[1], 58)],
    paddingBottomRight: padding,
    maxZoom: Math.min(maxZoom, map.getMaxZoom()),
    animate,
  });
}

function fitMapToContext(
  map: L.Map,
  props: {
    activeJourney?: MapJourney | null | undefined;
    regionBounds?: MapRegionBounds | undefined;
    places?: MapPlaceItem[] | undefined;
  },
  animate: boolean,
): void {
  const waypoints = props.activeJourney?.waypoints;
  if (waypoints && waypoints.length > 0) {
    if (waypoints.length === 1) {
      map.setView([waypoints[0]!.lat, waypoints[0]!.lon], 8, {
        animate: animate && isMapVisible(map),
      });
      return;
    }
    const bounds = L.latLngBounds(waypoints.map((w) => [w.lat, w.lon]));
    safeFitBounds(map, bounds, [44, 44], 10, animate);
    return;
  }

  if (props.regionBounds) {
    const { minLat, minLon, maxLat, maxLon } = props.regionBounds;
    const bounds = L.latLngBounds([minLat, minLon], [maxLat, maxLon]);
    safeFitBounds(map, bounds, [26, 26], 11, animate);
    return;
  }

  if (props.places && props.places.length > 0) {
    const bounds = L.latLngBounds(props.places.map((p) => [p.lat, p.lon]));
    safeFitBounds(map, bounds, [32, 32], 10, animate);
    return;
  }

  map.setView(DEFAULT_CENTER, DEFAULT_ZOOM, {
    animate: animate && isMapVisible(map),
  });
}

function getPrimaryWaypointRefText(wp: MapJourneyWaypoint): string {
  const candidate =
    wp.scriptureRef ??
    (wp.verses && wp.verses.length > 0 ? wp.verses[0] : null);
  return candidate ? formatPlainVerseRef(candidate) : '';
}

interface MapSearchEntry {
  id: string;
  name: string;
  subtitle: string;
  lat: number;
  lon: number;
  recommendedZoom: number;
  kind: 'place' | 'region' | 'waypoint';
  placeId?: string | undefined;
  refText?: string | undefined;
}

function normalizeSearchText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Phonetic key tolerating common biblical transliteration & spelling variants
 * (e.g. "kannan" / "cannan" / "kanan" -> "canan" matching "Canaan",
 * "sinay" -> "sinai", "galili" -> "galili"=="galilee").
 */
function phoneticPlaceKey(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/ph/g, 'f')
    .replace(/[kq]/g, 'c')
    .replace(/ee|ea/g, 'i')
    .replace(/oo|ou/g, 'u')
    .replace(/y/g, 'i')
    .replace(/(.)\1+/g, '$1');
}

function boundedEditDistance(a: string, b: string, maxDist = 2): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = dp[0]!;
    dp[0] = i;
    let rowMin = dp[0]!;
    for (let j = 1; j <= b.length; j += 1) {
      const temp = dp[j]!;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j]! + 1, dp[j - 1]! + 1, prev + cost);
      prev = temp;
      if (dp[j]! < rowMin) rowMin = dp[j]!;
    }
    if (rowMin > maxDist) return maxDist + 1;
  }
  return dp[b.length]!;
}

function scoreSearchEntry(
  entry: MapSearchEntry,
  normQuery: string,
  phonQuery: string,
): number {
  const normName = normalizeSearchText(entry.name);
  const normSub = normalizeSearchText(entry.subtitle);
  const phonName = phoneticPlaceKey(entry.name);

  if (normName === normQuery || phonName === phonQuery) return 100;
  if (normName.startsWith(normQuery) || phonName.startsWith(phonQuery))
    return 85;
  if (normName.includes(normQuery) || phonName.includes(phonQuery)) return 70;
  if (normSub.includes(normQuery)) return 50;

  if (phonQuery.length >= 4) {
    const words = entry.name.split(/[\s\-(),/]+/).filter(Boolean);
    for (const w of words) {
      const pw = phoneticPlaceKey(w);
      const dist = boundedEditDistance(phonQuery, pw, 2);
      if (dist <= 2) return 60 - dist * 12;
    }
    const fullDist = boundedEditDistance(phonQuery, phonName, 2);
    if (fullDist <= 2) return 55 - fullDist * 10;
  }
  return 0;
}

function renderHistoricalLabels(
  map: L.Map,
  labelsLayer: L.LayerGroup,
  visible: boolean,
): void {
  labelsLayer.clearLayers();
  if (!visible) return;

  const zoom = map.getZoom();
  for (const label of HISTORICAL_LABELS) {
    if (zoom < label.minZoom || zoom > label.maxZoom) continue;
    const kindClass =
      label.kind === 'water'
        ? 'ub-era-label-water'
        : label.kind === 'macro'
          ? 'ub-era-label-macro'
          : '';
    const icon = L.divIcon({
      className: 'ub-era-label-wrapper',
      iconSize: [0, 0],
      iconAnchor: [0, 0],
      html: `<span class="ub-era-label ${kindClass}">${escapeHtml(label.name)}</span>`,
    });
    const marker = L.marker([label.lat, label.lon], {
      icon,
      pane: 'ubEraLabelsPane',
      interactive: false,
      keyboard: false,
    });
    marker.addTo(labelsLayer);
  }
}

function renderJourneyArrows(
  map: L.Map,
  arrowLayer: L.LayerGroup,
  journey: MapJourney | null | undefined,
  activeWaypointIndex: number | null | undefined,
  onSelectWaypoint?: (index: number) => void,
): void {
  arrowLayer.clearLayers();
  if (!journey || journey.waypoints.length < 2) return;

  const routeColor = journey.routeColor || '#c5a15a';
  const waypoints = journey.waypoints;

  for (let i = 0; i < waypoints.length - 1; i += 1) {
    const fromWp = waypoints[i]!;
    const toWp = waypoints[i + 1]!;
    const p1 = map.latLngToLayerPoint([fromWp.lat, fromWp.lon]);
    const p2 = map.latLngToLayerPoint([toWp.lat, toWp.lon]);
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const pixelDistance = Math.hypot(dx, dy);

    // Skip arrows on legs shorter than 22px at the current zoom so they do not collide with stop badges
    if (pixelDistance < 22) continue;

    // Web Mercator layerPoint is conformal; atan2(dy, dx) gives exact visual screen angle
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const midLatLng = map.layerPointToLatLng(
      L.point((p1.x + p2.x) / 2, (p1.y + p2.y) / 2),
    );

    const isActiveLeg =
      typeof activeWaypointIndex === 'number' && activeWaypointIndex === i;
    const arrowStroke = isActiveLeg ? '#f4d898' : '#ffffff';
    const legTitle = `${getWaypointTitle(fromWp)} → ${getWaypointTitle(toWp)}`;

    const icon = L.divIcon({
      className: 'ub-arrow-wrapper',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      // Rotate an inner child div because Leaflet overwrites style.transform on the outer marker node
      html: `<div class="ub-arrow-marker ${isActiveLeg ? 'ub-arrow-marker-active' : ''}" style="transform: rotate(${angleDeg.toFixed(1)}deg); background-color: ${isActiveLeg ? '#183d32' : escapeHtml(routeColor)};"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h11" stroke="${arrowStroke}" stroke-width="2.5" stroke-linecap="round"/><path d="M12 6.5L18.5 12L12 17.5" fill="none" stroke="${arrowStroke}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`,
    });

    const arrowMarker = L.marker(midLatLng, {
      icon,
      zIndexOffset: isActiveLeg ? 950 : 650,
    });
    arrowMarker.bindTooltip(escapeHtml(legTitle), {
      direction: 'top',
      offset: [0, -10],
      className: 'ub-map-tooltip',
    });
    arrowMarker.on('click', () => {
      onSelectWaypoint?.(i);
    });
    arrowMarker.addTo(arrowLayer);
  }
}

function renderJourneyStopLabels(
  map: L.Map,
  labelsLayer: L.LayerGroup,
  journey: MapJourney | null | undefined,
  activeWaypointIndex: number | null | undefined,
  visible: boolean,
  isFullscreen: boolean,
  onSelectWaypoint?: (index: number) => void,
): void {
  labelsLayer.clearLayers();
  if (!visible || !journey || journey.waypoints.length === 0) return;

  const zoom = map.getZoom();
  const waypoints = journey.waypoints;
  // Always label START, END & active stop; reveal intermediate stops when zoomed in or fullscreen
  const showAllZoomed = isFullscreen ? zoom >= 5 : zoom >= 6;
  const allowTightStacking = zoom >= 9;

  const placedBoxes: Array<{
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  }> = [];
  const candidateOffsets: Array<{ dx: number; dy: number; dirClass: string }> =
    [
      { dx: 14, dy: -16, dirClass: 'ub-stop-ref-ne' },
      { dx: 14, dy: 16, dirClass: 'ub-stop-ref-se' },
      { dx: -14, dy: -16, dirClass: 'ub-stop-ref-nw' },
      { dx: -14, dy: 16, dirClass: 'ub-stop-ref-sw' },
    ];

  const orderedIndices: number[] = [];
  if (
    typeof activeWaypointIndex === 'number' &&
    activeWaypointIndex >= 0 &&
    activeWaypointIndex < waypoints.length
  ) {
    orderedIndices.push(activeWaypointIndex);
  }
  if (!orderedIndices.includes(0)) orderedIndices.push(0);
  if (waypoints.length > 1 && !orderedIndices.includes(waypoints.length - 1)) {
    orderedIndices.push(waypoints.length - 1);
  }
  if (showAllZoomed) {
    for (let i = 1; i < waypoints.length - 1; i += 1) {
      if (!orderedIndices.includes(i)) orderedIndices.push(i);
    }
  }

  for (const idx of orderedIndices) {
    const wp = waypoints[idx]!;
    const refText = getPrimaryWaypointRefText(wp);
    const title = getWaypointTitle(wp);
    if (!title && !refText) continue;

    const pt = map.latLngToLayerPoint([wp.lat, wp.lon]);
    const badgeText = getWaypointBadgeText(wp, idx, waypoints.length);
    const titleLine =
      badgeText === 'START' || badgeText === 'END'
        ? `${badgeText} · ${title}`
        : `${badgeText}. ${title}`;
    const estWidth = Math.min(
      210,
      Math.max(titleLine.length, refText.length) * 6.6 + 22,
    );
    const estHeight = refText ? 34 : 22;

    const isPriority =
      idx === activeWaypointIndex || idx === 0 || idx === waypoints.length - 1;

    let chosenOffset = candidateOffsets[idx % candidateOffsets.length]!;
    let fits = false;

    for (const offset of candidateOffsets) {
      const boxMinX =
        offset.dx > 0 ? pt.x + offset.dx : pt.x + offset.dx - estWidth;
      const boxMaxX = boxMinX + estWidth;
      const boxMinY =
        offset.dy < 0 ? pt.y + offset.dy - estHeight : pt.y + offset.dy;
      const boxMaxY = boxMinY + estHeight;

      const overlaps = placedBoxes.some(
        (b) =>
          boxMinX < b.maxX + 6 &&
          boxMaxX > b.minX - 6 &&
          boxMinY < b.maxY + 4 &&
          boxMaxY > b.minY - 4,
      );
      if (!overlaps) {
        chosenOffset = offset;
        placedBoxes.push({
          minX: boxMinX,
          maxX: boxMaxX,
          minY: boxMinY,
          maxY: boxMaxY,
        });
        fits = true;
        break;
      }
    }

    if (!fits && !isPriority && !allowTightStacking) continue;

    const isActive = idx === activeWaypointIndex;
    const icon = L.divIcon({
      className: 'ub-stop-ref-wrapper',
      iconSize: [0, 0],
      iconAnchor: [-chosenOffset.dx, -chosenOffset.dy],
      html: `<div class="ub-stop-ref-card ${chosenOffset.dirClass} ${isActive ? 'ub-stop-ref-active' : ''}"><span class="ub-stop-ref-place">${escapeHtml(titleLine)}</span>${refText ? `<span class="ub-stop-ref-verse">${escapeHtml(refText)}</span>` : ''}</div>`,
    });

    const labelMarker = L.marker([wp.lat, wp.lon], {
      icon,
      pane: 'ubStopLabelsPane',
      zIndexOffset: isActive ? 1150 : isPriority ? 950 : 750,
    });
    labelMarker.on('click', () => {
      onSelectWaypoint?.(idx);
    });
    labelMarker.addTo(labelsLayer);
  }
}

/**
 * Real interactive Leaflet biblical antiquity map supporting historical base
 * layers (Ancient Atlas, NT/Roman Era, Earth Relief, Satellite), subtle
 * biblical-era region/water labels, pan/zoom controls, OpenBible markers, and
 * directional journey polylines with rotated midpoint arrows.
 */
export function RealInteractiveBibleMap({
  places = [],
  searchablePlaces,
  searchableJourneys,
  journeyOptions,
  onSelectJourneyOption,
  selectedPlaceId = null,
  onSelectPlace,
  regionBounds,
  activeJourney = null,
  activeWaypointIndex = null,
  onSelectWaypoint,
  height,
  ariaLabel = 'Interactive biblical world map',
  defaultTileLayer = 'relief',
  fitTrigger,
}: RealInteractiveBibleMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const baseLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const eraLabelsLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const placesLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const journeyLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const journeyArrowsLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const journeyStopLabelsLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const travelAnimLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const searchHighlightLayerGroupRef = useRef<L.LayerGroup | null>(null);

  // Travelling animation state (12s smooth zigzag traversal)
  const TRAVEL_DURATION_MS = 12000;
  const [isTravelPlaying, setIsTravelPlaying] = useState(false);
  const [travelProgress, setTravelProgress] = useState(0);
  const [travelPlaceName, setTravelPlaceName] = useState<string>('');
  const travelRafRef = useRef<number | null>(null);
  const travelStartTimeRef = useRef<number>(0);
  const travelOffsetRef = useRef<number>(0);
  const travelMarkerRef = useRef<L.Marker | null>(null);
  const travelTrailRef = useRef<L.Polyline | null>(null);
  const travelHighlightRingRef = useRef<L.Marker | null>(null);
  const lastTravelStopRef = useRef<number>(-1);
  const prevAnimJourneyIdRef = useRef<string | null>(null);

  const animatedRoute = useMemo<FullAnimatedRoute>(() => {
    if (!activeJourney || activeJourney.waypoints.length < 2) {
      return {
        points: [],
        cumulativeLengths: [],
        totalLength: 0,
        stopProgressFractions: [],
        legs: [],
      };
    }
    return buildFullZigzagRoute(activeJourney.waypoints);
  }, [activeJourney]);

  const [mapReady, setMapReady] = useState(false);
  const [tileLayerId, setTileLayerId] =
    useState<MapTileLayerId>(defaultTileLayer);
  const [eraLabelsMode, setEraLabelsMode] = useState<'auto' | 'on' | 'off'>(
    'auto',
  );
  const [showVerseLabels, setShowVerseLabels] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isTravelerMenuOpen, setIsTravelerMenuOpen] = useState(true);
  const [placeQuery, setPlaceQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [highlightedSearchPlace, setHighlightedSearchPlace] =
    useState<MapSearchEntry | null>(null);
  const [currentZoom, setCurrentZoom] = useState<number>(DEFAULT_ZOOM);
  const [tileNotice, setTileNotice] = useState<string | null>(null);
  const [isTilesLoading, setIsTilesLoading] = useState(true);
  const [retryNonce, setRetryNonce] = useState(0);
  const autoFallbackAttemptedRef = useRef(false);
  const userOverrodeLayerRef = useRef(false);

  const effectiveShowLabels =
    eraLabelsMode === 'on'
      ? true
      : eraLabelsMode === 'off'
        ? false
        : tileLayerId !== 'roman';

  const latestPropsRef = useRef({
    places,
    selectedPlaceId,
    onSelectPlace,
    regionBounds,
    activeJourney,
    activeWaypointIndex,
    onSelectWaypoint,
    effectiveShowLabels,
    showVerseLabels,
    isFullscreen,
  });
  latestPropsRef.current = {
    places,
    selectedPlaceId,
    onSelectPlace,
    regionBounds,
    activeJourney,
    activeWaypointIndex,
    onSelectWaypoint,
    effectiveShowLabels,
    showVerseLabels,
    isFullscreen,
  };

  const prevSelectedPlaceIdRef = useRef<string | null>(selectedPlaceId);
  const clickedPlaceIdRef = useRef<string | null>(null);
  const prevJourneyIdRef = useRef<string | null>(activeJourney?.id ?? null);
  const prevWaypointIndexRef = useRef<number | null>(
    activeWaypointIndex ?? null,
  );
  const prevRegionKeyRef = useRef<string | null>(
    regionBounds
      ? `${regionBounds.minLat},${regionBounds.maxLat},${regionBounds.minLon},${regionBounds.maxLon}`
      : null,
  );
  const prevFitTriggerRef = useRef<number | undefined>(fitTrigger);

  // Sync contextual defaultTileLayer prop changes unless the user manually chose a style
  useEffect(() => {
    if (!userOverrodeLayerRef.current) {
      setTileLayerId(defaultTileLayer);
    }
  }, [defaultTileLayer]);

  // 1. Initialize Leaflet map once on client mount
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      minZoom: 2,
      maxZoom: 17,
      preferCanvas: true,
      fadeAnimation: false,
      zoomControl: false,
      attributionControl: true,
      dragging: true,
      touchZoom: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      boxZoom: true,
      keyboard: true,
    });

    map.attributionControl?.setPrefix(false);

    // Non-interactive pane sitting above tiles (200) and below paths/markers (400/600)
    const labelsPane = map.createPane('ubEraLabelsPane');
    labelsPane.style.zIndex = '350';
    labelsPane.style.pointerEvents = 'none';

    const stopLabelsPane = map.createPane('ubStopLabelsPane');
    stopLabelsPane.style.zIndex = '660';

    const searchHighlightPane = map.createPane('ubSearchHighlightPane');
    searchHighlightPane.style.zIndex = '685';

    const baseGroup = L.layerGroup().addTo(map);
    const eraLabelsGroup = L.layerGroup().addTo(map);
    const placesGroup = L.layerGroup().addTo(map);
    const journeyGroup = L.layerGroup().addTo(map);
    const arrowsGroup = L.layerGroup().addTo(map);
    const stopLabelsGroup = L.layerGroup().addTo(map);
    const travelAnimGroup = L.layerGroup().addTo(map);
    const searchHighlightGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    baseLayerGroupRef.current = baseGroup;
    eraLabelsLayerGroupRef.current = eraLabelsGroup;
    placesLayerGroupRef.current = placesGroup;
    journeyLayerGroupRef.current = journeyGroup;
    journeyArrowsLayerGroupRef.current = arrowsGroup;
    journeyStopLabelsLayerGroupRef.current = stopLabelsGroup;
    travelAnimLayerGroupRef.current = travelAnimGroup;
    searchHighlightLayerGroupRef.current = searchHighlightGroup;

    fitMapToContext(map, latestPropsRef.current, false);
    setCurrentZoom(Math.round(map.getZoom()));
    setMapReady(true);

    const handleZoomEnd = () => {
      setCurrentZoom(Math.round(map.getZoom()));
      const current = latestPropsRef.current;
      renderHistoricalLabels(map, eraLabelsGroup, current.effectiveShowLabels);
      renderJourneyArrows(
        map,
        arrowsGroup,
        current.activeJourney,
        current.activeWaypointIndex,
        current.onSelectWaypoint,
      );
      renderJourneyStopLabels(
        map,
        stopLabelsGroup,
        current.activeJourney,
        current.activeWaypointIndex,
        current.showVerseLabels,
        current.isFullscreen,
        current.onSelectWaypoint,
      );
    };

    map.on('zoomend', handleZoomEnd);

    // Invalidate map dimensions whenever container resizes or becomes visible across tab switches
    let prevW = el.clientWidth;
    let prevH = el.clientHeight;
    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const wasHidden = prevW === 0 || prevH === 0;
      const isVisible = rect.width > 0 && rect.height > 0;
      prevW = rect.width;
      prevH = rect.height;
      if (isVisible) {
        map.invalidateSize({ pan: false });
        if (wasHidden) {
          const current = latestPropsRef.current;
          const activeWp =
            current.activeJourney &&
            typeof current.activeWaypointIndex === 'number'
              ? current.activeJourney.waypoints[current.activeWaypointIndex]
              : undefined;
          if (activeWp) {
            const targetZoom = Math.min(
              map.getMaxZoom(),
              Math.max(map.getZoom(), 7),
            );
            map.setView([activeWp.lat, activeWp.lon], targetZoom, {
              animate: false,
            });
          } else {
            fitMapToContext(map, current, false);
          }
          renderHistoricalLabels(
            map,
            eraLabelsGroup,
            current.effectiveShowLabels,
          );
          renderJourneyArrows(
            map,
            arrowsGroup,
            current.activeJourney,
            current.activeWaypointIndex,
            current.onSelectWaypoint,
          );
        }
      }
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      map.off('zoomend', handleZoomEnd);
      map.remove();
      mapRef.current = null;
      baseLayerGroupRef.current = null;
      eraLabelsLayerGroupRef.current = null;
      placesLayerGroupRef.current = null;
      journeyLayerGroupRef.current = null;
      journeyArrowsLayerGroupRef.current = null;
      journeyStopLabelsLayerGroupRef.current = null;
      searchHighlightLayerGroupRef.current = null;
      setMapReady(false);
    };
  }, []);

  // 2. Mount / switch active historical tile provider and clamp zoom range cleanly
  useEffect(() => {
    const map = mapRef.current;
    const baseGroup = baseLayerGroupRef.current;
    if (!mapReady || !map || !baseGroup) return;

    let cancelled = false;
    baseGroup.clearLayers();

    const provider = TILE_PROVIDERS[tileLayerId];
    map.setMinZoom(provider.minZoom);
    map.setMaxZoom(provider.maxZoom);

    const currentZ = map.getZoom();
    if (currentZ < provider.minZoom) {
      map.setView(map.getCenter(), provider.minZoom, { animate: false });
      setCurrentZoom(provider.minZoom);
    } else if (currentZ > provider.maxZoom) {
      map.setView(map.getCenter(), provider.maxZoom, { animate: false });
      setCurrentZoom(provider.maxZoom);
    }

    let loadedTiles = 0;
    let failedTiles = 0;
    setIsTilesLoading(true);

    // Watchdog: if an external tile server (e.g. CAWM Iowa) stalls with 0 loaded tiles, switch to fast Esri Relief automatically
    const stallTimer = window.setTimeout(() => {
      if (cancelled || loadedTiles > 0) return;
      if (tileLayerId !== 'relief') {
        const fallback = TILE_PROVIDERS.relief;
        setTileNotice(
          `${provider.label} took too long to respond — switched to fast ${fallback.label}.`,
        );
        setTileLayerId(fallback.id);
      } else {
        setIsTilesLoading(false);
      }
    }, 3500);

    // Fast edge-cached physical relief underlay (~150ms) prevents blank screens when user selects CAWM Ancient
    let reliefUnderlay: L.TileLayer | null = null;
    if (tileLayerId === 'ancient') {
      const reliefProvider = TILE_PROVIDERS.relief;
      reliefUnderlay = L.tileLayer(reliefProvider.url, {
        minZoom: provider.minZoom,
        maxNativeZoom: Math.min(reliefProvider.maxNativeZoom, 11),
        maxZoom: provider.maxZoom,
        keepBuffer: 1,
        updateWhenZooming: false,
        updateWhenIdle: true,
        updateInterval: 250,
        zIndex: 1,
      });
      reliefUnderlay.addTo(baseGroup);
    }

    const primaryLayer = L.tileLayer(provider.url, {
      attribution: provider.attribution,
      minZoom: provider.minZoom,
      maxNativeZoom: provider.maxNativeZoom,
      maxZoom: provider.maxZoom,
      keepBuffer: 1,
      updateWhenZooming: false,
      updateWhenIdle: true,
      updateInterval: 200,
      zIndex: 2,
    });

    const handleTileLoad = () => {
      if (cancelled) return;
      loadedTiles += 1;
      failedTiles = 0;
      setIsTilesLoading(false);
      setTileNotice((prev) =>
        prev && prev.includes('unreachable') ? null : prev,
      );
    };

    const handleTileError = () => {
      if (cancelled) return;
      failedTiles += 1;
      if (loadedTiles === 0 && failedTiles >= 2) {
        setIsTilesLoading(false);
        if (!autoFallbackAttemptedRef.current) {
          autoFallbackAttemptedRef.current = true;
          const fallback = TILE_PROVIDERS[provider.fallbackId];
          setTileNotice(
            `${provider.label} tiles hit a network or rate limit — switched to ${fallback.label}.`,
          );
          setTileLayerId(fallback.id);
        } else {
          setTileNotice(
            'Map tiles are currently unreachable or rate-limited. Interactive markers and routes remain active.',
          );
        }
      }
    };

    primaryLayer.on('tileload', handleTileLoad);
    primaryLayer.on('tileerror', handleTileError);
    primaryLayer.addTo(baseGroup);

    return () => {
      cancelled = true;
      window.clearTimeout(stallTimer);
      primaryLayer.off('tileload', handleTileLoad);
      primaryLayer.off('tileerror', handleTileError);
      reliefUnderlay?.remove();
      baseGroup.clearLayers();
    };
  }, [mapReady, tileLayerId, retryNonce]);

  // 2b. Render subtle non-interactive Biblical-era region and water labels
  useEffect(() => {
    const map = mapRef.current;
    const labelsGroup = eraLabelsLayerGroupRef.current;
    if (!mapReady || !map || !labelsGroup) return;

    renderHistoricalLabels(map, labelsGroup, effectiveShowLabels);
  }, [mapReady, effectiveShowLabels, tileLayerId]);

  // 3. Render OpenBible place markers
  useEffect(() => {
    const map = mapRef.current;
    const placesGroup = placesLayerGroupRef.current;
    if (!mapReady || !map || !placesGroup) return;

    placesGroup.clearLayers();
    const hasJourney = Boolean(
      activeJourney && activeJourney.waypoints.length > 0,
    );
    // Keep journey routes completely clean without green/yellow/red site confidence dots
    if (hasJourney) return;

    for (const place of places) {
      const confidence = resolvePlaceConfidence(place);
      const palette = CONFIDENCE_PALETTE[confidence];
      const isSelected = place.id === selectedPlaceId;
      const tooltipHtml = [
        `<strong>${escapeHtml(place.name)}</strong>`,
        place.modernName ? `<div>${escapeHtml(place.modernName)}</div>` : '',
        `<div style="opacity:0.85">${escapeHtml(palette.label)}${
          place.verseCount ? ` · ${place.verseCount} refs` : ''
        }</div>`,
      ].join('');

      const placePopupHtml = buildPlacePopupHtml(place, palette.label);

      if (isSelected) {
        const selectedMarker = L.marker([place.lat, place.lon], {
          zIndexOffset: 900,
          icon: L.divIcon({
            className: 'ub-selected-place-wrapper',
            iconSize: [24, 24],
            iconAnchor: [12, 12],
            html: '<div class="ub-selected-place-pin"></div>',
          }),
        });
        selectedMarker.bindTooltip(tooltipHtml, {
          direction: 'top',
          offset: [0, -12],
          className: 'ub-map-tooltip',
        });
        selectedMarker.bindPopup(placePopupHtml, {
          className: 'ub-map-popup',
          maxWidth: 290,
          offset: [0, -10],
        });
        selectedMarker.on('click', () => {
          clickedPlaceIdRef.current = place.id;
          latestPropsRef.current.onSelectPlace?.(place.id);
          safeFlyTo(map, place.lat, place.lon, Math.max(map.getZoom(), 8));
        });
        selectedMarker.addTo(placesGroup);
      } else {
        const radius = (place.verseCount ?? 0) >= 40 ? 7 : 5.5;
        const circle = L.circleMarker([place.lat, place.lon], {
          radius: hasJourney ? Math.max(4.5, radius - 1) : radius,
          fillColor: palette.fill,
          color: '#f7f4ea',
          weight: 1.6,
          opacity: hasJourney ? 0.72 : 0.95,
          fillOpacity: hasJourney ? 0.55 : 0.9,
        });
        circle.bindTooltip(tooltipHtml, {
          direction: 'top',
          offset: [0, -6],
          className: 'ub-map-tooltip',
        });
        circle.bindPopup(placePopupHtml, {
          className: 'ub-map-popup',
          maxWidth: 290,
          offset: [0, -6],
        });
        circle.on('click', () => {
          clickedPlaceIdRef.current = place.id;
          latestPropsRef.current.onSelectPlace?.(place.id);
          safeFlyTo(map, place.lat, place.lon, Math.max(map.getZoom(), 8));
        });
        circle.addTo(placesGroup);
      }
    }
  }, [mapReady, places, selectedPlaceId, activeJourney]);

  // 4. Render active biblical journey polylines, directional arrows, and START/stop/END markers
  useEffect(() => {
    const map = mapRef.current;
    const journeyGroup = journeyLayerGroupRef.current;
    const arrowsGroup = journeyArrowsLayerGroupRef.current;
    const stopLabelsGroup = journeyStopLabelsLayerGroupRef.current;
    if (!mapReady || !map || !journeyGroup || !arrowsGroup || !stopLabelsGroup)
      return;

    journeyGroup.clearLayers();
    arrowsGroup.clearLayers();
    stopLabelsGroup.clearLayers();

    if (!activeJourney || activeJourney.waypoints.length === 0) return;

    const routeColor = activeJourney.routeColor || '#c5a15a';
    const waypoints = activeJourney.waypoints;

    for (let i = 0; i < waypoints.length - 1; i += 1) {
      const fromWp = waypoints[i]!;
      const toWp = waypoints[i + 1]!;
      const dashed = isDashedLeg(fromWp, toWp);
      const isActiveLeg =
        typeof activeWaypointIndex === 'number' && activeWaypointIndex === i;
      const legPoints = animatedRoute.legs[i]?.points ?? [
        [fromWp.lat, fromWp.lon],
        [toWp.lat, toWp.lon],
      ];

      // High-contrast casing along curved/zigzag path so route stands out cleanly
      const casing = L.polyline(legPoints, {
        color: isActiveLeg ? '#f4d898' : '#0f1c16',
        weight: isActiveLeg ? 9 : 5.5,
        opacity: isActiveLeg ? 0.52 : 0.55,
        lineCap: 'round',
        lineJoin: 'round',
        ...(dashed ? { dashArray: '8 7' } : {}),
      });
      casing.addTo(journeyGroup);

      const segment = L.polyline(legPoints, {
        color: isActiveLeg ? '#c5a15a' : routeColor,
        weight: isActiveLeg ? 4.5 : 3.2,
        opacity: isActiveLeg ? 1 : 0.92,
        lineCap: 'round',
        lineJoin: 'round',
        ...(dashed ? { dashArray: '8 7' } : {}),
      });
      segment.on('click', () => {
        latestPropsRef.current.onSelectWaypoint?.(i);
      });
      segment.addTo(journeyGroup);
    }

    waypoints.forEach((wp, idx) => {
      const title = getWaypointTitle(wp);
      const badgeText = getWaypointBadgeText(wp, idx, waypoints.length);
      const isStart = badgeText === 'START';
      const isEnd = badgeText === 'END';
      const isActive =
        typeof activeWaypointIndex === 'number' && activeWaypointIndex === idx;
      const isCandidate = wp.confidence === 'candidate';

      const roleClass = isStart
        ? 'ub-wp-start'
        : isEnd
          ? 'ub-wp-end'
          : 'ub-wp-stop';

      const customStyle =
        !isStart && !isEnd
          ? `style="background-color: ${escapeHtml(routeColor)};"`
          : '';

      const iconWidth = isStart || isEnd ? 54 : 24;
      const iconHeight = 24;

      const marker = L.marker([wp.lat, wp.lon], {
        zIndexOffset: isActive ? 1050 : isStart || isEnd ? 850 : 750,
        icon: L.divIcon({
          className: 'ub-wp-wrapper',
          iconSize: [iconWidth, iconHeight],
          iconAnchor: [iconWidth / 2, iconHeight / 2],
          html: `<div class="ub-wp-badge ${roleClass} ${isActive ? 'ub-wp-active' : ''}" ${customStyle}>${escapeHtml(badgeText)}</div>`,
        }),
      });

      const methodLabel =
        wp.travelMethod === 'sea'
          ? 'Sea'
          : wp.travelMethod === 'mixed'
            ? 'Land & Sea'
            : wp.travelMethod === 'foot'
              ? 'Land'
              : '';

      const tooltipHtml = [
        `<strong>${escapeHtml(badgeText)}: ${escapeHtml(title)}</strong>`,
        wp.modernName ? `<div>${escapeHtml(wp.modernName)}</div>` : '',
        wp.scriptureRef?.readable
          ? `<div>${escapeHtml(formatPlainVerseRef(wp.scriptureRef))}${methodLabel ? ` · ${methodLabel}` : ''}</div>`
          : '',
        isCandidate
          ? '<div style="color:#fcd34d">Candidate / debated identification</div>'
          : '',
      ].join('');

      marker.bindTooltip(tooltipHtml, {
        direction: 'top',
        offset: [0, -14],
        className: 'ub-map-tooltip',
      });

      const popupHtml = buildWaypointPopupHtml(
        wp,
        badgeText,
        title,
        methodLabel,
        isCandidate,
      );
      marker.bindPopup(popupHtml, {
        className: 'ub-map-popup',
        maxWidth: 290,
        offset: [0, -8],
      });

      marker.on('click', () => {
        latestPropsRef.current.onSelectWaypoint?.(idx);
        safeFlyTo(map, wp.lat, wp.lon, Math.max(map.getZoom(), 7));
      });

      marker.addTo(journeyGroup);
    });

    renderJourneyArrows(
      map,
      arrowsGroup,
      activeJourney,
      activeWaypointIndex,
      (idx) => latestPropsRef.current.onSelectWaypoint?.(idx),
    );
    renderJourneyStopLabels(
      map,
      stopLabelsGroup,
      activeJourney,
      activeWaypointIndex,
      showVerseLabels,
      isFullscreen,
      (idx) => latestPropsRef.current.onSelectWaypoint?.(idx),
    );
  }, [
    mapReady,
    activeJourney,
    activeWaypointIndex,
    showVerseLabels,
    isFullscreen,
    animatedRoute,
  ]);

  // 4b. Auto-start smooth 12-second travelling animation when selecting a journey
  useEffect(() => {
    const jId = activeJourney?.id ?? null;
    if (prevAnimJourneyIdRef.current === jId) return;
    prevAnimJourneyIdRef.current = jId;

    if (travelRafRef.current !== null) {
      cancelAnimationFrame(travelRafRef.current);
      travelRafRef.current = null;
    }

    if (!activeJourney || activeJourney.waypoints.length < 2) {
      setIsTravelPlaying(false);
      setTravelProgress(0);
      setTravelPlaceName('');
      travelOffsetRef.current = 0;
      lastTravelStopRef.current = -1;
      travelAnimLayerGroupRef.current?.clearLayers();
      travelMarkerRef.current = null;
      travelTrailRef.current = null;
      travelHighlightRingRef.current = null;
      return;
    }

    const firstWp = activeJourney.waypoints[0]!;
    setTravelPlaceName(getWaypointTitle(firstWp));
    setTravelProgress(0);
    travelOffsetRef.current = 0;
    lastTravelStopRef.current = 0;
    setIsTravelPlaying(true);
  }, [activeJourney]);

  // 4c. Animate glowing traveller marker, trail & highlighted place over 12 seconds
  useEffect(() => {
    const map = mapRef.current;
    const animGroup = travelAnimLayerGroupRef.current;
    if (!mapReady || !map || !animGroup || !activeJourney) return;
    if (activeJourney.waypoints.length < 2 || animatedRoute.points.length < 2) {
      return;
    }

    if (!travelTrailRef.current) {
      travelTrailRef.current = L.polyline([animatedRoute.points[0]!], {
        color: '#ffe082',
        weight: 5,
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(animGroup);
    }

    if (!travelHighlightRingRef.current) {
      const startWp = activeJourney.waypoints[0]!;
      travelHighlightRingRef.current = L.marker([startWp.lat, startWp.lon], {
        interactive: false,
        zIndexOffset: 1080,
        icon: L.divIcon({
          className: 'ub-travel-ring-wrap',
          iconSize: [44, 44],
          iconAnchor: [22, 22],
          html: '<div class="ub-travel-place-pulse"></div>',
        }),
      }).addTo(animGroup);
    }

    if (!travelMarkerRef.current) {
      const startPt = animatedRoute.points[0]!;
      travelMarkerRef.current = L.marker(startPt, {
        interactive: false,
        zIndexOffset: 1200,
        icon: L.divIcon({
          className: 'ub-travel-marker-wrap',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          html: '<div class="ub-travel-dot"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2L19 21l-7-4-7 4 7-19z"/></svg></div>',
        }),
      }).addTo(animGroup);
    }

    if (!isTravelPlaying) return;

    travelStartTimeRef.current =
      performance.now() - travelOffsetRef.current * TRAVEL_DURATION_MS;

    const tick = (now: number) => {
      const elapsed = now - travelStartTimeRef.current;
      const t = Math.min(1, elapsed / TRAVEL_DURATION_MS);
      travelOffsetRef.current = t;

      const sample = sampleRouteAtProgress(animatedRoute, t);
      travelMarkerRef.current?.setLatLng([sample.lat, sample.lon]);

      const trailPoints = animatedRoute.points.slice(
        0,
        sample.reachedPointCount,
      );
      trailPoints.push([sample.lat, sample.lon]);
      travelTrailRef.current?.setLatLngs(trailPoints);

      const activeWp = activeJourney.waypoints[sample.activeStopIndex];
      if (activeWp && sample.activeStopIndex !== lastTravelStopRef.current) {
        lastTravelStopRef.current = sample.activeStopIndex;
        const name = getWaypointTitle(activeWp);
        setTravelPlaceName(name);
        travelHighlightRingRef.current?.setLatLng([activeWp.lat, activeWp.lon]);
      }

      setTravelProgress(t);

      if (t < 1) {
        travelRafRef.current = requestAnimationFrame(tick);
      } else {
        setIsTravelPlaying(false);
        travelRafRef.current = null;
      }
    };

    travelRafRef.current = requestAnimationFrame(tick);
    return () => {
      if (travelRafRef.current !== null) {
        cancelAnimationFrame(travelRafRef.current);
        travelRafRef.current = null;
      }
    };
  }, [mapReady, activeJourney, animatedRoute, isTravelPlaying]);

  // 5. Smooth camera transitions when props change (region, journey, stop, selected place)
  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map) return;

    const currentJourneyId = activeJourney?.id ?? null;
    const journeyChanged = prevJourneyIdRef.current !== currentJourneyId;
    prevJourneyIdRef.current = currentJourneyId;

    const nextRegionKey = regionBounds
      ? `${regionBounds.minLat},${regionBounds.maxLat},${regionBounds.minLon},${regionBounds.maxLon}`
      : null;
    const regionChanged = prevRegionKeyRef.current !== nextRegionKey;
    prevRegionKeyRef.current = nextRegionKey;

    const currentWaypointIdx = activeWaypointIndex ?? null;
    const waypointChanged = prevWaypointIndexRef.current !== currentWaypointIdx;
    prevWaypointIndexRef.current = currentWaypointIdx;

    const fitChanged = prevFitTriggerRef.current !== fitTrigger;
    prevFitTriggerRef.current = fitTrigger;

    if (fitChanged) {
      fitMapToContext(
        map,
        { activeJourney, regionBounds, places: latestPropsRef.current.places },
        true,
      );
      return;
    }

    if (journeyChanged) {
      fitMapToContext(
        map,
        { activeJourney, regionBounds, places: latestPropsRef.current.places },
        true,
      );
      return;
    }

    if (
      activeJourney &&
      activeJourney.waypoints.length > 0 &&
      waypointChanged
    ) {
      if (
        typeof currentWaypointIdx === 'number' &&
        activeJourney.waypoints[currentWaypointIdx]
      ) {
        const wp = activeJourney.waypoints[currentWaypointIdx]!;
        safeFlyTo(map, wp.lat, wp.lon, Math.max(map.getZoom(), 7));
      } else {
        fitMapToContext(
          map,
          {
            activeJourney,
            regionBounds,
            places: latestPropsRef.current.places,
          },
          true,
        );
      }
      return;
    }

    if (regionChanged && !activeJourney) {
      fitMapToContext(
        map,
        { regionBounds, places: latestPropsRef.current.places },
        true,
      );
    }
  }, [mapReady, activeJourney, activeWaypointIndex, regionBounds, fitTrigger]);

  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map) return;

    const prevId = prevSelectedPlaceIdRef.current;
    prevSelectedPlaceIdRef.current = selectedPlaceId ?? null;

    if (!selectedPlaceId || selectedPlaceId === prevId) return;
    if (clickedPlaceIdRef.current === selectedPlaceId) {
      clickedPlaceIdRef.current = null;
      return;
    }
    if (activeJourney && activeJourney.waypoints.length > 0) return;

    const target = places.find((p) => p.id === selectedPlaceId);
    if (target) {
      safeFlyTo(map, target.lat, target.lon, Math.max(map.getZoom(), 8));
    }
  }, [mapReady, selectedPlaceId, places, activeJourney]);

  const handleSelectTileLayer = useCallback((id: MapTileLayerId) => {
    userOverrodeLayerRef.current = true;
    autoFallbackAttemptedRef.current = false;
    setTileNotice(null);
    setTileLayerId(id);
  }, []);

  const handleToggleLabels = useCallback(() => {
    setEraLabelsMode((prev) => {
      const currentlyShowing =
        prev === 'on' ? true : prev === 'off' ? false : tileLayerId !== 'roman';
      return currentlyShowing ? 'off' : 'on';
    });
  }, [tileLayerId]);

  const handleZoomIn = useCallback(() => {
    const map = mapRef.current;
    if (!map || !isMapVisible(map)) return;
    map.zoomIn();
  }, []);

  const handleZoomOut = useCallback(() => {
    const map = mapRef.current;
    if (!map || !isMapVisible(map)) return;
    map.zoomOut();
  }, []);

  const handlePan = useCallback((dx: number, dy: number) => {
    const map = mapRef.current;
    if (!map || !isMapVisible(map)) return;
    map.panBy([dx, dy], { animate: true, duration: 0.35 });
  }, []);

  const handleFitView = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    fitMapToContext(map, latestPropsRef.current, true);
  }, []);

  // Fullscreen resize sync, compact mobile traveler drawer default, & Escape shortcut
  useEffect(() => {
    if (!isFullscreen) return;
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsTravelerMenuOpen(false);
    } else {
      setIsTravelerMenuOpen(true);
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const map = mapRef.current;
    const raf = requestAnimationFrame(() => {
      map?.invalidateSize({ pan: false });
      const current = latestPropsRef.current;
      if (map && journeyStopLabelsLayerGroupRef.current) {
        renderJourneyStopLabels(
          map,
          journeyStopLabelsLayerGroupRef.current,
          current.activeJourney,
          current.activeWaypointIndex,
          current.showVerseLabels,
          true,
          current.onSelectWaypoint,
        );
      }
    });

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      cancelAnimationFrame(raf);
      requestAnimationFrame(() => {
        mapRef.current?.invalidateSize({ pan: false });
      });
    };
  }, [isFullscreen]);

  const tileOptions = useMemo(() => Object.values(TILE_PROVIDERS), []);

  const searchCatalog = useMemo<MapSearchEntry[]>(() => {
    const seen = new Set<string>();
    const entries: MapSearchEntry[] = [];

    for (const label of HISTORICAL_LABELS) {
      const key = `region:${label.name.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      entries.push({
        id: key,
        name: label.name,
        subtitle:
          label.kind === 'water'
            ? 'Biblical Sea / River'
            : label.kind === 'macro'
              ? 'Biblical Region'
              : 'Historical Territory',
        lat: label.lat,
        lon: label.lon,
        recommendedZoom: label.kind === 'macro' ? 7 : 8,
        kind: 'region',
      });
    }

    const placeSource =
      searchablePlaces && searchablePlaces.length > 0
        ? searchablePlaces
        : places;
    for (const pl of placeSource) {
      const key = `place:${pl.name.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const firstVerse = pl.verses?.[0]
        ? formatPlainVerseRef(pl.verses[0])
        : undefined;
      const parts = [
        pl.modernName || '',
        pl.verseCount ? `${pl.verseCount} refs` : '',
      ].filter(Boolean);
      entries.push({
        id: `place:${pl.id}`,
        name: pl.name,
        subtitle: parts.join(' · ') || 'Biblical Site',
        lat: pl.lat,
        lon: pl.lon,
        recommendedZoom: 8,
        kind: 'place',
        placeId: pl.id,
        refText: firstVerse,
      });
    }

    const allJourneys = [
      ...(activeJourney ? [activeJourney] : []),
      ...(searchableJourneys ?? []),
    ];
    for (const j of allJourneys) {
      for (const wp of j.waypoints) {
        const title = getWaypointTitle(wp);
        const key = `wp:${title.toLowerCase()}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const refText = getPrimaryWaypointRefText(wp) || undefined;
        entries.push({
          id: `wp:${j.id}:${wp.id ?? title}`,
          name: title,
          subtitle: `${j.title}${refText ? ` · ${refText}` : ''}`,
          lat: wp.lat,
          lon: wp.lon,
          recommendedZoom: 8,
          kind: 'waypoint',
          refText,
        });
      }
    }

    return entries;
  }, [places, searchablePlaces, activeJourney, searchableJourneys]);

  const searchResults = useMemo(() => {
    const norm = normalizeSearchText(placeQuery);
    if (!norm) return [];
    const phon = phoneticPlaceKey(placeQuery);
    return searchCatalog
      .map((entry) => ({
        entry,
        score: scoreSearchEntry(entry, norm, phon),
      }))
      .filter((item) => item.score > 0)
      .sort(
        (a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name),
      )
      .slice(0, 7)
      .map((item) => item.entry);
  }, [placeQuery, searchCatalog]);

  const handleSelectSearchEntry = useCallback(
    (entry: MapSearchEntry) => {
      setHighlightedSearchPlace(entry);
      setPlaceQuery(entry.name);
      setIsSearchOpen(false);
      if (entry.placeId && !activeJourney) {
        latestPropsRef.current.onSelectPlace?.(entry.placeId);
      }
      const map = mapRef.current;
      if (map) {
        safeFlyTo(map, entry.lat, entry.lon, entry.recommendedZoom);
      }
    },
    [activeJourney],
  );

  const handleClearSearchHighlight = useCallback(() => {
    setPlaceQuery('');
    setHighlightedSearchPlace(null);
    setIsSearchOpen(false);
  }, []);

  // 4b. Render blinking circle highlight & target dot for searched biblical place/region
  useEffect(() => {
    const map = mapRef.current;
    const highlightGroup = searchHighlightLayerGroupRef.current;
    if (!mapReady || !map || !highlightGroup) return;

    highlightGroup.clearLayers();
    if (!highlightedSearchPlace) return;

    const item = highlightedSearchPlace;
    const icon = L.divIcon({
      className: 'ub-search-highlight-wrapper',
      iconSize: [0, 0],
      iconAnchor: [0, 0],
      html: `<div class="ub-search-target" role="status" aria-label="Highlighted location: ${escapeHtml(item.name)}">
        <span class="ub-search-blink-halo"></span>
        <span class="ub-search-blink-ring"></span>
        <span class="ub-search-blink-core"></span>
        <div class="ub-search-target-label">
          <span class="ub-search-target-name">${escapeHtml(item.name)}</span>
          ${item.refText || item.subtitle ? `<span class="ub-search-target-meta">${escapeHtml(item.refText || item.subtitle)}</span>` : ''}
        </div>
      </div>`,
    });

    const marker = L.marker([item.lat, item.lon], {
      icon,
      pane: 'ubSearchHighlightPane',
      zIndexOffset: 1300,
    });
    marker.addTo(highlightGroup);

    return () => {
      highlightGroup.clearLayers();
    };
  }, [mapReady, highlightedSearchPlace]);

  const hasJourney = Boolean(
    activeJourney && activeJourney.waypoints.length > 0,
  );

  return (
    <div
      className={`${styles.mapFrame} ${
        isFullscreen ? styles.mapFrameFullscreen : ''
      }`}
      style={!isFullscreen && height ? { height } : undefined}
      role="region"
      aria-label={ariaLabel}
      data-map-layer={tileLayerId}
      data-map-zoom={currentZoom}
      data-fullscreen={isFullscreen ? 'true' : 'false'}
    >
      <div ref={containerRef} className={styles.mapCanvas} />

      {isTilesLoading && (
        <div className={styles.tileLoadingPill} role="status">
          Loading map…
        </div>
      )}

      {/* Top Overlay: Historical Base Map Selector + Era Labels + Verse Refs + Full Screen + Zoom Level */}
      <div className={styles.topLeftControls}>
        <div
          className={styles.styleSelector}
          role="group"
          aria-label="Historical map base style"
        >
          {tileOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              title={opt.title}
              aria-pressed={tileLayerId === opt.id}
              className={`${styles.styleButton} ${
                tileLayerId === opt.id ? styles.styleButtonActive : ''
              }`}
              onClick={() => handleSelectTileLayer(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className={styles.topSearchWrap}>
          <div className={styles.searchBarBox} role="search">
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              aria-hidden="true"
              className={styles.searchIcon}
            >
              <circle cx="11" cy="11" r="7.5" />
              <path d="m20 20-3.8-3.8" />
            </svg>
            <input
              type="search"
              value={placeQuery}
              onChange={(e) => {
                setPlaceQuery(e.target.value);
                setIsSearchOpen(true);
                if (!e.target.value.trim()) {
                  setHighlightedSearchPlace(null);
                }
              }}
              onFocus={() => {
                if (placeQuery.trim()) setIsSearchOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchResults.length > 0) {
                  e.preventDefault();
                  handleSelectSearchEntry(searchResults[0]!);
                } else if (e.key === 'Escape') {
                  setIsSearchOpen(false);
                }
              }}
              placeholder="Search place (e.g. Canaan, Sinai)..."
              aria-label="Search place names on map"
              data-testid="map-place-search-input"
              className={styles.searchInput}
            />
            {(placeQuery || highlightedSearchPlace) && (
              <button
                type="button"
                className={styles.searchClearBtn}
                onClick={handleClearSearchHighlight}
                aria-label="Clear searched place highlight"
                title="Clear search highlight"
              >
                &times;
              </button>
            )}
          </div>

          {isSearchOpen && placeQuery.trim().length > 0 && (
            <div
              className={styles.searchDropdown}
              role="listbox"
              aria-label="Matching biblical places"
            >
              {searchResults.length > 0 ? (
                searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={highlightedSearchPlace?.id === item.id}
                    className={styles.searchOption}
                    onClick={() => handleSelectSearchEntry(item)}
                  >
                    <span className={styles.searchOptionName}>{item.name}</span>
                    <span className={styles.searchOptionSub}>
                      {item.subtitle}
                    </span>
                  </button>
                ))
              ) : (
                <div className={styles.searchEmpty}>
                  No place match for &ldquo;{placeQuery}&rdquo;
                </div>
              )}
            </div>
          )}
        </div>

        <div className={styles.topRightMeta}>
          {hasJourney && (
            <button
              type="button"
              className={`${styles.labelsToggle} ${
                showVerseLabels ? styles.labelsToggleActive : ''
              }`}
              aria-label="Toggle stop verse references"
              aria-pressed={showVerseLabels}
              title="Show or hide Bible book, chapter, and verse labels beside route stops"
              onClick={() => setShowVerseLabels((v) => !v)}
            >
              Verse Refs
            </button>
          )}

          <button
            type="button"
            className={`${styles.labelsToggle} ${
              effectiveShowLabels ? styles.labelsToggleActive : ''
            }`}
            aria-label="Toggle biblical era labels"
            aria-pressed={effectiveShowLabels}
            title="Show or hide historical region and sea labels"
            onClick={handleToggleLabels}
          >
            Era Labels
          </button>

          <button
            type="button"
            className={`${styles.labelsToggle} ${styles.fullscreenBtn} ${
              isFullscreen ? styles.labelsToggleActive : ''
            }`}
            aria-label={
              isFullscreen ? 'Exit full screen map' : 'Open full screen map'
            }
            aria-pressed={isFullscreen}
            title={
              isFullscreen
                ? 'Exit full screen map (Esc)'
                : 'Expand map to full screen'
            }
            onClick={() => setIsFullscreen((f) => !f)}
          >
            {isFullscreen ? '✕ Exit' : '⛶ Full Screen'}
          </button>

          <span
            className={styles.zoomBadge}
            aria-live="polite"
            title="Current map zoom level"
          >
            {currentZoom}&times;
          </span>
        </div>
      </div>

      {/* Resilient Tile Provider Fallback / Status Notice */}
      {tileNotice && (
        <div className={styles.tileBanner} role="status">
          <span>{tileNotice}</span>
          <div className={styles.tileBannerActions}>
            <button
              type="button"
              className={styles.tileBannerBtn}
              onClick={() => {
                autoFallbackAttemptedRef.current = false;
                setTileNotice(null);
                setRetryNonce((n) => n + 1);
              }}
            >
              Retry
            </button>
            <button
              type="button"
              className={styles.tileBannerBtn}
              aria-label="Dismiss map notice"
              onClick={() => setTileNotice(null)}
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {/* Floating Bottom-Right: Fullscreen Travelers Switcher (left of nav) + Navigation & Zoom Controls */}
      <div className={styles.navOverlay}>
        {isFullscreen &&
          journeyOptions &&
          journeyOptions.length > 0 &&
          onSelectJourneyOption && (
            <div
              className={styles.travelerDock}
              data-testid="map-fullscreen-travelers"
              aria-label="Switch traveler route in full screen"
            >
              <button
                type="button"
                className={styles.travelerHeaderBtn}
                aria-expanded={isTravelerMenuOpen}
                onClick={() => setIsTravelerMenuOpen((v) => !v)}
              >
                <span className={styles.travelerHeaderTitle}>
                  {activeJourney
                    ? `Traveler: ${activeJourney.title.split('—')[0]?.trim()}`
                    : 'All Sites · Travelers'}
                </span>
                <span aria-hidden="true">{isTravelerMenuOpen ? '▾' : '▸'}</span>
              </button>

              {isTravelerMenuOpen && (
                <div className={styles.travelerList} role="listbox">
                  <button
                    type="button"
                    role="option"
                    aria-selected={!activeJourney}
                    className={`${styles.travelerItem} ${!activeJourney ? styles.travelerItemActive : ''}`}
                    onClick={() => onSelectJourneyOption('none')}
                  >
                    <span
                      className={styles.travelerDot}
                      style={{ backgroundColor: '#c5a15a' }}
                    />
                    <span>All Sites</span>
                  </button>

                  {journeyOptions.map((opt) => {
                    const isSelected = activeJourney?.id === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`${styles.travelerItem} ${isSelected ? styles.travelerItemActive : ''}`}
                        onClick={() => onSelectJourneyOption(opt.id)}
                      >
                        <span
                          className={styles.travelerDot}
                          style={{
                            backgroundColor: opt.routeColor || '#1f6f54',
                          }}
                        />
                        <span>{opt.figureLabel}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        <div
          className={styles.controlPanel}
          role="group"
          aria-label="Map navigation and zoom controls"
        >
          <div className={styles.zoomRow}>
            <button
              type="button"
              className={styles.ctrlBtn}
              aria-label="Zoom in (+)"
              title="Zoom in"
              onClick={handleZoomIn}
            >
              +
            </button>
            <button
              type="button"
              className={styles.ctrlBtn}
              aria-label="Zoom out (-)"
              title="Zoom out"
              onClick={handleZoomOut}
            >
              &minus;
            </button>
          </div>

          <div className={styles.panPad} aria-label="Directional pan controls">
            <button
              type="button"
              className={`${styles.ctrlBtn} ${styles.panUp}`}
              aria-label="Pan up"
              title="Pan north / up"
              onClick={() => handlePan(0, -140)}
            >
              &uarr;
            </button>
            <button
              type="button"
              className={`${styles.ctrlBtn} ${styles.panLeft}`}
              aria-label="Pan left"
              title="Pan west / left"
              onClick={() => handlePan(-160, 0)}
            >
              &larr;
            </button>
            <span
              className={styles.panCenter}
              aria-hidden="true"
              title="Biblical Compass"
            >
              &#x2726;
            </span>
            <button
              type="button"
              className={`${styles.ctrlBtn} ${styles.panRight}`}
              aria-label="Pan right"
              title="Pan east / right"
              onClick={() => handlePan(160, 0)}
            >
              &rarr;
            </button>
            <button
              type="button"
              className={`${styles.ctrlBtn} ${styles.panDown}`}
              aria-label="Pan down"
              title="Pan south / down"
              onClick={() => handlePan(0, 140)}
            >
              &darr;
            </button>
          </div>

          <button
            type="button"
            className={`${styles.ctrlBtn} ${styles.fitBtn}`}
            aria-label="Fit view"
            title="Fit view to active region or route"
            onClick={handleFitView}
          >
            Fit View
          </button>
        </div>
      </div>

      {/* Bottom-center Travelling Animation Controls (only for multi-stop routes) */}
      {hasJourney && activeJourney && activeJourney.waypoints.length >= 2 && (
        <div
          className={styles.travelBar}
          aria-label="Route travel animation controls"
          data-testid="map-travel-bar"
        >
          <button
            type="button"
            className={styles.travelBtn}
            onClick={() => {
              if (travelProgress >= 0.999) {
                travelOffsetRef.current = 0;
                lastTravelStopRef.current = -1;
                setTravelProgress(0);
                setIsTravelPlaying(true);
              } else {
                setIsTravelPlaying((p) => !p);
              }
            }}
            aria-label={
              isTravelPlaying
                ? 'Pause travel animation'
                : travelProgress >= 0.999
                  ? 'Replay travel animation'
                  : 'Play travel animation'
            }
          >
            {isTravelPlaying
              ? '⏸ Pause'
              : travelProgress >= 0.999
                ? '↻ Replay'
                : '▶ Travel'}
          </button>
          <div className={styles.travelMeta}>
            <span className={styles.travelPlaceLabel}>
              {travelPlaceName || getWaypointTitle(activeJourney.waypoints[0]!)}
            </span>
            <div className={styles.travelTrack} aria-hidden="true">
              <div
                className={styles.travelFill}
                style={{ width: `${Math.round(travelProgress * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Bottom-left Compact Legend */}
      <div className={styles.legendBox} aria-label="Map symbol legend">
        {hasJourney ? (
          <>
            <span className={styles.legendItem}>
              <span
                className={styles.legendDot}
                style={{ backgroundColor: '#1f6f54' }}
              />
              START
            </span>
            <span className={styles.legendItem}>
              <span className={styles.legendLineSolid} />
              Land
            </span>
            <span className={styles.legendItem}>
              <span className={styles.legendLineDashed} />
              Sea / Candidate
            </span>
            <span className={styles.legendItem}>
              <span
                className={styles.legendDot}
                style={{ backgroundColor: '#8f2d2d' }}
              />
              END
            </span>
          </>
        ) : (
          <>
            <span className={styles.legendItem}>
              <span
                className={styles.legendDot}
                style={{ backgroundColor: '#1f6f54' }}
              />
              High
            </span>
            <span className={styles.legendItem}>
              <span
                className={styles.legendDot}
                style={{ backgroundColor: '#c5a15a' }}
              />
              Probable
            </span>
            <span className={styles.legendItem}>
              <span
                className={styles.legendDot}
                style={{ backgroundColor: '#c2591b' }}
              />
              Candidate
            </span>
          </>
        )}
      </div>
    </div>
  );
}

export default RealInteractiveBibleMap;
