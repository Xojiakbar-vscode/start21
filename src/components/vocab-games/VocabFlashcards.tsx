import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCw,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Eye,
  RefreshCw,
} from 'lucide-react';
import type { VocabLang, VocabWord } from '../../types/vocabGame';
import {
  getTranslation,
  loadAutoSpeak,
  saveAutoSpeak,
  shuffleArray,
  speakVocabWord,
} from '../../utils/vocabGameUtils';
import { speakEnglish } from '../../utils/speech';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

interface VocabFlashcardsProps {
  words: VocabWord[];
  lang: VocabLang;
  knownIds: Set<number>;
  onMarkKnown: (wordId: number) => void;
  onResetKnown: (wordIds: number[]) => void;
  onSwitchToQuiz: () => void;
  onBack: () => void;
}

export const VocabFlashcards: React.FC<VocabFlashcardsProps> = ({
  words,
  lang,
  knownIds,
  onMarkKnown,
  onResetKnown,
  onSwitchToQuiz,
  onBack,
}) => {
  const wordIdsKey = useMemo(() => words.map(w => w.id).join(','), [words]);

  const [roundQueue, setRoundQueue] = useState<VocabWord[]>(() =>
    shuffleArray(words.filter(w => !knownIds.has(w.id)))
  );
  const [retryQueue, setRetryQueue] = useState<VocabWord[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [roundNumber, setRoundNumber] = useState(1);
  const [flipped, setFlipped] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(loadAutoSpeak);
  const [roundNotice, setRoundNotice] = useState<string | null>(null);

  // Re-initialize only when the selected word list changes (e.g. unit/group filter changed)
  useEffect(() => {
    const remaining = words.filter(w => !knownIds.has(w.id));
    setRoundQueue(shuffleArray(remaining));
    setRetryQueue([]);
    setCurrentIdx(0);
    setRoundNumber(1);
    setFlipped(false);
    setRoundNotice(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordIdsKey]);

  const totalCount = words.length;
  const knownCount = useMemo(
    () => words.filter(w => knownIds.has(w.id)).length,
    [words, knownIds]
  );
  const remainingCount = totalCount - knownCount;
  const isCompleted = totalCount > 0 && remainingCount === 0;
  const current = roundQueue[currentIdx];

  // Auto-pronounce current English word when card changes
  useEffect(() => {
    if (autoSpeak && current && !isCompleted) {
      speakVocabWord(current.en, speakEnglish);
    }
  }, [autoSpeak, current, isCompleted]);

  const toggleAutoSpeak = () => {
    setAutoSpeak(prev => {
      const next = !prev;
      saveAutoSpeak(next);
      return next;
    });
  };

  const advanceCard = useCallback(
    (markedAsKnown: boolean) => {
      if (!current) return;

      if (markedAsKnown) {
        onMarkKnown(current.id);
      }

      const nextRetry = markedAsKnown ? retryQueue : [...retryQueue, current];

      if (currentIdx + 1 < roundQueue.length) {
        setRetryQueue(nextRetry);
        setCurrentIdx(i => i + 1);
        setFlipped(false);
      } else if (nextRetry.length > 0) {
        const nextRoundNum = roundNumber + 1;
        setRoundQueue(shuffleArray(nextRetry));
        setRetryQueue([]);
        setCurrentIdx(0);
        setRoundNumber(nextRoundNum);
        setFlipped(false);
        setRoundNotice(
          `${nextRoundNum}-bosqich: Qolgan ${nextRetry.length} ta so‘zni takrorlash`
        );
      } else {
        setRoundQueue([]);
        setRetryQueue([]);
        setCurrentIdx(0);
        setFlipped(false);
      }
    },
    [current, currentIdx, onMarkKnown, retryQueue, roundNumber, roundQueue.length]
  );

  useEffect(() => {
    if (!roundNotice) return;
    const t = window.setTimeout(() => setRoundNotice(null), 3000);
    return () => window.clearTimeout(t);
  }, [roundNotice]);

  // Keyboard shortcuts: Space/Enter = flip, ArrowLeft = Takrorlash, ArrowRight = Bilaman
  useEffect(() => {
    if (!current || isCompleted) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setFlipped(f => !f);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        advanceCard(false);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        advanceCard(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advanceCard, current, isCompleted]);

  const handleResetAll = () => {
    onResetKnown(words.map(w => w.id));
    setRoundQueue(shuffleArray(words));
    setRetryQueue([]);
    setCurrentIdx(0);
    setRoundNumber(1);
    setFlipped(false);
    setRoundNotice(null);
  };

  if (isCompleted) {
    return (
      <Card className="max-w-md mx-auto text-center py-8 space-y-6 bg-[#053742]/95 border-[#d4ff00]/30 animate-in zoom-in-95 duration-200">
        <div className="w-16 h-16 rounded-2xl bg-[#d4ff00]/15 border border-[#d4ff00]/30 flex items-center justify-center mx-auto text-4xl">
          🎯
        </div>

        <div className="space-y-1">
          <h3 className="text-2xl font-black text-white">Barcha so‘zlar yodlandi!</h3>
          <p className="text-sm text-slate-300">
            Siz ushbu bo‘limdagi barcha <strong className="text-[#d4ff00]">{totalCount} ta</strong> so‘zni muvaffaqiyatli o‘zlashtirdingiz.
          </p>
        </div>

        <div className="bg-[#032b35] p-5 rounded-2xl border border-emerald-500/30 space-y-1">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            O‘zlashtirish
          </span>
          <p className="text-4xl font-black text-emerald-400">100%</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="secondary"
            fullWidth
            onClick={handleResetAll}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Qayta boshlash
          </Button>
          <Button variant="primary" fullWidth onClick={onSwitchToQuiz}>
            Endi Quiz ishlash →
          </Button>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
        >
          Bo‘limga qaytish
        </button>
      </Card>
    );
  }

  if (!current) return null;

  const masteryPercent = totalCount > 0 ? Math.round((knownCount / totalCount) * 100) : 0;

  return (
    <div className="max-w-md mx-auto space-y-4 animate-in fade-in duration-200">
      {/* Mastery stats bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xs font-extrabold text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-2.5 py-1 rounded-full border border-[#d4ff00]/20">
              {roundNumber}-bosqich · {currentIdx + 1}/{roundQueue.length}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs font-extrabold">
            <span className="text-emerald-400">✓ {knownCount}/{totalCount}</span>
            <span className="text-amber-400">↺ Qoldi: {remainingCount}</span>
          </div>
        </div>

        <ProgressBar progress={masteryPercent} size="sm" color="emerald" />

        <div className="flex items-center justify-between pt-0.5">
          <button
            type="button"
            onClick={toggleAutoSpeak}
            className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
              autoSpeak
                ? 'bg-[#d4ff00]/10 border-[#d4ff00]/30 text-[#d4ff00]'
                : 'bg-[#053742] border-slate-700 text-slate-400'
            }`}
          >
            {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            Avto-ovoz: {autoSpeak ? 'Yoqilgan' : 'O‘chiq'}
          </button>

          {knownCount > 0 && (
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-white cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" /> 0 dan boshlash
            </button>
          )}
        </div>
      </div>

      {roundNotice && (
        <div className="text-center text-xs font-extrabold text-[#032b35] bg-[#d4ff00] px-4 py-2 rounded-xl shadow-md animate-in fade-in duration-200">
          🔄 {roundNotice}
        </div>
      )}

      {/* Main Flashcard */}
      <div
        onClick={() => setFlipped(f => !f)}
        className={`w-full min-h-[280px] cursor-pointer select-none rounded-3xl p-6 flex flex-col justify-between shadow-2xl border-2 transition-all duration-300 ${
          flipped
            ? 'bg-gradient-to-br from-[#074351] via-[#053742] to-[#032b35] border-[#d4ff00]'
            : 'bg-gradient-to-br from-[#053742] via-[#032b35] to-[#021e25] border-[#d4ff00]/30 hover:border-[#d4ff00]/60'
        }`}
      >
        <div className="flex items-center justify-between w-full">
          {!flipped ? (
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#d4ff00] bg-[#d4ff00]/10 px-2.5 py-1 rounded-md border border-[#d4ff00]/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> INGLIZCHA · {current.pos}
            </span>
          ) : (
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20 flex items-center gap-1">
              <Eye className="w-3 h-3" /> {lang === 'ru' ? 'РУССКИЙ ПЕРЕВОД' : 'O‘ZBEKCHA TARJIMASI'}
            </span>
          )}

          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              speakVocabWord(current.en, speakEnglish);
            }}
            className="w-10 h-10 rounded-xl bg-[#d4ff00]/15 hover:bg-[#d4ff00] text-[#d4ff00] hover:text-[#032b35] flex items-center justify-center transition-all cursor-pointer border border-[#d4ff00]/30 shadow-md"
            title="Talaffuzni eshitish"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        <div className="text-center space-y-2.5 py-4 my-auto">
          {!flipped ? (
            <>
              <div className="text-5xl leading-none">{current.emoji}</div>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-wide pt-1">
                {current.en}
              </h2>
              <p className="text-sm text-slate-300 italic max-w-sm mx-auto">
                “{current.ex}”
              </p>
            </>
          ) : (
            <>
              <div className="text-4xl leading-none opacity-90">{current.emoji}</div>
              <h2 className="text-3xl sm:text-4xl font-black text-[#d4ff00] tracking-wide animate-in zoom-in-95 duration-150">
                {getTranslation(current, lang)}
              </h2>
              <p className="text-xs text-slate-300 font-semibold">
                {current.en} • <span className="text-slate-400">{current.pos}</span>
              </p>
              <p className="text-xs text-slate-300 italic max-w-sm mx-auto">
                “{current.ex}”
              </p>
            </>
          )}
        </div>

        <div className="text-center w-full pt-2 border-t border-slate-700/50">
          <span className="text-xs font-bold text-slate-300 inline-flex items-center gap-1.5 bg-[#032b35]/90 px-3.5 py-1.5 rounded-full border border-[#d4ff00]/30">
            <RotateCw className="w-3.5 h-3.5 text-[#d4ff00]" />
            {flipped ? 'Inglizchasiga qaytish uchun bosing' : 'Tarjimasini ko‘rish uchun bosing'}
          </span>
        </div>
      </div>

      {/* Repeat vs Know Action Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <Button
          variant="secondary"
          size="lg"
          onClick={() => advanceCard(false)}
          leftIcon={<RotateCcw className="w-4 h-4 text-amber-400" />}
          className="border-amber-500/30 text-amber-300 hover:bg-amber-500/10 font-bold"
        >
          Takrorlash ↺
        </Button>

        <Button
          variant="primary"
          size="lg"
          onClick={() => advanceCard(true)}
          leftIcon={<CheckCircle2 className="w-4 h-4" />}
          className="bg-emerald-500 hover:bg-emerald-400 text-[#032b35] border-emerald-400 font-extrabold"
        >
          Bilaman ✓
        </Button>
      </div>
    </div>
  );
};
