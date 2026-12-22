import { useEffect, useId, useRef, useState } from 'react';

interface ProofDial {
  id: string;
  ringText: string;
  percent: number;
  label: string;
  detail: string;
  startColor: string;
  endColor: string;
  glowColor: string;
  accentTextClass: string;
}

const PROOF_DIALS: ProofDial[] = [
  {
    id: 'gps-photo',
    ringText: '100%',
    percent: 100,
    label: 'GPS & Photo Verified',
    detail: 'Coordinates & photo proof on every serve; body-cam by request',
    startColor: '#38BDF8',
    endColor: '#2563EB',
    glowColor: 'rgba(56, 189, 248, 0.45)',
    accentTextClass: 'text-sky-300',
  },
  {
    id: 'affidavit',
    ringText: 'Same-Day',
    percent: 100,
    label: 'Affidavit Return',
    detail: 'Typed Return of Service emailed the same day service completes',
    startColor: '#34D399',
    endColor: '#059669',
    glowColor: 'rgba(52, 211, 153, 0.42)',
    accentTextClass: 'text-emerald-300',
  },
  {
    id: 'flat-rate',
    ringText: '$100',
    percent: 100,
    label: 'Flat Standard Rate',
    detail: 'First attempt within the first 5 days; 3 diligent attempts',
    startColor: '#F3D998',
    endColor: '#C48A28',
    glowColor: 'rgba(229, 192, 123, 0.42)',
    accentTextClass: 'text-[#DFC38C]',
  },
  {
    id: 'zero-mileage',
    ringText: '$0',
    percent: 100,
    label: 'Zero Mileage Fees',
    detail: 'All 7 counties within 1 hr 30 min of Hollis Center, ME',
    startColor: '#A78BFA',
    endColor: '#38BDF8',
    glowColor: 'rgba(167, 139, 250, 0.4)',
    accentTextClass: 'text-indigo-300',
  },
];

const RADIUS = 36;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ProofGaugeRings() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const uid = useId();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="gloss-surface tech-grid-bg rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-sky-300/15">
        <p className="text-xs sm:text-sm font-semibold text-white">
          Verified Service Standards &amp; Flat-Rate Guarantees
        </p>
        <p className="text-xs font-mono text-[#DFC38C] tabular-nums">
          7 Counties · 90-Min Radius from Hollis, ME (04042)
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {PROOF_DIALS.map((dial, index) => {
          const strokeDashoffset = revealed
            ? CIRCUMFERENCE * (1 - dial.percent / 100)
            : CIRCUMFERENCE;
          const gradId = `${uid}-dial-${dial.id}`;

          return (
            <div
              key={dial.id}
              className="group flex items-center gap-4 p-3.5 rounded-lg bg-[#040C1A]/80 border border-sky-300/15 hover:border-sky-300/40 transition-colors duration-200"
            >
              <div className="relative w-[84px] h-[84px] shrink-0 flex items-center justify-center">
                <svg
                  viewBox="0 0 88 88"
                  className="w-full h-full -rotate-90"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={dial.startColor} />
                      <stop offset="100%" stopColor={dial.endColor} />
                    </linearGradient>
                  </defs>

                  {/* Track ring */}
                  <circle
                    cx="44"
                    cy="44"
                    r={RADIUS}
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.16)"
                    strokeWidth="6.5"
                  />

                  {/* Subtle dashed technical inner orbit */}
                  <circle
                    cx="44"
                    cy="44"
                    r={RADIUS - 8}
                    fill="none"
                    stroke="rgba(125, 211, 252, 0.16)"
                    strokeWidth="1"
                    strokeDasharray="3 5"
                  />

                  {/* Animated luminous progress arc */}
                  <circle
                    cx="44"
                    cy="44"
                    r={RADIUS}
                    fill="none"
                    stroke={`url(#${gradId})`}
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    strokeDasharray={CIRCUMFERENCE}
                    strokeDashoffset={strokeDashoffset}
                    style={{
                      transition: `stroke-dashoffset 1000ms cubic-bezier(0.16, 1, 0.3, 1) ${
                        index * 110
                      }ms`,
                      filter: `drop-shadow(0 0 6px ${dial.glowColor})`,
                    }}
                  />
                </svg>

                <span className="absolute inset-0 flex items-center justify-center font-mono text-[13px] font-bold text-white tabular-nums tracking-tight px-1 text-center leading-none">
                  {dial.ringText}
                </span>
              </div>

              <div className="min-w-0">
                <p className={`text-sm font-bold ${dial.accentTextClass} leading-snug`}>
                  {dial.label}
                </p>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  {dial.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
