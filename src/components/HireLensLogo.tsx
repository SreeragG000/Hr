import React, { useId } from 'react';

interface HireLensIconProps {
  className?: string;
}

/**
 * Compact HireLens brand icon: purple-to-cyan viewfinder brackets framing a user silhouette + sparkle.
 */
export function HireLensIcon({ className = 'w-7 h-7' }: HireLensIconProps) {
  const uid = useId().replace(/:/g, '');
  const leftId = `hlLeft_${uid}`;
  const rightId = `hlRight_${uid}`;
  const userId = `hlUser_${uid}`;
  const headId = `hlHead_${uid}`;

  return (
    <svg
      viewBox="0 0 88 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={leftId} x1="12" y1="12" x2="44" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C084FC" />
          <stop offset="50%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id={rightId} x1="44" y1="12" x2="76" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="55%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>
        <linearGradient id={userId} x1="28" y1="24" x2="60" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E9D5FF" />
          <stop offset="45%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id={headId} x1="34" y1="26" x2="54" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E879F9" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>

      <path d="M16 32V23C16 19.134 19.134 16 23 16H32" stroke={`url(#${leftId})`} strokeWidth="5.2" strokeLinecap="round" />
      <path d="M16 56V65C16 68.866 19.134 72 23 72H32" stroke={`url(#${leftId})`} strokeWidth="5.2" strokeLinecap="round" />
      <path d="M56 16H65C68.866 16 72 19.134 72 23V32" stroke={`url(#${rightId})`} strokeWidth="5.2" strokeLinecap="round" />
      <path d="M56 72H65C68.866 72 72 68.866 72 65V56" stroke={`url(#${rightId})`} strokeWidth="5.2" strokeLinecap="round" />

      <circle cx="44" cy="36" r="9" stroke={`url(#${headId})`} strokeWidth="4.2" fill="#0A0A14" />
      <path
        d="M28.5 60.5C28.5 52.8 35.1 47.5 44 47.5C52.9 47.5 59.5 52.8 59.5 60.5C59.5 62.2 58.2 63.5 56.5 63.5H31.5C29.8 63.5 28.5 62.2 28.5 60.5Z"
        fill={`url(#${userId})`}
      />
      <path d="M61 36L62.6 40.4L67 42L62.6 43.6L61 48L59.4 43.6L55 42L59.4 40.4L61 36Z" fill="#22D3EE" />
    </svg>
  );
}

interface HireLensWordmarkProps {
  className?: string;
}

/**
 * Consistent HireLens wordmark: crisp white "Hire" + vibrant neon purple "Lens".
 */
export function HireLensWordmark({ className = 'text-base sm:text-lg' }: HireLensWordmarkProps) {
  return (
    <span className={`font-display font-extrabold tracking-tight select-none ${className}`}>
      <span className="text-white">Hire</span>
      <span className="text-[#A855F7]">Lens</span>
    </span>
  );
}
