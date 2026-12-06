import { useEffect, useRef, useState } from 'react';
import { SITE_COPY } from '../data/copy';

export function ContourMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 3.2C17.2 3.2 21 6.8 21 11.8C21 16.9 16.8 20.8 11.7 20.8C6.7 20.8 3 17.1 3 12C3 7 6.9 3.2 12 3.2Z"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M12.2 6.8C15.5 6.8 17.7 9 17.7 12C17.7 15 15.2 17.3 12 17.3C8.8 17.3 6.5 15.1 6.5 12.1C6.5 9.1 9 6.8 12.2 6.8Z"
        stroke="currentColor"
        strokeOpacity="0.72"
        strokeWidth="1.2"
      />
      <circle cx="12" cy="12" r="1.7" fill="currentColor" />
    </svg>
  );
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    firstLinkRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    function onPointerDown(e: MouseEvent) {
      const target = e.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        menuBtnRef.current &&
        !menuBtnRef.current.contains(target)
      ) {
        setMenuOpen(false);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [menuOpen]);

  return (
    <>
      <a
        href="#top"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[var(--pill-bg)] focus:text-[var(--pill-fg)] focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      <header className="fixed top-[14px] left-0 right-0 z-40 pointer-events-none">
        <div className="contour-container pointer-events-auto">
          <nav
            aria-label="Primary"
            className="flex items-center justify-between gap-4 sm:gap-8 h-[54px] pl-4 pr-2 sm:pl-5 sm:pr-2.5 rounded-full border border-[var(--hair)]"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg) 82%, transparent)',
            }}
          >
            {/* Zone 1: Brand wordmark */}
            <a
              href="#top"
              aria-label="CONTOUR home"
              className="inline-flex items-center gap-2.5 text-[var(--fg)] whitespace-nowrap shrink-0 py-2"
            >
              <ContourMark className="w-[18px] h-[18px] text-[var(--fg)]" />
              <span className="font-display text-[13px] font-semibold tracking-[0.2em]">
                {SITE_COPY.brand.name}
              </span>
            </a>

            {/* Zone 2: Desktop single-line text nav links */}
            <ul className="hidden md:flex items-center gap-7 list-none m-0 p-0">
              {SITE_COPY.nav.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="text-[13.5px] font-normal text-[color-mix(in_srgb,var(--fg)_78%,transparent)] hover:text-[var(--fg)] transition-colors duration-[var(--dur-fast)] whitespace-nowrap shrink-0 py-2"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            {/* Zone 3: Primary CTA + Mobile drawer trigger */}
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="#sample"
                className="inline-flex items-center justify-center rounded-full px-4 h-[38px] text-[13px] font-medium whitespace-nowrap shrink-0 transition-transform duration-[var(--dur-fast)] active:scale-[0.98] hover:opacity-90"
                style={{
                  backgroundColor: 'var(--pill-bg)',
                  color: 'var(--pill-fg)',
                }}
              >
                {SITE_COPY.ctaPrimary}
              </a>

              <button
                ref={menuBtnRef}
                type="button"
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={menuOpen}
                aria-controls="mobile-nav-panel"
                onClick={() => setMenuOpen((v) => !v)}
                className="md:hidden inline-flex items-center justify-center w-[40px] h-[40px] rounded-full border border-[var(--hair-2)] text-[var(--fg)] hover:border-[var(--fg)] transition-colors"
              >
                {menuOpen ? (
                  <svg viewBox="0 0 18 18" className="w-4 h-4" fill="none" aria-hidden="true">
                    <path d="M4 4L14 14M14 4L4 14" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 18 18" className="w-4 h-4" fill="none" aria-hidden="true">
                    <path d="M3 6.5H15M3 11.5H15" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                )}
              </button>
            </div>
          </nav>

          {/* Mobile Drawer Panel */}
          {menuOpen && (
            <div
              id="mobile-nav-panel"
              ref={panelRef}
              role="dialog"
              aria-label="Mobile navigation"
              className="md:hidden mt-2 rounded-2xl border border-[var(--hair-2)] p-3 flex flex-col gap-1 shadow-2xl"
              style={{
                backgroundColor: '#0E0F0E',
              }}
            >
              {SITE_COPY.nav.map((item, idx) => (
                <a
                  key={item.label}
                  ref={idx === 0 ? firstLinkRef : undefined}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between min-h-[44px] px-3.5 rounded-lg text-[15px] text-[var(--fg)] hover:bg-[color-mix(in_srgb,var(--fg)_8%,transparent)] transition-colors"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[11px] text-[color-mix(in_srgb,var(--fg)_60%,transparent)]">↗</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </header>
    </>
  );
}
