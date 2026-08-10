import React, { useState } from 'react';
import { Search, Layers, List, Dumbbell } from 'lucide-react';
import type { VocabularyItem } from '../../types/lesson';
import { VocabularyCard } from './VocabularyCard';
import { FlashcardView } from './FlashcardView';
import { Input } from '../ui/Input';

interface VocabularyListProps {
  items: VocabularyItem[];
  onStartPractice?: () => void;
}

export const VocabularyList: React.FC<VocabularyListProps> = ({
  items,
  onStartPractice,
}) => {
  const [viewMode, setViewMode] = useState<'flashcard' | 'list'>('flashcard');
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = items.filter(
    item =>
      item.english.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.uzbek.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-5 animate-in fade-in duration-300">
      {/* View Mode Toggle & Control Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between border-b border-[#d4ff00]/15 pb-4">
        {/* Toggle Mode Buttons */}
        <div className="inline-flex p-1 rounded-2xl bg-[#053742] border border-[#d4ff00]/20">
          <button
            onClick={() => setViewMode('flashcard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              viewMode === 'flashcard'
                ? 'bg-[#d4ff00] text-[#032b35] shadow-md shadow-[#d4ff00]/20'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>🎴 Flashcard Rejimi</span>
          </button>

          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              viewMode === 'list'
                ? 'bg-[#d4ff00] text-[#032b35] shadow-md shadow-[#d4ff00]/20'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <List className="w-4 h-4" />
            <span>📋 Ro'yxat ({items.length})</span>
          </button>
        </div>

        {onStartPractice && (
          <button
            onClick={onStartPractice}
            className="flex items-center justify-center gap-2 bg-[#074351] hover:bg-[#0a5364] text-[#d4ff00] font-bold px-4 py-2.5 rounded-xl border border-[#d4ff00]/30 transition-all text-xs whitespace-nowrap cursor-pointer shadow-md"
          >
            <Dumbbell className="w-4 h-4" />
            <span>Lug'at mashqi (Test)</span>
          </button>
        )}
      </div>

      {/* Render Selected View Mode */}
      {viewMode === 'flashcard' ? (
        <FlashcardView items={items} />
      ) : (
        <div className="space-y-4">
          <Input
            placeholder="Lug'atdan qidirish (Uzbek / English)..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-[#d4ff00]" />}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
            {filtered.map(item => (
              <VocabularyCard key={item.id} item={item} />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-10 bg-[#053742] border border-slate-800 rounded-2xl text-slate-400">
              Hech qanday so'z topilmadi.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
