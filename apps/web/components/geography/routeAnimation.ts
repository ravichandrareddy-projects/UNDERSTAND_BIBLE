export interface LatLon {
  lat: number;
  lon: number;
}

export interface RouteLegGeometry {
  fromIndex: number;
  toIndex: number;
  points: [number, number][];
}

export interface FullAnimatedRoute {
  points: [number, number][];
  cumulativeLengths: number[];
  totalLength: number;
  stopProgressFractions: number[]; // fraction [0..1] along the full path where each waypoint sits
  legs: RouteLegGeometry[];
}

export interface RouteSampleState {
  lat: number;
  lon: number;
  headingDeg: number;
  activeStopIndex: number;
  activeLegIndex: number;
  reachedPointCount: number; // number of vertices in full route up to current position
}

/**
 * Generates an organic multi-segment zigzag / gently winding route between two
 * geographic points so biblical travel routes never appear as stiff straight lines.
 */
export function buildZigzagLegPoints(
  from: LatLon,
  to: LatLon,
  legIndex: number,
  options?: { isSea?: boolean; segments?: number },
): [number, number][] {
  const dLat = to.lat - from.lat;
  const dLon = to.lon - from.lon;
  const dist = Math.hypot(dLat, dLon);

  if (dist < 0.0005) {
    return [
      [from.lat, from.lon],
      [to.lat, to.lon],
    ];
  }

  const isSea = Boolean(options?.isSea);
  // Choose bend count proportional to distance (at least 4 bends on visible legs)
  const bends =
    options?.segments ??
    Math.min(10, Math.max(4, Math.round(dist * (isSea ? 1.5 : 3.2))));

  // Unit perpendicular vector
  const px = -dLat / dist;
  const py = dLon / dist;

  // Sea routes curve smoothly to one side; land routes weave gently in a realistic zigzag
  const baseAmp = Math.min(dist * (isSea ? 0.14 : 0.18), isSea ? 0.9 : 0.55);
  const signSeed = legIndex % 2 === 0 ? 1 : -1;

  const result: [number, number][] = [[from.lat, from.lon]];

  for (let i = 1; i < bends; i += 1) {
    const t = i / bends;
    const envelope = Math.sin(t * Math.PI); // smoothly returns to 0 at start & end
    let offset: number;
    if (isSea) {
      offset = signSeed * baseAmp * envelope;
    } else {
      // Deterministic zigzag alternating left/right with subtle organic variation
      const wave = Math.sin(t * Math.PI * (bends % 2 === 0 ? 3 : 2.5));
      const zig = (i % 2 === 0 ? -1 : 1) * 0.55 + wave * 0.45;
      offset = signSeed * baseAmp * envelope * zig;
    }

    const lat = from.lat + dLat * t + py * offset;
    const lon = from.lon + dLon * t + px * offset;
    result.push([lat, lon]);
  }

  result.push([to.lat, to.lon]);
  return result;
}

/**
 * Builds a complete multi-leg zigzag path with arc-length lookup tables so a
 * travelling marker can animate smoothly from start to finish in 10–15 seconds.
 */
export function buildFullZigzagRoute(
  waypoints: Array<{
    lat: number;
    lon: number;
    travelMethod?: string | undefined;
  }>,
): FullAnimatedRoute {
  if (waypoints.length === 0) {
    return {
      points: [],
      cumulativeLengths: [],
      totalLength: 0,
      stopProgressFractions: [],
      legs: [],
    };
  }
  if (waypoints.length === 1) {
    const only = waypoints[0]!;
    return {
      points: [[only.lat, only.lon]],
      cumulativeLengths: [0],
      totalLength: 0,
      stopProgressFractions: [0],
      legs: [],
    };
  }

  const allPoints: [number, number][] = [];
  const stopVertexIndices: number[] = [0];
  const legs: RouteLegGeometry[] = [];

  for (let i = 0; i < waypoints.length - 1; i += 1) {
    const from = waypoints[i]!;
    const to = waypoints[i + 1]!;
    const isSea = from.travelMethod === 'sea' || to.travelMethod === 'sea';
    const legPoints = buildZigzagLegPoints(from, to, i, { isSea });
    legs.push({ fromIndex: i, toIndex: i + 1, points: legPoints });

    if (i === 0) {
      allPoints.push(...legPoints);
    } else {
      allPoints.push(...legPoints.slice(1));
    }
    stopVertexIndices.push(allPoints.length - 1);
  }

  const cumulativeLengths: number[] = [0];
  let totalLength = 0;
  for (let i = 1; i < allPoints.length; i += 1) {
    const prev = allPoints[i - 1]!;
    const curr = allPoints[i]!;
    totalLength += Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);
    cumulativeLengths.push(totalLength);
  }

  const stopProgressFractions = stopVertexIndices.map((vIdx) =>
    totalLength > 0 ? (cumulativeLengths[vIdx] ?? 0) / totalLength : 0,
  );

  return {
    points: allPoints,
    cumulativeLengths,
    totalLength,
    stopProgressFractions,
    legs,
  };
}

/**
 * Computes the traveller marker position, facing angle, active place index,
 * and drawn trail slice for normalized progress t in [0, 1].
 */
export function sampleRouteAtProgress(
  route: FullAnimatedRoute,
  rawT: number,
): RouteSampleState {
  const t = Math.max(0, Math.min(1, rawT));
  if (route.points.length === 0) {
    return {
      lat: 0,
      lon: 0,
      headingDeg: 0,
      activeStopIndex: 0,
      activeLegIndex: 0,
      reachedPointCount: 0,
    };
  }
  if (route.points.length === 1 || route.totalLength <= 0) {
    return {
      lat: route.points[0]![0],
      lon: route.points[0]![1],
      headingDeg: 0,
      activeStopIndex: 0,
      activeLegIndex: 0,
      reachedPointCount: 1,
    };
  }

  const targetDist = t * route.totalLength;
  let segIdx = 0;
  for (let i = 1; i < route.cumulativeLengths.length; i += 1) {
    if ((route.cumulativeLengths[i] ?? 0) >= targetDist) {
      segIdx = i - 1;
      break;
    }
    segIdx = i - 1;
  }

  const d0 = route.cumulativeLengths[segIdx] ?? 0;
  const d1 = route.cumulativeLengths[segIdx + 1] ?? d0;
  const localT = d1 > d0 ? (targetDist - d0) / (d1 - d0) : 0;

  const p0 = route.points[segIdx]!;
  const p1 = route.points[segIdx + 1] ?? p0;

  const lat = p0[0] + (p1[0] - p0[0]) * localT;
  const lon = p0[1] + (p1[1] - p0[1]) * localT;
  const headingDeg =
    (Math.atan2(-(p1[0] - p0[0]), p1[1] - p0[1]) * 180) / Math.PI;

  // Determine the current place & leg based on stop fractions
  let activeLegIndex = 0;
  let activeStopIndex = 0;
  for (let s = 0; s < route.stopProgressFractions.length; s += 1) {
    const frac = route.stopProgressFractions[s] ?? 0;
    if (t >= frac - 0.005) {
      activeStopIndex = s;
      activeLegIndex = Math.min(Math.max(0, route.legs.length - 1), s);
    }
  }

  return {
    lat,
    lon,
    headingDeg,
    activeStopIndex,
    activeLegIndex,
    reachedPointCount: Math.min(route.points.length, segIdx + 2),
  };
}
