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
  Undo2,
} from 'lucide-react';
import type { StudyDirection, VocabLang, VocabWord } from '../../types/vocabGame';
import type { AppMessages } from '../../utils/i18n';
import {
  getTranslation,
  loadAutoSpeak,
  saveAutoSpeak,
  shuffleArray,
  speakVocabWord,
} from '../../utils/vocabGameUtils';
import { speakEnglish, stopSpeech } from '../../utils/speech';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

type UndoSnapshot = {
  roundQueue: VocabWord[];
  retryQueue: VocabWord[];
  currentIdx: number;
  passNumber: number;
  knownWordId: number | null;
};

interface VocabFlashcardsProps {
  words: VocabWord[];
  lang: VocabLang;
  msg: AppMessages;
  direction: StudyDirection;
  onChangeDirection: (dir: StudyDirection) => void;
  knownIds: Set<number>;
  onMarkKnown: (wordId: number) => void;
  onUnmarkKnown: (wordId: number) => void;
  onResetKnown: (wordIds: number[]) => void;
  onSwitchToQuiz: () => void;
  onBack: () => void;
}

export const VocabFlashcards: React.FC<VocabFlashcardsProps> = ({
  words,
  lang,
  msg,
  direction,
  onChangeDirection,
  knownIds,
  onMarkKnown,
  onUnmarkKnown,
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
  const [passNumber, setPassNumber] = useState(1);
  const [flipped, setFlipped] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(loadAutoSpeak);
  const [roundNotice, setRoundNotice] = useState<string | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<UndoSnapshot | null>(null);

  useEffect(() => {
    const remaining = words.filter(w => !knownIds.has(w.id));
    setRoundQueue(shuffleArray(remaining));
    setRetryQueue([]);
    setCurrentIdx(0);
    setPassNumber(1);
    setFlipped(false);
    setRoundNotice(null);
    setUndoSnapshot(null);
    stopSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [direction, wordIdsKey]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const totalCount = words.length;
  const knownCount = useMemo(
    () => words.filter(w => knownIds.has(w.id)).length,
    [words, knownIds]
  );
  const remainingCount = totalCount - knownCount;
  const isCompleted = totalCount > 0 && remainingCount === 0;
  const current = roundQueue[currentIdx];

  // Auto-pronounce ONLY when the English side is visible
  useEffect(() => {
    if (!autoSpeak || !current || isCompleted) return;
    const isEnglishVisible = direction === 'en-to-tr' ? !flipped : flipped;
    if (isEnglishVisible) {
      speakVocabWord(current.en, speakEnglish);
    }
  }, [autoSpeak, current, direction, flipped, isCompleted]);

  const toggleAutoSpeak = () => {
    setAutoSpeak(prev => {
      const next = !prev;
      saveAutoSpeak(next);
      if (!next) stopSpeech();
      return next;
    });
  };

  const advanceCard = useCallback(
    (markedAsKnown: boolean) => {
      if (!current) return;
      stopSpeech();

      setUndoSnapshot({
        roundQueue,
        retryQueue,
        currentIdx,
        passNumber,
        knownWordId: markedAsKnown ? current.id : null,
      });

      if (markedAsKnown) {
        onMarkKnown(current.id);
      }

      const nextRetry = markedAsKnown ? retryQueue : [...retryQueue, current];

      if (currentIdx + 1 < roundQueue.length) {
        setRetryQueue(nextRetry);
        setCurrentIdx(i => i + 1);
        setFlipped(false);
      } else if (nextRetry.length > 0) {
        const nextPass = passNumber + 1;
        setRoundQueue(shuffleArray(nextRetry));
        setRetryQueue([]);
        setCurrentIdx(0);
        setPassNumber(nextPass);
        setFlipped(false);
        setRoundNotice(msg.roundNotice(nextPass, nextRetry.length));
      } else {
        setRoundQueue([]);
        setRetryQueue([]);
        setCurrentIdx(0);
        setFlipped(false);
      }
    },
    [
      current,
      currentIdx,
      msg,
      onMarkKnown,
      passNumber,
      retryQueue,
      roundQueue,
    ]
  );

  const handleUndo = useCallback(() => {
    if (!undoSnapshot) return;
    stopSpeech();
    if (undoSnapshot.knownWordId !== null) {
      onUnmarkKnown(undoSnapshot.knownWordId);
    }
    setRoundQueue(undoSnapshot.roundQueue);
    setRetryQueue(undoSnapshot.retryQueue);
    setCurrentIdx(undoSnapshot.currentIdx);
    setPassNumber(undoSnapshot.passNumber);
    setFlipped(false);
    setRoundNotice(null);
    setUndoSnapshot(null);
  }, [onUnmarkKnown, undoSnapshot]);

  useEffect(() => {
    if (!roundNotice) return;
    const t = window.setTimeout(() => setRoundNotice(null), 3000);
    return () => window.clearTimeout(t);
  }, [roundNotice]);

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
    stopSpeech();
    onResetKnown(words.map(w => w.id));
    setRoundQueue(shuffleArray(words));
    setRetryQueue([]);
    setCurrentIdx(0);
    setPassNumber(1);
    setFlipped(false);
    setRoundNotice(null);
    setUndoSnapshot(null);
  };

  const directionSelector = (
    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#053742] border border-[#d4ff00]/20">
      <button
        type="button"
        onClick={() => onChangeDirection('en-to-tr')}
        className={`py-2 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
          direction === 'en-to-tr'
            ? 'bg-[#d4ff00] text-[#032b35] shadow-sm'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        {msg.dirEnToTr}
      </button>
      <button
        type="button"
        onClick={() => onChangeDirection('tr-to-en')}
        className={`py-2 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
          direction === 'tr-to-en'
            ? 'bg-[#d4ff00] text-[#032b35] shadow-sm'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        {msg.dirTrToEn}
      </button>
    </div>
  );

  if (isCompleted) {
    return (
      <div className="space-y-4 animate-in fade-in duration-200">
        {directionSelector}

        <Card className="text-center py-8 space-y-6 bg-[#053742]/95 border-[#d4ff00]/30 animate-in zoom-in-95 duration-200">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-2xl font-black text-white">{msg.flashDoneTitle}</h3>
            <p className="text-sm text-slate-300">{msg.flashDoneText(totalCount)}</p>
          </div>

          <div className="bg-[#032b35] p-5 rounded-2xl border border-emerald-500/30">
            <p className="text-4xl font-black text-emerald-400">100%</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              variant="secondary"
              fullWidth
              onClick={handleResetAll}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              {msg.restartBtn}
            </Button>
            <Button variant="primary" fullWidth onClick={onSwitchToQuiz}>
              {msg.goToQuizBtn}
            </Button>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
          >
            {msg.backToUnitsBtn}
          </button>
        </Card>
      </div>
    );
  }

  if (!current) return null;

  const masteryPercent = totalCount > 0 ? Math.round((knownCount / totalCount) * 100) : 0;
  const frontIsEnglish = direction === 'en-to-tr';
  const showEnglishNow = frontIsEnglish ? !flipped : flipped;

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {directionSelector}

      {/* Mastery stats */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-extrabold text-[#d4ff00] font-mono bg-[#d4ff00]/10 px-2.5 py-1 rounded-full border border-[#d4ff00]/20">
            {msg.passLabel(passNumber, currentIdx + 1, roundQueue.length)}
          </span>

          <div className="flex items-center gap-3 text-xs font-extrabold">
            <span className="text-emerald-400">
              {msg.knownProgress(knownCount, totalCount)}
            </span>
            <span className="text-amber-400">{msg.remainingLabel(remainingCount)}</span>
          </div>
        </div>

        <ProgressBar progress={masteryPercent} size="sm" color="emerald" />

        <div className="flex items-center justify-between pt-0.5 gap-2 flex-wrap">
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
            {autoSpeak ? msg.autoVoiceOn : msg.autoVoiceOff}
          </button>

          <div className="flex items-center gap-3">
            {undoSnapshot && (
              <button
                type="button"
                onClick={handleUndo}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 hover:text-white cursor-pointer"
              >
                <Undo2 className="w-3 h-3" /> {msg.undoBtn}
              </button>
            )}

            {knownCount > 0 && (
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-white cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> {msg.resetWords}
              </button>
            )}
          </div>
        </div>
      </div>

      {roundNotice && (
        <div className="text-center text-xs font-extrabold text-[#032b35] bg-[#d4ff00] px-4 py-2 rounded-xl shadow-md animate-in fade-in duration-200">
          {roundNotice}
        </div>
      )}

      {/* Main Flashcard (No emojis — pure clean typography) */}
      <div
        onClick={() => setFlipped(f => !f)}
        className={`w-full min-h-[260px] cursor-pointer select-none rounded-3xl p-6 flex flex-col justify-between shadow-2xl border-2 transition-all duration-300 ${
          flipped
            ? 'bg-gradient-to-br from-[#074351] via-[#053742] to-[#032b35] border-[#d4ff00]'
            : 'bg-gradient-to-br from-[#053742] via-[#032b35] to-[#021e25] border-[#d4ff00]/30 hover:border-[#d4ff00]/60'
        }`}
      >
        <div className="flex items-center justify-between w-full">
          {showEnglishNow ? (
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#d4ff00] bg-[#d4ff00]/10 px-2.5 py-1 rounded-md border border-[#d4ff00]/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> {msg.englishSide} · {current.pos}
            </span>
          ) : (
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20 flex items-center gap-1">
              <Eye className="w-3 h-3" /> {msg.translationSide} · {current.pos}
            </span>
          )}

          {showEnglishNow ? (
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                speakVocabWord(current.en, speakEnglish);
              }}
              className="w-10 h-10 rounded-xl bg-[#d4ff00]/15 hover:bg-[#d4ff00] text-[#d4ff00] hover:text-[#032b35] flex items-center justify-center transition-all cursor-pointer border border-[#d4ff00]/30 shadow-md"
              title={msg.listenTitle}
            >
              <Volume2 className="w-5 h-5" />
            </button>
          ) : (
            <span className="w-10 h-10" />
          )}
        </div>

        <div className="text-center space-y-3 py-5 my-auto">
          {showEnglishNow ? (
            <>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-wide">
                {current.en}
              </h2>
              {flipped && (
                <p className="text-base font-bold text-[#d4ff00]">
                  {getTranslation(current, lang)}
                </p>
              )}
              <p className="text-sm text-slate-300 italic max-w-sm mx-auto">
                “{current.ex}”
              </p>
            </>
          ) : (
            <>
              <h2 className="text-3xl sm:text-4xl font-black text-[#d4ff00] tracking-wide animate-in zoom-in-95 duration-150">
                {getTranslation(current, lang)}
              </h2>
              {flipped && (
                <>
                  <p className="text-sm text-slate-200 font-bold">
                    {current.en} <span className="text-slate-400 font-normal">({current.pos})</span>
                  </p>
                  <p className="text-xs text-slate-300 italic max-w-sm mx-auto">
                    “{current.ex}”
                  </p>
                </>
              )}
            </>
          )}
        </div>

        <div className="text-center w-full pt-2 border-t border-slate-700/50">
          <span className="text-xs font-bold text-slate-300 inline-flex items-center gap-1.5 bg-[#032b35]/90 px-3.5 py-1.5 rounded-full border border-[#d4ff00]/30">
            <RotateCw className="w-3.5 h-3.5 text-[#d4ff00]" />
            {showEnglishNow ? msg.tapToSeeTranslation : msg.tapToSeeEnglish}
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
          {msg.repeatBtn}
        </Button>

        <Button
          variant="primary"
          size="lg"
          onClick={() => advanceCard(true)}
          leftIcon={<CheckCircle2 className="w-4 h-4" />}
          className="bg-emerald-500 hover:bg-emerald-400 text-[#032b35] border-emerald-400 font-extrabold"
        >
          {msg.knowBtn}
        </Button>
      </div>
    </div>
  );
};
