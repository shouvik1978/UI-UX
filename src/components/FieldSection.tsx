import { useEffect, useRef, useState } from 'react';
import { SITE_COPY } from '../data/copy';

interface FieldSectionProps {
  reducedMotion: boolean;
}

function formatStatNumber(
  progress: number,
  target: number,
  decimals: number,
  suffix: string,
  formatComma?: boolean
): string {
  const val = target * progress;
  const rounded = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();
  const formatted = formatComma ? Number(rounded).toLocaleString('en-US') : rounded;
  return `${formatted}${suffix}`;
}

export function FieldSection({ reducedMotion }: FieldSectionProps) {
  const { fieldSection } = SITE_COPY;
  const sectionRef = useRef<HTMLElement>(null);
  const [animProgress, setAnimProgress] = useState(reducedMotion ? 1 : 0);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion) {
      setAnimProgress(1);
      return;
    }

    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setAnimProgress(1);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting && !hasAnimatedRef.current) {
          hasAnimatedRef.current = true;
          const start = performance.now();
          const duration = 680;
          let raf = 0;

          const step = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setAnimProgress(eased);
            if (t < 1) {
              raf = requestAnimationFrame(step);
            }
          };

          raf = requestAnimationFrame(step);
          observer.disconnect();
          return () => cancelAnimationFrame(raf);
        }
      },
      { threshold: 0.18 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <section
      id="numbers"
      ref={sectionRef}
      className="relative py-[var(--section-py)] scroll-mt-16"
    >
      <div className="contour-container">
        <div className="max-w-[700px] text-scrim rounded-2xl py-2">
          <p className="font-mono-label" style={{ color: 'var(--accent)' }}>
            {fieldSection.kicker}
          </p>
          <h2
            className="font-display font-medium tracking-[-0.03em] leading-[1.02] text-[var(--fg)] mt-4 text-balance"
            style={{ fontSize: 'var(--text-h2)' }}
          >
            {fieldSection.headlineBefore}{' '}
            <em className="font-serif-italic">{fieldSection.headlineEmphasis}</em>{' '}
            {fieldSection.headlineAfter}
          </h2>
        </div>

        {/* 4-Column Stat Grid */}
        <div
          className="mt-12 rounded-xl border border-[var(--hair)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--hair)] overflow-hidden"
          style={{ backgroundColor: 'var(--panel-solid)' }}
        >
          {fieldSection.stats.map((stat) => {
            const displayValue =
              animProgress === 0
                ? stat.value
                : formatStatNumber(
                    animProgress,
                    stat.numericTarget,
                    stat.decimals,
                    stat.suffix,
                    stat.formatComma
                  );

            return (
              <div key={stat.value} className="p-6 sm:p-7 flex flex-col justify-between gap-4">
                <div
                  aria-label={stat.value}
                  className="font-display font-medium tracking-[-0.03em] leading-none text-[var(--fg)] tabular-nums"
                  style={{ fontSize: 'var(--text-stat)' }}
                >
                  {displayValue}
                </div>
                <p className="text-[13.5px] leading-[1.5] text-[var(--grey)]">{stat.label}</p>
              </div>
            );
          })}
        </div>

        {/* Partner Logos Row */}
        <div className="mt-12 pt-8 border-t border-[var(--hair)]">
          <div className="font-mono text-[10.5px] tracking-[0.14em] text-[var(--grey)]">
            {fieldSection.logosTitle}
          </div>
          <ul className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-4 gap-x-6 items-center list-none p-0 m-0">
            {fieldSection.logos.map((logo) => {
              let cls = 'text-[17px] text-[color-mix(in_srgb,var(--fg)_74%,transparent)] ';
              if (logo.style === 'serif') cls += 'font-serif-italic not-italic text-[20px]';
              if (logo.style === 'mono-wide') cls += 'font-mono text-[13px] tracking-[0.2em]';
              if (logo.style === 'display-tight') cls += 'font-display font-semibold tracking-tight';
              if (logo.style === 'display-italic') cls += 'font-serif-italic text-[20px]';
              if (logo.style === 'mono-caps') cls += 'font-mono text-[13px] tracking-[0.16em]';
              if (logo.style === 'mono-slash') cls += 'font-mono text-[13px] tracking-[0.04em]';

              return (
                <li key={logo.name} className={cls}>
                  {logo.name}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
