import type { HimalayanRangeRecord, LayerKey } from '../data/copy';

export type ActiveLayers = Record<LayerKey, boolean>;

export interface RankedHimalayanRange extends HimalayanRangeRecord {
  computedScore: number;
  rank: number;
}

export const LAYER_WEIGHTS: Record<LayerKey, number> = {
  elevation: 40,
  glacier: 30,
  slope: 30,
};

const LAYER_ORDER: LayerKey[] = ['elevation', 'glacier', 'slope'];

export function getActiveLayerList(active: ActiveLayers): LayerKey[] {
  return LAYER_ORDER.filter((key) => active[key]);
}

export function formatActiveLayers(active: ActiveLayers): string {
  const keys = getActiveLayerList(active);
  if (keys.length === 0) return 'NONE';
  return keys
    .map((k) => (k === 'slope' ? 'RELIEF' : k.toUpperCase()))
    .join(' + ');
}

export function computeRangeScore(
  range: HimalayanRangeRecord,
  active: ActiveLayers
): number | null {
  let weightSum = 0;
  let weightedTotal = 0;

  for (const key of LAYER_ORDER) {
    if (active[key]) {
      const w = LAYER_WEIGHTS[key];
      weightSum += w;
      weightedTotal += range.scores[key] * w;
    }
  }

  if (weightSum === 0) return null;
  return Math.round(weightedTotal / weightSum);
}

export function rankRanges(
  ranges: HimalayanRangeRecord[],
  active: ActiveLayers
): RankedHimalayanRange[] {
  const activeKeys = getActiveLayerList(active);
  if (activeKeys.length === 0) {
    return [];
  }

  const scored = ranges.map((range) => ({
    ...range,
    computedScore: computeRangeScore(range, active) ?? 0,
    rank: 0,
  }));

  scored.sort((a, b) => {
    if (b.computedScore !== a.computedScore) {
      return b.computedScore - a.computedScore;
    }
    // Tie-breaker: highest peak elevation descending, then range ID
    if (b.peakElevationM !== a.peakElevationM) {
      return b.peakElevationM - a.peakElevationM;
    }
    return a.id.localeCompare(b.id);
  });

  return scored.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}
