import { useState } from 'react';
import { Phone, ArrowRight, FileText } from 'lucide-react';
import { BUSINESS_INFO } from '../data/processServingData';
import { NetworkBackdrop } from './NetworkBackdrop';
import { ScalesEmblem } from './ScalesEmblem';
import { ProofGaugeRings } from './ProofGaugeRings';

export function HeroSection() {
  const [scalesImgError, setScalesImgError] = useState(false);

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-sky-300/15 bg-[#040B16]"
    >
      <NetworkBackdrop variant="hero" />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-10 sm:pb-14 lg:pt-12 lg:pb-16">
        {/* 2-Column Balanced Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Core Proposition */}
          <div className="lg:col-span-7 flex flex-col">
            {/* Quiet unboxed metadata kicker with Maine assumed-name attribution */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium text-[#DFC38C] tracking-wide mb-4">
              <span className="break-all sm:break-normal">{BUSINESS_INFO.domain}</span>
              <span aria-hidden="true" className="text-sky-400/50">·</span>
              <span>Operated by {BUSINESS_INFO.owner}</span>
              <span aria-hidden="true" className="text-sky-400/50">·</span>
              <span>Hollis Center, ME 04042</span>
            </div>

            <h1 className="font-serif text-[clamp(2rem,5.5vw,3.35rem)] leading-[1.1] font-bold tracking-tight text-white mb-5 max-w-2xl drop-shadow-[0_4px_24px_rgba(14,165,233,0.2)]">
              Legal Process Serving Backed by GPS &amp; Photo Proof.
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mb-6 tracking-[0.005em]">
              Direct, flat-rate civil process serving within 1 hour and 30 minutes of
              Hollis, Maine—covering York, Cumberland, Androscoggin, Oxford, Strafford,
              Rockingham, and southern Carroll counties with GPS-stamped photo proof
              (body-cam available by request), zero mileage fees, and same-day typed
              affidavits.
            </p>

            {/* 3D Glossy Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3.5 sm:gap-4">
              <a
                href="#submit-documents"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-white gloss-btn-primary gloss-btn-shine rounded-lg whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <span>Submit Documents for Service</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href={BUSINESS_INFO.phoneHref}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm sm:text-base font-semibold text-sky-100 gloss-btn-secondary rounded-lg whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <Phone className="w-4 h-4 text-[#DFC38C]" aria-hidden="true" />
                <span>Call or Text {BUSINESS_INFO.phoneDisplay}</span>
              </a>
            </div>

            <p className="mt-3.5 text-xs text-slate-400 max-w-xl leading-relaxed">
              {BUSINESS_INFO.callScreeningShort}
            </p>

            <div className="mt-6 pt-5 border-t border-sky-300/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-300">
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

          {/* Right Column: 50/50 Legal + Hi-Tech Framed Scales of Justice Visual */}
          <div className="lg:col-span-5 flex lg:justify-end">
            <div className="relative w-full max-w-[390px] mx-auto lg:mx-0 gloss-surface-featured rounded-xl overflow-hidden">
              {/* Precision legal-tech corner reticles */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 left-2.5 z-20 w-4 h-4 border-t-2 border-l-2 border-sky-300/55 rounded-tl-sm"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 right-2.5 z-20 w-4 h-4 border-t-2 border-r-2 border-sky-300/55 rounded-tr-sm"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 w-4 h-4 border-b-2 border-l-2 border-[#DFC38C]/60 rounded-bl-sm"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 w-4 h-4 border-b-2 border-r-2 border-[#DFC38C]/60 rounded-br-sm"
              />

              <div className="relative h-[300px] sm:h-[340px] lg:h-[365px] bg-[#030A15]">
                {!scalesImgError ? (
                  <>
                    <img
                      src={BUSINESS_INFO.assets.scalesHero}
                      alt="Polished golden brass Scales of Justice on a white marble pedestal and dark mahogany table illuminated by a deep cyan-blue spotlight"
                      referrerPolicy="no-referrer"
                      onError={() => setScalesImgError(true)}
                      className="w-full h-full object-cover object-bottom"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030A15]/92 via-[#030A15]/50 to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#030A15]/95 via-[#030A15]/55 to-transparent"
                    />
                    <div className="absolute inset-x-0 top-0 p-4 flex flex-col items-center text-center">
                      <p className="font-serif text-sm sm:text-base font-bold text-white break-all sm:break-normal drop-shadow-[0_2px_10px_rgba(3,10,21,0.75)]">
                        {BUSINESS_INFO.domain}
                      </p>
                      <p className="text-xs font-medium text-[#DFC38C] mt-0.5 drop-shadow-[0_1px_6px_rgba(3,10,21,0.75)]">
                        Operated by {BUSINESS_INFO.owner} · {BUSINESS_INFO.title}
                      </p>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 px-4 py-3 flex items-center justify-center text-center">
                      <p className="font-mono text-[11px] tracking-wide text-sky-200/90 drop-shadow-[0_1px_6px_rgba(3,10,21,0.9)]">
                        GPS Coordinates · Photo Proof · Body-Cam by Request
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full p-8 flex flex-col items-center justify-center text-center bg-gradient-to-b from-[#071D38] to-[#040B16]">
                    <ScalesEmblem className="w-16 h-16 mb-3" />
                    <p className="font-serif text-base font-bold text-[#DFC38C] break-all">
                      {BUSINESS_INFO.domain}
                    </p>
                    <p className="mt-1 text-xs font-medium text-white">
                      Operated by {BUSINESS_INFO.owner}
                    </p>
                    <p className="mt-1 text-xs text-sky-200">
                      {BUSINESS_INFO.title} · GPS with Photo Proof (Body-Cam by Request)
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Animated Radial Proof Dials Strip below hero split */}
        <div className="mt-8 sm:mt-10">
          <ProofGaugeRings />
        </div>
      </div>
    </section>
  );
}
