import { Download, FileText } from 'lucide-react';
import { BUSINESS_INFO } from '../data/processServingData';
import { downloadStandaloneHtml } from '../utils/exportStandaloneHtml';
import { ScalesEmblem } from './ScalesEmblem';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#030812] text-slate-300 border-t border-sky-300/15">
      <div className="max-w-[1200px] mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-sky-300/15">
          {/* Column 1: Wordmark & Direct Info */}
          <div className="md:col-span-5">
            <a
              href="#top"
              className="inline-flex items-center gap-2.5 font-serif text-lg sm:text-xl font-bold text-white tracking-tight break-all"
            >
              <ScalesEmblem className="w-6 h-6 shrink-0" />
              <span>{BUSINESS_INFO.domain}</span>
            </a>
            <p className="mt-1.5 text-sm font-medium text-[#DFC38C]">
              {BUSINESS_INFO.assumedNameDisclosure}
            </p>
            <p className="mt-2 text-sm text-slate-400 max-w-sm leading-relaxed">
              Professional legal process serving based in {BUSINESS_INFO.baseLocation}.
              GPS-stamped photo and body-cam documentation with zero mileage fees within
              1 hour 30 minutes of Hollis, Maine.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm tabular-nums">
              <a
                href={BUSINESS_INFO.phoneHref}
                className="text-sky-200 hover:text-white transition-colors font-medium"
              >
                {BUSINESS_INFO.phoneDisplay}
              </a>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <a
                href={BUSINESS_INFO.emailHref}
                className="text-sky-200 hover:text-white transition-colors font-medium"
              >
                {BUSINESS_INFO.email}
              </a>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-[#DFC38C] mb-3">Site Sections</p>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#services" className="hover:text-sky-200 transition-colors">
                  Services &amp; Proof
                </a>
              </li>
              <li>
                <a href="#turnaround" className="hover:text-sky-200 transition-colors">
                  Turnaround &amp; Flat Rates
                </a>
              </li>
              <li>
                <a href="#coverage" className="hover:text-sky-200 transition-colors">
                  Maine &amp; NH Coverage
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-sky-200 transition-colors">
                  FAQ
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-sky-200 transition-colors">
                  Client Reviews
                </a>
              </li>
              <li>
                <a href="#submit-documents" className="hover:text-sky-200 transition-colors">
                  Submit Documents
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Resources & Single-File Export */}
          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-[#DFC38C] mb-3">
              Downloads &amp; Reference
            </p>
            <div className="space-y-2.5">
              <a
                href={BUSINESS_INFO.assets.serviceAreasPdf}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-slate-200 hover:text-sky-200 transition-colors"
              >
                <FileText className="w-4 h-4 text-[#DFC38C] shrink-0" aria-hidden="true" />
                <span>Coverage Areas &amp; ZIP Codes (PDF)</span>
              </a>

              <button
                type="button"
                onClick={downloadStandaloneHtml}
                className="mt-2 inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white gloss-btn-secondary rounded-md whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-[#DFC38C]" aria-hidden="true" />
                <span>Download Single-File HTML Website</span>
              </button>
              <p className="text-xs text-slate-400 leading-relaxed">
                Exports a self-contained single-file HTML, CSS, and JavaScript copy with the
                glossy dark network theme ready for static hosting.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            &copy; {currentYear} {BUSINESS_INFO.domain} — Operated by {BUSINESS_INFO.owner}. All
            rights reserved.
          </p>
          <p className="sm:text-right max-w-xl">
            Disclosure: {BUSINESS_INFO.assumedNameDisclosure} Incoming phone calls may be
            answered by an AI assistant to filter spam and scam calls. We provide civil legal
            process serving and do not offer legal advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
