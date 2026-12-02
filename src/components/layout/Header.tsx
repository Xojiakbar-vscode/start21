import React from 'react';
import { ArrowLeft } from 'lucide-react';
import type { VocabLang } from '../../types/vocabGame';
import type { AppMessages } from '../../utils/i18n';

interface HeaderProps {
  lang: VocabLang;
  onChangeLang: (lang: VocabLang) => void;
  onBack?: () => void;
  title?: string;
  msg: AppMessages;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  onChangeLang,
  onBack,
  title,
  msg,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full bg-[#032b35]/95 backdrop-blur-md border-b border-[#d4ff00]/15 px-4 py-3 sm:px-6">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="p-2 rounded-xl bg-[#053742] text-slate-200 hover:text-white hover:bg-[#074351] border border-[#d4ff00]/15 transition-colors cursor-pointer"
              aria-label={msg.backAria}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center gap-2 min-w-0">
            <span className="font-black tracking-tight text-xl text-white">LINGO</span>
            {title && (
              <span className="text-xs sm:text-sm font-bold text-slate-300 truncate border-l border-slate-700 pl-2.5">
                {title}
              </span>
            )}
          </div>
        </div>

        {/* Language Switch */}
        <div className="inline-flex p-1 rounded-xl bg-[#053742] border border-[#d4ff00]/20 shrink-0">
          <button
            type="button"
            onClick={() => onChangeLang('uz')}
            className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              lang === 'uz'
                ? 'bg-[#d4ff00] text-[#032b35]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            🇺🇿 UZ
          </button>
          <button
            type="button"
            onClick={() => onChangeLang('ru')}
            className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              lang === 'ru'
                ? 'bg-[#d4ff00] text-[#032b35]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            🇷🇺 RU
          </button>
        </div>
      </div>
    </header>
  );
};
