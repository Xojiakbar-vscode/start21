import React, { useState, useEffect } from 'react';
import { Volume2, RotateCw, ChevronLeft, ChevronRight, CheckCircle2, RotateCcw, Sparkles, Eye } from 'lucide-react';
import type { VocabularyItem } from '../../types/lesson';
import { speakEnglish } from '../../utils/speech';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';

interface FlashcardViewProps {
  items: VocabularyItem[];
  onFinish?: () => void;
}

export const FlashcardView: React.FC<FlashcardViewProps> = ({ items, onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownIds, setKnownIds] = useState<Set<number>>(new Set());
  const [retryIds, setRetryIds] = useState<Set<number>>(new Set());
  const [isCompleted, setIsCompleted] = useState(false);

  const currentItem = items[currentIndex];
  const total = items.length;

  useEffect(() => {
    setIsFlipped(false);
  }, [currentIndex]);

  useEffect(() => {
    if (currentItem && !isCompleted) {
      speakEnglish(currentItem.english);
    }
  }, [currentIndex, isCompleted]);

  if (!items || items.length === 0) {
    return <div className="text-center py-8 text-slate-400">Lug'at so'zlari topilmadi.</div>;
  }

  // Get Uzbek translation safely
  const uzbekTranslation =
    currentItem.uzbek ||
    (currentItem as any).translation ||
    (currentItem as any).tarjimasi ||
    'Tarjimasi mavjud emas';

  const handleFlip = () => {
    setIsFlipped(prev => !prev);
  };

  const handlePlayAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentItem) {
      speakEnglish(currentItem.english);
    }
  };

  const handleMarkKnown = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!currentItem) return;
    const newKnown = new Set(knownIds);
    newKnown.add(currentItem.id);
    setKnownIds(newKnown);
    handleNext();
  };

  const handleMarkRetry = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!currentItem) return;
    const newRetry = new Set(retryIds);
    newRetry.add(currentItem.id);
    setRetryIds(newRetry);
    handleNext();
  };

  const handleNext = () => {
    if (currentIndex < total - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setIsCompleted(true);
      if (onFinish) onFinish();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnownIds(new Set());
    setRetryIds(new Set());
    setIsCompleted(false);
  };

  if (isCompleted) {
    const knownCount = knownIds.size;
    const retryCount = retryIds.size;
    const percent = Math.round((knownCount / total) * 100);

    return (
      <div className="max-w-md mx-auto space-y-6 text-center py-6 animate-in zoom-in-95 duration-300">
        <div className="w-16 h-16 rounded-2xl bg-[#d4ff00]/15 border border-[#d4ff00]/30 flex items-center justify-center mx-auto text-3xl">
          🎯
        </div>
        <div className="space-y-1">
          <h3 className="text-2xl font-black text-white">Flashcard Mashqi Yakunlandi!</h3>
          <p className="text-xs text-slate-300">Barcha {total} ta so'zdan o'tdingiz</p>
        </div>

        <div className="bg-[#053742] p-6 rounded-2xl border border-[#d4ff00]/25 space-y-2">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">O'zlashtirish Balli</span>
          <p className="text-4xl font-black text-[#d4ff00]">{percent}%</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#053742] p-4 rounded-xl border border-emerald-500/30 text-center">
            <span className="text-xs text-slate-400 block font-semibold">Bilaman ✓</span>
            <span className="text-xl font-black text-emerald-400">{knownCount} so'z</span>
          </div>
          <div className="bg-[#053742] p-4 rounded-xl border border-amber-500/30 text-center">
            <span className="text-xs text-slate-400 block font-semibold">Qayta takrorlash ↺</span>
            <span className="text-xl font-black text-amber-400">{retryCount} so'z</span>
          </div>
        </div>

        <Button variant="primary" fullWidth onClick={handleRestart} leftIcon={<RotateCcw className="w-4 h-4" />}>
          Qayta boshlash
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto space-y-5 animate-in fade-in duration-300">
      {/* Step Header & Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-3 py-1 rounded-full border border-[#d4ff00]/20">
            {currentIndex + 1} / {total}
          </span>
          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="text-emerald-400">✓ {knownIds.size}</span>
            <span className="text-amber-400">↺ {retryIds.size}</span>
          </div>
        </div>
        <ProgressBar progress={((currentIndex + 1) / total) * 100} size="sm" color="emerald" />
      </div>

      {/* Main Flashcard Body */}
      <div
        onClick={handleFlip}
        className={`w-full min-h-[260px] cursor-pointer select-none rounded-3xl p-6 flex flex-col justify-between shadow-2xl border-2 transition-all duration-300 ${
          isFlipped
            ? 'bg-gradient-to-br from-[#074351] via-[#053742] to-[#032b35] border-[#d4ff00] shadow-[#d4ff00]/10'
            : 'bg-gradient-to-br from-[#053742] via-[#032b35] to-[#021e25] border-[#d4ff00]/30 hover:border-[#d4ff00]/60'
        }`}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between w-full">
          {!isFlipped ? (
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#d4ff00] bg-[#d4ff00]/10 px-2.5 py-1 rounded-md border border-[#d4ff00]/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> INGLIZCHA
            </span>
          ) : (
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20 flex items-center gap-1">
              <Eye className="w-3 h-3" /> O'ZBEKCHA TARJIMASI
            </span>
          )}

          <button
            onClick={handlePlayAudio}
            className="w-10 h-10 rounded-xl bg-[#d4ff00]/15 hover:bg-[#d4ff00] text-[#d4ff00] hover:text-[#032b35] flex items-center justify-center transition-all cursor-pointer border border-[#d4ff00]/30 shadow-md"
            title="Talaffuzni eshitish"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        {/* Card Center Content */}
        <div className="text-center space-y-3 py-6 my-auto">
          {!isFlipped ? (
            <>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-wide">{currentItem.english}</h2>
              {currentItem.pronunciation && (
                <p className="text-sm font-mono text-[#d4ff00] font-bold tracking-wider">
                  {currentItem.pronunciation}
                </p>
              )}
            </>
          ) : (
            <>
              <h2 className="text-3xl sm:text-4xl font-black text-[#d4ff00] tracking-wide animate-in zoom-in-95 duration-200">
                {uzbekTranslation}
              </h2>
              <p className="text-xs text-slate-300 font-medium">"{currentItem.english}" so'zining ma'nosi</p>
            </>
          )}
        </div>

        {/* Card Bottom Hint / Toggle Prompt */}
        <div className="text-center w-full pt-2 border-t border-slate-700/50">
          <span className="text-xs font-bold text-slate-300 inline-flex items-center gap-1.5 bg-[#032b35]/90 px-3.5 py-1.5 rounded-full border border-[#d4ff00]/30 shadow-sm">
            <RotateCw className="w-3.5 h-3.5 text-[#d4ff00] animate-spin-slow" />
            {!isFlipped ? "O'zbekchasini ko'rish uchun bosing 🔄" : "Inglizchasiga qaytish 🔄"}
          </span>
        </div>
      </div>

      {/* Know / Need Practice Action Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <Button
          variant="secondary"
          size="lg"
          onClick={handleMarkRetry}
          leftIcon={<RotateCcw className="w-4 h-4 text-amber-400" />}
          className="border-amber-500/30 text-amber-300 hover:bg-amber-500/10 font-bold"
        >
          Takrorlash ↺
        </Button>

        <Button
          variant="primary"
          size="lg"
          onClick={handleMarkKnown}
          leftIcon={<CheckCircle2 className="w-4 h-4" />}
          className="bg-emerald-500 hover:bg-emerald-400 text-[#032b35] border-emerald-400 font-extrabold"
        >
          Bilaman ✓
        </Button>
      </div>

      {/* Prev / Next Navigation */}
      <div className="flex items-center justify-between pt-1">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Oldingi so'z
        </button>

        <button
          onClick={handleNext}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#d4ff00] hover:underline cursor-pointer transition-colors"
        >
          Keyingi so'z <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
