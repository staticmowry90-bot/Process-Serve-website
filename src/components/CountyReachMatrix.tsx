import { useEffect, useMemo, useRef, useState } from 'react';
import { COVERAGE_COUNTIES, type CountyCoverage } from '../data/processServingData';

interface CountyReachMatrixProps {
  selectedCountyId: string | null;
  onSelectCounty: (countyId: string | null) => void;
  onClearSelection?: () => void;
}

const BAR_GRADIENTS: Record<string, string> = {
  'york-me': 'linear-gradient(90deg, #0284C7 0%, #38BDF8 100%)',
  'cumberland-me': 'linear-gradient(90deg, #2563EB 0%, #60A5FA 100%)',
  'oxford-me': 'linear-gradient(90deg, #B45309 0%, #F59E0B 100%)',
  'androscoggin-me': 'linear-gradient(90deg, #0891B2 0%, #22D3EE 100%)',
  'strafford-nh': 'linear-gradient(90deg, #059669 0%, #34D399 100%)',
  'rockingham-nh': 'linear-gradient(90deg, #0D9488 0%, #2DD4BF 100%)',
  'carroll-nh': 'linear-gradient(90deg, #6D28D9 0%, #A78BFA 100%)',
};

function countZips(county: CountyCoverage): number {
  if (county.additionalZips) return Object.keys(county.additionalZips).length;
  const set = new Set<string>();
  for (const t of county.towns) {
    for (const z of t.zips) set.add(z);
  }
  return set.size;
}

export function CountyReachMatrix({
  selectedCountyId,
  onSelectCounty,
  onClearSelection,
}: CountyReachMatrixProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const rows = useMemo(() => {
    const mapped = COVERAGE_COUNTIES.map((county) => ({
      county,
      zipCount: countZips(county),
    }));
    const maxZips = Math.max(...mapped.map((m) => m.zipCount), 1);
    return mapped.map((m) => ({
      ...m,
      barPct:
        m.county.coverageType === 'full'
          ? 100
          : Math.max(24, Math.round((m.zipCount / maxZips) * 92)),
    }));
  }, []);

  return (
    <div
      ref={containerRef}
      className="gloss-surface rounded-xl overflow-hidden flex flex-col justify-between h-full"
    >
      <div>
        <div className="px-4 sm:px-5 py-3.5 border-b border-sky-300/15 flex items-center justify-between gap-3 bg-[#050E1D]/85">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-mono text-xs font-bold text-sky-300 px-2 py-0.5 rounded bg-sky-400/10 border border-sky-400/35 shrink-0">
              02
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white truncate">
                County Coverage Reach Matrix
              </h3>
              <p className="text-xs text-slate-400 truncate">
                Verified flat-rate ZIP depth by county · click to focus
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          {rows.map(({ county, zipCount, barPct }, idx) => {
            const isSelected = selectedCountyId === county.id;
            const gradient =
              BAR_GRADIENTS[county.id] ??
              'linear-gradient(90deg, #0284C7 0%, #38BDF8 100%)';

            return (
              <button
                key={county.id}
                type="button"
                onClick={() => onSelectCounty(county.id)}
                aria-pressed={isSelected}
                className={`w-full text-left p-2 -mx-2 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isSelected
                    ? 'bg-sky-400/15 ring-1 ring-sky-400/45'
                    : 'hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2 text-xs mb-1.5">
                  <span className="font-semibold text-slate-100 truncate">
                    {county.county}, {county.stateAbbr}
                  </span>
                  <span className="font-mono text-[11px] text-sky-200 tabular-nums shrink-0">
                    {county.coverageType === 'full'
                      ? `Full County · ${zipCount} ZIPs`
                      : `${county.towns.length} towns · ${zipCount} ZIPs`}
                  </span>
                </div>

                <div className="h-2.5 w-full rounded-full bg-[#040B16] border border-sky-300/15 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${barPct}%`,
                      background: gradient,
                      transformOrigin: 'left center',
                      transform: revealed ? 'scaleX(1)' : 'scaleX(0)',
                      transition: `transform 850ms cubic-bezier(0.16, 1, 0.3, 1) ${
                        idx * 70
                      }ms`,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 sm:px-5 py-3 border-t border-sky-300/15 bg-[#040B16]/70 flex items-center justify-between gap-2 text-xs text-slate-300">
        <span>Click any county bar to jump to its ZIP codes ↓</span>
        {selectedCountyId && (
          <button
            type="button"
            onClick={() =>
              onClearSelection ? onClearSelection() : onSelectCounty(null)
            }
            className="font-semibold text-[#DFC38C] hover:text-white whitespace-nowrap"
          >
            Clear filter
          </button>
        )}
      </div>
    </div>
  );
}
