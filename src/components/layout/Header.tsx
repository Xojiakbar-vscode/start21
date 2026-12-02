import React from 'react';
import { Flame, Sparkles } from 'lucide-react';

interface HeaderProps {
  streakDays?: number;
  onBack?: () => void;
  title?: string;
}

export const Header: React.FC<HeaderProps> = ({
  streakDays = 1,
  onBack,
  title,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full bg-[#032b35]/90 backdrop-blur-md border-b border-[#d4ff00]/15 px-4 py-3 sm:px-6">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBack ? (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-[#053742] text-slate-200 hover:text-white hover:bg-[#074351] border border-[#d4ff00]/10 transition-colors cursor-pointer focus:outline-none"
              aria-label="Orqaga"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          ) : null}

          <div className="flex items-center gap-2">
            <div className="flex items-center font-black tracking-tight text-xl text-white">
              <span>LINGO</span>
              <span className="text-[#d4ff00] ml-1.5 bg-[#d4ff00]/10 px-2 py-0.5 rounded-lg border border-[#d4ff00]/20 text-xs font-extrabold tracking-wider">
                A1+
              </span>
            </div>
            {title && (
              <span className="text-sm font-bold text-slate-300 ml-2 hidden sm:inline-block border-l border-slate-700 pl-3">
                {title}
              </span>
            )}
          </div>
        </div>

        {/* Streak Counter */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#d4ff00]/10 border border-[#d4ff00]/25 text-[#d4ff00] text-xs font-extrabold shadow-inner">
            <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>{streakDays} kunlik streak</span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-200 bg-[#053742] px-3.5 py-1.5 rounded-full border border-[#d4ff00]/20 font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#d4ff00]" />
            <span>Darslik 2026</span>
          </div>
        </div>
      </div>
    </header>
  );
};
