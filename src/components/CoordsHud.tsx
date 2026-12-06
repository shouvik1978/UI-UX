import type { HudRefs } from './GoogleEarthTerrain';

interface CoordsHudProps {
  hudRefs: React.MutableRefObject<HudRefs>;
}

export function CoordsHud({ hudRefs }: CoordsHudProps) {
  return (
    <aside
      aria-label="Map coordinates under the pointer"
      className="fixed z-30 pointer-events-none bottom-9 left-4 md:bottom-auto md:left-auto md:top-[84px] md:right-[var(--gutter)]"
    >
      <div
        className="rounded-[10px] border border-[var(--hair)] px-3 py-2 md:px-3.5 md:py-2.5 font-mono text-[10px] md:text-[11px] leading-[1.45] tracking-[0.06em] tabular-nums"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 78%, transparent)',
        }}
      >
        <div className="grid grid-cols-2 md:grid-cols-1 gap-x-4 gap-y-0.5">
          <div className="flex items-center gap-2 md:gap-3">
            <span className="text-[var(--grey)] w-9 md:w-11 shrink-0">LAT</span>
            <span
              ref={(el) => {
                hudRefs.current.lat = el;
              }}
              className="text-[var(--fg)] whitespace-nowrap"
            >
              27.9881° N
            </span>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <span className="text-[var(--grey)] w-9 md:w-11 shrink-0">LON</span>
            <span
              ref={(el) => {
                hudRefs.current.lon = el;
              }}
              className="text-[var(--fg)] whitespace-nowrap"
            >
              86.9250° E
            </span>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <span className="text-[var(--grey)] w-9 md:w-11 shrink-0">ELEV</span>
            <span
              ref={(el) => {
                hudRefs.current.elev = el;
              }}
              className="text-[var(--fg)] whitespace-nowrap"
            >
              6,420 M
            </span>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <span className="text-[var(--grey)] w-9 md:w-11 shrink-0">GRADE</span>
            <span
              ref={(el) => {
                hudRefs.current.grade = el;
              }}
              className="text-[var(--fg)] whitespace-nowrap"
            >
              24.8°
            </span>
          </div>

          <div className="flex items-center gap-2 md:gap-3 col-span-2 md:col-span-1">
            <span className="text-[var(--grey)] w-9 md:w-11 shrink-0">VIEW</span>
            <span
              ref={(el) => {
                hudRefs.current.view = el;
              }}
              className="whitespace-nowrap"
              style={{ color: 'var(--accent)' }}
            >
              PLAN
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
