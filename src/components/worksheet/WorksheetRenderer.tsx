import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, RotateCcw, ArrowRight, ArrowLeft, ChevronLeft, HelpCircle } from 'lucide-react';
import type { WorksheetQuestion } from '../../types/lesson';
import { checkAnswer } from '../../utils/normalizeAnswer';
import { FillBlankQuestion } from './FillBlankQuestion';
import { MultipleBlankQuestion } from './MultipleBlankQuestion';
import { ChooseAnswerQuestion } from './ChooseAnswerQuestion';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

interface WorksheetRendererProps {
  questions: WorksheetQuestion[];
  lessonTitle?: string;
  onComplete: (score: number) => void;
  onBack?: () => void;
}

export const WorksheetRenderer: React.FC<WorksheetRendererProps> = ({
  questions,
  lessonTitle,
  onComplete,
  onBack,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState<any>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState<boolean | null>(null);

  const [results, setResults] = useState<
    Array<{ qId: number; isCorrect: boolean; studentInput: any }>
  >([]);

  const [isFinished, setIsFinished] = useState(false);

  const getInstruction = (q: WorksheetQuestion, idx: number): string => {
    if (q.instruction) return q.instruction;
    if (idx < 19) return "my / your / his / her / its / our / their dan mosini yozing.";
    if (idx < 29) return "my / your / his / her / its / our / their dan mosini yozing.";
    if (idx < 39) return "To‘g‘ri so‘zni tanlang.";
    if (idx < 57) return "Bo‘sh joyga THIS yoki THESE yozing.";
    if (idx < 75) return "Bo‘sh joyga THAT yoki THOSE yozing.";
    if (q.type === 'choose_answer') return "To‘g‘ri javobni tanlang.";
    if (q.type === 'fill_blank' || q.type === 'multiple_blanks') return "Bo'sh joyni to'ldiring.";
    return "Javobingizni yozing.";
  };

  const currentQ = questions[currentIndex];
  const totalQuestions = questions.length;

  useEffect(() => {
    setIsChecked(false);
    setIsCurrentCorrect(null);
    setCurrentAnswer(null);
  }, [currentIndex]);

  if (!questions || questions.length === 0) {
    return (
      <Card className="text-center py-10 space-y-4">
        <p className="text-slate-400">Ushbu dars uchun worksheet mashqlari topilmadi.</p>
        {onBack && (
          <Button variant="secondary" onClick={onBack}>
            Orqaga qaytish
          </Button>
        )}
      </Card>
    );
  }

  const handleCheckCurrent = () => {
    if (!currentQ || isChecked) return;

    let correct = false;

    if (typeof currentAnswer === 'boolean') {
      correct = currentAnswer;
    } else if (typeof currentAnswer === 'string') {
      const res = checkAnswer(currentAnswer, currentQ.answers);
      correct = res.isCorrect;
    } else if (currentAnswer && typeof currentAnswer === 'object' && 'isCorrect' in currentAnswer) {
      correct = !!currentAnswer.isCorrect;
    }

    setIsCurrentCorrect(correct);
    setIsChecked(true);

    setResults(prev => {
      const filtered = prev.filter(r => r.qId !== currentQ.id);
      return [...filtered, { qId: currentQ.id, isCorrect: correct, studentInput: currentAnswer }];
    });
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      const correctCount = results.filter(r => r.isCorrect).length + (isCurrentCorrect ? 1 : 0);
      const percentage = Math.round((correctCount / totalQuestions) * 100);
      setIsFinished(true);
      onComplete(percentage);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setResults([]);
    setIsChecked(false);
    setIsCurrentCorrect(null);
    setCurrentAnswer(null);
    setIsFinished(false);
  };

  const correctSoFar = results.filter(r => r.isCorrect).length;

  if (isFinished) {
    const total = totalQuestions;
    const correct = results.filter(r => r.isCorrect).length;
    const incorrect = total - correct;
    const percentage = Math.round((correct / total) * 100);

    return (
      <Card className="max-w-xl mx-auto bg-slate-900/90 border-indigo-500/30 space-y-6 animate-in zoom-in-95 duration-300">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mx-auto text-3xl">
            🏆
          </div>
          <h2 className="text-2xl font-extrabold text-white">Worksheet Yakunlandi!</h2>
          {lessonTitle && <p className="text-xs text-slate-400">{lessonTitle}</p>}
        </div>

        <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-center space-y-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Umumiy Natija</span>
          <p className="text-4xl font-black text-indigo-400">{percentage}%</p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 block">Jami</span>
            <span className="text-lg font-bold text-white">{total}</span>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 block">To'g'ri ✓</span>
            <span className="text-lg font-bold text-emerald-400">{correct}</span>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 block">Noto'g'ri ✗</span>
            <span className="text-lg font-bold text-rose-400">{incorrect}</span>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" fullWidth onClick={handleReset} leftIcon={<RotateCcw className="w-4 h-4" />}>
            Qayta ishlash
          </Button>
          {onBack && (
            <Button variant="primary" fullWidth onClick={onBack}>
              Darsga qaytish
            </Button>
          )}
        </div>
      </Card>
    );
  }

  const instructionText = getInstruction(currentQ, currentIndex);

  return (
    <div className="max-w-xl mx-auto space-y-5 animate-in fade-in duration-300">
      {/* Top Navigation & Header */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Chiqish
            </button>

            {currentIndex > 0 && (
              <button
                onClick={handlePrev}
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 px-2.5 py-1 rounded-lg border border-indigo-500/20 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Oldingi
              </button>
            )}
          </div>

          <span className="text-xs font-bold font-mono text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
            {currentIndex + 1} / {totalQuestions}
          </span>

          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="text-emerald-400">✓ {correctSoFar}</span>
          </div>
        </div>

        <ProgressBar progress={((currentIndex + 1) / totalQuestions) * 100} size="sm" />
      </div>

      {/* Instruction Header Banner */}
      <Card className="bg-indigo-950/40 border-indigo-500/30 py-3.5 px-4 flex items-start gap-3 shadow-lg shadow-indigo-950/20">
        <HelpCircle className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-400 block">
            Topshiriq Sharti:
          </span>
          <p className="text-sm font-bold text-white leading-snug">
            {instructionText}
          </p>
        </div>
      </Card>

      {/* Active Question Card */}
      <Card
        className={`space-y-6 transition-all duration-200 border-2 ${
          isChecked
            ? isCurrentCorrect
              ? 'border-emerald-500/50 bg-emerald-950/20 shadow-lg shadow-emerald-950/30'
              : 'border-rose-500/50 bg-rose-950/20 shadow-lg shadow-rose-950/30'
            : 'border-slate-800 bg-slate-900/90'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <span className="text-xs font-extrabold text-indigo-400 tracking-wide uppercase">
            Savol #{currentIndex + 1} • {currentQ.type.replace('_', ' ')}
          </span>
          {isChecked && (
            <div className="flex items-center gap-1.5 text-xs font-bold">
              {isCurrentCorrect ? (
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> To'g'ri!
                </span>
              ) : (
                <span className="text-rose-400 flex items-center gap-1">
                  <XCircle className="w-4 h-4" /> Noto'g'ri
                </span>
              )}
            </div>
          )}
        </div>

        {/* Dynamic Interactive Input Component */}
        <div className="py-2">
          {currentQ.type === 'fill_blank' && (
            <FillBlankQuestion
              question={currentQ}
              onEvaluate={(isCorr, val) => {
                setCurrentAnswer(val);
                if (!isChecked) {
                  setIsCurrentCorrect(isCorr);
                }
              }}
              disabled={isChecked}
            />
          )}

          {currentQ.type === 'multiple_blanks' && (
            <MultipleBlankQuestion
              question={currentQ}
              onEvaluate={(isCorr, val) => {
                setCurrentAnswer({ isCorrect: isCorr, val });
                if (!isChecked) {
                  setIsCurrentCorrect(isCorr);
                }
              }}
              disabled={isChecked}
            />
          )}

          {currentQ.type === 'choose_answer' && (
            <ChooseAnswerQuestion
              question={currentQ}
              onEvaluate={(isCorr, val) => {
                setCurrentAnswer(val);
                if (!isChecked) {
                  setIsCurrentCorrect(isCorr);
                }
              }}
              disabled={isChecked}
            />
          )}

          {(currentQ.type === 'sentence_writing' || currentQ.type === 'word_translation' || currentQ.type === 'mixed') && (
            <div className="space-y-3">
              <p className="text-base font-bold text-white leading-relaxed">
                {currentQ.uzbek || currentQ.question}
              </p>
              <Input
                placeholder="Javobingizni yozing..."
                disabled={isChecked}
                value={typeof currentAnswer === 'string' ? currentAnswer : ''}
                onChange={e => setCurrentAnswer(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    if (!isChecked) handleCheckCurrent();
                    else handleNext();
                  }
                }}
              />
            </div>
          )}
        </div>

        {/* Feedback & Answer Breakdown */}
        {isChecked && !isCurrentCorrect && (
          <div className="bg-slate-950/90 p-4 rounded-xl border border-rose-500/30 text-xs space-y-1">
            <span className="text-slate-400 block font-semibold">To'g'ri javob:</span>
            <span className="text-emerald-400 font-extrabold text-sm">{currentQ.answers.join(' / ')}</span>
          </div>
        )}

        {/* Action Buttons: Oldingi & Tekshirish / Keyingi */}
        <div className="pt-2 flex gap-3">
          {currentIndex > 0 && (
            <Button
              variant="secondary"
              size="lg"
              onClick={handlePrev}
              leftIcon={<ChevronLeft className="w-5 h-5" />}
            >
              Oldingi
            </Button>
          )}

          {!isChecked ? (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleCheckCurrent}
              disabled={currentAnswer === null || currentAnswer === ''}
            >
              Tekshirish
            </Button>
          ) : (
            <Button
              variant={isCurrentCorrect ? "success" : "primary"}
              size="lg"
              fullWidth
              onClick={handleNext}
              rightIcon={<ArrowRight className="w-5 h-5" />}
            >
              {currentIndex < totalQuestions - 1 ? "Keyingi savol" : "Natijalarni ko'rish"}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};
