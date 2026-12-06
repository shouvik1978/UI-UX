import { useEffect, useMemo, useRef, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { CoordsHud } from './components/CoordsHud';
import { FieldSection } from './components/FieldSection';
import { Footer } from './components/Footer';
import {
  GoogleEarthTerrain,
  type HudRefs,
  type RidgeElevationProfile,
} from './components/GoogleEarthTerrain';
import { HeroSection } from './components/HeroSection';
import { LayersSection } from './components/LayersSection';
import { Navbar } from './components/Navbar';
import { SampleSection } from './components/SampleSection';
import { HIMALAYAN_RANGES, type LayerKey } from './data/copy';
import { rankRanges, type ActiveLayers } from './lib/scoring';

const GOOGLE_MAPS_API_KEY =
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

export default function App() {
  const [activeLayers, setActiveLayers] = useState<ActiveLayers>({
    elevation: true,
    glacier: false,
    slope: false,
  });

  const [selectedRangeId, setSelectedRangeId] = useState<string>('H-01');
  const [ridgeProfile, setRidgeProfile] = useState<RidgeElevationProfile | null>(null);
  const [interactiveEarth, setInteractiveEarth] = useState(false);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const hudRefs = useRef<HudRefs>({
    lat: null,
    lon: null,
    elev: null,
    grade: null,
    view: null,
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const rankedRanges = useMemo(
    () => rankRanges(HIMALAYAN_RANGES, activeLayers),
    [activeLayers]
  );

  useEffect(() => {
    if (rankedRanges.length > 0) {
      setSelectedRangeId(rankedRanges[0].id);
    }
  }, [rankedRanges]);

  function handleToggleLayer(key: LayerKey) {
    setActiveLayers((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  const activeRange =
    rankedRanges.find((r) => r.id === selectedRangeId) || rankedRanges[0] || null;

  return (
    <APIProvider
      apiKey={GOOGLE_MAPS_API_KEY}
      libraries={['maps3d', 'marker', 'elevation']}
      language="en"
      region="NP"
    >
      <div className="relative min-h-screen bg-[var(--bg)] text-[var(--fg)]">
        {quotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <GoogleEarthTerrain
          activeLayers={activeLayers}
          rankedRanges={rankedRanges}
          selectedRangeId={selectedRangeId}
          reducedMotion={reducedMotion}
          hudRefs={hudRefs}
          onSelectRange={setSelectedRangeId}
          onProfileUpdate={setRidgeProfile}
          interactiveEarth={interactiveEarth}
        />

        <Navbar />
        <CoordsHud hudRefs={hudRefs} />

        {interactiveEarth && activeRange && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-full border border-[var(--hair-2)] px-4 py-2 bg-[#0E0F0E]/95 shadow-2xl">
            <span className="font-mono text-[11px] tracking-[0.1em] text-[var(--fg)] whitespace-nowrap">
              <strong style={{ color: 'var(--accent)' }}>{activeRange.id}</strong> ·{' '}
              {activeRange.highestPeak} ({activeRange.peakElevationM.toLocaleString('en-US')} m)
            </span>
            <button
              type="button"
              onClick={() => setInteractiveEarth(false)}
              className="rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--pill-bg)',
                color: 'var(--pill-fg)',
              }}
            >
              Return to atlas
            </button>
          </div>
        )}

        <main
          id="top"
          className={`relative z-10 transition-opacity duration-300 ${
            interactiveEarth ? 'pointer-events-none opacity-15' : ''
          }`}
        >
          <HeroSection />
          <LayersSection
            activeLayers={activeLayers}
            onToggleLayer={handleToggleLayer}
          />
          <SampleSection
            activeLayers={activeLayers}
            rankedRanges={rankedRanges}
            selectedRangeId={selectedRangeId}
            onSelectRange={setSelectedRangeId}
            ridgeProfile={ridgeProfile}
            interactiveEarth={interactiveEarth}
            onToggleInteractiveEarth={() => setInteractiveEarth((v) => !v)}
          />
          <FieldSection reducedMotion={reducedMotion} />
        </main>

        <div
          className={`relative z-10 transition-opacity duration-300 ${
            interactiveEarth ? 'pointer-events-none opacity-15' : ''
          }`}
        >
          <Footer />
        </div>
      </div>
    </APIProvider>
  );
}
