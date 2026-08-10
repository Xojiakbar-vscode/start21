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
    <header className="sticky top-0 z-30 w-full bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 py-3 sm:px-6">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBack ? (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer focus:outline-none"
              aria-label="Orqaga"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          ) : null}

          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <span className="font-black text-white text-base tracking-tighter">21</span>
            </div>
            <div>
              <h1 className="text-base font-bold text-white tracking-tight leading-tight">
                {title || 'Start21 English'}
              </h1>
              {!title && (
                <p className="text-xs text-slate-400 hidden sm:block">
                  Ingliz tili yozuv va imtihon praktikasi
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Streak Counter */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold shadow-inner">
            <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>{streakDays} kunlik streak</span>
          </div>

          <div className="hidden md:flex items-center gap-1 text-xs text-indigo-300 bg-indigo-500/10 px-3 py-1.5 rounded-full border border-indigo-500/20 font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Darslik 2026</span>
          </div>
        </div>
      </div>
    </header>
  );
};
