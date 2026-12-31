import React from 'react';
import {
  Camera,
  BarChart3,
  FileText,
  MessageCircle,
  Clapperboard,
  Image as ImageIcon,
  ArrowRight,
} from 'lucide-react';

interface HomePageProps {
  onSelectPractice: (mode: 'interview' | 'communication') => void;
  candidateName?: string;
}

/**
 * Custom HireLens brand emblem: user silhouette framed inside a glowing
 * purple-to-cyan camera viewfinder bracket with a subtle sparkle accent.
 */
function HireLensLogoIcon() {
  return (
    <svg
      viewBox="0 0 88 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-16 h-16 sm:w-[74px] sm:h-[74px] drop-shadow-[0_0_22px_rgba(168,85,247,0.45)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hlBracketLeft" x1="12" y1="12" x2="44" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C084FC" />
          <stop offset="50%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id="hlBracketRight" x1="44" y1="12" x2="76" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="55%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>
        <linearGradient id="hlUserFill" x1="28" y1="24" x2="60" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E9D5FF" />
          <stop offset="45%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id="hlHeadStroke" x1="34" y1="26" x2="54" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E879F9" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>

      {/* Top-Left Viewfinder Bracket */}
      <path
        d="M16 32V23C16 19.134 19.134 16 23 16H32"
        stroke="url(#hlBracketLeft)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Bottom-Left Viewfinder Bracket */}
      <path
        d="M16 56V65C16 68.866 19.134 72 23 72H32"
        stroke="url(#hlBracketLeft)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Top-Right Viewfinder Bracket */}
      <path
        d="M56 16H65C68.866 16 72 19.134 72 23V32"
        stroke="url(#hlBracketRight)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Bottom-Right Viewfinder Bracket */}
      <path
        d="M56 72H65C68.866 72 72 68.866 72 65V56"
        stroke="url(#hlBracketRight)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {/* User Silhouette Head */}
      <circle
        cx="44"
        cy="36"
        r="9"
        stroke="url(#hlHeadStroke)"
        strokeWidth="4"
        fill="#0A0A14"
      />
      {/* User Silhouette Shoulders */}
      <path
        d="M28.5 60.5C28.5 52.8 35.1 47.5 44 47.5C52.9 47.5 59.5 52.8 59.5 60.5C59.5 62.2 58.2 63.5 56.5 63.5H31.5C29.8 63.5 28.5 62.2 28.5 60.5Z"
        fill="url(#hlUserFill)"
      />

      {/* Small 4-Point Sparkle Accent */}
      <path
        d="M61 36L62.6 40.4L67 42L62.6 43.6L61 48L59.4 43.6L55 42L59.4 40.4L61 36Z"
        fill="#22D3EE"
      />
    </svg>
  );
}

/**
 * Custom glowing 3D-styled purple AI interviewer robot avatar with headphones & laptop.
 */
