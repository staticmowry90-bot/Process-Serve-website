import { useMemo, useState } from 'react';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  FileText,
  ArrowRight,
  X,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  COVERAGE_COUNTIES,
  lookupCoverage,
} from '../data/processServingData';
import { NetworkBackdrop } from './NetworkBackdrop';

interface CoverageSectionProps {
  onUseLocationInForm: (zip: string, city: string, stateAbbr: 'ME' | 'NH') => void;
}

type StateFilter = 'all' | 'Maine' | 'New Hampshire';

export function CoverageSection({ onUseLocationInForm }: CoverageSectionProps) {
  const [stateFilter, setStateFilter] = useState<StateFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const lookupResult = useMemo(() => lookupCoverage(searchQuery), [searchQuery]);

  const visibleCounties = useMemo(() => {
    if (stateFilter === 'all') return COVERAGE_COUNTIES;
    return COVERAGE_COUNTIES.filter((c) => c.state === stateFilter);
  }, [stateFilter]);

  const handleApplyMatch = (zip: string, town: string, stateAbbr: 'ME' | 'NH') => {
    const cleanCity = town.replace(/\s*\(Home Base\)/i, '').split('/')[0].trim();
    onUseLocationInForm(zip, cleanCity, stateAbbr);
    const formEl = document.getElementById('submit-documents');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="coverage"
      className="relative overflow-hidden py-16 lg:py-24 bg-[#040B16] border-b border-sky-300/15"
    >
      <NetworkBackdrop variant="subtle" />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#DFC38C] tracking-wide mb-2">
              Service Coverage — {BUSINESS_INFO.radiusSummary}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Seven Counties Across Southern Maine &amp; Seacoast New Hampshire.
            </h2>
            <p className="mt-3 text-base text-slate-300 leading-relaxed">
              Every town and ZIP code listed below qualifies for flat-rate pricing with zero
              mileage charges, dispatched directly from Hollis Center, ME (04042).
            </p>
          </div>

          <a
            href={BUSINESS_INFO.assets.serviceAreasPdf}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 sm:py-2.5 text-sm font-semibold text-sky-100 gloss-btn-secondary rounded-md whitespace-nowrap shrink-0 self-start lg:self-end"
          >
            <FileText className="w-4 h-4 text-[#DFC38C]" aria-hidden="true" />
            <span>Open Full Service Area PDF</span>
          </a>
        </div>

        {/* Interactive ZIP Code & Town Verification Bar */}
        <div className="gloss-surface rounded-xl p-5 sm:p-7 mb-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="max-w-lg">
              <label
                htmlFor="zip-coverage-checker"
                className="block text-base font-semibold text-white"
              >
                Verify a ZIP Code or Municipality
              </label>
              <p className="mt-1 text-sm text-slate-300">
                Enter any 5-digit ZIP code or town name (for example: 04042, 04101, 03801,
                Dover, or Lisbon Falls) to confirm flat-rate coverage.
              </p>
            </div>

            <div className="relative w-full md:w-[360px] shrink-0">
              <Search
                className="w-4 h-4 text-sky-300/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="zip-coverage-checker"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter ZIP code or town..."
                autoComplete="postal-code"
                className="w-full pl-10 pr-10 py-3 text-base sm:text-sm rounded-md gloss-input tabular-nums"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear coverage search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Search Feedback Panel */}
          {searchQuery.trim().length > 0 && (
            <div
              role="status"
              aria-live="polite"
              className="mt-5 pt-5 border-t border-sky-300/15"
            >
              {lookupResult.found ? (
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300 mb-3">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      Covered — Flat-Rate Eligible (No Mileage Fees) · {lookupResult.matches.length}{' '}
                      {lookupResult.matches.length === 1 ? 'match' : 'matches'} found
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {lookupResult.matches.map((match) => (
                      <div
                        key={`${match.zip}-${match.town}-${match.county}`}
                        className="flex items-center justify-between gap-3 px-4 py-3 bg-[#040E1F]/80 border border-sky-300/20 rounded-md"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {match.town}, {match.stateAbbr}{' '}
                            <span className="font-mono text-sky-300 tabular-nums">
                              {match.zip}
                            </span>
                          </p>
                          <p className="text-xs text-slate-300 truncate">
                            {match.county}
                            {match.fullCounty ? ' · Full County Coverage' : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleApplyMatch(match.zip, match.town, match.stateAbbr)
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300 hover:text-white whitespace-nowrap shrink-0 py-1 px-2 rounded hover:bg-sky-400/15 transition-colors"
                        >
                          <span>Use ZIP</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-100 bg-amber-500/15 border border-amber-400/35 rounded-md px-4 py-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      <strong>&ldquo;{searchQuery.trim()}&rdquo;</strong> is not in our standard
                      1 hr 30 min flat-rate ZIP list. Call{' '}
                      <a
                        href={BUSINESS_INFO.phoneHref}
                        className="font-semibold underline tabular-nums text-white"
                      >
                        {BUSINESS_INFO.phoneDisplay}
                      </a>{' '}
                      or submit the address below for a custom quote.
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Region Filter Tabs (Functional Filter Controls) */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 sm:gap-4 mb-6">
          <div
            role="tablist"
            aria-label="Filter coverage areas by state"
            className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 bg-[#08162B]/90 border border-sky-300/20 rounded-lg w-full sm:w-auto"
          >
            {(
              [
                { id: 'all', label: 'All Regions (7)' },
                { id: 'Maine', label: 'Maine (4)' },
                { id: 'New Hampshire', label: 'New Hampshire (3)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={stateFilter === tab.id}
                onClick={() => setStateFilter(tab.id)}
                className={`flex-1 sm:flex-initial px-3 sm:px-3.5 py-2.5 sm:py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap ${
                  stateFilter === tab.id
                    ? 'bg-sky-500/25 text-white border border-sky-400/40'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-300">
            Tap any town row to pre-fill its ZIP code in the submission form.
          </p>
        </div>

        {/* Counties Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {visibleCounties.map((county) => (
            <div
              key={county.id}
              className="gloss-surface rounded-xl p-5 sm:p-7 flex flex-col"
            >
              <div className="pb-4 border-b border-sky-300/15">
                <div className="flex items-center justify-between gap-3 text-xs font-semibold text-[#DFC38C] mb-1.5">
                  <span>{county.state}</span>
                  <span>
                    {county.coverageType === 'full'
                      ? 'Full County Coverage'
                      : `${county.towns.length} Listed Municipalities`}
                  </span>
                </div>
                <h3 className="font-serif text-xl font-bold text-white">
                  {county.county}, {county.state}
                </h3>
                <p className="mt-1 text-sm text-slate-300">{county.scopeNote}</p>
              </div>

              <div className="mt-4 divide-y divide-sky-300/10">
                {county.towns.map((entry) => (
                  <button
                    key={`${county.id}-${entry.town}`}
                    type="button"
                    onClick={() =>
                      handleApplyMatch(entry.zips[0], entry.town, county.stateAbbr)
                    }
                    className="w-full py-3 sm:py-2.5 flex items-baseline justify-between gap-3 text-left hover:bg-sky-400/10 px-2 -mx-2 rounded transition-colors group"
                  >
                    <span className="text-sm font-medium text-slate-100 group-hover:text-sky-200 min-w-0">
                      {entry.town}
                    </span>
                    <span className="font-mono text-xs sm:text-sm text-sky-300/90 group-hover:text-sky-200 tabular-nums text-right shrink-0">
                      {entry.zips.join(', ')}
                    </span>
                  </button>
                ))}
              </div>

              {county.coverageType === 'full' && (
                <p className="mt-4 pt-3 border-t border-sky-300/10 text-xs text-slate-300">
                  All other {county.county} towns and ZIP codes are also fully covered at the
                  same flat rate—use the ZIP checker above to verify any address.
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
