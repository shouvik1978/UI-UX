import { SITE_COPY } from '../data/copy';
import { ContourMark } from './Navbar';

export function Footer() {
  const { brand, footer } = SITE_COPY;

  return (
    <footer
      id="docs"
      className="relative border-t border-[var(--hair)] pt-14 pb-16 sm:pb-12 scroll-mt-16"
      style={{ backgroundColor: 'color-mix(in srgb, var(--bg) 92%, transparent)' }}
    >
      <div className="contour-container">
        <div className="flex flex-col md:flex-row justify-between gap-10">
          {/* Left Brand Block */}
          <div className="max-w-[290px]">
            <a
              href="#top"
              aria-label="CONTOUR top"
              className="inline-flex items-center gap-2.5 text-[var(--fg)] py-1"
            >
              <ContourMark className="w-[18px] h-[18px] text-[var(--fg)]" />
              <span className="font-display text-[13px] font-semibold tracking-[0.2em]">
                {brand.name}
              </span>
            </a>
            <p className="mt-4 text-[13.5px] leading-[1.55] text-[var(--grey)]">
              {brand.tagline}
            </p>
          </div>

          {/* Right Link Columns */}
          <div className="flex flex-wrap gap-14 sm:gap-20">
            {footer.columns.map((col) => (
              <div key={col.heading}>
                <h3 className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[var(--grey)] font-normal">
                  {col.heading}
                </h3>
                <ul className="mt-4 flex flex-col gap-2.5 list-none p-0 m-0">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-[13.5px] text-[color-mix(in_srgb,var(--fg)_80%,transparent)] hover:text-[var(--fg)] transition-colors py-0.5 inline-block"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Copyright & Coordinates */}
        <div className="mt-14 pt-6 border-t border-[var(--hair)] flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] tracking-[0.06em] text-[var(--grey)] tabular-nums">
          <span>{brand.copyright}</span>
          <span>{brand.baseCoordinates}</span>
        </div>
      </div>
    </footer>
  );
}
