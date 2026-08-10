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
    <div className="glass-panel p-4 rounded-2xl flex items-center justify-between gap-4 border border-slate-800 hover:border-indigo-500/40 transition-all">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-white tracking-wide">{item.english}</span>
          {item.pronunciation && (
            <span className="text-xs text-indigo-400 font-mono bg-indigo-500/10 px-2 py-0.5 rounded-md">
              {item.pronunciation}
            </span>
          )}
        </div>
        <span className="text-sm font-medium text-slate-400">{item.uzbek}</span>
      </div>

      <button
        onClick={handlePlayAudio}
        className="w-10 h-10 rounded-xl bg-indigo-600/15 hover:bg-indigo-600 text-indigo-400 hover:text-white flex items-center justify-center transition-all cursor-pointer focus:outline-none"
        title="Talaffuzni eshitish"
      >
        <Volume2 className="w-5 h-5" />
      </button>
    </div>
  );
};
