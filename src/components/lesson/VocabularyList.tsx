import React, { useState } from 'react';
import { Search } from 'lucide-react';
import type { VocabularyItem } from '../../types/lesson';
import { VocabularyCard } from './VocabularyCard';
import { Input } from '../ui/Input';

interface VocabularyListProps {
  items: VocabularyItem[];
  onStartPractice?: () => void;
}

export const VocabularyList: React.FC<VocabularyListProps> = ({
  items,
  onStartPractice,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = items.filter(
    item =>
      item.english.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.uzbek.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex-1">
          <Input
            placeholder="Lug'atdan qidirish (Uzbek / English)..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>

        {onStartPractice && (
          <button
            onClick={onStartPractice}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-3 rounded-xl shadow-lg shadow-indigo-600/30 transition-all text-sm whitespace-nowrap cursor-pointer"
          >
            Lug'at mashqi (Uzbek → English)
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
        {filtered.map(item => (
          <VocabularyCard key={item.id} item={item} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-8 text-slate-500 glass-panel rounded-2xl">
          Hech qanday so'z topilmadi.
        </div>
      )}
    </div>
  );
};
