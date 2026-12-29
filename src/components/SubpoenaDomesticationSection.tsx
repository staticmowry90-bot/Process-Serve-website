import { ArrowRight, Check, Clock, Mail, MapPin, ReceiptText, Scale } from 'lucide-react';
import {
  BUSINESS_INFO,
  type ServiceOptionId,
  type UiddaOptionId,
} from '../data/processServingData';

interface SubpoenaDomesticationSectionProps {
  selectedOption: ServiceOptionId;
  onSelectUiddaOption: (optionId: UiddaOptionId) => void;
}

const UIDDA_PRICING_ROWS: Array<{
  id: UiddaOptionId;
  option: string;
  badge?: string;
  flatFee: string;
  turnaround: string;
  turnaroundNote: string;
  included: string;
  featured?: boolean;
  ctaLabel: string;
}> = [
  {
    id: 'uidda-domestication',
    option: 'Domestication Only',
    flatFee: '$175',
    turnaround: '1–3 Business Days (Filing & Issuance)',
    turnaroundNote: 'After signed Form CV-267 is received; emailed same day clerk issues.',
    included:
      'Preparation of your Maine filing packet (Form CV-001 & pre-filled CV-267 for signature), direct submission to the appropriate Maine District or Superior Court clerk, and digital return of your issued Maine subpoena. (You handle service or forward elsewhere.)',
    ctaLabel: 'Select $175',
  },
  {
    id: 'uidda-all-in-one',
    option: 'All-in-One: Domesticate & Serve',
    badge: 'Best Value — Save $25',
    flatFee: '$250',
    turnaround: '1–3 Bus. Days Filing + First Attempt Within 5 Days',
    turnaroundNote: 'Typically 4–8 business days total from receipt of signed Form CV-267.',
    included:
      'Everything in Domestication Only plus Standard Service of Process under M.R. Civ. P. 45, zero mileage fees, GPS & photo/body-cam verification, and a signed Affidavit of Service.',
    featured: true,
    ctaLabel: 'Select $250',
  },
  {
    id: 'uidda-all-in-one-rush',
    option: 'Rush / Same-Day Service Upgrade',
    flatFee: '+$50 (Rush) / +$100 (Same-Day)',
    turnaround: '1–3 Bus. Days Filing + 24–48 Hr Rush or Same-Day Serve',
    turnaroundNote: 'Priority clerk submission upon signed CV-267; service starts immediately once issued.',
    included:
      'Upgrade the service leg of your All-in-One package to 24–48 Hour Rush ($300 total) or Same-Day ($350 total) once issued by the clerk.',
    ctaLabel: 'Select Upgrade',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01.',
    title: 'Send Your Packet',
    detail:
      'Email your issued foreign subpoena, the Maine witness or custodian’s physical address, full contact information for all counsel of record, and your target compliance date.',
  },
  {
    step: '02.',
    title: 'Sign Form CV-267',
    detail:
      'Christopher sends you Maine’s mandatory Form CV-267 (protected health care activity attestation) ready for attorney or party signature, then files your packet and court fee directly with the local clerk.',
  },
  {
    step: '03.',
    title: 'Issued & Delivered',
    detail:
      'Once the clerk issues the Maine subpoena, Christopher emails you the issued copy immediately (Domestication Only) or proceeds directly to Rule 45 service and returns your signed Affidavit of Service (All-in-One).',
  },
] as const;

