'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { formatPlainVerseRef, type MapScriptureRef } from './verseFormat';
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

export interface RealInteractiveBibleMapProps {
  /** Ancient biblical sites to plot on the map */
  places?: MapPlaceItem[] | undefined;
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
  ancient: {
    id: 'ancient',
    label: 'Ancient Atlas',
    title: 'Ancient Atlas (CAWM Historical Topography & Coastlines)',
    url: 'https://cawm.lib.uiowa.edu/tiles/{z}/{x}/{y}.png',
    attribution:
      'Consortium of Ancient World Mappers (CAWM / University of Iowa, CC BY 4.0)',
    minZoom: 2,
    maxNativeZoom: 11,
    maxZoom: 15,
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
    fallbackId: 'ancient',
  },
  relief: {
    id: 'relief',
    label: 'Earth Relief',
    title: 'Physical Earth Relief (Esri World Shaded Relief)',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Esri World Shaded Relief',
    minZoom: 2,
    maxNativeZoom: 13,
    maxZoom: 15,
    fallbackId: 'ancient',
  },
  satellite: {
    id: 'satellite',
    label: 'Satellite',
    title: 'Satellite Landscape Imagery (Esri World Imagery)',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Esri World Imagery',
    minZoom: 2,
    maxNativeZoom: 17,
    maxZoom: 17,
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
  selectedPlaceId = null,
  onSelectPlace,
  regionBounds,
  activeJourney = null,
  activeWaypointIndex = null,
  onSelectWaypoint,
  height,
  ariaLabel = 'Interactive biblical world map',
  defaultTileLayer = 'ancient',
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

  const [mapReady, setMapReady] = useState(false);
  const [tileLayerId, setTileLayerId] =
    useState<MapTileLayerId>(defaultTileLayer);
  const [eraLabelsMode, setEraLabelsMode] = useState<'auto' | 'on' | 'off'>(
    'auto',
  );
  const [showVerseLabels, setShowVerseLabels] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentZoom, setCurrentZoom] = useState<number>(DEFAULT_ZOOM);
  const [tileNotice, setTileNotice] = useState<string | null>(null);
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

    const baseGroup = L.layerGroup().addTo(map);
    const eraLabelsGroup = L.layerGroup().addTo(map);
    const placesGroup = L.layerGroup().addTo(map);
    const journeyGroup = L.layerGroup().addTo(map);
    const arrowsGroup = L.layerGroup().addTo(map);
    const stopLabelsGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    baseLayerGroupRef.current = baseGroup;
    eraLabelsLayerGroupRef.current = eraLabelsGroup;
    placesLayerGroupRef.current = placesGroup;
    journeyLayerGroupRef.current = journeyGroup;
    journeyArrowsLayerGroupRef.current = arrowsGroup;
    journeyStopLabelsLayerGroupRef.current = stopLabelsGroup;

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

    // Fast edge-cached physical relief underlay (~300ms cold) prevents waiting on slower CAWM tiles
    let reliefUnderlay: L.TileLayer | null = null;
    if (tileLayerId === 'ancient') {
      const reliefProvider = TILE_PROVIDERS.relief;
      reliefUnderlay = L.tileLayer(reliefProvider.url, {
        minZoom: provider.minZoom,
        maxNativeZoom: reliefProvider.maxNativeZoom,
        maxZoom: provider.maxZoom,
        keepBuffer: 4,
        updateWhenZooming: false,
        updateWhenIdle: true,
        zIndex: 1,
      });
      reliefUnderlay.addTo(baseGroup);
    }

    const primaryLayer = L.tileLayer(provider.url, {
      attribution: provider.attribution,
      minZoom: provider.minZoom,
      maxNativeZoom: provider.maxNativeZoom,
      maxZoom: provider.maxZoom,
      keepBuffer: 4,
      updateWhenZooming: false,
      updateWhenIdle: true,
      zIndex: 2,
    });

    const handleTileLoad = () => {
      if (cancelled) return;
      loadedTiles += 1;
      failedTiles = 0;
      setTileNotice((prev) =>
        prev && prev.includes('unreachable') ? null : prev,
      );
    };

    const handleTileError = () => {
      if (cancelled) return;
      failedTiles += 1;
      if (loadedTiles === 0 && failedTiles >= 4) {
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

      // High-contrast casing so route stands out on Ancient Atlas, Roman, Relief, and Satellite tiles
      const casing = L.polyline(
        [
          [fromWp.lat, fromWp.lon],
          [toWp.lat, toWp.lon],
        ],
        {
          color: isActiveLeg ? '#f4d898' : '#0f1c16',
          weight: isActiveLeg ? 9 : 5.5,
          opacity: isActiveLeg ? 0.5 : 0.55,
          lineCap: 'round',
          lineJoin: 'round',
          ...(dashed ? { dashArray: '8 7' } : {}),
        },
      );
      casing.addTo(journeyGroup);

      const segment = L.polyline(
        [
          [fromWp.lat, fromWp.lon],
          [toWp.lat, toWp.lon],
        ],
        {
          color: isActiveLeg ? '#c5a15a' : routeColor,
          weight: isActiveLeg ? 4.5 : 3,
          opacity: isActiveLeg ? 1 : 0.92,
          lineCap: 'round',
          lineJoin: 'round',
          ...(dashed ? { dashArray: '8 7' } : {}),
        },
      );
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
  ]);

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

  // Fullscreen resize sync & Escape shortcut
  useEffect(() => {
    if (!isFullscreen) return;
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

      {/* Floating Right Navigation & Zoom Controls */}
      <div className={styles.navOverlay}>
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
