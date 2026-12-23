import { ArrowDown, MapPin } from 'lucide-react';
import { ServiceNetworkCanvas } from './ServiceNetworkCanvas';
import { CountyReachMatrix } from './CountyReachMatrix';

interface LiveCoverageShowcaseProps {
  selectedCountyId: string | null;
  onSelectCountyAndJump: (countyId: string | null) => void;
  onClearCountySelection: () => void;
  onJumpToCoverage: () => void;
}

export function LiveCoverageShowcase({
  selectedCountyId,
  onSelectCountyAndJump,
  onClearCountySelection,
  onJumpToCoverage,
}: LiveCoverageShowcaseProps) {
  return (
    <section
      id="coverage-map"
      aria-label="Live Southern Maine and New Hampshire Service Area Map"
      className="relative overflow-hidden py-10 lg:py-14 bg-[#050E1E] border-b border-sky-300/15"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(14, 165, 233, 0.14) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#DFC38C] tracking-wide mb-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Interactive Dispatch Area · Within 1 Hr 30 Min of Hollis Center, ME</span>
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Live Southern Maine &amp; New Hampshire Coverage Map
            </h2>
            <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
              Click any city or town on the map or coverage bars to jump straight down to its ZIP
              codes, towns, and instant address verifier.
            </p>
          </div>

          <button
            type="button"
            onClick={onJumpToCoverage}
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white gloss-btn-primary rounded-lg whitespace-nowrap shrink-0"
          >
            <span>Verify ZIP Codes &amp; Towns</span>
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col">
            <ServiceNetworkCanvas
              selectedCountyId={selectedCountyId}
              onSelectCounty={onSelectCountyAndJump}
              onResetSelection={onClearCountySelection}
              onJumpToZips={onJumpToCoverage}
            />
          </div>
          <div className="lg:col-span-5 flex flex-col">
            <CountyReachMatrix
              selectedCountyId={selectedCountyId}
              onSelectCounty={onSelectCountyAndJump}
              onClearSelection={onClearCountySelection}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
