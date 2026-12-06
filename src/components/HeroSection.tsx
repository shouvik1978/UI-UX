import { SITE_COPY } from '../data/copy';

export function HeroSection() {
  const { hero, ctaPrimary } = SITE_COPY;

  return (
    <section className="relative min-h-[100dvh] flex flex-col justify-between pt-24 pb-36 md:pt-28 md:pb-12">
      <div className="contour-container my-auto py-6 sm:py-12">
        <div className="max-w-[740px] text-scrim py-2">
          {/* Kicker Capsule */}
          <div className="inline-flex items-center rounded-full border border-[var(--hair)] bg-[var(--panel)] px-3 py-1 sm:px-3.5 sm:py-1.5 font-mono text-[9.5px] sm:text-[11px] tracking-[0.09em] sm:tracking-[0.14em] whitespace-nowrap text-[color-mix(in_srgb,var(--fg)_82%,transparent)]">
            {hero.kicker}
          </div>

          {/* Primary Display Headline */}
          <h1
            className="font-display font-medium tracking-[-0.03em] leading-[0.98] text-[var(--fg)] mt-6 text-balance"
            style={{ fontSize: 'var(--text-hero)' }}
          >
            {hero.headlineBefore}{' '}
            <em className="font-serif-italic pr-1">{hero.headlineEmphasis}</em>{' '}
            {hero.headlineAfter}
          </h1>

          {/* Lead Paragraph */}
          <p
            className="mt-6 max-w-[490px] leading-[1.45] text-[color-mix(in_srgb,var(--fg)_76%,transparent)]"
            style={{ fontSize: 'var(--text-lead)' }}
          >
            {hero.lead}
          </p>

          {/* CTA Pair */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#sample"
              className="inline-flex items-center justify-between gap-3 rounded-full pl-5 pr-2.5 min-h-[46px] text-[14px] font-medium whitespace-nowrap transition-transform duration-[var(--dur-fast)] active:scale-[0.98] hover:opacity-92"
              style={{
                backgroundColor: 'var(--pill-bg)',
                color: 'var(--pill-fg)',
              }}
            >
              <span>{ctaPrimary}</span>
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center w-7 h-7 rounded-full text-xs"
                style={{
                  backgroundColor: 'var(--pill-fg)',
                  color: 'var(--pill-bg)',
                }}
              >
                ↗
              </span>
            </a>

            <a
              href="#layers"
              className="inline-flex items-center justify-center rounded-full px-5 min-h-[46px] text-[14px] font-medium whitespace-nowrap border border-[var(--hair-2)] bg-[var(--panel)] text-[var(--fg)] hover:border-[var(--fg)] transition-colors duration-[var(--dur-fast)]"
            >
              {hero.ctaSecondary}
            </a>
          </div>
        </div>
      </div>

      {/* Hero Footer Bar */}
      <div
        aria-hidden="true"
        className="contour-container flex items-center justify-between gap-4 font-mono text-[10.5px] tracking-[0.15em] text-[color-mix(in_srgb,var(--fg)_76%,transparent)]"
      >
        <div className="inline-flex items-center gap-3">
          <span className="w-8 h-px bg-[var(--accent)]" />
          <span>{hero.scrollPrompt}</span>
        </div>
        <div className="hidden sm:block">{hero.contourSpec}</div>
      </div>
    </section>
  );
}