function InterviewRobotAvatar() {
  return (
    <div className="relative w-28 h-28 sm:w-[132px] sm:h-[132px] shrink-0 flex items-center justify-center">
      {/* Radial ambient purple glow */}
      <div className="absolute inset-0 rounded-full bg-purple-600/30 blur-2xl pointer-events-none" />
      <div className="relative w-full h-full rounded-full bg-gradient-to-b from-purple-950/70 via-[#0E0A1F] to-[#080712] border border-purple-400/25 shadow-[inset_0_1px_18px_rgba(192,132,252,0.28),0_0_28px_-6px_rgba(168,85,247,0.45)] overflow-hidden flex items-center justify-center">
        <svg
          viewBox="0 0 140 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="robotBgGlow" cx="50%" cy="42%" r="55%">
              <stop offset="0%" stopColor="#A855F7" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#4C1D95" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#090714" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="robotHeadGrad" x1="36" y1="26" x2="102" y2="92" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F3E8FF" />
              <stop offset="30%" stopColor="#C084FC" />
              <stop offset="72%" stopColor="#7E22CE" />
              <stop offset="100%" stopColor="#3B0764" />
            </linearGradient>
            <linearGradient id="robotVisorGrad" x1="48" y1="44" x2="92" y2="78" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E1038" />
              <stop offset="100%" stopColor="#070412" />
            </linearGradient>
            <linearGradient id="robotBodyGrad" x1="42" y1="90" x2="96" y2="132" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D8B4FE" />
              <stop offset="45%" stopColor="#7E22CE" />
              <stop offset="100%" stopColor="#2E1065" />
            </linearGradient>
            <linearGradient id="headphoneBand" x1="28" y1="22" x2="112" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F5D0FE" />
              <stop offset="50%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#6B21A8" />
            </linearGradient>
            <linearGradient id="laptopLidGrad" x1="66" y1="88" x2="124" y2="134" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6D28D9" />
              <stop offset="55%" stopColor="#3B0764" />
              <stop offset="100%" stopColor="#1A0B2E" />
            </linearGradient>
            <filter id="eyeGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <circle cx="70" cy="64" r="64" fill="url(#robotBgGlow)" />

          {/* Subtle top specular rim arc */}
          <path
            d="M24 44C32 24 52 14 74 16"
            stroke="#E9D5FF"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Shoulders / Torso */}
          <path
            d="M32 136C33 111 47 98 68 98C89 98 103 111 104 136H32Z"
            fill="url(#robotBodyGrad)"
          />
          {/* Neck ring */}
          <rect x="57" y="88" width="22" height="14" rx="7" fill="#4C1D95" />
          <rect x="60" y="92" width="16" height="4" rx="2" fill="#A855F7" fillOpacity="0.65" />

          {/* Headphone Band */}
          <path
            d="M35 61C35 37 50 22 70 22C90 22 105 37 105 61"
            stroke="url(#headphoneBand)"
            strokeWidth="7"
            strokeLinecap="round"
          />

          {/* Left Headphone Earcup */}
          <rect x="24" y="49" width="13" height="25" rx="6.5" fill="url(#robotHeadGrad)" stroke="#E9D5FF" strokeOpacity="0.5" strokeWidth="1" />
          {/* Right Headphone Earcup */}
          <rect x="103" y="49" width="13" height="25" rx="6.5" fill="url(#robotHeadGrad)" stroke="#C084FC" strokeOpacity="0.4" strokeWidth="1" />

          {/* Robot Head Shell */}
          <rect
            x="37"
            y="29"
            width="66"
            height="61"
            rx="28"
            fill="url(#robotHeadGrad)"
            stroke="#F3E8FF"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          {/* Gloss highlight on forehead */}
          <ellipse cx="64" cy="37" rx="18" ry="5" fill="#FFFFFF" fillOpacity="0.32" />

          {/* Face Visor */}
          <rect
            x="45"
            y="45"
            width="50"
            height="33"
            rx="15"
            fill="url(#robotVisorGrad)"
            stroke="#A855F7"
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />

          {/* Glowing Eyes */}
          <g filter="url(#eyeGlow)">
            <rect x="55" y="55" width="9" height="12" rx="4.5" fill="#F5D0FE" />
            <rect x="76" y="55" width="9" height="12" rx="4.5" fill="#F5D0FE" />
          </g>
          {/* Subtle Friendly Smile Line */}
          <path
            d="M65 71.5C67.5 73.5 72.5 73.5 75 71.5"
            stroke="#C084FC"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Foreground Angled Laptop */}
          <path
            d="M72 95C72.7 92.2 75.2 90 78.1 90H122C125.6 90 128.2 93.4 127.3 96.9L118.5 134H62L72 95Z"
            fill="url(#laptopLidGrad)"
            stroke="#C084FC"
            strokeOpacity="0.5"
            strokeWidth="1.3"
          />
          {/* Subtle laptop emblem dot */}
          <circle cx="96" cy="113" r="4.5" fill="#A855F7" fillOpacity="0.45" />
          <circle cx="96" cy="113" r="2" fill="#E9D5FF" fillOpacity="0.7" />
        </svg>
      </div>
    </div>
  );
}

