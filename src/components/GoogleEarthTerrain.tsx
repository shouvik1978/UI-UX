import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AltitudeMode,
  APILoadingStatus,
  Pin,
  useApiLoadingStatus,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  GestureHandling,
  Map3D,
  MapMode,
  Marker3D,
  type Map3DCameraChangedEvent,
  type Map3DRef,
} from '@vis.gl/react-google-maps/3d';
import type { HimalayanRangeRecord } from '../data/copy';
import type { ActiveLayers } from '../lib/scoring';
import {
  computeScrollCameraPose,
  computeTransectMetrics,
  formatCoord,
  getViewLabelForProgress,
} from '../lib/terrainMath';

export interface HudRefs {
  lat: HTMLSpanElement | null;
  lon: HTMLSpanElement | null;
  elev: HTMLSpanElement | null;
  grade: HTMLSpanElement | null;
  view: HTMLSpanElement | null;
}

export interface RidgeElevationProfile {
  rangeId: string;
  samplesM: number[];
  minM: number;
  maxM: number;
  meanM: number;
  maxGradeDeg: number;
  resolutionM: number | null;
  source: 'google-elevation' | 'catalog';
}

interface GoogleEarthTerrainProps {
  activeLayers: ActiveLayers;
  rankedRanges: HimalayanRangeRecord[];
  selectedRangeId: string;
  reducedMotion: boolean;
  hudRefs: React.MutableRefObject<HudRefs>;
  onSelectRange: (id: string) => void;
  onProfileUpdate: (profile: RidgeElevationProfile | null) => void;
  interactiveEarth: boolean;
}

