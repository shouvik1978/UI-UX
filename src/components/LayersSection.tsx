import { SITE_COPY, type LayerKey } from '../data/copy';
import { formatActiveLayers, type ActiveLayers } from '../lib/scoring';

interface LayersSectionProps {
  activeLayers: ActiveLayers;
  onToggleLayer: (key: LayerKey) => void;
}

function LayerMarkerIcon({ id, active }: { id: LayerKey; active: boolean }) {
  if (id === 'elevation') {
    return (
      <span
        aria-hidden="true"
        className="inline-block w-2 h-2 rounded-full transition-colors"
        style={{ backgroundColor: active ? 'var(--fg)' : 'var(--grey)' }}
      />
    );
  }
  if (id === 'glacier') {
    return (
      <span
        aria-hidden="true"
        className="inline-block w-2 h-2 rounded-full transition-colors"
        style={{ backgroundColor: 'var(--accent)' }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center w-3 h-3 rounded-full border"
      style={{ borderColor: active ? 'var(--accent)' : 'var(--grey)' }}
    >
      <span
        className="w-1 h-1 rounded-full"
        style={{ backgroundColor: active ? 'var(--accent)' : 'var(--grey)' }}
      />
    </span>
  );
}

export function LayersSection({ activeLayers, onToggleLayer }: LayersSectionProps) {
  const { layersSection } = SITE_COPY;
  const activeText = formatActiveLayers(activeLayers);
  const hasAccentLayer = activeLayers.glacier || activeLayers.slope;
  const hasAnyLayer = activeLayers.elevation || activeLayers.glacier || activeLayers.slope;

  return (
    <section id="layers" className="relative py-[var(--section-py)] scroll-mt-16">
      <div className="contour-container">
        <div className="max-w-[540px] text-scrim rounded-2xl py-2">
          <p className="font-mono-label" style={{ color: 'var(--accent)' }}>
            {layersSection.kicker}
          </p>
          <h2
            className="font-display font-medium tracking-[-0.03em] leading-[1.02] text-[var(--fg)] mt-4 text-balance"
            style={{ fontSize: 'var(--text-h2)' }}
          >
            {layersSection.headlineBefore}{' '}
            <em className="font-serif-italic">{layersSection.headlineEmphasis}</em>{' '}
            {layersSection.headlineAfter}
          </h2>
          <p className="mt-5 text-[15.5px] leading-[1.55] text-[color-mix(in_srgb,var(--fg)_78%,transparent)]">
            {layersSection.lead}
          </p>
        </div>

        <div className="mt-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="w-full lg:max-w-[520px] flex flex-col gap-3.5">
            {layersSection.layers.map((layer) => {
              const isOn = activeLayers[layer.id];
              return (
                <div
                  key={layer.id}
                  className="rounded-xl border transition-colors duration-[var(--dur-fast)] px-5 py-4 sm:px-6 sm:py-5 flex items-start justify-between gap-4"
                  style={{
                    backgroundColor: 'var(--panel)',
                    borderColor: isOn ? 'var(--hair-2)' : 'var(--hair)',
                  }}
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <span className="font-mono text-[11px] text-[var(--grey)] pt-1 tabular-nums shrink-0">
                      {layer.index}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <LayerMarkerIcon id={layer.id} active={isOn} />
                        <h3 className="font-display text-[17px] font-medium text-[var(--fg)] leading-tight">
                          {layer.name}
                        </h3>
                        <span className="font-mono text-[10.5px] tracking-[0.12em] text-[var(--grey)]">
                          {layer.tag}
                        </span>
                      </div>
                      <p className="mt-2 text-[13.5px] leading-[1.52] text-[color-mix(in_srgb,var(--fg)_72%,transparent)]">
                        {layer.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isOn}
                    aria-label={layer.ariaLabel}
                    onClick={() => onToggleLayer(layer.id)}
                    className="shrink-0 -mr-1 -mt-1 inline-flex items-center justify-center w-[48px] h-[44px] rounded-lg cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="relative inline-flex items-center w-11 h-6 rounded-full border transition-colors duration-[var(--dur-fast)]"
                      style={{
                        backgroundColor: isOn
                          ? 'var(--accent)'
                          : 'color-mix(in srgb, var(--fg) 10%, transparent)',
                        borderColor: isOn ? 'var(--accent)' : 'var(--hair-2)',
                      }}
                    >
                      <span
                        className="block w-4 h-4 rounded-full transition-transform duration-[var(--dur-fast)]"
                        style={{
                          backgroundColor: isOn ? '#0A0B0A' : 'var(--grey)',
                          transform: isOn ? 'translateX(22px)' : 'translateX(3px)',
                        }}
                      />
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          <div
            aria-live="polite"
            className="w-full lg:w-[272px] shrink-0 rounded-xl border border-[var(--hair)] p-4 sm:p-5"
            style={{ backgroundColor: 'var(--panel)' }}
          >
            <div className="font-mono text-[10px] tracking-[0.14em] text-[var(--grey)]">
              {layersSection.legendTitle}
            </div>
            <div className="mt-1.5 font-mono text-[12px] font-medium tracking-[0.1em] text-[var(--fg)]">
              {activeText}
            </div>

            <div aria-hidden="true" className="mt-4">
              {!hasAnyLayer ? (
                <div className="h-[5px] w-full rounded-full bg-[color-mix(in_srgb,var(--fg)_12%,transparent)]" />
              ) : hasAccentLayer ? (
                <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-[3px]">
                  {Array.from({ length: 16 }).map((_, idx) => {
                    const ratio = (idx + 1) / 16;
                    return (
                      <span
                        key={idx}
                        className="block h-[6px] rounded-[1px]"
                        style={{
                          backgroundColor: 'var(--accent)',
                          opacity: 0.25 + ratio * 0.75,
                        }}
                      />
                    );
                  })}
                </div>
              ) : (
                <div
                  className="h-[4px] w-full rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, var(--grey) 0%, var(--fg) 100%)',
                  }}
                />
              )}

              <div className="mt-2 flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-[var(--grey)]">
                <span>{layersSection.rampLow}</span>
                <span>{layersSection.rampHigh}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