export function SubpoenaDomesticationSection({
  selectedOption,
  onSelectUiddaOption,
}: SubpoenaDomesticationSectionProps) {
  const handleStartDomestication = (optionId: UiddaOptionId) => {
    onSelectUiddaOption(optionId);
    const formEl = document.getElementById('submit-documents');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const directEmailHref = `mailto:${BUSINESS_INFO.email}?subject=${encodeURIComponent(
    'Maine Out-of-State Subpoena Domestication (UIDDA) Packet'
  )}`;

  return (
    <section
      id="uidda"
      className="relative overflow-hidden py-16 lg:py-24 bg-[#040B16] border-b border-sky-300/15"
    >
      {/* Subtle legal-gold + cyan top atmospheric wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 45% at 80% 0%, rgba(223, 195, 140, 0.08) 0%, transparent 65%), radial-gradient(ellipse 55% 45% at 15% 15%, rgba(14, 165, 233, 0.1) 0%, transparent 65%)',
        }}
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Heading */}
        <div className="max-w-3xl mb-10 lg:mb-12">
          <p className="text-sm font-semibold text-[#DFC38C] tracking-wide mb-2">
            Out-of-State Litigation Support · 14 M.R.S. §§ 401–408
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Maine Out-of-State Subpoena Domestication (UIDDA)
          </h2>
          <p className="mt-3 text-lg sm:text-xl font-medium text-sky-200 leading-snug">
            Direct Clerk Issuance &amp; Rule 45 Service — No Local Counsel Required.
          </p>
          <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
            Under Maine&rsquo;s Uniform Interstate Depositions and Discovery Act (14 M.R.S. §§
            401–408), out-of-state attorneys can domesticate a discovery subpoena through a
            Maine District or Superior Court clerk without entering an appearance or retaining
            local counsel. Christopher Mowry handles the entire local process—from packet
            review and clerk submission to Rule 45 service with timestamped GPS and photo
            proof.
          </p>
        </div>

        {/* Simple, Transparent Flat-Rate Pricing Table / Cards */}
        <div className="gloss-surface rounded-xl overflow-hidden mb-8">
          <div className="px-5 py-5 sm:px-7 sm:py-6 border-b border-sky-300/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-white">
                Simple, Transparent Flat-Rate Pricing
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-300">
                Direct-to-server pricing without national forwarding agency markups.
              </p>
            </div>
            <p className="text-xs font-mono font-medium text-[#DFC38C] shrink-0">
              Form CV-001 · Form CV-267 · M.R. Civ. P. 45
            </p>
          </div>

          {/* Desktop Table Header */}
          <div className="hidden md:grid md:grid-cols-12 gap-6 px-7 py-3.5 bg-[#061224]/70 border-b border-sky-300/15 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <div className="col-span-3">Service Option</div>
            <div className="col-span-2">Flat Fee</div>
            <div className="col-span-5">What&rsquo;s Included &amp; Turnaround</div>
            <div className="col-span-2 text-right">Action</div>
          </div>

          <div className="divide-y divide-sky-300/15">
            {UIDDA_PRICING_ROWS.map((row) => {
              const isSelected =
                selectedOption === row.id ||
                (row.id === 'uidda-all-in-one-rush' &&
                  selectedOption === 'uidda-all-in-one-same-day');

              return (
                <div
                  key={row.id}
                  className={`px-5 py-5 sm:px-7 sm:py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start transition-colors ${
                    row.featured
                      ? 'bg-gradient-to-r from-sky-500/[0.08] via-[#0B1E3B]/60 to-[#DFC38C]/[0.06]'
                      : 'hover:bg-white/[0.02]'
                  }`}
                >
                  <div className="md:col-span-3">
                    {row.badge && (
                      <p className="text-xs font-semibold text-[#DFC38C] mb-1">
                        {row.badge}
                      </p>
                    )}
                    <h4 className="font-serif text-lg font-bold text-white leading-snug">
                      {row.option}
                    </h4>
                  </div>

                  <div className="md:col-span-2">
                    <p
                      className={`font-serif font-bold tabular-nums leading-tight ${
                        row.flatFee.length > 6
                          ? 'text-lg text-sky-200'
                          : 'text-2xl sm:text-3xl text-white'
                      }`}
                    >
                      {row.flatFee}
                    </p>
                  </div>

                  <div className="md:col-span-5 space-y-2.5">
                    <div className="flex items-start gap-2 text-xs sm:text-sm">
                      <Clock
                        className="w-4 h-4 text-sky-300 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold text-sky-200 tabular-nums">
                          {row.turnaround}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">{row.turnaroundNote}</p>
                      </div>
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed">{row.included}</p>
                  </div>

                  <div className="md:col-span-2 flex md:justify-end">
                    {row.id === 'uidda-all-in-one-rush' ? (
                      <div className="w-full md:w-auto flex flex-row md:flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => handleStartDomestication('uidda-all-in-one-rush')}
                          className={`flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                            selectedOption === 'uidda-all-in-one-rush'
                              ? 'gloss-btn-gold'
                              : 'gloss-btn-secondary text-sky-100'
                          }`}
                        >
                          {selectedOption === 'uidda-all-in-one-rush' && (
                            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>Rush ($300)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartDomestication('uidda-all-in-one-same-day')}
                          className={`flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                            selectedOption === 'uidda-all-in-one-same-day'
                              ? 'gloss-btn-gold'
                              : 'gloss-btn-secondary text-sky-100'
                          }`}
                        >
                          {selectedOption === 'uidda-all-in-one-same-day' && (
                            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>Same-Day ($350)</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleStartDomestication(row.id)}
                        className={`w-full md:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                          isSelected
                            ? 'gloss-btn-gold'
                            : row.featured
                              ? 'gloss-btn-primary gloss-btn-shine text-white'
                              : 'gloss-btn-secondary text-sky-100'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                        <span>{isSelected ? 'Selected' : row.ctaLabel}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Filing & Clerk Processing Turnaround Note */}
          <div className="px-5 py-3.5 sm:px-7 bg-[#061224]/75 border-t border-sky-300/15 flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
            <Clock className="w-4 h-4 text-[#DFC38C] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong className="text-white font-semibold">Filing Timeline Note:</strong>{' '}
              Packet preparation (Form CV-001 &amp; pre-filled CV-267) begins the same business
              day your foreign subpoena is received. Clerk filing is submitted promptly once
              your signed Form CV-267 is returned; total issuance time reflects Maine District
              or Superior Court clerk hours and processing queues (typically 1–3 business days).
            </p>
          </div>

          {/* Pass-through statutory costs bar */}
          <div className="px-5 py-5 sm:px-7 sm:py-6 bg-[#040E1F]/85 border-t border-sky-300/15">
            <p className="text-sm font-semibold text-[#DFC38C] mb-3.5">
              Pass-through statutory costs billed at exact cost with zero markup:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="p-3.5 rounded-lg bg-[#07162C]/80 border border-sky-300/15">
                <p className="font-semibold text-white">Maine Court Fee</p>
                <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  <span className="font-mono font-semibold text-sky-300 tabular-nums">$10</span>{' '}
                  per subpoena ($5 issuance fee + $5 shipping/handling, per Form CV-267)
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#07162C]/80 border border-sky-300/15">
                <p className="font-semibold text-white">
                  Statutory Witness Fee{' '}
                  <span className="font-normal text-slate-400">(if attendance is required)</span>
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  <span className="font-mono font-semibold text-sky-300 tabular-nums">
                    $10.00/day + $0.22/mile
                  </span>{' '}
                  round-trip (tendered at time of service per 16 M.R.S. § 251)
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#07162C]/80 border border-sky-300/15">
                <p className="font-semibold text-white">
                  Additional Witnesses / Entities at Same Address
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  <span className="font-mono font-semibold text-sky-300 tabular-nums">$80</span>{' '}
                  per additional serve
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Split: How It Works + Service Area, Billing & CTA */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left 7 cols: How It Works */}
          <div className="lg:col-span-7 gloss-surface rounded-xl p-5 sm:p-8">
            <div className="pb-5 border-b border-sky-300/15">
              <h3 className="font-serif text-2xl font-bold text-white">How It Works</h3>
              <p className="mt-1.5 text-sm text-slate-300">
                Streamlined 3-step clerk filing and Rule 45 service handled directly from
                Southern Maine.
              </p>
            </div>

            <div className="divide-y divide-sky-300/15">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="py-5 first:pt-6 last:pb-1 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4"
                >
                  <div className="sm:col-span-2 font-mono text-sm font-semibold text-[#DFC38C] tabular-nums pt-0.5">
                    {item.step}
                  </div>
                  <div className="sm:col-span-10">
                    <h4 className="text-base font-semibold text-white">{item.title}</h4>
                    <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right 5 cols: Service Area, Billing & Start CTA */}
          <div className="lg:col-span-5 gloss-surface-featured rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#DFC38C] mb-3">
                <Scale className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Service Area &amp; Billing</span>
              </div>

              <h3 className="font-serif text-2xl font-bold text-white">
                Direct Local Filing Across Southern &amp; Western Maine.
              </h3>

              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-1" aria-hidden="true" />
                  <div className="text-sm text-slate-200 leading-relaxed">
                    <span className="font-semibold text-white">Counties Covered:</span> York,
                    Cumberland, Androscoggin, and Oxford Counties, Maine (no mileage fees).
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ReceiptText
                    className="w-4 h-4 text-[#DFC38C] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <div className="text-sm text-slate-200 leading-relaxed">
                    <span className="font-semibold text-white">Billing:</span> NET 15 invoicing
                    available for law firms and litigation forwarders.
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-sky-300/15 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleStartDomestication('uidda-all-in-one')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm sm:text-base font-semibold text-white gloss-btn-primary gloss-btn-shine rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <span>Start Your Maine Subpoena Domestication</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <a
                href={directEmailHref}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-sky-100 gloss-btn-secondary rounded-lg text-center"
              >
                <Mail className="w-4 h-4 text-[#DFC38C] shrink-0" aria-hidden="true" />
                <span>Email Packet to {BUSINESS_INFO.email}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Non-Attorney Legal Support Disclaimer */}
        <p className="mt-8 pt-6 border-t border-sky-300/15 text-xs text-slate-400 leading-relaxed max-w-4xl">
          <strong className="text-slate-300 font-semibold">Disclaimer:</strong> Christopher
          Mowry (operator of {BUSINESS_INFO.domain}) provides non-attorney litigation support
          and courier services. He does not provide legal advice, draft legal arguments, or
          represent parties in court. If a motion to quash, enforce, or modify is filed,
          Maine-licensed counsel is required.
        </p>
      </div>
    </section>
  );
}
