import { useState } from 'react';
import { Phone, ArrowRight, FileText } from 'lucide-react';
import { BUSINESS_INFO, KEY_METRICS } from '../data/processServingData';
import { NetworkBackdrop } from './NetworkBackdrop';
import { ScalesEmblem } from './ScalesEmblem';

export function HeroSection() {
  const [scalesImgError, setScalesImgError] = useState(false);

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-sky-300/15 bg-[#040B16]"
    >
      <NetworkBackdrop variant="hero" />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 pb-12 sm:pt-12 sm:pb-14 lg:pt-16 lg:pb-20">
        {/* 2-Column Balanced Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Core Proposition */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              {/* Quiet unboxed metadata kicker with Maine assumed-name attribution */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium text-[#DFC38C] tracking-wide mb-4 sm:mb-5">
                <span className="break-all sm:break-normal">{BUSINESS_INFO.domain}</span>
                <span aria-hidden="true" className="text-sky-400/50">·</span>
                <span>Operated by {BUSINESS_INFO.owner}</span>
                <span aria-hidden="true" className="text-sky-400/50">·</span>
                <span>Hollis Center, ME 04042</span>
              </div>

              <h1 className="font-serif text-[clamp(2rem,7vw,3.45rem)] leading-[1.1] font-bold tracking-tight text-white mb-5 sm:mb-6 max-w-2xl drop-shadow-[0_4px_24px_rgba(14,165,233,0.18)]">
                Legal Process Serving Backed by GPS &amp; Body-Cam Proof.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mb-7 sm:mb-8 tracking-[0.005em]">
                Direct, flat-rate civil process serving within 1 hour and 30 minutes of
                Hollis, Maine—covering York, Cumberland, Androscoggin, Oxford, Strafford,
                Rockingham, and southern Carroll counties with zero mileage fees and
                same-day typed affidavits.
              </p>

              {/* Single Dominant Primary CTA + Quiet Secondary Phone Link */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3.5 sm:gap-5">
                <a
                  href="#submit-documents"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-white gloss-btn-primary rounded-md whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  <span>Submit Documents for Service</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="inline-flex items-center justify-center sm:justify-start gap-2 py-2.5 sm:py-2 text-sm sm:text-base font-semibold text-sky-200 hover:text-white transition-colors whitespace-nowrap shrink-0 tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#DFC38C]" aria-hidden="true" />
                  <span>Call or Text {BUSINESS_INFO.phoneDisplay}</span>
                </a>
              </div>

              <p className="mt-3 text-xs text-slate-400 max-w-xl leading-relaxed">
                {BUSINESS_INFO.callScreeningShort}
              </p>
            </div>

            <div className="mt-10 pt-6 border-t border-sky-300/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-300">
              <span>
                Direct Email:{' '}
                <a
                  href={BUSINESS_INFO.emailHref}
                  className="font-medium text-white underline underline-offset-4 decoration-sky-400/50 hover:decoration-sky-300"
                >
                  {BUSINESS_INFO.email}
                </a>
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-sky-400/40">·</span>
              <a
                href={BUSINESS_INFO.assets.serviceAreasPdf}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-sky-200 hover:text-white underline underline-offset-4 decoration-sky-400/40 hover:decoration-sky-300"
              >
                <FileText className="w-4 h-4 text-[#DFC38C]" aria-hidden="true" />
                <span>Service Area ZIP Sheet (PDF)</span>
              </a>
            </div>
          </div>

          {/* Right Column: Clean Unobstructed Glossy Scales of Justice Visual */}
          <div className="lg:col-span-6 gloss-surface rounded-xl overflow-hidden flex flex-col">
            <div className="relative flex-1 min-h-[280px] sm:min-h-[340px] lg:min-h-[380px] bg-[#030A15]">
              {!scalesImgError ? (
                <>
                  <img
                    src={BUSINESS_INFO.assets.scalesHero}
                    alt="Polished golden brass Scales of Justice on a white marble pedestal and dark mahogany table illuminated by a deep cyan-blue spotlight"
                    referrerPolicy="no-referrer"
                    onError={() => setScalesImgError(true)}
                    className="w-full h-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#030A15]/92 via-[#030A15]/15 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex items-end justify-between gap-3 sm:gap-4">
                    <div className="min-w-0">
                      <p className="font-serif text-base sm:text-xl font-bold text-white break-all sm:break-normal">
                        {BUSINESS_INFO.domain}
                      </p>
                      <p className="text-xs sm:text-sm font-medium text-[#DFC38C] mt-0.5">
                        Operated by {BUSINESS_INFO.owner} · {BUSINESS_INFO.title}
                      </p>
                      <p className="text-xs text-sky-200 mt-1">
                        GPS-Stamped Logs · Photo &amp; Body-Cam Verification · Same-Day Affidavits
                      </p>
                    </div>
                    <ScalesEmblem className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 drop-shadow-[0_2px_10px_rgba(223,195,140,0.45)]" />
                  </div>
                </>
              ) : (
                <div className="w-full h-full p-8 sm:p-10 flex flex-col items-center justify-center text-center bg-gradient-to-b from-[#071D38] to-[#040B16]">
                  <ScalesEmblem className="w-20 h-20 mb-4" />
                  <p className="font-serif text-lg sm:text-xl font-bold text-[#DFC38C] break-all">
                    {BUSINESS_INFO.domain}
                  </p>
                  <p className="mt-1 text-sm font-medium text-white">
                    Operated by {BUSINESS_INFO.owner}
                  </p>
                  <p className="mt-1 text-xs text-sky-200">
                    Legal Process Server · Photo / Body Cam with GPS
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Glossy Proof Strip below hero split */}
        <div className="mt-10 sm:mt-12 gloss-surface rounded-xl px-5 py-5 sm:px-7 sm:py-6 grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8">
          {KEY_METRICS.map((metric) => (
            <div key={metric.label}>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {metric.value}
              </p>
              <p className="mt-1 text-sm font-semibold text-sky-300">{metric.label}</p>
              <p className="mt-1 text-sm text-slate-300 leading-snug">{metric.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