export function GoogleEarthTerrain({
  activeLayers,
  rankedRanges,
  selectedRangeId,
  reducedMotion,
  hudRefs,
  onSelectRange,
  onProfileUpdate,
  interactiveEarth,
}: GoogleEarthTerrainProps) {
  const map3dRef = useRef<Map3DRef | null>(null);
  const apiStatus = useApiLoadingStatus();
  const elevationLib = useMapsLibrary('elevation');
  const [map3dError, setMap3dError] = useState(false);

  const activeRange = useMemo(
    () => rankedRanges.find((r) => r.id === selectedRangeId) || rankedRanges[0] || null,
    [rankedRanges, selectedRangeId]
  );

  // Refs for ElevationService deduplication and StrictMode safety (no Map() shadowing)
  const profileCacheRef = useRef<Record<string, RidgeElevationProfile>>({});
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: Promise<google.maps.PathElevationResponse>;
  } | null>(null);
  const onProfileUpdateRef = useRef(onProfileUpdate);
  onProfileUpdateRef.current = onProfileUpdate;

  // Keep latest active range & relief flag for scroll listener
  const activeRangeRef = useRef(activeRange);
  activeRangeRef.current = activeRange;
  const reliefRef = useRef(activeLayers.slope);
  reliefRef.current = activeLayers.slope;
  const isFlyingRef = useRef(false);
  const prevRangeIdRef = useRef<string | null>(null);
  const lastScrollProgressRef = useRef(0);

  // Initial pose calibrated to H-01 Mahalangur Himal / Mount Everest
  const initialPose = useMemo(() => {
    const seed = activeRange || {
      id: 'H-01',
      name: 'Mahalangur Himal',
      highestPeak: 'Mount Everest',
      peakElevationM: 8849,
      meanRidgeM: 6420,
      glacierPct: 42,
      spanKm: 120,
      zone: 'Greater' as const,
      lat: 27.9881,
      lon: 86.925,
      cameraRange: 13500,
      cameraHeading: 318,
      cameraTilt: 68,
      scores: { elevation: 100, glacier: 88, slope: 95 },
    };
    return computeScrollCameraPose(seed, 0, activeLayers.slope);
    // Only compute once for uncontrolled default camera props
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update HUD on active range change immediately
  useEffect(() => {
    if (!activeRange) return;
    const refs = hudRefs.current;
    if (refs.lat) refs.lat.textContent = formatCoord(activeRange.lat, 'N', 'S');
    if (refs.lon) refs.lon.textContent = formatCoord(activeRange.lon, 'E', 'W');
    if (refs.elev) {
      refs.elev.textContent = `${activeRange.peakElevationM.toLocaleString('en-US')} M`;
    }
    if (refs.view) {
      refs.view.textContent = getViewLabelForProgress(
        lastScrollProgressRef.current,
        activeRange.id
      );
    }
  }, [activeRange, hudRefs]);

  // Fly Google Earth 3D camera smoothly when user selects a different Himalayan range
  useEffect(() => {
    if (!activeRange || !map3dRef.current) return;
    const rangeChanged =
      prevRangeIdRef.current !== null && prevRangeIdRef.current !== activeRange.id;
    prevRangeIdRef.current = activeRange.id;

    if (!rangeChanged) return;

    const targetPose = computeScrollCameraPose(
      activeRange,
      lastScrollProgressRef.current,
      activeLayers.slope
    );

    if (reducedMotion) {
      const el = map3dRef.current.map3d;
      if (el) {
        el.center = targetPose.center;
        el.range = targetPose.range;
        el.heading = targetPose.heading;
        el.tilt = targetPose.tilt;
        el.roll = 0;
      }
      return;
    }

    isFlyingRef.current = true;
    map3dRef.current.flyCameraTo({
      endCamera: targetPose,
      durationMillis: 1350,
    });
  }, [activeRange, activeLayers.slope, reducedMotion]);

  // Subtle scroll-linked orbital perspective shift when page is scrolled (unless user locked Earth mode)
  useEffect(() => {
    let rafId = 0;

    function syncCameraToScroll() {
      rafId = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      lastScrollProgressRef.current = p;

      const currentRange = activeRangeRef.current;
      if (!currentRange) return;

      const viewEl = hudRefs.current.view;
      if (viewEl) {
        viewEl.textContent = getViewLabelForProgress(p, currentRange.id);
      }

      if (interactiveEarth || isFlyingRef.current || !map3dRef.current?.map3d) {
        return;
      }

      const pose = computeScrollCameraPose(currentRange, p, reliefRef.current);
      const el = map3dRef.current.map3d;
      el.range = pose.range;
      el.heading = pose.heading;
      el.tilt = pose.tilt;
    }

    function onScroll() {
      if (rafId === 0) {
        rafId = requestAnimationFrame(syncCameraToScroll);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== 0) cancelAnimationFrame(rafId);
    };
  }, [hudRefs, interactiveEarth]);

  // Fetch real Google Maps Elevation ridge transect across the active Himalayan massif
  const rangeId = activeRange?.id ?? '';
  const rangeLat = activeRange?.lat ?? 0;
  const rangeLon = activeRange?.lon ?? 0;
  const rangePeakM = activeRange?.peakElevationM ?? 0;
  const rangeMeanM = activeRange?.meanRidgeM ?? 0;
  const hasElevationLib = Boolean(elevationLib);

  useEffect(() => {
    if (!rangeId) {
      onProfileUpdateRef.current(null);
      return;
    }

    const cached = profileCacheRef.current[rangeId];
    if (cached) {
      onProfileUpdateRef.current(cached);
      if (hudRefs.current.grade) {
        hudRefs.current.grade.textContent = `${cached.maxGradeDeg.toFixed(1)}°`;
      }
      return;
    }

    if (!hasElevationLib || !elevationLib) {
      return;
    }

    const requestKey = `${rangeId}:${rangeLat.toFixed(4)},${rangeLon.toFixed(4)}`;
    if (lastFetchedKeyRef.current === requestKey) {
      return;
    }

    let cancelled = false;
    // 8 km WSW-to-ENE cross-ridge transect centered directly on the massif summit
    const dLat = 0.022;
    const dLon = 0.042;
    const path: google.maps.LatLngLiteral[] = [
      { lat: rangeLat - dLat, lng: rangeLon - dLon },
      { lat: rangeLat, lng: rangeLon },
      { lat: rangeLat + dLat, lng: rangeLon + dLon },
    ];

    let activePromise: Promise<google.maps.PathElevationResponse>;
    if (inFlightRef.current?.key === requestKey) {
      activePromise = inFlightRef.current.promise;
    } else {
      const elevator = new elevationLib.ElevationService();
      activePromise = elevator.getElevationAlongPath({
        path,
        samples: 24,
      });
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    activePromise
      .then((response) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        const results = response.results ?? [];
        if (results.length === 0) {
          return;
        }

        const samplesM = results.map((pt) => Math.round(pt.elevation));
        const metrics = computeTransectMetrics(samplesM, 8500);
        const firstRes = results[0]?.resolution;
        const profile: RidgeElevationProfile = {
          rangeId,
          samplesM,
          minM: metrics.minM,
          maxM: metrics.maxM,
          meanM: metrics.meanM,
          maxGradeDeg: metrics.maxGradeDeg,
          resolutionM: typeof firstRes === 'number' ? Math.round(firstRes) : null,
          source: 'google-elevation',
        };

        profileCacheRef.current[rangeId] = profile;
        onProfileUpdateRef.current(profile);

        if (hudRefs.current.elev) {
          hudRefs.current.elev.textContent = `${metrics.maxM.toLocaleString('en-US')} M`;
        }
        if (hudRefs.current.grade) {
          hudRefs.current.grade.textContent = `${metrics.maxGradeDeg.toFixed(1)}°`;
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        // Latch on error to prevent retry loops
        lastFetchedKeyRef.current = requestKey;

        const errText = String(err ?? '');
        if (
          errText.includes('OVER_QUERY_LIMIT') ||
          errText.includes('RESOURCE_EXHAUSTED') ||
          errText.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }

        // Fallback gracefully to catalog telemetry without throwing
        const fallbackProfile: RidgeElevationProfile = {
          rangeId,
          samplesM: [
            Math.round(rangeMeanM * 0.88),
            rangeMeanM,
            Math.round((rangeMeanM + rangePeakM) * 0.52),
            rangePeakM,
            Math.round((rangeMeanM + rangePeakM) * 0.56),
            rangeMeanM,
          ],
          minM: Math.round(rangeMeanM * 0.88),
          maxM: rangePeakM,
          meanM: rangeMeanM,
          maxGradeDeg: 24.8,
          resolutionM: null,
          source: 'catalog',
        };
        profileCacheRef.current[rangeId] = fallbackProfile;
        onProfileUpdateRef.current(fallbackProfile);
      });

    return () => {
      cancelled = true;
    };
  }, [rangeId, rangeLat, rangeLon, rangePeakM, rangeMeanM, hasElevationLib, elevationLib, hudRefs]);

  const handleCameraChanged = useCallback(
    (ev: Map3DCameraChangedEvent) => {
      const center = ev.detail?.center;
      if (!center) return;
      const refs = hudRefs.current;
      if (refs.lat) refs.lat.textContent = formatCoord(center.lat, 'N', 'S');
      if (refs.lon) refs.lon.textContent = formatCoord(center.lng, 'E', 'W');
      if (refs.elev && typeof center.altitude === 'number' && center.altitude > 100) {
        refs.elev.textContent = `${Math.round(center.altitude).toLocaleString('en-US')} M`;
      }
    },
    [hudRefs]
  );

  const handleAnimationEnd = useCallback(() => {
    isFlyingRef.current = false;
  }, []);

  const handleMapError = useCallback(() => {
    setMap3dError(true);
  }, []);

  // Switch between pure satellite photorealistic terrain and hybrid labelled terrain when Relief is toggled
  const mapMode = activeLayers.slope ? MapMode.HYBRID : MapMode.SATELLITE;
  const authFailed =
    apiStatus === APILoadingStatus.FAILED || apiStatus === APILoadingStatus.AUTH_FAILURE;

  return (
    <div
      data-testid="google-earth-3d"
      className="fixed inset-0 z-0 overflow-hidden"
      style={{
        width: '100vw',
        height: '100dvh',
        backgroundColor: 'var(--bg)',
        pointerEvents: interactiveEarth ? 'auto' : 'none',
      }}
    >
      {!map3dError && !authFailed ? (
        <div
          className="w-full h-full transition-[filter] duration-500"
          style={{
            filter: activeLayers.glacier
              ? 'contrast(1.06) saturate(1.12) brightness(0.92)'
              : 'contrast(1.04) saturate(0.88) brightness(0.82)',
          }}
        >
          <Map3D
            ref={map3dRef}
            mode={mapMode}
            defaultCenter={initialPose.center}
            defaultRange={initialPose.range}
            defaultHeading={initialPose.heading}
            defaultTilt={initialPose.tilt}
            defaultRoll={0}
            defaultLabelsDisabled={!activeLayers.slope}
            gestureHandling={
              interactiveEarth ? GestureHandling.GREEDY : GestureHandling.COOPERATIVE
            }
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            onCameraChanged={handleCameraChanged}
            onAnimationEnd={handleAnimationEnd}
            onError={handleMapError}
            style={{ width: '100%', height: '100%' }}
          >
            {rankedRanges.map((range) => {
              const isSelected = range.id === selectedRangeId;
              return (
                <Marker3D
                  key={range.id}
                  position={{
                    lat: range.lat,
                    lng: range.lon,
                    altitude: isSelected ? 220 : 120,
                  }}
                  altitudeMode={AltitudeMode.RELATIVE_TO_GROUND}
                  extruded={isSelected}
                  title={`${range.id} · ${range.name} (${range.peakElevationM.toLocaleString('en-US')} m)`}
                  onClick={() => onSelectRange(range.id)}
                >
                  <Pin
                    background={isSelected ? '#FF5B1F' : '#161716'}
                    borderColor={isSelected ? '#E9E9E4' : '#6B6B66'}
                    glyphColor={isSelected ? '#0A0B0A' : '#E9E9E4'}
                    glyphText={range.id.replace('H-', '')}
                    scale={isSelected ? 1.15 : 0.85}
                  />
                </Marker3D>
              );
            })}
          </Map3D>
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="w-full h-full flex items-center justify-center"
          style={{
            background:
              'radial-gradient(circle at 60% 38%, rgba(255,91,31,0.12) 0%, rgba(10,11,10,0.98) 70%)',
          }}
        />
      )}

      {/* Atmospheric vignette overlay preserving editorial typography legibility over photorealistic satellite terrain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: activeLayers.glacier
            ? 'linear-gradient(180deg, rgba(10,11,10,0.46) 0%, rgba(10,11,10,0.18) 38%, rgba(10,11,10,0.58) 100%), radial-gradient(ellipse 68% 70% at 24% 48%, rgba(10,11,10,0.68) 0%, transparent 100%)'
            : 'linear-gradient(180deg, rgba(10,11,10,0.50) 0%, rgba(10,11,10,0.22) 38%, rgba(10,11,10,0.64) 100%), radial-gradient(ellipse 68% 70% at 24% 48%, rgba(10,11,10,0.72) 0%, transparent 100%)',
        }}
      />
    </div>
  );
}
