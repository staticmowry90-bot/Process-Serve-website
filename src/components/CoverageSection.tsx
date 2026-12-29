import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  CheckCircle2,
  AlertCircle,
  FileText,
  ArrowRight,
  ArrowUp,
  X,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  List,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  COVERAGE_COUNTIES,
  lookupCoverage,
} from '../data/processServingData';
import { NetworkBackdrop } from './NetworkBackdrop';

interface CoverageSectionProps {
  selectedCountyId: string | null;
  onSelectCounty: (countyId: string | null) => void;
  onUseLocationInForm: (zip: string, city: string, stateAbbr: 'ME' | 'NH') => void;
}

type StateFilter = 'all' | 'Maine' | 'New Hampshire';

export function CoverageSection({
  selectedCountyId,
  onSelectCounty,
  onUseLocationInForm,
}: CoverageSectionProps) {
  const [stateFilter, setStateFilter] = useState<StateFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDirectoryOpen, setIsDirectoryOpen] = useState(false);
  const [expandedCounties, setExpandedCounties] = useState<Record<string, boolean>>({});

  const lookupResult = useMemo(() => lookupCoverage(searchQuery), [searchQuery]);

  const selectedCountyObj = useMemo(
    () => COVERAGE_COUNTIES.find((c) => c.id === selectedCountyId) ?? null,
    [selectedCountyId]
  );

  // If the user selects a specific county from the live map above, automatically open the directory and expand that county
  useEffect(() => {
    if (selectedCountyId) {
      setIsDirectoryOpen(true);
      setExpandedCounties((prev) => ({ ...prev, [selectedCountyId]: true }));
    }
  }, [selectedCountyId]);

  const visibleCounties = useMemo(() => {
    if (selectedCountyId) {
      return COVERAGE_COUNTIES.filter((c) => c.id === selectedCountyId);
    }
    if (stateFilter === 'all') return COVERAGE_COUNTIES;
    return COVERAGE_COUNTIES.filter((c) => c.state === stateFilter);
  }, [stateFilter, selectedCountyId]);

  const handleSelectStateTab = (tabId: StateFilter) => {
    onSelectCounty(null);
    setStateFilter(tabId);
  };

  const toggleCountyCard = (countyId: string) => {
    setExpandedCounties((prev) => ({
      ...prev,
      [countyId]: !prev[countyId],
    }));
  };

  const allVisibleExpanded =
    visibleCounties.length > 0 &&
    visibleCounties.every((county) => Boolean(expandedCounties[county.id]));

  const handleToggleAllCounties = () => {
    const nextValue = !allVisibleExpanded;
    setExpandedCounties((prev) => {
      const updated = { ...prev };
      visibleCounties.forEach((county) => {
        updated[county.id] = nextValue;
      });
      return updated;
    });
  };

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
      <NetworkBackdrop variant="cityGrid" />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#DFC38C] tracking-wide mb-2">
              ZIP Code Directory — {BUSINESS_INFO.radiusSummary}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Covered Towns &amp; ZIP Codes Across Maine &amp; New Hampshire.
            </h2>
            <p className="mt-3 text-base text-slate-300 leading-relaxed">
              Every town and ZIP code covered below qualifies for flat-rate pricing with zero
              mileage charges, dispatched directly from Hollis Center, ME (04042).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 self-start lg:self-end w-full sm:w-auto">
            <a
              href="#coverage-map"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 sm:py-2.5 text-sm font-semibold text-sky-100 gloss-btn-secondary rounded-lg whitespace-nowrap"
            >
              <ArrowUp className="w-4 h-4 text-sky-300" aria-hidden="true" />
              <span>View Live Map</span>
            </a>
            <a
              href={BUSINESS_INFO.assets.serviceAreasPdf}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-3 sm:py-2.5 text-sm font-semibold text-sky-100 gloss-btn-secondary rounded-lg whitespace-nowrap"
            >
              <FileText className="w-4 h-4 text-[#DFC38C]" aria-hidden="true" />
              <span>Full Service Area PDF</span>
            </a>
          </div>
        </div>

        {/* Interactive ZIP Code & Town Verification Bar */}
        <div className="gloss-surface rounded-xl p-5 sm:p-7 mb-6">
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
                className="w-full pl-10 pr-10 py-3 text-base sm:text-sm rounded-lg gloss-input tabular-nums"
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
                        className="flex items-center justify-between gap-3 px-4 py-3 bg-[#040E1F]/80 border border-sky-300/20 rounded-lg"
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
                          className="inline-flex items-center gap-1 text-xs font-semibold text-sky-100 gloss-btn-secondary rounded-lg whitespace-nowrap shrink-0 py-1.5 px-3"
                        >
                          <span>Use ZIP</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-100 bg-amber-500/15 border border-amber-400/35 rounded-lg px-4 py-3">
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

        {/* Collapsible Directory Control Bar */}
        <div className="gloss-surface rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sky-500/15 border border-sky-400/25 flex items-center justify-center shrink-0">
              <List className="w-5 h-5 text-sky-300" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm sm:text-base font-semibold text-white">
                Complete County &amp; ZIP Code Directory
              </p>
              <p className="text-xs sm:text-sm text-slate-300">
                7 covered counties across Southern Maine &amp; Seacoast NH — expand to browse
                individual towns and ZIP codes.
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-expanded={isDirectoryOpen}
            aria-controls="zip-directory-panel"
            onClick={() => setIsDirectoryOpen((prev) => !prev)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 text-sm font-semibold text-white gloss-btn-primary rounded-lg whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <span>{isDirectoryOpen ? 'Hide ZIP Code Listings' : 'Show ZIP Code Listings'}</span>
            {isDirectoryOpen ? (
              <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Collapsible Full Directory Content */}
        {isDirectoryOpen && (
          <div id="zip-directory-panel" className="mt-6">
            {/* Region Filter Tabs & Expand/Collapse All Controls */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 sm:gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <div
                  role="tablist"
                  aria-label="Filter coverage areas by state"
                  className="flex flex-wrap sm:inline-flex items-center gap-1.5 p-1.5 bg-[#061224]/90 border border-sky-300/20 rounded-xl w-full sm:w-auto"
                >
                  {(
                    [
                      { id: 'all', label: 'All Regions (7)' },
                      { id: 'Maine', label: 'Maine (4)' },
                      { id: 'New Hampshire', label: 'New Hampshire (3)' },
                    ] as const
                  ).map((tab) => {
                    const isActive = !selectedCountyId && stateFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSelectStateTab(tab.id)}
                        className={`flex-1 sm:flex-initial px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-150 whitespace-nowrap ${
                          isActive
                            ? 'gloss-btn-primary text-white'
                            : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                        }`}
                      >
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedCountyObj && (
                  <button
                    type="button"
                    onClick={() => onSelectCounty(null)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-sky-100 gloss-btn-secondary rounded-lg whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#DFC38C]" aria-hidden="true" />
                    <span>Showing {selectedCountyObj.county} · Show All 7</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleAllCounties}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-sky-100 gloss-btn-secondary rounded-lg whitespace-nowrap"
                >
                  {allVisibleExpanded ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5 text-[#DFC38C]" aria-hidden="true" />
                      <span>Collapse All Counties</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5 text-[#DFC38C]" aria-hidden="true" />
                      <span>Expand All Counties</span>
                    </>
                  )}
                </button>
                <p className="text-xs text-slate-300">
                  Tap any county to expand, or tap a town to pre-fill its ZIP code.
                </p>
              </div>
            </div>

            {/* Counties Grid (Each County Collapsible) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-start">
              {visibleCounties.map((county) => {
                const isSingleView = visibleCounties.length === 1;
                const isCountyOpen = Boolean(expandedCounties[county.id]);

                return (
                  <div
                    key={county.id}
                    className={`rounded-xl p-5 sm:p-6 flex flex-col ${
                      selectedCountyId === county.id
                        ? 'gloss-surface-featured'
                        : 'gloss-surface'
                    } ${isSingleView ? 'md:col-span-2' : ''}`}
                  >
                    <button
                      type="button"
                      aria-expanded={isCountyOpen}
                      aria-controls={`county-zips-${county.id}`}
                      onClick={() => toggleCountyCard(county.id)}
                      className="w-full text-left flex items-start justify-between gap-4 group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 rounded-md"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#DFC38C] mb-1.5">
                          <span>{county.state}</span>
                          <span aria-hidden="true" className="text-sky-400/40">·</span>
                          <span>
                            {county.coverageType === 'full'
                              ? `Full County Coverage (${county.towns.length} towns)`
                              : `${county.towns.length} Listed Municipalities`}
                          </span>
                        </div>
                        <h3 className="font-serif text-xl font-bold text-white group-hover:text-sky-200 transition-colors">
                          {county.county}, {county.state}
                        </h3>
                        <p className="mt-1 text-sm text-slate-300">{county.scopeNote}</p>
                      </div>

                      <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-sky-200 bg-sky-500/10 border border-sky-400/25 rounded-lg shrink-0 mt-1 group-hover:bg-sky-500/20 transition-colors">
                        <span>{isCountyOpen ? 'Hide' : 'ZIPs'}</span>
                        {isCountyOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </span>
                    </button>

                    {isCountyOpen && (
                      <div
                        id={`county-zips-${county.id}`}
                        className="mt-4 pt-4 border-t border-sky-300/15"
                      >
                        <div
                          className={
                            isSingleView
                              ? 'grid grid-cols-1 md:grid-cols-2 md:gap-x-10'
                              : 'divide-y divide-sky-300/10'
                          }
                        >
                          {county.towns.map((entry) => (
                            <button
                              key={`${county.id}-${entry.town}`}
                              type="button"
                              onClick={() =>
                                handleApplyMatch(entry.zips[0], entry.town, county.stateAbbr)
                              }
                              className={`w-full py-3 sm:py-2.5 flex items-baseline justify-between gap-3 text-left hover:bg-sky-400/10 px-2 -mx-2 rounded transition-colors group ${
                                isSingleView ? 'border-b border-sky-300/10' : ''
                              }`}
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
                            All other {county.county} towns and ZIP codes are also fully covered
                            at the same flat rate—use the ZIP checker above to verify any address.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
