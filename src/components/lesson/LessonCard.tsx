import React from 'react';
import { BookOpen, CheckCircle, MessageSquareText, FileSpreadsheet } from 'lucide-react';
import type { LessonMeta } from '../../types/lesson';
import type { LessonProgress } from '../../types/progress';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

interface LessonCardProps {
  meta: LessonMeta;
  progress?: LessonProgress;
  onOpen: (lessonId: number) => void;
}

export const LessonCard: React.FC<LessonCardProps> = ({
  meta,
  progress,
  onOpen,
}) => {
  // calculate average score for lesson progress display
  const isCompleted = progress?.completed || false;
  const sentenceScore = progress?.sentenceScore || 0;
  const worksheetScore = progress?.worksheetScore || 0;
  const avgProgress = Math.round((sentenceScore + worksheetScore) / 2);

  return (
    <Card
      interactive
      onClick={() => onOpen(meta.id)}
      className="group relative flex flex-col justify-between gap-4 border-slate-800/80 hover:border-indigo-500/50"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-indigo-400 font-mono">
            DARS #{String(meta.id).padStart(2, '0')}
          </span>
          {isCompleted ? (
            <span className="flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
              <CheckCircle className="w-3.5 h-3.5" /> Bajarildi
            </span>
          ) : avgProgress > 0 ? (
            <span className="text-xs font-bold text-indigo-300 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
              {avgProgress}%
            </span>
          ) : (
            <span className="text-xs font-medium text-slate-500 bg-slate-800 px-2.5 py-0.5 rounded-full">
              Mavjud
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors leading-tight">
          {meta.title}
        </h3>
        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
          {meta.description}
        </p>
      </div>

      <div className="space-y-3 pt-2 border-t border-slate-800/80">
        <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
          <span className="flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
            {meta.vocabCount} so'z
          </span>
          <span className="flex items-center gap-1">
            <MessageSquareText className="w-3.5 h-3.5 text-purple-400" />
            {meta.sentenceCount} gap
          </span>
          <span className="flex items-center gap-1">
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            {meta.worksheetCount} mashq
          </span>
        </div>

        {avgProgress > 0 && (
          <ProgressBar progress={avgProgress} color={isCompleted ? 'emerald' : 'indigo'} size="sm" />
        )}
      </div>
    </Card>
  );
};
