import React from 'react';
import { ArrowRight, Play, Award, Flame, Dumbbell, CheckCircle2 } from 'lucide-react';
import type { LessonMeta } from '../types/lesson';
import type { UserProgressState } from '../types/progress';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { LessonCard } from '../components/lesson/LessonCard';

interface HomeProps {
  lessonsMeta: LessonMeta[];
  progress: UserProgressState;
  onOpenLesson: (lessonId: number) => void;
  onNavigateTab: (tab: 'lessons' | 'practice' | 'progress') => void;
  onStartGlobalExam: () => void;
}

export const Home: React.FC<HomeProps> = ({
  lessonsMeta,
  progress,
  onOpenLesson,
  onNavigateTab,
  onStartGlobalExam,
}) => {
  const lessonIds = Object.keys(progress.lessons).map(Number);
  const activeLessonId = lessonIds.length > 0 ? Math.max(...lessonIds) : 1;
  const activeMeta = lessonsMeta.find(m => m.id === activeLessonId) || lessonsMeta[0];
  const activeProg = progress.lessons[activeLessonId];
  const activePercent = activeProg
    ? Math.round((activeProg.sentenceScore + activeProg.worksheetScore) / 2)
    : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#053742] via-[#032b35] to-[#021e25] border border-[#d4ff00]/25 p-6 sm:p-8 shadow-2xl">
        <div className="relative z-10 max-w-xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d4ff00]/10 border border-[#d4ff00]/25 text-[#d4ff00] text-xs font-extrabold">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>START21 TA'LIM METODIKASI 👋</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
            Natija beradigan ingliz tili darslik platformasi
          </h2>
          <p className="text-sm text-slate-200 leading-relaxed">
            Darslik materiallari asosida tuzilgan 26 ta dars. O'zbekcha gaplarni ko'rib, Inglizcha to'g'ri shaklini yozing va imtihonga tayyorlaning!
          </p>
        </div>

        {/* Start21 Electric Lime Ambient Glow */}
        <div className="absolute -right-10 -bottom-10 w-72 h-72 rounded-full bg-[#d4ff00]/10 blur-3xl pointer-events-none" />
      </div>

      {/* Continue Learning Card */}
      {activeMeta && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-white tracking-tight">O'rganishni davom ettiring</h3>
            <span
              className="text-xs text-[#d4ff00] font-bold cursor-pointer hover:underline"
              onClick={() => onNavigateTab('lessons')}
            >
              Barchasi ({lessonsMeta.length})
            </span>
          </div>

          <Card className="bg-[#053742]/90 border-[#d4ff00]/30 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-2.5 py-0.5 rounded-md border border-[#d4ff00]/20">
                  DARS #{String(activeMeta.id).padStart(2, '0')}
                </span>
                <span className="text-xs font-semibold text-slate-300">• {activeMeta.category}</span>
              </div>
              <h4 className="text-xl font-extrabold text-white">{activeMeta.title}</h4>
              <p className="text-xs text-slate-300 line-clamp-1">{activeMeta.description}</p>
              <div className="pt-2 max-w-xs">
                <ProgressBar progress={activePercent} color="emerald" showLabel />
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={() => onOpenLesson(activeMeta.id)}
              rightIcon={<Play className="w-4 h-4 fill-current" />}
              className="w-full sm:w-auto text-[#032b35] font-black"
            >
              {activePercent > 0 ? 'Davom ettirish' : 'Boshlash'}
            </Button>
          </Card>
        </div>
      )}

      {/* Quick Access Modes */}
      <div className="space-y-3">
        <h3 className="text-base font-extrabold text-white tracking-tight">Tezkor mashq rejimlar</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card
            interactive
            onClick={() => onNavigateTab('practice')}
            className="flex flex-col gap-3 border-[#d4ff00]/20 hover:border-[#d4ff00]/50 bg-[#053742]/80"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#d4ff00]/10 border border-[#d4ff00]/20 flex items-center justify-center text-[#d4ff00]">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">Gap Yozish Praktikasi</h4>
              <p className="text-xs text-slate-300 mt-0.5">O'zbek → Inglizcha yozma tarjima mashqi</p>
            </div>
          </Card>

          <Card
            interactive
            onClick={onStartGlobalExam}
            className="flex flex-col gap-3 border-purple-500/20 hover:border-purple-500/50 bg-[#053742]/80"
          >
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">Imtihon Simulyatsiyasi</h4>
              <p className="text-xs text-slate-300 mt-0.5">Vaqtli va balli yozma imtihon sinovi</p>
            </div>
          </Card>

          <Card
            interactive
            onClick={() => onNavigateTab('progress')}
            className="flex flex-col gap-3 border-emerald-500/20 hover:border-emerald-500/50 bg-[#053742]/80"
          >
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">Xatolarni Ishlash</h4>
              <p className="text-xs text-slate-300 mt-0.5">Xato qilingan gaplarni qayta mashq qilish</p>
            </div>
          </Card>
        </div>
      </div>

      {/* Featured Lessons Preview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-white tracking-tight">Darslar katalogi</h3>
          <button
            onClick={() => onNavigateTab('lessons')}
            className="text-xs font-bold text-[#d4ff00] hover:underline flex items-center gap-1 cursor-pointer"
          >
            Barchasini ko'rish <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {lessonsMeta.slice(0, 6).map(meta => (
            <LessonCard
              key={meta.id}
              meta={meta}
              progress={progress.lessons[meta.id]}
              onOpen={onOpenLesson}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
