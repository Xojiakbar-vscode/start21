import React, { useState } from 'react';
import { RotateCcw, Flame, History, Trash2, ArrowRight } from 'lucide-react';
import type { UserProgressState } from '../types/progress';
import { calculateOverallProgress } from '../utils/storage';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SentencePractice } from '../components/practice/SentencePractice';

interface ProgressPageProps {
  progress: UserProgressState;
  onClearProgress: () => void;
  onRemoveFromRetry: (lessonId: number, questionId: number) => void;
}

export const ProgressPage: React.FC<ProgressPageProps> = ({
  progress,
  onClearProgress,
  onRemoveFromRetry: _onRemoveFromRetry,
}) => {
  const [retrySession, setRetrySession] = useState(false);

  const overall = calculateOverallProgress(progress.lessons, 26);

  // Calculate averages across attempted lessons
  const attempted = Object.values(progress.lessons);
  const sentenceAvg = attempted.length
    ? Math.round(attempted.reduce((acc, curr) => acc + curr.sentenceScore, 0) / attempted.length)
    : 0;
  const worksheetAvg = attempted.length
    ? Math.round(attempted.reduce((acc, curr) => acc + curr.worksheetScore, 0) / attempted.length)
    : 0;
  const vocabAvg = attempted.length
    ? Math.round(attempted.reduce((acc, curr) => acc + curr.vocabScore, 0) / attempted.length)
    : 0;

  // Active retry session mode
  if (retrySession && progress.retryQueue.length > 0) {
    const questionsPool = progress.retryQueue.map(item => ({
      id: item.questionId,
      uzbek: item.uzbek,
      answers: item.correctAnswers,
    }));

    return (
      <SentencePractice
        questions={questionsPool}
        lessonTitle="Xatolarni qayta ishlash"
        onComplete={() => {
          setRetrySession(false);
        }}
        onBack={() => setRetrySession(false)}
      />
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Info */}
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-white">O'zlashtirish Statistikasi</h2>
        <p className="text-xs text-slate-400">O'quv ko'rsatkichlaringiz, imtihon tarixi va xatolarni takrorlash.</p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Overall Progress Card */}
        <Card className="bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-900 border-indigo-500/30 p-6 flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
              Umumiy O'zlashtirish
            </span>
            <div className="flex items-center gap-1 text-xs text-amber-400 font-bold bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
              <Flame className="w-3.5 h-3.5" />
              {progress.streakDays} kunlik streak
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-5xl font-black text-white tracking-tight">{overall}%</span>
            <span className="text-xs text-slate-400 font-medium">26 ta dars bo'yicha</span>
          </div>

          <ProgressBar progress={overall} color="indigo" size="lg" />
        </Card>

        {/* Breakdown Card */}
        <Card className="grid grid-cols-3 gap-3 p-6">
          <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
            <span className="text-xs text-slate-400 font-medium">Gap Yozish</span>
            <span className="text-2xl font-bold text-indigo-400 mt-1">{sentenceAvg}%</span>
          </div>
          <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
            <span className="text-xs text-slate-400 font-medium">Worksheet</span>
            <span className="text-2xl font-bold text-emerald-400 mt-1">{worksheetAvg}%</span>
          </div>
          <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
            <span className="text-xs text-slate-400 font-medium">Lug'at</span>
            <span className="text-2xl font-bold text-purple-400 mt-1">{vocabAvg}%</span>
          </div>
        </Card>
      </div>

      {/* Retry Incorrect Queue Banner */}
      {progress.retryQueue.length > 0 && (
        <Card className="bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-900 border-rose-500/30 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider">
              <RotateCcw className="w-4 h-4" />
              <span>Xatolarni takrorlash navbati</span>
            </div>
            <h3 className="text-lg font-bold text-white">
              Sizda {progress.retryQueue.length} ta qayta ishlash kerak bo'lgan gap bor
            </h3>
            <p className="text-xs text-slate-400">
              Imtihon yoki darsda xato qilingan savollarni ustida qayta mashq qiling.
            </p>
          </div>

          <Button
            variant="danger"
            onClick={() => setRetrySession(true)}
            rightIcon={<ArrowRight className="w-4 h-4" />}
            className="w-full sm:w-auto whitespace-nowrap"
          >
            Xatolarni mashq qilish
          </Button>
        </Card>
      )}

      {/* Exam History */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <History className="w-4 h-4 text-indigo-400" />
          <span>Imtihonlar tarixi</span>
        </h3>

        {progress.examHistory.length > 0 ? (
          <div className="space-y-3">
            {progress.examHistory.map(item => (
              <Card key={item.id} className="flex items-center justify-between p-4 border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {item.lessonId ? `Dars #${item.lessonId} Imtihoni` : "Umumiy Imtihon"}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(item.timestamp).toLocaleDateString('uz-UZ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {item.correctCount} / {item.totalQuestions} ta to'g'ri savol
                  </p>
                </div>

                <span
                  className={`text-lg font-extrabold px-3 py-1 rounded-xl border ${
                    item.scorePercentage >= 80
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                      : item.scorePercentage >= 60
                      ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                      : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                  }`}
                >
                  {item.scorePercentage}%
                </span>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-8 text-slate-500">
            Hali imtihon topshirilmagan.
          </Card>
        )}
      </div>

      {/* Reset Progress Button */}
      <div className="pt-6 border-t border-slate-800/80 flex justify-end">
        <button
          onClick={() => {
            if (window.confirm("Barcha natijalaringiz va statistikani nolga tushirishni xohlaysizmi?")) {
              onClearProgress();
            }
          }}
          className="inline-flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" /> Natijalarni tozalash
        </button>
      </div>
    </div>
  );
};
