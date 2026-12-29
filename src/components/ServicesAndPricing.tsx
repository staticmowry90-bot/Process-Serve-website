import { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import {
  BUSINESS_INFO,
  DOCUMENTS_SERVED,
  EVERY_SERVICE_INCLUDES,
  SERVICE_TIERS,
  WHY_FIRMS_SWITCH,
  type ServiceOptionId,
  type ServiceTier,
} from '../data/processServingData';
import { VerificationFlowGraphic } from './VerificationFlowGraphic';
import { NetworkBackdrop } from './NetworkBackdrop';

interface ServicesAndPricingProps {
  selectedTier: ServiceOptionId;
  onSelectTier: (tierId: ServiceTier['id']) => void;
}

export function ServicesAndPricing({
  selectedTier,
  onSelectTier,
}: ServicesAndPricingProps) {
  const [deskImgFailed, setDeskImgFailed] = useState(false);

  const handleChooseTier = (tierId: ServiceTier['id']) => {
    onSelectTier(tierId);
    const formEl = document.getElementById('submit-documents');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Services Overview & Why Firms Switch */}
      <section
        id="services"
        className="relative overflow-hidden py-16 lg:py-24 bg-[#040B16] border-b border-sky-300/15"
      >
        <NetworkBackdrop variant="cityGrid" />
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12 lg:mb-16">
            <p className="text-sm font-semibold text-[#DFC38C] tracking-wide mb-2">
              Services &amp; Court-Ready Proof
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Reliable Civil Process Serving Built for Law Firms and Pro Se Litigants.
            </h2>
            <p className="mt-4 text-base text-slate-300 leading-relaxed">
              Every serve is handled personally from initial intake to notarized or typed
              Return of Service—providing verifiable field records that withstand scrutiny.
            </p>
          </div>

          {/* Interactive 4-Stage Court-Ready Verification Pipeline */}
          <div className="mb-10 lg:mb-12">
            <VerificationFlowGraphic />
          </div>

          {/* Asymmetric 2-column editorial grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left 5 cols: Legal Desk Visual + Every Service Includes + Documents Served */}
            <div className="lg:col-span-5 space-y-8">
              <div className="gloss-surface rounded-xl overflow-hidden">
                {!deskImgFailed && (
                  <div className="relative h-48 overflow-hidden border-b border-sky-300/15">
                    <img
                      src={BUSINESS_INFO.assets.legalDeskScene}
                      alt="Official civil court summons papers and polished brass legal seal on a dark executive desk"
                      referrerPolicy="no-referrer"
                      onError={() => setDeskImgFailed(true)}
                      className="w-full h-full object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#08162B] via-[#08162B]/25 to-transparent"
                    />
                    <p className="absolute bottom-3 left-6 text-xs font-medium text-[#DFC38C]">
                      Verified Civil Service · Same-Day Affidavits
                    </p>
                  </div>
                )}

                <div className="p-7">
                  <h3 className="font-serif text-xl font-bold text-white mb-5">
                    Every Service Includes
                  </h3>
                  <ul className="space-y-3.5">
                    {EVERY_SERVICE_INCLUDES.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm text-slate-200 leading-relaxed"
                      >
                        <Check
                          className="w-4 h-4 text-sky-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="gloss-surface rounded-xl p-7">
                <h3 className="font-serif text-xl font-bold text-white mb-4">
                  Documents We Serve
                </h3>
                <p className="text-sm text-slate-300 mb-5">
                  Serving civil legal process across Maine District, Superior, and New
                  Hampshire Circuit &amp; Superior Court matters:
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 text-sm text-slate-100">
                  {DOCUMENTS_SERVED.map((doc) => (
                    <li
                      key={doc}
                      className="py-2 border-b border-sky-300/10 last:border-b-0 font-medium"
                    >
                      {doc}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right 7 cols: Why Firms Switch (Editorial Numbered List) */}
            <div className="lg:col-span-7 gloss-surface rounded-xl p-5 sm:p-9">
              <div className="pb-6 border-b border-sky-300/15">
                <h3 className="font-serif text-2xl font-bold text-white">
                  Why Law Firms Switch
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  Faster affidavits, verifiable evidence in the field, and direct accountability
                  without national forwarding markups.
                </p>
              </div>

              <div className="divide-y divide-sky-300/15">
                {WHY_FIRMS_SWITCH.map((item) => (
                  <div
                    key={item.number}
                    className="py-6 first:pt-7 last:pb-1 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5"
                  >
                    <div className="sm:col-span-2 font-mono text-sm font-medium text-[#DFC38C] tabular-nums pt-0.5">
                      {item.number}
                    </div>
                    <div className="sm:col-span-10">
                      <h4 className="text-base font-semibold text-white">{item.title}</h4>
                      <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Turnaround Times & Flat-Rate Pricing */}
      <section
        id="turnaround"
        className="relative overflow-hidden py-16 lg:py-24 bg-[#061224] tech-grid-bg border-b border-sky-300/15"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(14, 165, 233, 0.16) 0%, transparent 70%)',
          }}
        />
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#DFC38C] tracking-wide mb-2">
                Turnaround Times &amp; Flat-Rate Pricing
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Transparent Flat Rates. Zero Mileage Fees Anywhere in Our Service Area.
              </h2>
            </div>
            <p className="text-sm text-slate-300 max-w-sm lg:text-right">
              All flat rates include GPS-stamped attempt logs, photo documentation (body-cam
              available by request), text/email updates, and same-day emailed Return of
              Service.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch">
            {SERVICE_TIERS.map((tier) => {
              const isFeatured = tier.id === 'standard';
              const isSelected = selectedTier === tier.id;

              return (
                <div
                  key={tier.id}
                  className={`flex flex-col justify-between rounded-xl p-6 sm:p-7 transition-transform duration-200 hover:-translate-y-0.5 ${
                    isFeatured ? 'gloss-surface-featured' : 'gloss-surface'
                  }`}
                >
                  <div>
                    {/* Quiet unboxed kicker metadata */}
                    <div className="flex items-start justify-between gap-2.5 text-xs font-semibold mb-4">
                      <span className="tabular-nums text-sky-300 leading-snug">
                        {tier.turnaround}
                      </span>
                      {tier.highlight && (
                        <span className="text-[#DFC38C] shrink-0 leading-snug">
                          {tier.highlight}
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif text-2xl font-bold text-white">{tier.name}</h3>

                    <div className="mt-4 pb-5 border-b border-sky-300/15 flex items-baseline gap-2">
                      <span className="font-serif text-4xl font-bold text-white tabular-nums">
                        ${tier.price}
                      </span>
                      <span className="text-sm text-slate-300">
                        Flat · {tier.attempts}
                      </span>
                    </div>

                    <p className="mt-5 text-sm text-slate-200 leading-relaxed">
                      {tier.description}
                    </p>

                    <ul className="mt-6 space-y-2.5">
                      {tier.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-slate-200"
                        >
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isFeatured ? 'text-[#DFC38C]' : 'text-sky-400'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-2">
                    <button
                      type="button"
                      onClick={() => handleChooseTier(tier.id)}
                      className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-lg whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                        isSelected
                          ? 'gloss-btn-gold'
                          : isFeatured
                            ? 'gloss-btn-primary gloss-btn-shine text-white'
                            : 'gloss-btn-secondary text-sky-100'
                      }`}
                    >
                      {isSelected && (
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span className="truncate">
                        {isSelected
                          ? 'Selected · Submit Now'
                          : `Select ${tier.id === 'same-day' ? 'Same-Day' : tier.name}`}
                      </span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
