import React from 'react';
import { Volume2 } from 'lucide-react';
import type { VocabularyItem } from '../../types/lesson';
import { speakEnglish } from '../../utils/speech';

interface VocabularyCardProps {
  item: VocabularyItem;
}

export const VocabularyCard: React.FC<VocabularyCardProps> = ({ item }) => {
  const handlePlayAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    speakEnglish(item.english);
  };

  return (
    <div className="bg-[#053742]/80 p-4 rounded-2xl flex items-center justify-between gap-4 border border-[#d4ff00]/15 hover:border-[#d4ff00]/40 transition-all shadow-md">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-white tracking-wide">{item.english}</span>
          {item.pronunciation && (
            <span className="text-xs text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-2 py-0.5 rounded-md border border-[#d4ff00]/20">
              {item.pronunciation}
            </span>
          )}
        </div>
        <span className="text-sm font-medium text-slate-300">{item.uzbek}</span>
      </div>

      <button
        onClick={handlePlayAudio}
        className="w-10 h-10 rounded-xl bg-[#d4ff00]/15 hover:bg-[#d4ff00] text-[#d4ff00] hover:text-[#032b35] flex items-center justify-center transition-all cursor-pointer focus:outline-none border border-[#d4ff00]/25"
        title="Talaffuzni eshitish"
      >
        <Volume2 className="w-5 h-5" />
      </button>
    </div>
  );
};
