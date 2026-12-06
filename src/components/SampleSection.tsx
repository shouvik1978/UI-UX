import { SITE_COPY } from '../data/copy';
import {
  formatActiveLayers,
  type ActiveLayers,
  type RankedHimalayanRange,
} from '../lib/scoring';
import type { RidgeElevationProfile } from './GoogleEarthTerrain';

interface SampleSectionProps {
  activeLayers: ActiveLayers;
  rankedRanges: RankedHimalayanRange[];
  selectedRangeId: string;
  onSelectRange: (id: string) => void;
  ridgeProfile: RidgeElevationProfile | null;
  interactiveEarth: boolean;
  onToggleInteractiveEarth: () => void;
}

function RidgeSparkline({ profile }: { profile: RidgeElevationProfile }) {
  const samples = profile.samplesM;
  if (samples.length < 2) return null;

  const width = 220;
  const height = 42;
  const minVal = Math.min(...samples);
  const maxVal = Math.max(...samples);
  const span = Math.max(100, maxVal - minVal);

  const pts = samples.map((val, idx) => {
    const x = (idx / (samples.length - 1)) * width;
    const y = height - 4 - ((val - minVal) / span) * (height - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const linePath = `M ${pts.join(' L ')}`;
  const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-[180px] sm:w-[220px] h-[38px] shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ridgeFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.34" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#ridgeFill)" />
      <path
        d={linePath}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SampleSection({
  activeLayers,
  rankedRanges,
  selectedRangeId,
  onSelectRange,
  ridgeProfile,
  interactiveEarth,
  onToggleInteractiveEarth,
}: SampleSectionProps) {
  const { sampleSection } = SITE_COPY;
  const activeLabel = formatActiveLayers(activeLayers);
  const activeRange =
    rankedRanges.find((r) => r.id === selectedRangeId) || rankedRanges[0] || null;

  return (
    <section
      id="sample"
      className="relative pt-14 md:pt-16 pb-[var(--section-py)] scroll-mt-16"
    >
      <div className="contour-container">
        <div className="flex flex-wrap items-center justify-center gap-3 pt-0 pb-24 sm:pb-32">
          <div
            className="inline-flex items-center rounded-full border border-[var(--hair)] px-4 py-1.5 font-mono text-[10.5px] sm:text-[11px] tracking-[0.14em] text-[color-mix(in_srgb,var(--fg)_78%,transparent)]"
            style={{ backgroundColor: 'var(--panel)' }}
          >
            {sampleSection.flyoverTag}
          </div>

          <button
            type="button"
            onClick={onToggleInteractiveEarth}
            aria-pressed={interactiveEarth}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--hair-2)] px-3.5 py-1.5 font-mono text-[10.5px] sm:text-[11px] tracking-[0.12em] text-[var(--fg)] hover:border-[var(--accent)] transition-colors cursor-pointer"
            style={{ backgroundColor: 'var(--panel)' }}
          >
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            <span>{interactiveEarth ? 'LOCK TO PAGE' : 'ORBIT 3D EARTH'}</span>
          </button>
        </div>

        <div className="grid md:grid-cols-[1.25fr_1fr] gap-6 md:gap-12 items-end text-scrim rounded-2xl py-2">
          <div>
            <p className="font-mono-label" style={{ color: 'var(--accent)' }}>
              {sampleSection.kicker}
            </p>
            <h2
              className="font-display font-medium tracking-[-0.03em] leading-[1.02] text-[var(--fg)] mt-4 text-balance"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              {sampleSection.headlineBefore}{' '}
              <em className="font-serif-italic">{sampleSection.headlineEmphasis}</em>{' '}
              {sampleSection.headlineAfter}
            </h2>
          </div>

          <p className="text-[15.5px] leading-[1.55] text-[color-mix(in_srgb,var(--fg)_78%,transparent)] md:pb-1">
            {sampleSection.lead}
          </p>
        </div>

        {/* Ranked Himalayan Ranges Table Card */}
        <div
          className="mt-10 rounded-xl border border-[var(--hair)] overflow-hidden"
          style={{ backgroundColor: 'var(--panel-solid)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-3.5 border-b border-[var(--hair)] font-mono text-[10.5px] sm:text-[11px] tracking-[0.12em]">
            <span className="text-[var(--grey)]">{sampleSection.tableContext}</span>
            <div aria-live="polite" className="flex items-center gap-2">
              <em className="font-serif-italic not-italic uppercase tracking-[0.12em] text-[var(--grey)]">
                {sampleSection.scoringPrefix}
              </em>
              <span
                className="font-medium"
                style={{
                  color: rankedRanges.length > 0 ? 'var(--accent)' : 'var(--grey)',
                }}
              >
                {activeLabel}
              </span>
            </div>
          </div>

          {rankedRanges.length === 0 ? (
            <div
              role="status"
              aria-live="polite"
              className="px-6 py-16 text-center text-[15px] text-[var(--grey)]"
            >
              {sampleSection.emptyState}
            </div>
          ) : (
            <div className="w-full overflow-x-clip">
              <table
                aria-label="Ranked Himalayan ranges from highest to lowest"
                className="w-full border-collapse text-left"
              >
                <thead>
                  <tr className="border-b border-[var(--hair)] font-mono text-[10px] tracking-[0.14em] text-[var(--grey)] uppercase">
                    <th scope="col" className="py-3 pl-5 sm:pl-6 pr-2 font-normal w-12">
                      #
                    </th>
                    <th scope="col" className="py-3 px-2 font-normal">
                      Range
                    </th>
                    <th scope="col" className="py-3 px-3 font-normal text-right">
                      Peak
                    </th>
                    <th scope="col" className="hidden md:table-cell py-3 px-3 font-normal text-right">
                      Mean
                    </th>
                    <th scope="col" className="hidden md:table-cell py-3 px-3 font-normal text-right">
                      Glacier
                    </th>
                    <th scope="col" className="hidden md:table-cell py-3 px-3 font-normal text-right">
                      Span
                    </th>
                    <th scope="col" className="hidden md:table-cell py-3 px-3 font-normal">
                      Zone
                    </th>
                    <th scope="col" className="hidden sm:table-cell py-3 pl-3 pr-5 sm:pr-6 font-normal text-left md:w-[190px]">
                      Index
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hair)]">
                  {rankedRanges.map((range) => {
                    const isSelected = range.id === selectedRangeId;
                    const rankStr = String(range.rank).padStart(2, '0');

                    return (
                      <tr
                        key={range.id}
                        onClick={() => onSelectRange(range.id)}
                        aria-selected={isSelected}
                        className="cursor-pointer transition-colors duration-[var(--dur-fast)] relative"
                        style={{
                          backgroundColor: isSelected
                            ? 'color-mix(in srgb, var(--accent) 12%, transparent)'
                            : 'transparent',
                          boxShadow: isSelected ? 'inset 2px 0 0 var(--accent)' : 'none',
                        }}
                      >
                        <td className="py-4 pl-5 sm:pl-6 pr-2 font-mono text-[12px] tabular-nums align-middle">
                          <span
                            className="inline-flex items-center gap-2"
                            style={{ color: isSelected ? 'var(--accent)' : 'var(--grey)' }}
                          >
                            <span>{rankStr}</span>
                            {isSelected ? (
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: 'var(--accent)' }}
                              />
                            ) : range.rank <= 3 ? (
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full border border-[var(--hair-2)]"
                              />
                            ) : null}
                          </span>
                        </td>

                        <td className="py-4 px-2 align-middle">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectRange(range.id);
                            }}
                            aria-pressed={isSelected}
                            className="text-left group block w-full py-0.5 cursor-pointer"
                          >
                            <span
                              className="block font-mono text-[13px] tracking-[0.03em] font-medium"
                              style={{ color: isSelected ? 'var(--accent)' : 'var(--fg)' }}
                            >
                              {range.id} · {range.name}
                            </span>
                            <span className="block text-[12.5px] text-[var(--grey)] mt-0.5 group-hover:text-[var(--fg)] transition-colors">
                              {range.highestPeak}
                            </span>
                          </button>
                        </td>

                        <td
                          className="py-4 px-3 font-mono text-[13px] font-medium tabular-nums text-right align-middle whitespace-nowrap"
                          style={{ color: isSelected ? 'var(--accent)' : 'var(--fg)' }}
                        >
                          {range.peakElevationM.toLocaleString('en-US')} m
                        </td>
                        <td className="hidden md:table-cell py-4 px-3 font-mono text-[12.5px] tabular-nums text-[color-mix(in_srgb,var(--fg)_85%,transparent)] text-right align-middle whitespace-nowrap">
                          {range.meanRidgeM.toLocaleString('en-US')} m
                        </td>
                        <td className="hidden md:table-cell py-4 px-3 font-mono text-[12.5px] tabular-nums text-[color-mix(in_srgb,var(--fg)_85%,transparent)] text-right align-middle">
                          {range.glacierPct}%
                        </td>
                        <td className="hidden md:table-cell py-4 px-3 font-mono text-[12.5px] tabular-nums text-[color-mix(in_srgb,var(--fg)_85%,transparent)] text-right align-middle whitespace-nowrap">
                          {range.spanKm.toLocaleString('en-US')} km
                        </td>
                        <td className="hidden md:table-cell py-4 px-3 align-middle">
                          <span
                            className="inline-block rounded-full px-2.5 py-0.5 font-mono text-[10.5px] text-[color-mix(in_srgb,var(--fg)_82%,transparent)]"
                            style={{
                              border:
                                range.zone === 'Outer'
                                  ? '1px dashed var(--hair-2)'
                                  : '1px solid var(--hair-2)',
                            }}
                          >
                            {range.zone}
                          </span>
                        </td>

                        <td className="hidden sm:table-cell py-4 pl-3 pr-5 sm:pr-6 align-middle">
                          <div className="flex items-center justify-end md:justify-between gap-3">
                            <div
                              aria-hidden="true"
                              className="w-20 sm:w-28 h-[3px] rounded-full overflow-hidden"
                              style={{
                                backgroundColor:
                                  'color-mix(in srgb, var(--fg) 12%, transparent)',
                              }}
                            >
                              <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{
                                  width: `${range.computedScore}%`,
                                  backgroundColor: isSelected ? 'var(--accent)' : 'var(--fg)',
                                }}
                              />
                            </div>
                            <span
                              className="font-mono text-[13px] font-medium tabular-nums w-7 text-right"
                              style={{ color: isSelected ? 'var(--accent)' : 'var(--fg)' }}
                            >
                              {range.computedScore}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Active Crest Elevation Profile Strip (from Google ElevationService) */}
          {activeRange && ridgeProfile && ridgeProfile.rangeId === activeRange.id && (
            <div className="px-5 sm:px-6 py-4 border-t border-[var(--hair)] flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[10.5px] tracking-[0.12em] uppercase text-[var(--grey)]">
                  8.5 KM RIDGE TRANSECT · {activeRange.id} {activeRange.highestPeak}
                </span>
                <div className="flex flex-wrap items-center gap-4 font-mono text-[11.5px] tabular-nums text-[var(--fg)]">
                  <span>MIN {ridgeProfile.minM.toLocaleString('en-US')} M</span>
                  <span>MEAN {ridgeProfile.meanM.toLocaleString('en-US')} M</span>
                  <span style={{ color: 'var(--accent)' }}>
                    MAX {ridgeProfile.maxM.toLocaleString('en-US')} M
                  </span>
                  <span className="text-[var(--grey)]">
                    PEAK GRADE {ridgeProfile.maxGradeDeg.toFixed(1)}°
                  </span>
                </div>
              </div>
              <RidgeSparkline profile={ridgeProfile} />
            </div>
          )}

          <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--hair)] font-mono text-[11px] leading-[1.5] text-[var(--grey)]">
            {sampleSection.footnote}
          </div>
        </div>
      </div>
    </section>
  );
}
