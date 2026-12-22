import { useId, useState } from 'react';
import { Camera, FileCheck2, MapPin, UploadCloud } from 'lucide-react';

interface FlowStage {
  step: string;
  title: string;
  shortDesc: string;
  detail: string;
  accentHex: string;
  icon: typeof UploadCloud;
}

const FLOW_STAGES: FlowStage[] = [
  {
    step: '01',
    title: 'Direct Document Upload',
    shortDesc: 'Direct intake with Form ID',
    detail:
      'Upload court filings directly on this site or email PDFs to staticmowry90@gmail.com. Every submission receives a unique Form ID (CM-YYYYMMDD-XXXX) matching your documents.',
    accentHex: '#38BDF8',
    icon: UploadCloud,
  },
  {
    step: '02',
    title: 'Field Dispatch from Hollis',
    shortDesc: 'Direct local routing · 0 mileage',
    detail:
      'Christopher Mowry routes attempts personally from Hollis Center across all 7 Southern Maine and Seacoast New Hampshire counties—with morning, afternoon, and evening windows.',
    accentHex: '#E5C07B',
    icon: MapPin,
  },
  {
    step: '03',
    title: 'GPS & Photo Verification',
    shortDesc: 'Time-stamped proof + body-cam option',
    detail:
      'Every field attempt captures exact GPS coordinates, date/time stamps, and site photography—with body-cam recording available by request to defeat evasion claims.',
    accentHex: '#34D399',
    icon: Camera,
  },
  {
    step: '04',
    title: 'Same-Day Affidavit Return',
    shortDesc: 'Court-ready Return of Service',
    detail:
      'A typed Return of Service / Affidavit is emailed the same day service completes, with notarization coordinated whenever required by the issuing court.',
    accentHex: '#A78BFA',
    icon: FileCheck2,
  },
];

export function VerificationFlowGraphic() {
  const [activeIndex, setActiveIndex] = useState(0);
  const lineGradId = useId();
  const activeStage = FLOW_STAGES[activeIndex];

  return (
    <div className="gloss-surface tech-grid-bg rounded-xl p-5 sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-6 border-b border-sky-300/15">
        <div>
          <p className="text-xs font-mono font-semibold text-sky-300 tracking-wide">
            Court-Ready Chain of Custody
          </p>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-white mt-0.5">
            From Filing Upload to Same-Day Affidavit
          </h3>
        </div>
        <p className="text-xs text-slate-400">
          Select any stage to inspect verification details
        </p>
      </div>

      {/* Desktop Animated Signal Spine behind 4 stages */}
      <div className="relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 24"
          preserveAspectRatio="none"
          className="hidden lg:block absolute top-11 left-[12%] w-[76%] h-6 pointer-events-none"
        >
          <defs>
            <linearGradient id={lineGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="35%" stopColor="#E5C07B" />
              <stop offset="68%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#A78BFA" />
            </linearGradient>
          </defs>
          <line
            x1="0"
            y1="12"
            x2="1000"
            y2="12"
            stroke="rgba(125, 211, 252, 0.2)"
            strokeWidth="2"
          />
          <line
            x1="0"
            y1="12"
            x2="1000"
            y2="12"
            stroke={`url(#${lineGradId})`}
            strokeWidth="2.5"
            strokeDasharray="14 18"
            className="animate-flow-dash"
          />
        </svg>

        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FLOW_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isActive = idx === activeIndex;

            return (
              <button
                key={stage.step}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-pressed={isActive}
                className={`text-left p-4 rounded-xl border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isActive
                    ? 'bg-[#091C38]/95 border-sky-400/60 shadow-[0_0_24px_-8px_rgba(56,189,248,0.5)]'
                    : 'bg-[#040C1A]/85 border-sky-300/15 hover:border-sky-300/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center border"
                    style={{
                      backgroundColor: `${stage.accentHex}1A`,
                      borderColor: `${stage.accentHex}55`,
                      boxShadow: isActive ? `0 0 16px -4px ${stage.accentHex}` : undefined,
                    }}
                  >
                    <Icon
                      className="w-5 h-5"
                      style={{ color: stage.accentHex }}
                      aria-hidden="true"
                    />
                  </div>
                  <span
                    className="font-mono text-xs font-bold tabular-nums"
                    style={{ color: stage.accentHex }}
                  >
                    Step {stage.step}
                  </span>
                </div>

                <p className="text-sm font-bold text-white leading-snug">{stage.title}</p>
                <p className="mt-1 text-xs text-slate-300">{stage.shortDesc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Stage Readout */}
      <div className="mt-5 pt-4 border-t border-sky-300/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-mono font-semibold text-[#DFC38C]">
            Stage {activeStage.step} · {activeStage.title}
          </p>
          <p className="mt-1 text-sm text-slate-200 leading-relaxed max-w-3xl">
            {activeStage.detail}
          </p>
        </div>

        <a
          href="#submit-documents"
          className="gloss-btn-primary inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <span>Start Service Intake</span>
        </a>
      </div>
    </div>
  );
}
