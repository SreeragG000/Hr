import React from 'react';
import {
  ArrowLeft,
  Eye,
  MessageSquare,
  Film,
  Image as ImageIcon,
  ArrowRight,
  Globe,
  Sparkles
} from 'lucide-react';
import { CommunicationMode } from '../types';
import { HireLensIcon, HireLensWordmark } from './HireLensLogo';

interface CommunicationModeSelectProps {
  onBackToHome: () => void;
  onSelectMode: (mode: CommunicationMode) => void;
  candidateName?: string;
}

export default function CommunicationModeSelect({
  onBackToHome,
  onSelectMode,
}: CommunicationModeSelectProps) {
  return (
    <div className="h-full w-full flex flex-col justify-between overflow-hidden select-none px-4 sm:px-6 lg:px-10 py-3 sm:py-4 max-w-[1550px] mx-auto text-slate-100 font-sans">
      
      {/* =========================================================================
          1. CLEAN MINIMAL HEADER: Small Logo + Back Button Only
          ========================================================================= */}
      <header className="flex items-center justify-between shrink-0 pb-1">
        {/* Left: Back Button + Small Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToHome}
            type="button"
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#090e1c] hover:bg-slate-800/90 border border-slate-750 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
            title="Return to HireLens Home"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
            <span>Back</span>
          </button>

          {/* HireLens Brand Mark */}
          <div className="flex items-center gap-2 pl-1">
            <HireLensIcon className="w-8 h-8 drop-shadow-[0_0_10px_rgba(168,85,247,0.45)] shrink-0" />
            <HireLensWordmark className="text-lg" />
          </div>
        </div>

        {/* Clean Right Side (No version, no candidate, no engine details) */}
        <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
          <span className="hidden sm:inline">Interactive Speaking Studio</span>
        </div>
      </header>

      {/* =========================================================================
          2. MAIN FOCUS: TITLE SECTION WITH AMBIENT GLOW WAVES
          ========================================================================= */}
      <section className="text-center my-auto py-2 shrink-0 relative">
        {/* Title with Subtle Glowing Horizontal Wave Lines */}
        <div className="relative flex items-center justify-center">
          {/* Left Neon Wave */}
          <div className="hidden lg:block absolute left-8 xl:left-24 w-44 xl:w-56 h-10 pointer-events-none opacity-75">
            <svg viewBox="0 0 240 40" fill="none" className="w-full h-full">
              <path
                d="M0 20 Q 40 5, 80 20 T 160 20 T 240 20"
                stroke="url(#cyan-wave-gradient)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M0 24 Q 40 10, 80 24 T 160 24 T 240 24"
                stroke="url(#cyan-wave-gradient)"
                strokeWidth="1"
                opacity="0.3"
              />
              <defs>
                <linearGradient id="cyan-wave-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0" />
                  <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="1" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Heading */}
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[42px] font-black tracking-tight text-white leading-tight">
            Choose a <span className="text-[#c084fc]">Communication</span>{' '}
            <span className="text-[#38bdf8]">Mode</span>
          </h1>

          {/* Right Neon Wave */}
          <div className="hidden lg:block absolute right-8 xl:right-24 w-44 xl:w-56 h-10 pointer-events-none opacity-75">
            <svg viewBox="0 0 240 40" fill="none" className="w-full h-full">
              <path
                d="M0 20 Q 40 35, 80 20 T 160 20 T 240 20"
                stroke="url(#purple-wave-gradient)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M0 16 Q 40 30, 80 16 T 160 16 T 240 16"
                stroke="url(#purple-wave-gradient)"
                strokeWidth="1"
                opacity="0.3"
              />
              <defs>
                <linearGradient id="purple-wave-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#c084fc" stopOpacity="1" />
                  <stop offset="40%" stopColor="#a855f7" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm text-slate-300/85 max-w-2xl mx-auto mt-2 font-normal leading-relaxed">
          Practice real-life speaking with your friendly AI tutor. Have natural conversations, get honest feedback, and build your confidence.
        </p>
      </section>

      {/* =========================================================================
          3. THREE EQUAL-SIZED MODE CARDS (Enlarged Realistic Scenes, Uncluttered)
          ========================================================================= */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 w-full my-auto shrink-0 pb-2">
        
        {/* ---------------------------------------------------------------------
            CARD 1: EVERYDAY CHAT (Realistic Café Scene with Friendly AI Tutor)
            --------------------------------------------------------------------- */}
        <div
          onClick={() => onSelectMode('everyday_conversation')}
          className="group relative rounded-2xl bg-[#080d19] border border-cyan-500/40 hover:border-cyan-400 p-4 sm:p-5 shadow-[0_0_24px_rgba(6,182,212,0.12)] hover:shadow-[0_0_35px_rgba(6,182,212,0.28)] transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden"
        >
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute top-0 right-0 w-44 h-44 bg-cyan-500/10 blur-3xl rounded-full pointer-events-none" />

          {/* Large Realistic Conversational Illustration Banner */}
          <div className="relative w-full h-52 sm:h-56 rounded-xl overflow-hidden border border-cyan-500/30 mb-4 bg-[#0a1224] shadow-inner flex items-center justify-center">
            {/* Background realistic tutor café photo */}
            <img
              src="/assets/aistudio/avatar_tutor.png"
              alt="Everyday Conversation Partner"
              className="w-full h-full object-cover object-top filter brightness-[0.95] group-hover:scale-105 transition-transform duration-500"
            />
            {/* Vignette & Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#080d19] via-transparent to-black/40 pointer-events-none" />

            {/* Mode 1 Pill Badge */}
            <div className="absolute top-3 left-3 z-10">
              <span className="px-3 py-1 rounded-full bg-[#071322]/90 border border-cyan-500/60 text-cyan-300 font-bold text-[11px] tracking-wide flex items-center gap-1.5 shadow-lg backdrop-blur-md">
                <Globe className="w-3 h-3 text-cyan-400" />
                Mode 1
              </span>
            </div>

            {/* Floating Dialogue Speech Bubbles */}
            <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-col gap-1.5 pointer-events-none">
              <div className="self-start max-w-[85%] px-3 py-1.5 rounded-2xl rounded-tl-sm bg-[#0c1c38]/90 border border-cyan-400/40 text-[11px] text-cyan-100 font-medium shadow-md backdrop-blur-sm flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                <span>"Hi! Welcome to our café. What would you like?"</span>
              </div>
            </div>
          </div>

          {/* Card Content: Icon, Title & Concise Description */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#081a2e] border border-cyan-500/40 flex items-center justify-center shadow-md shrink-0 group-hover:scale-105 transition-transform">
                  <MessageSquare className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl font-extrabold text-white tracking-tight group-hover:text-cyan-200 transition-colors">
                    Everyday Chat
                  </h2>
                  <span className="text-[11px] font-semibold text-cyan-400/90 tracking-wide uppercase">
                    Daily Life Scenarios
                  </span>
                </div>
              </div>

              {/* Clean, Non-Redundant Description */}
              <p className="text-xs sm:text-sm text-slate-300/90 mt-2.5 leading-relaxed">
                Have natural, real-time spoken conversations with your AI partner about daily routines, coffee shops, directions, and weekend hobbies.
              </p>
            </div>

            {/* Prominent Action Button: Bright Cyan Gradient */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelectMode('everyday_conversation');
              }}
              type="button"
              className="mt-5 w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-slate-950 bg-gradient-to-r from-sky-400 via-cyan-400 to-teal-400 hover:from-sky-300 hover:to-teal-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(56,189,248,0.35)] transition-all transform active:scale-[0.98] cursor-pointer"
            >
              <span>Start Everyday Chat</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ---------------------------------------------------------------------
            CARD 2: MOVIE DESCRIPTION (Realistic Cinematic Scene with Avatar)
            --------------------------------------------------------------------- */}
        <div
          onClick={() => onSelectMode('movie_description')}
          className="group relative rounded-2xl bg-[#090b1a] border border-[#a855f7]/50 hover:border-[#c084fc] p-4 sm:p-5 shadow-[0_0_24px_rgba(168,85,247,0.14)] hover:shadow-[0_0_35px_rgba(168,85,247,0.3)] transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden"
        >
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute top-0 right-0 w-44 h-44 bg-purple-600/10 blur-3xl rounded-full pointer-events-none" />

          {/* Large Realistic Conversational Illustration Banner */}
          <div className="relative w-full h-52 sm:h-56 rounded-xl overflow-hidden border border-purple-500/30 mb-4 bg-gradient-to-br from-[#160e2c] via-[#1b1236] to-[#0f0a20] shadow-inner flex items-center justify-center p-3">
            {/* Mode 2 Pill Badge */}
            <div className="absolute top-3 left-3 z-10">
              <span className="px-3 py-1 rounded-full bg-[#170a2c]/90 border border-purple-500/60 text-purple-300 font-bold text-[11px] tracking-wide flex items-center gap-1.5 shadow-lg backdrop-blur-md">
                <Film className="w-3 h-3 text-purple-400" />
                Mode 2
              </span>
            </div>

            {/* Rich Cinematic Stage Showcase: Tutor Portrait + Movie Posters */}
            <div className="relative z-10 flex items-center justify-center gap-3 w-full">
              {/* Tutor Face Avatar in Glowing Ring */}
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-purple-400/60 shadow-[0_0_18px_rgba(192,132,252,0.4)] shrink-0 group-hover:scale-105 transition-transform duration-300">
                <img
                  src="/assets/aistudio/avatar_tutor_face.png"
                  alt="Movie Discussion Partner"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Two Featured Movie Cards */}
              <div className="flex items-center gap-2">
                {/* Manjummel Boys Card */}
                <div className="w-20 h-32 rounded-xl bg-[#140e2b] border border-purple-500/40 p-1.5 flex flex-col justify-between shadow-lg relative overflow-hidden group-hover:-translate-y-1 transition-transform">
                  <div
                    className="absolute inset-0 bg-cover bg-center opacity-65"
                    style={{ backgroundImage: `url('https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80')` }}
                  />
                  <div className="relative z-10 text-[8px] font-mono font-bold text-purple-300 uppercase">Malayalam</div>
                  <div className="relative z-10">
                    <div className="text-[10px] font-black text-white leading-tight drop-shadow">Manjummel Boys</div>
                    <div className="text-[8px] text-slate-300 font-medium">Survival</div>
                  </div>
                </div>

                {/* Interstellar Card */}
                <div className="w-20 h-32 rounded-xl bg-[#0c1428] border border-cyan-500/40 p-1.5 flex flex-col justify-between shadow-lg relative overflow-hidden group-hover:-translate-y-1 transition-transform">
                  <div
                    className="absolute inset-0 bg-cover bg-center opacity-65"
                    style={{ backgroundImage: `url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=400&q=80')` }}
                  />
                  <div className="relative z-10 text-[8px] font-mono font-bold text-cyan-300 uppercase">Hollywood</div>
                  <div className="relative z-10">
                    <div className="text-[10px] font-black text-white leading-tight drop-shadow">Interstellar</div>
                    <div className="text-[8px] text-slate-300 font-medium">Sci-Fi Epic</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Floating Hint */}
            <div className="absolute bottom-2 left-3 right-3 z-10 flex justify-center pointer-events-none">
              <span className="px-2.5 py-0.5 rounded-full bg-black/75 border border-purple-500/30 text-[10px] text-purple-200 font-medium backdrop-blur-sm">
                Discuss plot, characters & your review
              </span>
            </div>
          </div>

          {/* Card Content: Icon, Title & Concise Description */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#21113b] border border-purple-500/40 flex items-center justify-center shadow-md shrink-0 group-hover:scale-105 transition-transform">
                  <Film className="w-5 h-5 text-purple-400" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl font-extrabold text-white tracking-tight group-hover:text-purple-200 transition-colors">
                    Movie Description
                  </h2>
                  <span className="text-[11px] font-semibold text-purple-400/90 tracking-wide uppercase">
                    Cinema & Storytelling
                  </span>
                </div>
              </div>

              {/* Clean, Non-Redundant Description */}
              <p className="text-xs sm:text-sm text-slate-300/90 mt-2.5 leading-relaxed">
                Pick a popular movie like Manjummel Boys or Interstellar. Explain the narrative, analyze character decisions, and share your personal opinion.
              </p>
            </div>

            {/* Prominent Action Button: Bright Purple Gradient */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelectMode('movie_description');
              }}
              type="button"
              className="mt-5 w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-purple-500 via-indigo-500 to-purple-600 hover:from-purple-400 hover:to-indigo-400 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(168,85,247,0.35)] transition-all transform active:scale-[0.98] cursor-pointer"
            >
              <span>Start Movie Description</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ---------------------------------------------------------------------
            CARD 3: PICTURE DESCRIPTION (Realistic Kerala Scene with Avatar)
            --------------------------------------------------------------------- */}
        <div
          onClick={() => onSelectMode('picture_description')}
          className="group relative rounded-2xl bg-[#061218] border border-emerald-500/40 hover:border-emerald-400 p-4 sm:p-5 shadow-[0_0_24px_rgba(16,185,129,0.12)] hover:shadow-[0_0_35px_rgba(16,185,129,0.28)] transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden"
        >
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute top-0 right-0 w-44 h-44 bg-emerald-500/10 blur-3xl rounded-full pointer-events-none" />

          {/* Large Realistic Conversational Illustration Banner */}
          <div className="relative w-full h-52 sm:h-56 rounded-xl overflow-hidden border border-emerald-500/30 mb-4 bg-gradient-to-br from-[#081a17] via-[#0d2621] to-[#071614] shadow-inner flex items-center justify-center p-3">
            {/* Mode 3 Pill Badge */}
            <div className="absolute top-3 left-3 z-10">
              <span className="px-3 py-1 rounded-full bg-[#061c16]/90 border border-emerald-500/60 text-emerald-300 font-bold text-[11px] tracking-wide flex items-center gap-1.5 shadow-lg backdrop-blur-md">
                <ImageIcon className="w-3 h-3 text-emerald-400" />
                Mode 3
              </span>
            </div>

            {/* Rich Scenic Stage Showcase: Tutor Portrait + Framed Kerala Photo */}
            <div className="relative z-10 flex items-center justify-center gap-3.5 w-full">
              {/* Tutor Face Avatar in Glowing Ring */}
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-emerald-400/60 shadow-[0_0_18px_rgba(52,211,153,0.4)] shrink-0 group-hover:scale-105 transition-transform duration-300">
                <img
                  src="/assets/aistudio/avatar_tutor_face.png"
                  alt="Picture Description Guide"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Framed Kerala Houseboat Photograph */}
              <div className="w-44 h-32 rounded-xl bg-[#061612] border-2 border-emerald-400/60 p-1 shadow-[0_0_18px_rgba(16,185,129,0.35)] relative overflow-hidden group-hover:-translate-y-1 transition-transform">
                <img
                  src="https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=500&q=80"
                  alt="Kerala Backwaters Houseboat"
                  className="w-full h-full object-cover rounded-lg"
                />
                <div className="absolute bottom-1.5 right-2 bg-black/80 px-2 py-0.5 rounded text-[9px] font-semibold text-emerald-300 backdrop-blur-sm">
                  Kerala Backwaters
                </div>
              </div>
            </div>

            {/* Bottom Floating Hint */}
            <div className="absolute bottom-2 left-3 right-3 z-10 flex justify-center pointer-events-none">
              <span className="px-2.5 py-0.5 rounded-full bg-black/75 border border-emerald-500/30 text-[10px] text-emerald-200 font-medium backdrop-blur-sm">
                Describe colors, setting & activities in detail
              </span>
            </div>
          </div>

          {/* Card Content: Icon, Title & Concise Description */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#08221c] border border-emerald-500/40 flex items-center justify-center shadow-md shrink-0 group-hover:scale-105 transition-transform">
                  <ImageIcon className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl font-extrabold text-white tracking-tight group-hover:text-emerald-200 transition-colors">
                    Picture Description
                  </h2>
                  <span className="text-[11px] font-semibold text-emerald-400/90 tracking-wide uppercase">
                    Visual Observation & Detail
                  </span>
                </div>
              </div>

              {/* Clean, Non-Redundant Description */}
              <p className="text-xs sm:text-sm text-slate-300/90 mt-2.5 leading-relaxed">
                Observe authentic Kerala scenes, local shops, and everyday moments. Describe the foreground, colors, atmosphere, and actions in English.
              </p>
            </div>

            {/* Prominent Action Button: Bright Emerald Gradient */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelectMode('picture_description');
              }}
              type="button"
              className="mt-5 w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-slate-950 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.35)] transition-all transform active:scale-[0.98] cursor-pointer"
            >
              <span>Start Picture Description</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </section>

    </div>
  );
}