/**
 * Custom glowing 3D-styled cyan studio condenser microphone icon.
 */
function StudioMicAvatar() {
  return (
    <div className="relative w-28 h-28 sm:w-[132px] sm:h-[132px] shrink-0 flex items-center justify-center">
      {/* Radial ambient cyan glow */}
      <div className="absolute inset-0 rounded-full bg-cyan-500/25 blur-2xl pointer-events-none" />
      <div className="relative w-full h-full rounded-full bg-gradient-to-b from-cyan-950/65 via-[#071522] to-[#060B14] border border-cyan-400/25 shadow-[inset_0_1px_18px_rgba(34,211,238,0.28),0_0_28px_-6px_rgba(6,182,212,0.45)] overflow-hidden flex items-center justify-center">
        <svg
          viewBox="0 0 140 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="micBgGlow" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.42" />
              <stop offset="65%" stopColor="#0E7490" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#060B14" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="micCapsuleGrad" x1="48" y1="22" x2="92" y2="88" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#CFFAFE" />
              <stop offset="30%" stopColor="#22D3EE" />
              <stop offset="72%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id="micCradleGrad" x1="34" y1="58" x2="106" y2="118" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="50%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#155E75" />
            </linearGradient>
            <linearGradient id="micBaseGrad" x1="42" y1="110" x2="98" y2="122" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="50%" stopColor="#0891B2" />
              <stop offset="100%" stopColor="#164E63" />
            </linearGradient>
            <filter id="cyanSoftGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <circle cx="70" cy="68" r="64" fill="url(#micBgGlow)" />

          {/* Subtle top specular rim arc */}
          <path
            d="M24 44C32 24 52 14 74 16"
            stroke="#A5F3FC"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Microphone Capsule */}
          <g filter="url(#cyanSoftGlow)">
            <rect
              x="48"
              y="22"
              width="44"
              height="66"
              rx="22"
              fill="url(#micCapsuleGrad)"
              stroke="#A5F3FC"
              strokeOpacity="0.6"
              strokeWidth="1.3"
            />
          </g>

          {/* Capsule vertical glossy specular reflection */}
          <rect x="55" y="29" width="7" height="44" rx="3.5" fill="#ECFEFF" fillOpacity="0.32" />

          {/* Acoustic Grille Slits (Left & Right) */}
          <g stroke="#083344" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.72">
            <line x1="50" y1="43" x2="58" y2="43" />
            <line x1="50" y1="51" x2="58" y2="51" />
            <line x1="50" y1="59" x2="58" y2="59" />

            <line x1="82" y1="43" x2="90" y2="43" />
            <line x1="82" y1="51" x2="90" y2="51" />
            <line x1="82" y1="59" x2="90" y2="59" />
          </g>

          {/* U-Mount Shock Cradle */}
          <path
            d="M36 62V67C36 85.778 51.222 101 70 101C88.778 101 104 85.778 104 67V62"
            stroke="url(#micCradleGrad)"
            strokeWidth="6.5"
            strokeLinecap="round"
          />

          {/* Vertical Stand Stem */}
          <line
            x1="70"
            y1="101"
            x2="70"
            y2="115"
            stroke="url(#micCradleGrad)"
            strokeWidth="6.5"
            strokeLinecap="round"
          />

          {/* Circular Stand Base */}
          <rect
            x="45"
            y="112"
            width="50"
            height="9"
            rx="4.5"
            fill="url(#micBaseGrad)"
            stroke="#A5F3FC"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
        </svg>
      </div>
    </div>
  );
}

