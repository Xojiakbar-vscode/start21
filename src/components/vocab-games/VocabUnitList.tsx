import React, { useState } from 'react';
import { ArrowLeft, Search, Volume2 } from 'lucide-react';
import type { VocabLang, VocabWord } from '../../types/vocabGame';
import { speakVocabWord } from '../../utils/vocabGameUtils';
import { speakEnglish } from '../../utils/speech';
import { Input } from '../ui/Input';

interface VocabUnitListProps {
  unitId: number;
  unitTitle: string;
  groups: string[];
  words: VocabWord[];
  lang: VocabLang;
  onBack: () => void;
}

export const VocabUnitList: React.FC<VocabUnitListProps> = ({
  unitId,
  unitTitle,
  groups,
  words,
  lang,
  onBack,
}) => {
  const [query, setQuery] = useState('');

  const filtered = words.filter(w => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      w.en.toLowerCase().includes(q) ||
      w.uz.toLowerCase().includes(q) ||
      w.ru.toLowerCase().includes(q) ||
      w.ex.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Menyu
        </button>

        <span className="text-xs font-extrabold text-[#d4ff00]">
          Unit {unitId}: {unitTitle} ({words.length} so‘z)
        </span>
      </div>

      <Input
        placeholder="So‘z, tarjima yoki misol bo‘yicha qidirish..."
        value={query}
        onChange={e => setQuery(e.target.value)}
        leftIcon={<Search className="w-4 h-4 text-[#d4ff00]" />}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map(word => (
          <div
            key={word.id}
            className="bg-[#053742]/90 p-4 rounded-2xl border border-[#d4ff00]/15 hover:border-[#d4ff00]/40 transition-all flex items-start justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-2xl leading-none">{word.emoji}</span>
                <span className="text-base font-extrabold text-white">{word.en}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#032b35] text-slate-300 border border-slate-700/70">
                  {word.pos}
                </span>
                <span className="text-[10px] font-semibold text-[#d4ff00]/80">
                  • {groups[word.groupIndex]}
                </span>
              </div>

              <p className="text-sm font-bold text-[#d4ff00]">
                {lang === 'ru' ? `🇷🇺 ${word.ru}` : `🇺🇿 ${word.uz}`}
                <span className="text-xs font-normal text-slate-400 ml-2">
                  ({lang === 'ru' ? word.uz : word.ru})
                </span>
              </p>

              <p className="text-xs text-slate-300 italic">“{word.ex}”</p>
            </div>

            <button
              type="button"
              onClick={() => speakVocabWord(word.en, speakEnglish)}
              className="w-10 h-10 shrink-0 rounded-xl bg-[#d4ff00]/15 hover:bg-[#d4ff00] text-[#d4ff00] hover:text-[#032b35] flex items-center justify-center transition-all cursor-pointer border border-[#d4ff00]/25"
              title="Talaffuzni eshitish"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-10 bg-[#053742] rounded-2xl border border-slate-800 text-slate-400 text-sm">
          Hech qanday so‘z topilmadi.
        </div>
      )}
    </div>
  );
};
