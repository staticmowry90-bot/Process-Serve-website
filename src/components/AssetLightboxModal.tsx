import { useEffect } from 'react';
import { X, Download, Check } from 'lucide-react';
import {
  BUSINESS_INFO,
  EVERY_SERVICE_INCLUDES,
  SERVICE_TIERS,
} from '../data/processServingData';

interface AssetLightboxModalProps {
  asset: 'card' | 'flyer' | null;
  onClose: () => void;
}

export function AssetLightboxModal({ asset, onClose }: AssetLightboxModalProps) {
  useEffect(() => {
    if (!asset) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [asset, onClose]);

  if (!asset) return null;

  const title =
    asset === 'card'
      ? 'Christopher Mowry — Official Business Card'
      : 'Christopher Mowry — Flat-Rate Service Sheet';

  const downloadSrc =
    asset === 'card'
      ? BUSINESS_INFO.assets.businessCard
      : BUSINESS_INFO.assets.legalDeskScene;

  const downloadFilename =
    asset === 'card'
      ? 'Christopher-Mowry-Business-Card.jpg'
      : 'Christopher-Mowry-Process-Serving-Visual.jpg';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#020610]/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl gloss-surface rounded-xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-sky-300/15 flex items-center justify-between gap-4 bg-white/[0.03]">
          <p className="text-sm font-semibold text-white truncate">{title}</p>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={downloadSrc}
              download={downloadFilename}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-sky-100 gloss-btn-secondary rounded-lg whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#DFC38C]" aria-hidden="true" />
              <span>{asset === 'card' ? 'Download Card' : 'Save Visual'}</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal preview"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-7 bg-[#030A15] max-h-[82vh] overflow-auto">
          {asset === 'card' && (
            <img
              src={BUSINESS_INFO.assets.businessCard}
              alt="Christopher Mowry Process Server official business card"
              referrerPolicy="no-referrer"
              className="w-full max-h-[68vh] object-contain rounded-lg border border-[#DFC38C]/35 shadow-2xl"
            />
          )}

          {asset === 'flyer' && (
            <div className="relative rounded-xl overflow-hidden border border-sky-300/25">
              <img
                src={BUSINESS_INFO.assets.legalDeskScene}
                alt="Executive legal desk with court summons documents and brass official seal"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-30"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#040E1F]/90 via-[#051329]/92 to-[#030A15]/98"
              />
              <div className="relative z-10 p-6 sm:p-8 space-y-6">
                <div className="text-center pb-5 border-b border-sky-300/20">
                  <p className="text-xs font-mono font-semibold text-sky-300 tracking-wide mb-1">
                    {BUSINESS_INFO.domain}
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                    {BUSINESS_INFO.owner}
                  </h3>
                  <p className="mt-1 text-sm text-[#DFC38C] font-medium">
                    {BUSINESS_INFO.assumedNameDisclosure} · {BUSINESS_INFO.regionSummary}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs font-semibold text-sky-300 mb-3">
                      Flat-Rate Pricing (No Mileage Fees)
                    </p>
                    <div className="space-y-3">
                      {SERVICE_TIERS.map((tier) => (
                        <div
                          key={tier.id}
                          className="p-3.5 rounded-lg bg-white/[0.04] border border-sky-300/15"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-semibold text-white text-sm">
                              {tier.name}
                            </span>
                            <span className="font-mono font-bold text-[#DFC38C] tabular-nums">
                              {tier.priceLabel}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 mt-0.5">
                            {tier.attempts} · {tier.turnaround}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-sky-300 mb-3">
                      Every Service Includes
                    </p>
                    <ul className="space-y-2.5">
                      {EVERY_SERVICE_INCLUDES.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs sm:text-sm text-slate-200"
                        >
                          <Check
                            className="w-4 h-4 text-[#DFC38C] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-sky-300/20">
                  <div>
                    <p className="text-xs font-semibold text-sky-300 mb-2">
                      Coverage Area (Within 1 Hr 30 Min of Hollis, ME)
                    </p>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      All of York &amp; Cumberland counties, plus selected towns across
                      Androscoggin, Oxford (ME), Strafford, Rockingham &amp; southern
                      Carroll County (NH).
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-sky-300 mb-2">
                      Why Firms Switch
                    </p>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200">
                      <li>· Direct contact with your process server</li>
                      <li>· Same-day affidavit return</li>
                      <li>· Documentation that defeats evasion claims</li>
                      <li>· Zero mileage fees anywhere in service area</li>
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-sky-300/20 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-sky-200 tabular-nums">
                  <span>Phone: {BUSINESS_INFO.phoneDisplay}</span>
                  <span>Email: {BUSINESS_INFO.email}</span>
                  <span>Located: {BUSINESS_INFO.baseLocation}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
