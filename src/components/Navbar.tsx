import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BUSINESS_INFO } from '../data/processServingData';

const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Turnaround', href: '#turnaround' },
  { label: 'Coverage', href: '#coverage' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Reviews', href: '#reviews' },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#040B16]/80 backdrop-blur-xl border-b border-sky-300/15 shadow-[inset_0_-1px_0_rgba(56,189,248,0.08)]">
      <div className="max-w-[1200px] mx-auto h-full px-6 flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark with Maine assumed-name operator attribution */}
        <a
          href="#top"
          className="flex flex-col leading-tight shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
        >
          <span className="font-serif text-base lg:text-lg font-bold tracking-tight text-white whitespace-nowrap">
            {BUSINESS_INFO.brandName}
          </span>
          <span className="text-[11px] font-medium text-[#DFC38C] tracking-wide whitespace-nowrap">
            Operated by {BUSINESS_INFO.owner}
          </span>
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-slate-300"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1 text-slate-200 hover:text-sky-300 border-b-2 border-transparent hover:border-sky-400 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#submit-documents"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white gloss-btn-primary rounded-md whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            Submit Documents
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-slate-200 hover:text-white rounded-md border border-sky-300/25 bg-white/5 focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <div className="md:hidden bg-[#061326]/95 backdrop-blur-xl border-b border-sky-300/15 shadow-2xl">
          <nav
            aria-label="Mobile navigation"
            className="max-w-[1200px] mx-auto px-6 py-4 flex flex-col gap-1"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-base font-medium text-slate-100 hover:text-sky-300 border-b border-white/10 last:border-b-0"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#submit-documents"
              onClick={() => setMobileOpen(false)}
              className="mt-3 inline-flex items-center justify-center px-4 py-3 text-sm font-semibold text-white gloss-btn-primary rounded-md"
            >
              Submit Documents
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