export default function HomePage({
  onSelectPractice,
  candidateName = 'Sreerag G',
}: HomePageProps) {
  return (
    <div className="relative min-h-screen w-full bg-[#05050A] text-slate-100 overflow-x-hidden flex flex-col justify-center">
      {/* Global Ambient Glow Orbs & Flowing Neon SVG Waves */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Top-left neon violet/purple radial orb */}
        <div className="absolute -top-28 -left-24 w-[520px] h-[420px] rounded-full bg-purple-600/20 blur-[140px]" />
        {/* Top-right neon cyan/teal radial orb */}
        <div className="absolute -top-28 -right-24 w-[520px] h-[420px] rounded-full bg-cyan-500/18 blur-[140px]" />
        {/* Subtle lower ambient card atmosphere */}
        <div className="absolute bottom-0 left-1/4 w-[420px] h-[260px] rounded-full bg-purple-700/10 blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-[420px] h-[260px] rounded-full bg-cyan-600/10 blur-[150px]" />

        {/* Flowing Neon Violet & Cyan Wave Ribbons */}
        <svg
          viewBox="0 0 1440 520"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="w-full h-[360px] sm:h-[460px] lg:h-[520px] opacity-85"
        >
          <defs>
            <linearGradient id="purpleWaveCore" x1="0" y1="240" x2="520" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A855F7" stopOpacity="0.1" />
              <stop offset="35%" stopColor="#D946EF" stopOpacity="0.95" />
              <stop offset="72%" stopColor="#9333EA" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="purpleWaveSoft" x1="0" y1="260" x2="480" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7E22CE" stopOpacity="0.38" />
              <stop offset="50%" stopColor="#A855F7" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#05050A" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="cyanWaveCore" x1="1440" y1="40" x2="940" y2="260" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#06B6D4" stopOpacity="0.7" />
              <stop offset="80%" stopColor="#0284C7" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="cyanWaveSoft" x1="1440" y1="30" x2="960" y2="260" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.32" />
              <stop offset="55%" stopColor="#0891B2" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#05050A" stopOpacity="0" />
            </linearGradient>

            <filter id="waveGlow" x="-10%" y="-20%" width="120%" height="140%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Left Purple Ribbon Fill + Luminous Curves */}
          <path
            d="M-40 245C75 180 185 88 305 128C410 163 455 198 560 220L-40 285V245Z"
            fill="url(#purpleWaveSoft)"
          />
          <path
            d="M-30 225C68 158 145 55 215 -10"
            stroke="url(#purpleWaveCore)"
            strokeWidth="2.4"
            filter="url(#waveGlow)"
          />
          <path
            d="M-40 250C95 162 195 104 318 142C410 170 460 198 545 214"
            stroke="url(#purpleWaveCore)"
            strokeWidth="2.2"
            filter="url(#waveGlow)"
          />

          {/* Right Cyan Ribbon Fill + Luminous Curves */}
          <path
            d="M1480 42C1345 78 1245 178 1095 218C1015 240 945 245 875 232L1480 185V42Z"
            fill="url(#cyanWaveSoft)"
          />
          <path
            d="M1470 45C1340 82 1250 185 1110 222C1028 244 960 244 895 234"
            stroke="url(#cyanWaveCore)"
            strokeWidth="2.4"
            filter="url(#waveGlow)"
          />
          <path
            d="M1465 -8C1335 45 1225 140 1035 192"
            stroke="url(#cyanWaveCore)"
            strokeWidth="1.5"
            strokeOpacity="0.65"
          />
        </svg>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col items-center">
        {/* Centered Hero Header */}
        <header className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="mb-3">
            <HireLensLogoIcon />
          </div>

          <h1 className="font-display text-5xl sm:text-6xl font-extrabold tracking-tight leading-none select-none">
            <span className="text-white">Hire</span>
            <span className="text-[#A855F7] drop-shadow-[0_0_24px_rgba(168,85,247,0.45)]">Lens</span>
          </h1>

          <p className="mt-3 text-[11px] sm:text-xs md:text-sm font-medium uppercase text-slate-300/90 tracking-[0.25em]">
            AI INTERVIEW &amp; COMMUNICATION STUDIO
          </p>

          {/* Tagline Divider */}
          <div className="mt-5 flex items-center justify-center gap-3 sm:gap-5 w-full max-w-2xl">
            <span
              className="hidden sm:block h-px flex-1 max-w-[130px] bg-gradient-to-r from-transparent via-purple-500/75 to-fuchsia-400/90 shadow-[0_0_10px_rgba(168,85,247,0.55)]"
              aria-hidden="true"
            />
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-200/90 font-normal">
              <span>Practice</span>
              <span className="text-purple-400/80" aria-hidden="true">•</span>
              <span>Get Real Feedback</span>
              <span className="text-cyan-400/80" aria-hidden="true">•</span>
              <span>Be Interview Ready</span>
            </div>
            <span
              className="hidden sm:block h-px flex-1 max-w-[130px] bg-gradient-to-l from-transparent via-cyan-500/75 to-cyan-300/90 shadow-[0_0_10px_rgba(34,211,238,0.55)]"
              aria-hidden="true"
            />
          </div>
        </header>

        {/* Main Two-Card Split Layout */}
        <section
          aria-label="Practice Modules"
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto w-full mt-9 sm:mt-11"
        >
          {/* Left Card — Interview Practice (Purple Theme) */}
          <article className="group relative bg-[#0B0D17]/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-purple-500/40 hover:border-purple-400/75 shadow-[0_0_40px_-15px_rgba(168,85,247,0.35)] hover:shadow-[0_0_55px_-12px_rgba(168,85,247,0.52)] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between overflow-hidden">
            {/* Subtle top purple atmospheric glow inside card */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-purple-600/12 via-purple-500/[0.04] to-transparent"
              aria-hidden="true"
            />

            <div className="relative z-10">
              {/* Header Row */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                <InterviewRobotAvatar />

                <div className="flex-1 min-w-0 text-center sm:text-left">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-950/70 border border-purple-500/40 text-[10px] sm:text-[11px] font-semibold tracking-wider text-purple-100 uppercase shadow-[inset_0_0_14px_rgba(168,85,247,0.18)]">
                    <span
                      className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] shrink-0"
                      aria-hidden="true"
                    />
                    <span>AI INTERVIEWER + LIVE PROCTORING</span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-[1.85rem] font-extrabold tracking-tight leading-tight mt-3.5 text-white">
                    Interview{' '}
                    <span className="text-[#C084FC] drop-shadow-[0_0_16px_rgba(168,85,247,0.45)]">
                      Practice
                    </span>
                  </h2>

                  <p className="text-slate-300/85 text-sm leading-relaxed mt-2">
                    Experience real HR &amp; technical interviews with AI evaluation and biometric analysis.
                  </p>
                </div>
              </div>

              {/* 3 Mini Feature Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-6">
                <div className="bg-white/[0.03] hover:bg-purple-500/[0.07] border border-purple-500/20 rounded-xl p-3 flex items-center gap-2.5 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/25 flex items-center justify-center shrink-0 text-purple-400">
                    <Camera className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white leading-snug">Live Proctoring</div>
                    <div className="text-[11px] text-slate-400 leading-snug mt-0.5">Face, gaze &amp; posture</div>
                  </div>
                </div>

                <div className="bg-white/[0.03] hover:bg-purple-500/[0.07] border border-purple-500/20 rounded-xl p-3 flex items-center gap-2.5 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/25 flex items-center justify-center shrink-0 text-purple-400">
                    <BarChart3 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white leading-snug">AI Evaluation</div>
                    <div className="text-[11px] text-slate-400 leading-snug mt-0.5">Real-time scoring</div>
                  </div>
                </div>

                <div className="bg-white/[0.03] hover:bg-purple-500/[0.07] border border-purple-500/20 rounded-xl p-3 flex items-center gap-2.5 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/25 flex items-center justify-center shrink-0 text-purple-400">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white leading-snug">Detailed Report</div>
                    <div className="text-[11px] text-slate-400 leading-snug mt-0.5">Strengths &amp; action plan</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Divider & Primary CTA */}
            <div className="relative z-10">
              <div
                className="h-px w-full bg-gradient-to-r from-transparent via-purple-500/25 to-transparent mb-6"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => onSelectPractice('interview')}
                className="group/btn w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-purple-500 text-white font-semibold text-sm sm:text-base tracking-wide shadow-[0_0_25px_rgba(168,85,247,0.5)] hover:shadow-[0_0_36px_rgba(168,85,247,0.72)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span>Launch Interview Practice</span>
                <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover/btn:translate-x-1" />
              </button>
            </div>
          </article>

          {/* Right Card — English Communication (Cyan Theme) */}
          <article className="group relative bg-[#0B0D17]/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-cyan-500/40 hover:border-cyan-400/75 shadow-[0_0_40px_-15px_rgba(6,182,212,0.35)] hover:shadow-[0_0_55px_-12px_rgba(6,182,212,0.52)] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between overflow-hidden">
            {/* Subtle top cyan atmospheric glow inside card */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-cyan-500/12 via-cyan-500/[0.04] to-transparent"
              aria-hidden="true"
            />

            <div className="relative z-10">
              {/* Header Row */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                <StudioMicAvatar />

                <div className="flex-1 min-w-0 text-center sm:text-left">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-500/40 text-[10px] sm:text-[11px] font-semibold tracking-wider text-cyan-100 uppercase shadow-[inset_0_0_14px_rgba(34,211,238,0.18)]">
                    <span
                      className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      SPEAK <span className="text-cyan-400/70 mx-0.5">•</span> PRACTICE{' '}
                      <span className="text-cyan-400/70 mx-0.5">•</span>{' '}
                      <span className="text-cyan-300">IMPROVE</span>
                    </span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-[1.85rem] font-extrabold tracking-tight leading-tight mt-3.5 text-white">
                    English{' '}
                    <span className="text-[#22D3EE] drop-shadow-[0_0_16px_rgba(34,211,238,0.45)]">
                      Communication
                    </span>
                  </h2>

                  <p className="text-slate-300/85 text-sm leading-relaxed mt-2">
                    Improve your spoken English with interactive and AI-powered practice sessions.
                  </p>
                </div>
              </div>

              {/* 3 Mini Feature Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-6">
                <div className="bg-white/[0.03] hover:bg-cyan-500/[0.07] border border-cyan-500/20 rounded-xl p-3 flex items-center gap-2.5 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center shrink-0 text-cyan-400">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white leading-snug">Everyday Chat</div>
                    <div className="text-[11px] text-slate-400 leading-snug mt-0.5">Real-life conversations</div>
                  </div>
                </div>

                <div className="bg-white/[0.03] hover:bg-cyan-500/[0.07] border border-cyan-500/20 rounded-xl p-3 flex items-center gap-2.5 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center shrink-0 text-cyan-400">
                    <Clapperboard className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white leading-snug">Movie Review</div>
                    <div className="text-[11px] text-slate-400 leading-snug mt-0.5">Speak &amp; give opinions</div>
                  </div>
                </div>

                <div className="bg-white/[0.03] hover:bg-cyan-500/[0.07] border border-cyan-500/20 rounded-xl p-3 flex items-center gap-2.5 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center shrink-0 text-cyan-400">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white leading-snug">Picture Describe</div>
                    <div className="text-[11px] text-slate-400 leading-snug mt-0.5">Build fluency &amp; vocabulary</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Divider & Primary CTA */}
            <div className="relative z-10">
              <div
                className="h-px w-full bg-gradient-to-r from-transparent via-cyan-500/25 to-transparent mb-6"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => onSelectPractice('communication')}
                className="group/btn w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-cyan-500 via-sky-400 to-teal-400 text-slate-950 font-semibold text-sm sm:text-base tracking-wide shadow-[0_0_25px_rgba(34,211,238,0.5)] hover:shadow-[0_0_36px_rgba(34,211,238,0.72)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span>Launch Communication Practice</span>
                <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover/btn:translate-x-1" />
              </button>
            </div>
          </article>
        </section>

        {/* Quiet Candidate Session Indicator */}
        {candidateName && (
          <footer className="mt-8 text-xs text-slate-500 tracking-wide">
            Session Profile:{' '}
            <span className="text-slate-300 font-medium">{candidateName}</span>
          </footer>
        )}
      </div>
    </div>
  );
}
