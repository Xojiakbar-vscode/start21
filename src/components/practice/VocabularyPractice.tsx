import React, { useState } from 'react';
import { Volume2, CheckCircle2, XCircle, ArrowRight, RotateCcw } from 'lucide-react';
import type { VocabularyItem } from '../../types/lesson';
import { checkAnswer } from '../../utils/normalizeAnswer';
import { speakEnglish } from '../../utils/speech';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

interface VocabularyPracticeProps {
  items: VocabularyItem[];
  onComplete: (score: number) => void;
  onBack?: () => void;
}

export const VocabularyPractice: React.FC<VocabularyPracticeProps> = ({
  items,
  onComplete,
  onBack,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputAnswer, setInputAnswer] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [scoreCount, setScoreCount] = useState(0);
  const [completed, setCompleted] = useState(false);

  const currentItem = items[currentIndex];

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputAnswer.trim() || isSubmitted) return;

    const result = checkAnswer(inputAnswer, [currentItem.english]);
    setIsCorrect(result.isCorrect);
    setIsSubmitted(true);

    if (result.isCorrect) {
      setScoreCount(prev => prev + 1);
      speakEnglish(currentItem.english);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < items.length) {
      setCurrentIndex(prev => prev + 1);
      setInputAnswer('');
      setIsSubmitted(false);
    } else {
      setCompleted(true);
      const finalScore = Math.round(((scoreCount + (isCorrect ? 1 : 0)) / items.length) * 100);
      onComplete(finalScore);
    }
  };

  if (!currentItem || completed) {
    const finalScore = Math.round((scoreCount / items.length) * 100);
    return (
      <Card className="text-center py-10 max-w-xl mx-auto flex flex-col items-center gap-6">
        <div className="w-20 h-20 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-4xl">
          🎉
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white">Lug'at Mashqi Yakunlandi!</h2>
          <p className="text-slate-400">Jami so'zlar: {items.length}</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl w-full max-w-xs space-y-2">
          <span className="text-4xl font-extrabold text-indigo-400">{finalScore}%</span>
          <p className="text-sm font-semibold text-slate-300">
            {scoreCount} ta to'g'ri / {items.length - scoreCount} ta noto'g'ri
          </p>
        </div>

        <div className="flex gap-4 w-full max-w-xs">
          <Button
            variant="secondary"
            fullWidth
            onClick={() => {
              setCurrentIndex(0);
              setScoreCount(0);
              setInputAnswer('');
              setIsSubmitted(false);
              setCompleted(false);
            }}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Qayta boshlash
          </Button>
          {onBack && (
            <Button variant="primary" fullWidth onClick={onBack}>
              Davom etish
            </Button>
          )}
        </div>
      </Card>
    );
  }

  const progressPercent = Math.round(((currentIndex + 1) / items.length) * 100);

  return (
    <div className="max-w-xl mx-auto flex flex-col gap-6">
      {/* Progress */}
      <div className="flex items-center justify-between gap-4">
        <ProgressBar progress={progressPercent} color="indigo" />
        <span className="text-xs font-bold text-slate-400 whitespace-nowrap">
          {currentIndex + 1} / {items.length}
        </span>
      </div>

      {/* Uzbek Word Prompt */}
      <Card className="text-center py-8 space-y-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
          Inglizcha muqobilini yozing
        </span>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">
          {currentItem.uzbek}
        </h2>
        {currentItem.pronunciation && (
          <p className="text-xs text-slate-500 font-mono">
            Talaffuz: {currentItem.pronunciation}
          </p>
        )}
      </Card>

      {/* Input area */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          placeholder="Inglizcha so'zni yozing..."
          value={inputAnswer}
          onChange={e => setInputAnswer(e.target.value)}
          disabled={isSubmitted}
          autoFocus
          className="text-lg py-4 text-center font-semibold tracking-wide"
        />

        {!isSubmitted ? (
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={!inputAnswer.trim()}
          >
            Tekshirish
          </Button>
        ) : null}
      </form>

      {/* Feedback State */}
      {isSubmitted && (
        <div
          className={`p-6 rounded-2xl border flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-3 duration-200 ${
            isCorrect
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isCorrect ? (
                <CheckCircle2 className="w-7 h-7 text-emerald-400" />
              ) : (
                <XCircle className="w-7 h-7 text-rose-400" />
              )}
              <h3 className="text-xl font-bold">
                {isCorrect ? "To'g'ri! ✓" : 'Noto\'g\'ri ✗'}
              </h3>
            </div>
            <button
              onClick={() => speakEnglish(currentItem.english)}
              className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-slate-200 transition-colors"
              title="Talaffuz"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          {!isCorrect && (
            <div className="space-y-2 text-sm bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              <div>
                <span className="text-slate-400 text-xs block">Sizning javobingiz:</span>
                <span className="line-through text-rose-400 font-semibold">{inputAnswer}</span>
              </div>
              <div>
                <span className="text-slate-400 text-xs block">To'g'ri javob:</span>
                <span className="text-emerald-400 font-bold text-base">{currentItem.english}</span>
              </div>
            </div>
          )}

          <Button
            variant={isCorrect ? 'success' : 'primary'}
            size="lg"
            fullWidth
            onClick={handleNext}
            rightIcon={<ArrowRight className="w-5 h-5" />}
          >
            Keyingi so'z
          </Button>
        </div>
      )}
    </div>
  );
};
