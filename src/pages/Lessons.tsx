import React, { useState } from 'react';
import { Search } from 'lucide-react';
import type { LessonMeta } from '../types/lesson';
import type { UserProgressState } from '../types/progress';
import { LessonCard } from '../components/lesson/LessonCard';
import { Input } from '../components/ui/Input';

interface LessonsProps {
  lessonsMeta: LessonMeta[];
  progress: UserProgressState;
  onOpenLesson: (lessonId: number) => void;
}

export const Lessons: React.FC<LessonsProps> = ({
  lessonsMeta,
  progress,
  onOpenLesson,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Grammar Foundation', 'Articles', 'Tenses', 'Quantifiers', 'Revision'];

  const filteredLessons = lessonsMeta.filter(meta => {
    const matchesSearch =
      meta.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      meta.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(meta.id).includes(searchQuery);

    const matchesCategory =
      selectedCategory === 'All' ||
      (meta.category && meta.category.toLowerCase().includes(selectedCategory.toLowerCase()));

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header info */}
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-white">Ingliz Tili Darslari</h2>
        <p className="text-xs text-slate-400">Jami 26 ta dars. Har bir dars grammatika, lug'at va yozma mashqlardan iborat.</p>
      </div>

      {/* Search and Category filter */}
      <div className="space-y-3">
        <Input
          placeholder="Dars raqami yoki mavzu bo'yicha qidiruv..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          leftIcon={<Search className="w-4 h-4" />}
        />

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map(cat => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/80'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lessons grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredLessons.map(meta => (
          <LessonCard
            key={meta.id}
            meta={meta}
            progress={progress.lessons[meta.id]}
            onOpen={onOpenLesson}
          />
        ))}
      </div>

      {filteredLessons.length === 0 && (
        <div className="text-center py-12 glass-panel rounded-2xl text-slate-500 space-y-2">
          <p className="font-semibold text-base">Mos dars topilmadi.</p>
          <p className="text-xs">Qidiruv so'zini o'zgartirib ko'ring.</p>
        </div>
      )}
    </div>
  );
};
