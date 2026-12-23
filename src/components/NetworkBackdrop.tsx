import { useId, useState } from 'react';
import { BUSINESS_INFO } from '../data/processServingData';

interface NetworkBackdropProps {
  variant?: 'hero' | 'subtle' | 'cityGrid';
}

export function NetworkBackdrop({ variant = 'hero' }: NetworkBackdropProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const uid = useId();
  const cyanGradId = `${uid}-cyan`;
  const goldGradId = `${uid}-gold`;
  const isHero = variant === 'hero';

  if (variant === 'cityGrid') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {!imgFailed && (
          <img
            src={BUSINESS_INFO.assets.cityGridBg}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-[0.34]"
          />
        )}

        {/* Left-weighted readability scrim + smooth top/bottom section feathering */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              linear-gradient(180deg, rgba(4, 11, 22, 0.96) 0%, rgba(4, 11, 22, 0.35) 22%, rgba(4, 11, 22, 0.42) 76%, rgba(4, 11, 22, 0.97) 100%),
              linear-gradient(95deg, rgba(4, 11, 22, 0.88) 0%, rgba(4, 11, 22, 0.72) 44%, rgba(4, 11, 22, 0.38) 82%, rgba(4, 11, 22, 0.62) 100%)
            `,
          }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Generated glossy 3D geometric network mesh backdrop */}
      {!imgFailed && (
        <img
          src={BUSINESS_INFO.assets.networkMeshBg}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover object-center ${
            isHero ? 'opacity-60 scale-[1.03]' : 'opacity-28'
          }`}
        />
      )}

      {/* Subtle animated hi-tech SVG signal grid lines */}
      <svg
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMidYMid slice"
        className={`absolute inset-0 w-full h-full ${isHero ? 'opacity-45' : 'opacity-25'}`}
      >
        <defs>
          <linearGradient id={cyanGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E5C07B" stopOpacity="0" />
            <stop offset="50%" stopColor="#E5C07B" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#E5C07B" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M -40 130 L 310 130 L 390 210 L 820 210 L 920 120 L 1240 120"
          fill="none"
          stroke={`url(#${cyanGradId})`}
          strokeWidth="1.2"
          strokeDasharray="10 22"
          className="animate-flow-dash"
        />
        <path
          d="M -40 460 L 260 460 L 350 380 L 760 380 L 860 470 L 1240 470"
          fill="none"
          stroke={`url(#${goldGradId})`}
          strokeWidth="1.1"
          strokeDasharray="8 24"
          className="animate-flow-dash"
        />
      </svg>

      {/* Measured dark obsidian-sapphire scrim ensuring WCAG AA text contrast */}
      <div
        className="absolute inset-0"
        style={{
          background: isHero
            ? `
              radial-gradient(ellipse 62% 52% at 18% 18%, rgba(14, 165, 233, 0.24) 0%, transparent 65%),
              radial-gradient(ellipse 46% 42% at 82% 72%, rgba(229, 192, 123, 0.14) 0%, transparent 65%),
              linear-gradient(108deg, rgba(3, 8, 18, 0.92) 0%, rgba(5, 16, 33, 0.74) 52%, rgba(3, 8, 18, 0.88) 100%)
            `
            : `
              linear-gradient(180deg, rgba(3, 8, 18, 0.9) 0%, rgba(6, 17, 34, 0.82) 50%, rgba(3, 8, 18, 0.94) 100%)
            `,
        }}
      />
    </div>
  );
}
