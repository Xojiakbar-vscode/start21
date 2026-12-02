import React from 'react';
import { ArrowLeft } from 'lucide-react';
import type { AppMessages } from '../../utils/i18n';

interface HeaderProps {
  onBack?: () => void;
  title?: string;
  msg: AppMessages;
}

export const Header: React.FC<HeaderProps> = ({
  onBack,
  title,
  msg,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full bg-[#032b35]/95 backdrop-blur-md border-b border-[#d4ff00]/15 px-4 py-3 sm:px-6">
      <div className="max-w-2xl mx-auto flex items-center gap-3 min-w-0">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl bg-[#053742] text-slate-200 hover:text-white hover:bg-[#074351] border border-[#d4ff00]/15 transition-colors cursor-pointer shrink-0"
            aria-label={msg.backAria}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center gap-2 min-w-0">
          <span className="font-black tracking-tight text-xl text-white shrink-0">LINGO</span>
          {title && (
            <span className="text-xs sm:text-sm font-bold text-slate-300 truncate border-l border-slate-700 pl-2.5">
              {title}
            </span>
          )}
        </div>
      </div>
    </header>
  );
};
