import { useState } from 'react';
import { BUSINESS_INFO } from '../data/processServingData';

interface NetworkBackdropProps {
  variant?: 'hero' | 'subtle';
}

export function NetworkBackdrop({ variant = 'hero' }: NetworkBackdropProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isHero = variant === 'hero';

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
            isHero ? 'opacity-65 scale-[1.02]' : 'opacity-30'
          }`}
        />
      )}

      {/* Measured dark obsidian-sapphire scrim ensuring WCAG AA text contrast */}
      <div
        className="absolute inset-0"
        style={{
          background: isHero
            ? `
              radial-gradient(ellipse 65% 55% at 22% 18%, rgba(14, 165, 233, 0.22) 0%, transparent 65%),
              radial-gradient(ellipse 45% 40% at 78% 72%, rgba(245, 158, 11, 0.12) 0%, transparent 65%),
              linear-gradient(105deg, rgba(4, 11, 22, 0.9) 0%, rgba(5, 16, 33, 0.72) 52%, rgba(4, 11, 22, 0.86) 100%)
            `
            : `
              linear-gradient(180deg, rgba(4, 11, 22, 0.88) 0%, rgba(6, 18, 36, 0.8) 50%, rgba(4, 11, 22, 0.92) 100%)
            `,
        }}
      />
    </div>
  );
}
