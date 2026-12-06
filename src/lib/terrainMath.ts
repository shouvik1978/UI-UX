import type { HimalayanRangeRecord } from '../data/copy';

export function formatCoord(value: number, posHem: string, negHem: string): string {
  const abs = Math.abs(value).toFixed(4);
  return `${abs}° ${value >= 0 ? posHem : negHem}`;
}

export type CameraViewLabel = 'PLAN' | 'OBLIQUE' | `ORBIT ${string}` | 'WIDE';

export function getViewLabelForProgress(
  scrollProgress: number,
  activeRangeId: string
): CameraViewLabel {
  if (scrollProgress < 0.16) return 'PLAN';
  if (scrollProgress < 0.36) return 'OBLIQUE';
  if (scrollProgress < 0.74) return `ORBIT ${activeRangeId}`;
  return 'WIDE';
}

export interface EarthCameraPose {
  center: {
    lat: number;
    lng: number;
    altitude: number;
  };
  range: number;
  heading: number;
  tilt: number;
  roll: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

/**
 * Computes a smooth Google Earth 3D camera pose for the active Himalayan massif
 * based on scroll position and active Relief layer emphasis.
 */
export function computeScrollCameraPose(
  range: HimalayanRangeRecord,
  scrollProgress: number,
  reliefActive: boolean
): EarthCameraPose {
  const p = Math.max(0, Math.min(1, scrollProgress));
  const reliefTiltBoost = reliefActive ? 4 : 0;
  const summitAlt = Math.max(1200, Math.round(range.peakElevationM * 0.78));

  if (p < 0.28) {
    const t = smoothstep(p / 0.28);
    return {
      center: {
        lat: range.lat,
        lng: Number(lerp(range.lon - 0.028, range.lon, t).toFixed(5)),
        altitude: summitAlt,
      },
      range: Math.round(lerp(range.cameraRange * 1.55, range.cameraRange * 1.18, t)),
      heading: Math.round(lerp(range.cameraHeading - 18, range.cameraHeading, t)),
      tilt: Math.min(76, Math.round(lerp(range.cameraTilt - 6, range.cameraTilt, t) + reliefTiltBoost)),
      roll: 0,
    };
  }

  if (p < 0.72) {
    const t = smoothstep((p - 0.28) / 0.44);
    return {
      center: {
        lat: range.lat,
        lng: range.lon,
        altitude: summitAlt,
      },
      range: Math.round(lerp(range.cameraRange * 1.18, range.cameraRange, t)),
      heading: Math.round(lerp(range.cameraHeading, range.cameraHeading + 16, t)),
      tilt: Math.min(76, Math.round(range.cameraTilt + reliefTiltBoost)),
      roll: 0,
    };
  }

  const t = smoothstep((p - 0.72) / 0.28);
  return {
    center: {
      lat: range.lat,
      lng: range.lon,
      altitude: summitAlt,
    },
    range: Math.round(lerp(range.cameraRange, range.cameraRange * 2.1, t)),
    heading: Math.round(lerp(range.cameraHeading + 16, range.cameraHeading + 34, t)),
    tilt: Math.min(76, Math.round(lerp(range.cameraTilt, range.cameraTilt - 8, t) + reliefTiltBoost)),
    roll: 0,
  };
}

export interface TransectMetrics {
  minM: number;
  maxM: number;
  meanM: number;
  maxGradeDeg: number;
}

/**
 * Computes summary terrain statistics (min, max, mean elevation and peak slope angle)
 * from an array of equidistant elevation samples (in metres) spanning spanMeters.
 */
export function computeTransectMetrics(
  elevationsM: number[],
  spanMeters = 8000
): TransectMetrics {
  if (elevationsM.length === 0) {
    return { minM: 0, maxM: 0, meanM: 0, maxGradeDeg: 0 };
  }

  let minM = Infinity;
  let maxM = -Infinity;
  let sum = 0;

  for (const val of elevationsM) {
    if (val < minM) minM = val;
    if (val > maxM) maxM = val;
    sum += val;
  }

  let maxGradeDeg = 0;
  if (elevationsM.length > 1) {
    const stepMeters = Math.max(1, spanMeters / (elevationsM.length - 1));
    for (let i = 1; i < elevationsM.length; i++) {
      const dz = Math.abs(elevationsM[i] - elevationsM[i - 1]);
      const angleDeg = (Math.atan(dz / stepMeters) * 180) / Math.PI;
      if (angleDeg > maxGradeDeg) maxGradeDeg = angleDeg;
    }
  }

  return {
    minM: Math.round(minM),
    maxM: Math.round(maxM),
    meanM: Math.round(sum / elevationsM.length),
    maxGradeDeg: Number(maxGradeDeg.toFixed(1)),
  };
}
