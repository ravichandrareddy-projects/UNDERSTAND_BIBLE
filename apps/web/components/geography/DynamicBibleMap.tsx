'use client';

import dynamic from 'next/dynamic';
import type { RealInteractiveBibleMapProps } from './RealInteractiveBibleMap';
import styles from './RealInteractiveBibleMap.module.css';

export type {
  MapJourney,
  MapJourneyOption,
  MapJourneyWaypoint,
  MapPlaceConfidence,
  MapPlaceItem,
  MapRegionBounds,
  MapTileLayerId,
  RealInteractiveBibleMapProps,
} from './RealInteractiveBibleMap';
export { formatPlainVerseRef, type MapScriptureRef } from './verseFormat';

function MapLoadingPlaceholder({ height }: { height?: string | undefined }) {
  return (
    <div
      className={styles.skeletonFrame}
      style={height ? { height } : undefined}
      role="status"
      aria-label="Loading interactive biblical map"
    >
      <div className={styles.skeletonTitle}>
        Loading Biblical Antiquity Map…
      </div>
      <div className={styles.skeletonSub}>
        Preparing historical atlas tiles, ancient places, and journey overlays
      </div>
    </div>
  );
}

const LazyRealInteractiveBibleMap = dynamic<RealInteractiveBibleMapProps>(
  () => import('./RealInteractiveBibleMap'),
  {
    ssr: false,
    loading: () => <MapLoadingPlaceholder />,
  },
);

/**
 * Client-only wrapper for RealInteractiveBibleMap using next/dynamic(ssr: false)
 * so Leaflet never accesses window or document during Next.js SSR.
 */
export function DynamicBibleMap(props: RealInteractiveBibleMapProps) {
  return <LazyRealInteractiveBibleMap {...props} />;
}

export default DynamicBibleMap;
