import { useState } from 'react';
import { ChevronDown, Phone } from 'lucide-react';
import { BUSINESS_INFO, FAQ_ITEMS } from '../data/processServingData';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="py-16 lg:py-24 bg-[#061224] tech-grid-bg border-b border-sky-300/15"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left column header */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <p className="text-sm font-semibold text-[#DFC38C] tracking-wide mb-2">
                Frequently Asked Questions
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Clear Answers Before You Dispatch.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                Practical details on flat-rate pricing, court-ready proof of service, notarized
                returns, and field attempts across Southern Maine and Seacoast New Hampshire.
              </p>
            </div>

            <div className="pt-5 border-t border-sky-300/15">
              <p className="text-xs font-medium text-slate-400 mb-3">
                Have a time-sensitive court deadline?
              </p>
              <a
                href={BUSINESS_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-sky-100 gloss-btn-secondary rounded-lg tabular-nums whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-[#DFC38C]" aria-hidden="true" />
                <span>Call or Text {BUSINESS_INFO.phoneDisplay}</span>
              </a>
            </div>
          </div>

          {/* Right column glossy accordion */}
          <div className="lg:col-span-8 gloss-surface rounded-xl px-6 sm:px-8 divide-y divide-sky-300/15">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <h3>
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      id={`faq-trigger-${item.id}`}
                      className="w-full py-5 flex items-center justify-between gap-6 text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                    >
                      <span className="text-base font-semibold text-white group-hover:text-sky-200 transition-colors">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-sky-300 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#DFC38C]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div
                      id={`faq-panel-${item.id}`}
                      role="region"
                      aria-labelledby={`faq-trigger-${item.id}`}
                      className="pb-6 pr-8 text-sm sm:text-base text-slate-300 leading-relaxed"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
