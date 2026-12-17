import { useId } from 'react';

interface ScalesEmblemProps {
  className?: string;
}

export function ScalesEmblem({ className = 'w-6 h-6' }: ScalesEmblemProps) {
  const gradientId = useId();
  const fillUrl = `url(#${gradientId})`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="45%" stopColor="#D4A650" />
          <stop offset="100%" stopColor="#8C6726" />
        </linearGradient>
      </defs>
      {/* Finial & Central Pillar */}
      <path d="M32 6L34.2 12H29.8L32 6Z" fill={fillUrl} />
      <circle cx="32" cy="14.5" r="2.6" fill={fillUrl} />
      <rect x="30.2" y="17" width="3.6" height="33" rx="1.4" fill={fillUrl} />
      {/* Base Plinth */}
      <path
        d="M23 52.5C23 50.6 25.4 49.5 32 49.5C38.6 49.5 41 50.6 41 52.5V54H23V52.5Z"
        fill={fillUrl}
      />
      <rect x="19" y="54" width="26" height="4.5" rx="1.2" fill="#E2E8F0" fillOpacity="0.9" />
      {/* Balance Beam */}
      <path
        d="M11 20C17 19.5 23 16.5 32 16.5C41 16.5 47 19.5 53 20"
        stroke={fillUrl}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Left Chains & Pan */}
      <path
        d="M13 20.5L6.5 37.5M13 20.5L13 37.5M13 20.5L19.5 37.5"
        stroke="#DFC38C"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M5 37.5H21C20.2 41.2 17 43.2 13 43.2C9 43.2 5.8 41.2 5 37.5Z"
        fill={fillUrl}
      />
      {/* Right Chains & Pan */}
      <path
        d="M51 20.5L44.5 37.5M51 20.5L51 37.5M51 20.5L57.5 37.5"
        stroke="#DFC38C"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M43 37.5H59C58.2 41.2 55 43.2 51 43.2C47 43.2 43.8 41.2 43 37.5Z"
        fill={fillUrl}
      />
    </svg>
  );
}
